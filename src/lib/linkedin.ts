/**
 * Reads the creation time that LinkedIn embeds in its post and comment IDs.
 *
 * The IDs are 64-bit numbers whose leading bits are a Unix time in milliseconds;
 * the lowest 22 bits are a sequence. Everything here is a pure calculation on the
 * link itself, so nothing is ever requested from LinkedIn.
 *
 * Method first described by Ollie Boyd:
 * https://github.com/Ollie-Boyd/Linkedin-post-timestamp-extractor
 */

export type LinkKind = 'post' | 'comment' | 'reply';

export type LinkErrorCode =
  | 'empty'
  | 'not-a-link'
  | 'not-linkedin'
  | 'short-link'
  | 'profile'
  | 'company'
  | 'article'
  | 'job'
  | 'incomplete'
  | 'no-id'
  | 'out-of-range';

export interface LinkTimestamp {
  kind: LinkKind;
  /** ID of the thing the link points at. */
  id: string;
  /** When it was created, in milliseconds since the Unix epoch. */
  publishedAt: number;
  /** For comments and replies: when the post they sit under was created. */
  postPublishedAt: number | null;
  /** Normalised link, safe to open. */
  url: string;
  /** Account handle, when the link contains one. */
  author: string | null;
}

export type LinkResult =
  | { ok: true; value: LinkTimestamp }
  | { ok: false; code: LinkErrorCode };

const TIMESTAMP_SHIFT = 22n;
/** LinkedIn launched in May 2003; nothing on it can be older. */
const EARLIEST = Date.UTC(2003, 4, 5);
/** Allowance for a device clock that runs a little slow. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

const ID = '(\\d{19})(?!\\d)';
const ENTITY = '(?:activity|ugcPost|share)';
const POST_ID = new RegExp(`${ENTITY}[:-]${ID}`, 'i');
const TRUNCATED_ID = new RegExp(`${ENTITY}[:-]\\d{0,18}(?!\\d)`, 'i');
const LEGACY_POST_ID = new RegExp(`(?:^|\\D)${ID}`);
/** urn:li:comment:(activity:POST,COMMENT) */
const COMMENT_URN = new RegExp(`comment:\\((?:urn:li:)?${ENTITY}:${ID},${ID}\\)`, 'i');
/** urn:li:fsd_comment:(COMMENT,urn:li:activity:POST) */
const DASH_COMMENT_URN = new RegExp(`comment:\\(${ID},(?:urn:li:)?${ENTITY}:${ID}\\)`, 'i');
const BARE_ID = new RegExp(`^(?:urn:li:${ENTITY}:)?${ID}$`, 'i');

export function decodeId(id: string): number {
  return Number(BigInt(id) >> TIMESTAMP_SHIFT);
}

function isPlausible(time: number, now: number): boolean {
  return time >= EARLIEST && time <= now + CLOCK_SKEW_MS;
}

function decodeFully(value: string): string {
  let current = value;
  // Shared links are often encoded twice.
  for (let i = 0; i < 3; i++) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
}

