export interface Match { kind: 'email' | 'phone' | 'card'; value: string; start: number; end: number }

export function luhn(digits: string): boolean {
  let sum = 0;
  [...digits].reverse().forEach((ch, i) => {
    const n = Number(ch) * (i % 2 ? 2 : 1);
    sum += n > 9 ? n - 9 : n;
  });
  return sum % 10 === 0;
}

const count = (s: string) => s.replace(/\D/g, '').length;
const RULES: [Match['kind'], RegExp, (value: string) => boolean][] = [
  ['email', /[\w.%+-]+@[\w-]+(\.[\w-]+)+/g, () => true],
  ['card', /(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)/g, (v) => luhn(v.replace(/\D/g, ''))],
  ['phone', /(?<![\w+])\+?\(?\d[\d ()-]{5,}\d(?!\w)/g,
    (v) => count(v) >= 7 && count(v) <= 15 && !/^\d{4}-\d\d-\d\d$/.test(v)],
];

/** Earlier rules win where matches overlap. */
export function detect(text: string): Match[] {
  const found: Match[] = [];
  for (const [kind, pattern, ok] of RULES) {
    for (const m of text.matchAll(pattern)) {
      const start = m.index;
      const end = start + m[0].length;
      if (ok(m[0]) && !found.some((f) => start < f.end && end > f.start)) found.push({ kind, value: m[0], start, end });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}
