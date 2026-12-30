import { describe, expect, it } from 'vitest';
import { personalDataBlob } from './gdprDownload';

describe('personalDataBlob', () => {
  it('includes optional training nerves and preserves unrated jumps in the download', async () => {
    const data = { training_sessions: [{ nerves: 6 }, { nerves: null }], jump_attempts: [{ quality: null, landed: true }] };
    expect(JSON.parse(await personalDataBlob(data).text())).toEqual(data);
  });
  it('creates readable JSON with the personal data inside', async () => {
    const blob = personalDataBlob({ profile: { name: 'Ани' }, goals: [{ title: 'Чиста програма' }] });
    expect(blob.type).toBe('application/json;charset=utf-8');
    expect(JSON.parse(await blob.text())).toEqual({ profile: { name: 'Ани' }, goals: [{ title: 'Чиста програма' }] });
  });
});
