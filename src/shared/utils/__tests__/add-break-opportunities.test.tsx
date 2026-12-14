import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { addBreakOpportunities } from '@/shared/utils/add-break-opportunities';

function render(text: string): string {
  return renderToStaticMarkup(<p>{addBreakOpportunities(text)}</p>);
}

describe('addBreakOpportunities', () => {
  it('adds a break after every "/" and "(" of a long category name', () => {
    expect(
      render('merle(choco/black/blue/Lila/naranja) o sable mini 100% coreano')
    ).toBe(
      '<p>merle(<wbr/>choco/<wbr/>black/<wbr/>blue/<wbr/>Lila/<wbr/>naranja) o sable mini 100% coreano</p>'
    );
  });

  it('leaves text without separators as it is', () => {
    expect(render('Pomerania mini')).toBe('<p>Pomerania mini</p>');
  });

  it('adds one break after each separator, even when they repeat', () => {
    expect(render('a//b(')).toBe('<p>a/<wbr/>/<wbr/>b(</p>');
  });

  it('starts with the separator when the text begins with one', () => {
    expect(render('/a(')).toBe('<p>/<wbr/>a(</p>');
  });

  it('does not use a regex lookbehind, which older Safari cannot parse', async () => {
    const { readFile } = await import('node:fs/promises');
    const source = await readFile(
      'src/shared/utils/add-break-opportunities.tsx',
      'utf8'
    );
    expect(source).not.toMatch(/\(\?<[=!]/);
  });

  it('escapes the text instead of reading it as html', () => {
    expect(render('<b>x</b>')).toBe('<p>&lt;b&gt;x&lt;/<wbr/>b&gt;</p>');
  });
});