function toUrl(input: string): URL | null {
  // People often paste the whole share text, so pick the link out of it.
  const embedded = /https?:\/\/[^\s<>"]+/i.exec(input)?.[0];
  if (!embedded && /\s/.test(input)) return null;
  try {
    const url = new URL(embedded ?? `https://${input}`);
    return url.hostname.includes('.') ? url : null;
  } catch {
    return null;
  }
}

function hostIs(url: URL, domain: string): boolean {
  return url.hostname === domain || url.hostname.endsWith(`.${domain}`);
}

function findComment(url: URL, decoded: string) {
  const sources: [LinkKind, string | null][] = [
    ['reply', url.searchParams.get('dashReplyUrn')],
    ['reply', url.searchParams.get('replyUrn')],
    ['comment', url.searchParams.get('dashCommentUrn')],
    ['comment', url.searchParams.get('commentUrn')],
    ['comment', decoded],
  ];
  for (const [kind, source] of sources) {
    if (!source) continue;
    const text = decodeFully(source);
    const dash = DASH_COMMENT_URN.exec(text);
    if (dash) return { kind, id: dash[1], postId: dash[2] };
    const plain = COMMENT_URN.exec(text);
    if (plain) return { kind, id: plain[2], postId: plain[1] };
  }
  return null;
}

/** Explains why a genuine LinkedIn link has no usable ID. */
function explainMissingId(path: string, decoded: string): LinkErrorCode {
  if (TRUNCATED_ID.test(decoded)) return 'incomplete';
  if (/^\/pulse\//i.test(path)) return 'article';
  if (/^\/jobs\//i.test(path)) return 'job';
  if (/^\/in\//i.test(path)) return 'profile';
  if (/^\/(company|school|showcase)\//i.test(path)) return 'company';
  if (/^\/(posts|feed\/update)\/./i.test(path)) return 'incomplete';
  return 'no-id';
}

function getAuthor(path: string): string | null {
  return /^\/posts\/([^/_]+)_/i.exec(path)?.[1] ?? null;
}

export function readLink(input: string, now = Date.now()): LinkResult {
  const text = input.trim();
  if (!text) return { ok: false, code: 'empty' };

  const bare = BARE_ID.exec(text);
  const url = bare
    ? new URL(`https://www.linkedin.com/feed/update/urn:li:activity:${bare[1]}/`)
    : toUrl(text);

  if (!url) return { ok: false, code: 'not-a-link' };
  if (hostIs(url, 'lnkd.in')) return { ok: false, code: 'short-link' };
  if (!hostIs(url, 'linkedin.com')) return { ok: false, code: 'not-linkedin' };
  url.protocol = 'https:';

  const path = decodeFully(url.pathname);
  const decoded = path + decodeFully(url.search);
  const comment = findComment(url, decoded);
  const isPostPath = /^\/(posts|pulse|feed)\/|\/shares\//i.test(path);
  const postId =
    POST_ID.exec(path)?.[1] ??
    POST_ID.exec(decoded)?.[1] ??
    (isPostPath ? LEGACY_POST_ID.exec(path)?.[1] : undefined);
  const id = comment?.id ?? postId;

  if (!id) return { ok: false, code: explainMissingId(path, decoded) };

  const publishedAt = decodeId(id);
  if (!isPlausible(publishedAt, now)) return { ok: false, code: 'out-of-range' };

  const postTime = comment ? decodeId(comment.postId) : null;
  return {
    ok: true,
    value: {
      kind: comment?.kind ?? 'post',
      id,
      publishedAt,
      postPublishedAt: postTime !== null && isPlausible(postTime, now) ? postTime : null,
      url: url.href,
      author: getAuthor(path),
    },
  };
}

export const LINK_ERRORS: Record<LinkErrorCode, string> = {
  empty: 'Paste a LinkedIn post or comment link first.',
  'not-a-link': 'That doesn’t look like a link. Copy the post’s link from LinkedIn and paste it here.',
  'not-linkedin': 'That link isn’t from linkedin.com. Paste a link to a LinkedIn post or comment.',
  'short-link':
    'Shortened lnkd.in links hide the post ID. Open it in your browser, then paste the full address.',
  profile: 'That’s a profile, which has no publish time. Open one of their posts and copy its link.',
  company: 'That’s a company page, which has no publish time. Open one of its posts and copy its link.',
  article:
    'Article links don’t contain a post ID. Find the post that shared the article and copy its link instead.',
  job: 'Job listings use a different kind of ID with no time in it. Only posts and comments work here.',
  incomplete: 'Part of this link is missing. Copy it again from the post’s ••• menu.',
  'no-id': 'There’s no post ID in this link. Copy it from the post’s ••• menu, then “Copy link to post”.',
  'out-of-range': 'The ID in this link doesn’t give a real date, so it was probably mistyped. Copy it again.',
};
