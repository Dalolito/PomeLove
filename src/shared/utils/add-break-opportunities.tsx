import { Fragment, type ReactNode } from 'react';

// a capture group keeps each separator; no lookbehind, which Safari before 16.4 cannot parse
const SEPARATOR = /([/(])/;

// 'a/b(c' splits into ['a', '/', 'b', '(', 'c']: each text joins the separator after it
function splitAfterSeparators(text: string): string[] {
  const parts = text.split(SEPARATOR);
  const chunks: string[] = [];
  for (let index = 0; index < parts.length; index += 2) {
    const chunk = parts[index] + (parts[index + 1] ?? '');
    if (chunk !== '') chunks.push(chunk);
  }
  return chunks;
}

// long names without spaces (category names) may wrap after "/" and "("
export function addBreakOpportunities(text: string): ReactNode[] {
  return splitAfterSeparators(text).map((chunk, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {chunk}
    </Fragment>
  ));
}
