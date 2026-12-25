export type Platform = 'linkedin' | 'twitter' | 'facebook' | 'instagram';
export type OutputFormat = 'plain' | 'markdown' | 'html';

export interface FormatOptions {
  platform: Platform;
  output: OutputFormat;
  splitSentences: boolean;
  hashtags: string[];
  signature: string;
}

export interface FormattedPost {
  text: string;
  characters: number;
  words: number;
  limit: number;
  /** Characters past the platform's limit, or 0. The text itself is never cut. */
  over: number;
}

export const PLATFORMS: Record<Platform, { label: string; limit: number }> = {
  linkedin: { label: 'LinkedIn', limit: 3000 },
  twitter: { label: 'X', limit: 280 },
  facebook: { label: 'Facebook', limit: 63206 },
  instagram: { label: 'Instagram', limit: 2200 },
};

export const DEFAULT_OPTIONS: FormatOptions = {
  platform: 'linkedin',
  output: 'plain',
  splitSentences: false,
  hashtags: [],
  signature: '',
};

const LINK = /https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g;

/** Trims stray spaces and blank lines while keeping the writer's own line breaks. */
function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/^[-*•] /gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Starts a new paragraph after each sentence, leaving lists alone. */
function splitSentences(text: string): string {
  return text
    .split('\n')
    .map((line) =>
      line.startsWith('• ') ? line : line.replace(/([a-z0-9)”"'][.!?]) (?=[“"'(]?\p{Lu})/gu, '$1\n\n'),
    )
    .join('\n');
}

function toMarkdown(text: string): string {
  return text.replace(/^• /gm, '- ').replace(LINK, '<$&>');
}

function toHtml(text: string): string {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return escaped
    .split('\n\n')
    .map((block) => {
      const html: string[] = [];
      let lines: string[] = [];
      let items: string[] = [];
      const flush = () => {
        if (lines.length) html.push(`<p>${lines.join('<br>')}</p>`);
        if (items.length) html.push(`<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`);
        lines = [];
        items = [];
      };
      for (const line of block.split('\n')) {
        const isItem = line.startsWith('• ');
        if (isItem ? lines.length : items.length) flush();
        if (isItem) items.push(line.slice(2));
        else lines.push(line);
      }
      flush();
      return html.join('\n');
    })
    .join('\n')
    .replace(LINK, '<a href="$&">$&</a>');
}

/** Turns "#career, job search" into ["#career", "#jobsearch"]. */
export function parseHashtags(input: string): string[] {
  const tags = input
    .split(/[,#\n]/)
    .map((tag) => tag.replace(/[^\p{L}\p{N}_]/gu, ''))
    .filter(Boolean)
    .map((tag) => `#${tag}`);
  return [...new Set(tags)];
}

export function formatPost(input: string, options: FormatOptions): FormattedPost {
  const { limit } = PLATFORMS[options.platform];
  const body = tidy(input);
  if (!body) return { text: '', characters: 0, words: 0, limit, over: 0 };

  const present = new Set(body.toLowerCase().match(/#[\p{L}\p{N}_]+/gu));
  const hashtags = options.hashtags.filter((tag) => !present.has(tag.toLowerCase()));
  const plain = [
    options.splitSentences ? splitSentences(body) : body,
    hashtags.join(' '),
    options.signature.trim(),
  ].filter(Boolean).join('\n\n');

  const text = options.output === 'html' ? toHtml(plain) : options.output === 'markdown' ? toMarkdown(plain) : plain;
  // Limits apply to what readers see, so markup doesn't count towards them.
  const characters = plain.length;
  return {
    text,
    characters,
    words: plain.split(/\s+/).length,
    limit,
    over: Math.max(0, characters - limit),
  };
}
