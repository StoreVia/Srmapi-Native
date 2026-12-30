export type ServerErrorKind = 'offline' | 'down' | 'timeout' | 'request' | 'session' | 'token' | 'portal' | 'profile' | 'blocked' | 'timetables' | 'missing' | 'commented' | 'own';

const messages: Record<ServerErrorKind, string> = {
  offline: 'No internet connection. Check it and try again.',
  down: 'The Srmapi server is not working right now. The rest of the app still works. Try again later.',
  timeout: 'The Srmapi server took too long to answer. Try again.',
  request: 'The Srmapi server did not accept this request. Try again.',
  session: 'The college site ended the session. Tap Relogin at the top and try again.',
  token: 'Your access has ended. Try again.',
  portal: 'The college site is not answering the Srmapi server. Try again later.',
  profile: 'Your college profile has no semester, so your marks cannot be compared.',
  blocked: 'This account cannot use the Srmapi server.',
  timetables: 'Free rooms cannot be shown yet, because the server needs more timetables. Try again later.',
  missing: 'This was removed or does not exist.',
  commented: 'You already commented here.',
  own: 'You cannot reply to your own comment.'
};

export class ServerError extends Error {
  readonly kind: ServerErrorKind;

  constructor(kind: ServerErrorKind) {
    super(messages[kind]);
    this.name = 'ServerError';
    this.kind = kind;
  }
}

const CODES: ServerErrorKind[] = ['session', 'token', 'portal', 'profile', 'blocked', 'timetables'];

const STATUSES: Record<number, ServerErrorKind> = { 400: 'request', 403: 'own', 404: 'missing', 409: 'commented' };

export function readServerFailure(status: number, body: unknown): ServerError {
  const { code } = (body ?? {}) as { code?: unknown };
  const known = CODES.find(kind => kind === code);
  return new ServerError(known ?? STATUSES[status] ?? 'down');
}