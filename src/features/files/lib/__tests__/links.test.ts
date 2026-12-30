import { directLink, fileNameOf } from '../links';

describe('directLink', () => {
  it('turns a Google Drive page into a direct download', () => {
    const direct = 'https://drive.usercontent.google.com/download?id=abc_DEF-123&export=download&confirm=t';
    expect(directLink('https://drive.google.com/file/d/abc_DEF-123/view?usp=drivesdk')).toBe(direct);
    expect(directLink('https://drive.google.com/open?usp=sharing&id=abc_DEF-123')).toBe(direct);
  });

  it('keeps any other link', () => {
    expect(directLink('https://example.com/file/d/abc/notes.pdf')).toBe('https://example.com/file/d/abc/notes.pdf');
  });
});

describe('fileNameOf', () => {
  it('makes a name that a phone can save', () => {
    expect(fileNameOf({ title: 'Mid Term: CSE 201/202 "A"', type: 'PDF' })).toBe('Mid Term CSE 201 202 A.pdf');
    expect(fileNameOf({ title: 'Unit 1.PDF', type: 'PDF' })).toBe('Unit 1.pdf');
    expect(fileNameOf({ title: '../', type: '' })).toBe('File');
  });
});