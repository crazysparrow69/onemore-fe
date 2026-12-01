const MENTION = /(?<![a-z0-9_@.])@([a-z0-9_]{3,20})(?![a-z0-9_])/gi;
const LEADING_MENTION = /^@[a-z0-9_]{3,20}\s+/i;

export type TextPart =
  { kind: 'text'; value: string } | { kind: 'mention'; nickname: string };

export function splitMentions(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;
  for (const match of text.matchAll(MENTION)) {
    if (match.index > end) {
      parts.push({ kind: 'text', value: text.slice(end, match.index) });
    }
    parts.push({ kind: 'mention', nickname: String(match[1]).toLowerCase() });
    end = match.index + match[0].length;
  }
  if (end < text.length) {
    parts.push({ kind: 'text', value: text.slice(end) });
  }
  return parts;
}

export function replyText(current: string, nickname: string): string {
  return `@${nickname} ${current.replace(LEADING_MENTION, '')}`;
}
