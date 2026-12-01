import { describe, expect, it } from 'vitest';
import { replyText, splitMentions } from '@/entities/post/model/mentions';

describe('mentions', () => {
  it('finds nicknames but not parts of an email', () => {
    expect(splitMentions('@Ada_1 write to bob@mail.com')).toEqual([
      { kind: 'mention', nickname: 'ada_1' },
      { kind: 'text', value: ' write to bob@mail.com' },
    ]);
    expect(splitMentions('no one')).toEqual([
      { kind: 'text', value: 'no one' },
    ]);
  });

  it('starts a reply with the nickname and replaces the previous one', () => {
    expect(replyText('', 'ada')).toBe('@ada ');
    expect(replyText('@bohdan nice', 'ada')).toBe('@ada nice');
  });
});
