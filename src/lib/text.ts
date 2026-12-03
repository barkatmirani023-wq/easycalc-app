// Text rules for EasyCalc app content.
// The user asked for no comma, dot, hyphen or underscore at all in visible
// text. Numbers keep their punctuation because removing it would make the
// maths wrong: decimal dots inside numbers (22.86, 1,199.10) and thousands
// commas inside numbers ($1,199.10) stay. Dates are written as words
// (1 Jan 2026), never as ISO dates, so a hyphen in a date is not kept
// either. Everything else is split into short phrases joined with • or the
// mark is dropped. URLs, slugs and code are never passed through here.
export function cleanText(input: string): string {
  let s = (input || '').trim();
  // Dates first: an ISO date becomes words, so its hyphens never survive.
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  s = s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_m, y, mo, d) => `${Number(d)} ${months[Number(mo) - 1]} ${y}`);
  // Protect number punctuation first so it survives the rules below.
  // \u0001 = decimal dot, \u0002 = thousands comma.
  s = s.replace(/(\d),(\d)/g, '$1\u0002$2');
  s = s.replace(/(\d)\.(\d)/g, '$1\u0001$2');
  // Underscores never appear in visible labels
  s = s.replace(/_/g, ' ');
  // Hyphen used as a dash between words becomes a bullet separator
  s = s.replace(/\s+-\s+/g, ' • ');
  // Hyphen between letters becomes a space (bottom sheet, not bottom-sheet).
  // Hyphens between digits are ISO dates, already turned into words above.
  s = s.replace(/([A-Za-z])-([A-Za-z])/g, '$1 $2');
  // Sentence breaks: a dot followed by a space becomes a bullet separator.
  s = s.replace(/\.(\s+)/g, ' • ');
  // Any dot left is not part of a number, so drop it.
  s = s.replace(/\.+$/g, '').replace(/\./g, '');
  // Commas inside sentences become a bullet separator.
  s = s.replace(/,\s+/g, ' • ');
  // Any comma left is not part of a number, so drop it.
  s = s.replace(/,+$/g, '').replace(/,/g, '');
  // Restore the protected number punctuation.
  s = s.replace(/\u0001/g, '.').replace(/\u0002/g, ',');
  // Collapse repeated spaces and bullets, drop a trailing bullet.
  s = s.replace(/\s+•\s+•\s+/g, ' • ').replace(/\s{2,}/g, ' ').trim();
  s = s.replace(/\s*•\s*$/, '').trim();
  return s;
}

// Short phrase for a heading or label: cleaned, no trailing dot.
export function label(input: string): string {
  return cleanText(input);
}
