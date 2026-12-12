import { describe, expect, it } from 'vitest';
import sitemap from '../../public/sitemap.xml?raw';
import llms from '../../public/llms.txt?raw';


describe('public search files', () => {
  it('keeps sign-in and signed-in pages out of the sitemap', () => {
    for (const path of ['/dashboard', '/journal', '/auth']) {
      expect(sitemap).not.toContain(`https://skategoals.com${path}</loc>`);
    }
  });

  it('does not advertise signed-in pages or a public journal preview to AI assistants', () => {
    expect(llms).not.toMatch(/\/journal|\/dashboard|\/auth|\/feedback/);
    expect(llms).not.toMatch(/social network/i);
  });
});
