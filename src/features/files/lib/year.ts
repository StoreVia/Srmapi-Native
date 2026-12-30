const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function yearOfSemester(semester = ''): string | null {
  const word = semester.toUpperCase().match(/\b(?:[1-8]|VIII|VII|VI|V|IV|III|II|I)\b/)?.[0];
  if (!word) return null;
  return String(Math.ceil((Number(word) || NUMERALS.indexOf(word) + 1) / 2));
}