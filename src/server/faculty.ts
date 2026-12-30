import { session } from '@/portal/client';
import { readIdentity, type Identity } from '@/storage/identity';
import { createAccess, type Access } from './access';
import { callServer, type CallServer, type ServerRequest } from './call';
import { ServerError } from './errors';

export type Directory = 'faculty' | 'staff';
export type FacultySort = 'comments' | 'ratings' | 'rating_high' | 'rating_low';
export type RatingKey = 'teaching' | 'exams' | 'correction' | 'marks';
export type Rating = Record<RatingKey, number>;
export type Vote = 'like' | 'dislike';
export type ReportReason = 'abuse' | 'private' | 'false' | 'spam';

export interface RatingSummary {
  teachingAvg: number;
  examsAvg: number;
  correctionAvg: number;
  marksAvg: number;
  overallAvg: number;
  totalRatings: number;
}

export interface Person {
  _id: string;
  name: string;
  slug?: string;
  designation?: string;
  departments?: string[];
  degree?: string;
  email?: string;
  phone?: string;
  imageUrl?: string;
  profileUrl?: string;
  officeLocation?: string | null;
  ratingSummary?: RatingSummary;
  commentCount?: number;
  details?: Partial<Record<string, unknown>>;
}

export interface PeoplePage {
  items: Person[];
  nextPage: number | null;
}

export interface Lecture {
  code: string;
  name: string;
  venue: string;
  section: string;
}

export type Lectures = Record<string, Record<string, Lecture[]>>;

export interface Comment {
  id: string;
  pseudonym: string;
  content: string;
  createdAt: string;
  likes: number;
  dislikes: number;
  viewerVote: Vote | null;
  replyCount?: number;
  isMine?: boolean;
}

export interface CommentPage {
  items: Comment[];
  nextCursor: string | null;
  viewerHasCommented?: boolean;
  commentCount?: number;
}

interface FacultyDependencies {
  call: CallServer;
  access: Access;
  identify: (slug: string) => Promise<Identity>;
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

function readPage<T>(data: unknown): T {
  if (!isObject(data) || !Array.isArray(data.items)) throw new ServerError('down');
  return data as T;
}

export function createFaculty({ call, access, identify }: FacultyDependencies) {
  const ask = async (path: string, request: ServerRequest = {}) => access.run(async token => (await call(path, { ...request, token }) as { data?: unknown }).data);
  const base = (slug: string) => `faculty/${encodeURIComponent(slug)}`;
  const thread = (slug: string, parent?: string) => `${base(slug)}/comments${parent ? `/${parent}/replies` : ''}`;
  const sign = async (slug: string) => {
    const { author, voter } = await identify(slug);
    return { 'x-anonymous-author': author, 'x-anonymous-voter': voter };
  };

  return {
    open: access.open,
    close: access.close,
    list: async (type: Directory, search: string, sort: FacultySort, page: number): Promise<PeoplePage> => readPage(await ask(`faculty?type=${type}&sort=${sort}&page=${page}&search=${encodeURIComponent(search)}`)),
    match: async (facultyNames: string[]): Promise<Person[]> => {
      const people = await ask('faculty', { method: 'POST', body: { facultyNames } });
      return Array.isArray(people) ? people : [];
    },
    profile: async (slug: string): Promise<{ person: Person; rating: Rating | null }> => {
      const data = await ask(base(slug));
      if (!isObject(data) || !isObject(data.faculty)) throw new ServerError('down');
      return { person: data.faculty as unknown as Person, rating: isObject(data.studentRating) ? data.studentRating as Rating : null };
    },
    rate: async (slug: string, rating: Rating): Promise<RatingSummary> => {
      const data = await ask(`${base(slug)}/rate`, { method: 'POST', body: rating });
      if (!isObject(data) || !isObject(data.ratingSummary)) throw new ServerError('down');
      return data.ratingSummary as unknown as RatingSummary;
    },
    lectures: async (slug: string): Promise<Lectures> => {
      try {
        const data = await ask(`faculty/timetables?slug=${encodeURIComponent(slug)}`);
        return isObject(data) && isObject(data.schedule) ? data.schedule as Lectures : {};
      } catch (error) {
        if (error instanceof ServerError && error.kind === 'missing') return {};
        throw error;
      }
    },
    comments: async (slug: string, parent?: string, cursor?: string): Promise<CommentPage> => readPage(await ask(`${thread(slug, parent)}${cursor ? `?cursor=${cursor}` : ''}`, { headers: await sign(slug) })),
    comment: async (slug: string, content: string, parent?: string): Promise<Comment> => {
      const saved = await ask(thread(slug, parent), { method: 'POST', body: { content }, headers: await sign(slug) });
      if (!isObject(saved)) throw new ServerError('down');
      const { id, pseudonym, content: text, createdAt } = saved as unknown as Comment;
      return { id, pseudonym, content: text, createdAt, likes: 0, dislikes: 0, viewerVote: null, replyCount: 0, isMine: !parent };
    },
    vote: async (slug: string, comment: string, vote: Vote | null, parent?: string): Promise<void> => {
      await ask(`${base(slug)}/comments/${parent ?? comment}/votes`, { method: 'POST', body: { targetType: parent ? 'reply' : 'comment', replyId: parent ? comment : undefined, vote }, headers: await sign(slug) });
    },
    report: async (slug: string, comment: string, reason: ReportReason, parent?: string): Promise<void> => {
      await ask(`${base(slug)}/comments/${parent ?? comment}/reports`, { method: 'POST', body: { replyId: parent ? comment : undefined, reason }, headers: await sign(slug) });
    }
  };
}

export const faculty = createFaculty({ call: callServer, access: createAccess('app/faculty/session', callServer, session), identify: slug => readIdentity(session.state.get().account ?? '', slug) });