import { Fragment, type ReactNode } from 'react';

const BREAK_AFTER = /(?<=[/(])/;

// long names without spaces (category names) may wrap after "/" and "("
export function addBreakOpportunities(text: string): ReactNode[] {
  return text.split(BREAK_AFTER).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}
