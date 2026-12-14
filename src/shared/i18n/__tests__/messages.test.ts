import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';

const MESSAGES_DIR = join(process.cwd(), 'src/shared/i18n/messages');

type Container = { isArray: boolean; path: string; keys: Set<string> };

function listKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    listKeys(child, prefix ? `${prefix}.${key}` : key)
  );
}

function findStringEnd(text: string, start: number): number {
  let index = start + 1;
  while (text[index] !== '"') {
    index += text[index] === '\\' ? 2 : 1;
  }
  return index;
}

function isFollowedByColon(text: string, index: number): boolean {
  return /^\s*:/.test(text.slice(index + 1, index + 20));
}

function buildChildPath(parent: Container | undefined, key: string): string {
  if (!parent) return '';
  if (parent.isArray) return `${parent.path}[]`;
  return parent.path ? `${parent.path}.${key}` : key;
}

// JSON.parse keeps the last duplicate silently, so the raw text is scanned
function findDuplicateKeys(text: string): string[] {
  const duplicates: string[] = [];
  const containers: Container[] = [];
  let lastKey = '';

  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    const current = containers.at(-1);
    if (char === '"') {
      const end = findStringEnd(text, index);
      if (current && !current.isArray && isFollowedByColon(text, end)) {
        lastKey = text.slice(index + 1, end);
        const path = current.path ? `${current.path}.${lastKey}` : lastKey;
        if (current.keys.has(lastKey)) duplicates.push(path);
        current.keys.add(lastKey);
      }
      index = end;
    } else if (char === '{' || char === '[') {
      containers.push({
        isArray: char === '[',
        path: buildChildPath(current, lastKey),
        keys: new Set(),
      });
    } else if (char === '}' || char === ']') {
      containers.pop();
    }
  }
  return duplicates;
}

describe('dictionaries', () => {
  it('have the same keys in es and en', () => {
    expect(listKeys(en).sort()).toEqual(listKeys(es).sort());
  });

  it.each(['es.json', 'en.json'])('%s has no duplicated keys', file => {
    const text = readFileSync(join(MESSAGES_DIR, file), 'utf8');
    expect(findDuplicateKeys(text)).toEqual([]);
  });
});

describe('findDuplicateKeys', () => {
  it('reports a key repeated in the same object with its full path', () => {
    const text = '{"admin": {"a": "x", "b": {"c": 1}, "a": "y"}}';
    expect(findDuplicateKeys(text)).toEqual(['admin.a']);
  });

  it('allows the same key in different objects and inside arrays', () => {
    const text =
      '{"a": {"title": "x"}, "b": {"title": "y"}, "list": [{"title": "z"}, {"title": "w"}]}';
    expect(findDuplicateKeys(text)).toEqual([]);
  });

  it('ignores escaped quotes and colons inside values', () => {
    const text = '{"a": "say \\"b\\": hi", "b": "c"}';
    expect(findDuplicateKeys(text)).toEqual([]);
  });
});
