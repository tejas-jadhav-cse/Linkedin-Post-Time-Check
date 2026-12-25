import { describe, expect, it } from 'vitest';
import { decodeId, readLink, type LinkErrorCode } from '../src/lib/linkedin';

const NOW = Date.UTC(2025, 0, 1);
const POST = '7206573431516921856'; // 2024-06-12T08:29:57.733Z
const COMMENT = '7206950000000000000'; // 2024-06-13T09:26:18.656Z
const REPLY = '7207000000000000000';
const iso = (time: number | null) => (time === null ? null : new Date(time).toISOString());

function read(input: string) {
  const result = readLink(input, NOW);
  if (!result.ok) throw new Error(`Expected a time, got "${result.code}"`);
  return result.value;
}

describe('decodeId', () => {
  it('matches an independently published worked example', () => {
    // https://voicemoat.com/tools/linkedin-post-date-extractor
    expect(iso(decodeId('7163147469877407744'))).toMatch(/^2024-02-13T12:30:41/);
  });

  it('dates a real "CES 2024 opens to the public today" post to the day CES opened', () => {
    const { publishedAt } = read(
      'https://www.linkedin.com/posts/valeo_ces-2024-opens-to-the-public-today-would-activity-7150535749073829888-jG4E',
    );
    expect(iso(publishedAt)).toMatch(/^2024-01-09T/);
  });
});

describe('post links', () => {
  it.each([
    ['share link', `https://www.linkedin.com/posts/jane-doe_some-words-activity-${POST}-AbCd?utm_source=share`],
    ['feed link', `https://www.linkedin.com/feed/update/urn:li:activity:${POST}/`],
    ['encoded feed link', `https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A${POST}`],
    ['ugcPost', `https://www.linkedin.com/feed/update/urn:li:ugcPost:${POST}/`],
    ['share URN in an embed', `https://www.linkedin.com/embed/feed/update/urn:li:share:${POST}`],
    ['older underscore link', `https://www.linkedin.com/posts/johndoe_${POST}_sample-post`],
    ['pulse link with an ID', `https://www.linkedin.com/pulse/title-johndoe_${POST}/`],
    ['country subdomain', `https://in.linkedin.com/posts/jane_x-activity-${POST}-AbCd`],
    ['no protocol', `linkedin.com/feed/update/urn:li:activity:${POST}`],
    ['link inside share text', `Worth a read: https://www.linkedin.com/feed/update/urn:li:activity:${POST}/ via Jane`],
    ['nested, double-encoded link', `https://www.linkedin.com/sharing/share-offsite/?url=https%253A%252F%252Fwww.linkedin.com%252Fposts%252Fjane_x-activity-${POST}-AbCd`],
    ['bare URN', `urn:li:activity:${POST}`],
    ['bare ID', ` ${POST} `],
  ])('reads a %s', (_, url) => {
    const value = read(url);
    expect(value.kind).toBe('post');
    expect(iso(value.publishedAt)).toBe('2024-06-12T08:29:57.733Z');
  });

  it('picks up the author handle', () => {
    expect(read(`https://www.linkedin.com/posts/jane-doe_hi-activity-${POST}-AbCd`).author).toBe('jane-doe');
  });

  it('is not tricked into made-up results by the word "demo"', () => {
    expect(iso(read(`https://www.linkedin.com/posts/jane_product-demo-activity-${POST}-AbCd`).publishedAt))
      .toBe('2024-06-12T08:29:57.733Z');
  });

  it('always returns an https link', () => {
    expect(read(`http://www.linkedin.com/feed/update/urn:li:activity:${POST}`).url).toMatch(/^https:/);
  });
});

describe('comment links', () => {
  const base = `https://www.linkedin.com/feed/update/urn:li:activity:${POST}`;
  const plain = (id: string) => encodeURIComponent(`urn:li:comment:(activity:${POST},${id})`);
  const dash = (id: string) => encodeURIComponent(`urn:li:fsd_comment:(${id},urn:li:activity:${POST})`);

  it.each([
    ['commentUrn', `${base}?commentUrn=${plain(COMMENT)}`],
    ['dashCommentUrn', `${base}?dashCommentUrn=${dash(COMMENT)}`],
    ['both', `${base}?commentUrn=${plain(COMMENT)}&dashCommentUrn=${dash(COMMENT)}`],
    ['the path', `https://www.linkedin.com/posts/x_fsd_comment:(${COMMENT},urn:li:activity:${POST})`],
  ])('uses the comment’s own time from %s', (_, url) => {
    const value = read(url);
    expect(value.kind).toBe('comment');
    expect(iso(value.publishedAt)).toBe('2024-06-13T09:26:18.656Z');
    expect(iso(value.postPublishedAt)).toBe('2024-06-12T08:29:57.733Z');
  });

  it('prefers the reply when a link points at one', () => {
    const value = read(`${base}?commentUrn=${plain(COMMENT)}&replyUrn=${plain(REPLY)}`);
    expect(value).toMatchObject({ kind: 'reply', id: REPLY });
  });
});

describe('links with no readable time', () => {
  it.each<[LinkErrorCode, string]>([
    ['empty', '   '],
    ['not-a-link', 'hello'],
    ['not-a-link', 'hello there'],
    ['not-linkedin', 'https://example.com/page'],
    ['not-linkedin', `https://evil.com/linkedin.com/posts/a-activity-${POST}`],
    ['not-linkedin', `https://notlinkedin.com/feed/update/urn:li:activity:${POST}`],
    ['not-linkedin', `https://linkedin.com.evil.com/feed/update/urn:li:activity:${POST}`],
    ['short-link', 'https://lnkd.in/gAbC123'],
    ['profile', 'https://www.linkedin.com/in/johndoe/'],
    ['company', 'https://www.linkedin.com/company/linkedin/'],
    ['article', 'https://www.linkedin.com/pulse/some-title-jane-doe-abcde/'],
    ['job', 'https://www.linkedin.com/jobs/view/3891234567/'],
    ['incomplete', 'https://www.linkedin.com/feed/update/urn:li:activity:72065734315'],
    ['incomplete', 'https://www.linkedin.com/posts/jane-doe_some-words'],
    ['no-id', 'https://www.linkedin.com/feed/'],
    ['out-of-range', 'https://www.linkedin.com/feed/update/urn:li:activity:1234567890123456789'],
    ['out-of-range', 'https://www.linkedin.com/feed/update/urn:li:activity:9223372036854775807'],
  ])('%s: %s', (code, input) => {
    expect(readLink(input, NOW)).toEqual({ ok: false, code });
  });

  it('survives malformed percent-encoding', () => {
    expect(readLink('https://www.linkedin.com/posts/%E0%A4%A', NOW).ok).toBe(false);
  });
});
