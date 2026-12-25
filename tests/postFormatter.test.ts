import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS, formatPost, parseHashtags } from '../src/lib/postFormatter';

const format = (text: string, options = {}) => formatPost(text, { ...DEFAULT_OPTIONS, ...options });

describe('formatPost', () => {
  it('keeps the writer’s line breaks and tidies the rest', () => {
    expect(format('Hello   there \n\n\n\n- one\n- two  ').text).toBe('Hello there\n\n• one\n• two');
  });

  it('splits sentences without breaking versions, links or abbreviations', () => {
    const text = 'We shipped v2.5 today. See https://a.io/b.c for more! It works, e.g. on phones.';
    expect(format(text, { splitSentences: true }).text)
      .toBe('We shipped v2.5 today.\n\nSee https://a.io/b.c for more!\n\nIt works, e.g. on phones.');
  });

  it('adds hashtags once, then the signature', () => {
    expect(format('Hi #Career', { hashtags: ['#career', '#jobs'], signature: 'Jane' }).text)
      .toBe('Hi #Career\n\n#jobs\n\nJane');
  });

  it('applies each platform’s own limit and never cuts text', () => {
    const long = 'a'.repeat(300);
    expect(format(long).over).toBe(0);
    expect(format(long, { platform: 'twitter' })).toMatchObject({ over: 20, text: long });
  });

  it('escapes HTML and builds valid lists and links', () => {
    expect(format('<b>Hi</b>\n- one\n- two\n\nhttps://a.io/x?a=1&b=2.', { output: 'html' }).text).toBe(
      '<p>&lt;b&gt;Hi&lt;/b&gt;</p>\n<ul><li>one</li><li>two</li></ul>\n' +
      '<p><a href="https://a.io/x?a=1&amp;b=2">https://a.io/x?a=1&amp;b=2</a>.</p>',
    );
  });

  it('returns nothing for blank input', () => {
    expect(format(' \n ', { signature: 'Jane' }).text).toBe('');
  });
});

it('parses hashtags typed in any style', () => {
  expect(parseHashtags('#career, job search #career #C++')).toEqual(['#career', '#jobsearch', '#C']);
});
