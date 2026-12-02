import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { LOCALES, LOCALE_COOKIE } from '../../src/config/site';

/**
 * Runs the inline script of LocaleSuggest.astro against a minimal fake DOM to pin down which
 * language, if any, is offered and what gets remembered. Rendering in a real browser is covered
 * by acceptance testing.
 */
const source = readFileSync(join(import.meta.dirname, '../../src/components/LocaleSuggest.astro'), 'utf8');
const script = /<script is:inline>([\s\S]*?)<\/script>/.exec(source)?.[1] ?? '';

interface Scenario {
  current: string;
  /** Cookies already present, e.g. `vowring_locale=th`. */
  cookies?: string[];
  languages: string[];
  protocol?: string;
}

function run({ current, cookies = [], languages, protocol = 'https:' }: Scenario) {
  class FakeElement {
    constructor(private readonly attrs: Record<string, string>) {}
    closest(selector: string) {
      const name = /^\[([\w-]+)\]$/.exec(selector)?.[1] ?? '';
      return name in this.attrs ? this : null;
    }
    getAttribute(name: string) {
      return this.attrs[name] ?? null;
    }
  }
  const offers = new Map(LOCALES.filter((l) => l !== current).map((l) => [l as string, { hidden: true }]));
  const boxAttrs: Record<string, string> = { 'data-current': current, 'data-cookie': LOCALE_COOKIE };
  const box = {
    hidden: true,
    getAttribute: (name: string) => boxAttrs[name] ?? null,
    querySelector: (selector: string) => offers.get(/data-offer="([^"]*)"/.exec(selector)?.[1] ?? '') ?? null,
  };
  const jar = new Map(cookies.map((c) => c.split('=') as [string, string]));
  const written: string[] = [];
  const classes = new Set<string>();
  const listeners: Array<(event: { target: unknown }) => void> = [];
  runInNewContext(script, {
    Element: FakeElement,
    location: { protocol },
    navigator: { languages },
    document: {
      documentElement: {
        classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) },
      },
      getElementById: () => box,
      addEventListener: (_type: string, listener: (event: { target: unknown }) => void) => listeners.push(listener),
      get cookie() {
        return [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
      },
      set cookie(value: string) {
        written.push(value);
        const [name = '', val = ''] = (value.split(';')[0] ?? '').split('=');
        jar.set(name, val);
      },
    },
  });
  return {
    shown: () => (box.hidden ? [] : [...offers].filter(([, el]) => !el.hidden).map(([l]) => l)),
    click: (attrs: Record<string, string>) => listeners.forEach((fn) => fn({ target: new FakeElement(attrs) })),
    remembered: () => jar.get(LOCALE_COOKIE),
    hasSuggest: () => classes.has('has-suggest'),
    written,
  };
}

describe('LocaleSuggest inline script', () => {
  it('is present in the component', () => {
    expect(script).toContain('data-offer');
  });

  it('offers the browser language when it differs from the page language', () => {
    expect(run({ current: 'en', languages: ['th-TH', 'en'] }).shown()).toEqual(['th']);
    expect(run({ current: 'id', languages: ['vi'] }).shown()).toEqual(['vi']);
  });

  it('stays hidden when the browser already prefers the page language', () => {
    expect(run({ current: 'en', languages: ['en-US', 'th'] }).shown()).toEqual([]);
    expect(run({ current: 'th', languages: ['th'] }).shown()).toEqual([]);
  });

  it('skips unsupported or malformed languages and uses the next supported one', () => {
    expect(run({ current: 'en', languages: ['fr', 'vi-VN'] }).shown()).toEqual(['vi']);
    expect(run({ current: 'en', languages: ['fr', 'de'] }).shown()).toEqual([]);
    expect(run({ current: 'en', languages: ['"]', ''] }).shown()).toEqual([]);
  });

  it('a remembered choice wins over the browser language', () => {
    expect(run({ current: 'en', cookies: ['other=1', `${LOCALE_COOKIE}=id`], languages: ['th'] }).shown()).toEqual(['id']);
    expect(run({ current: 'en', cookies: [`${LOCALE_COOKIE}=en`], languages: ['th'] }).shown()).toEqual([]);
  });

  it('ignores a tampered cookie value', () => {
    expect(run({ current: 'en', cookies: [`${LOCALE_COOKIE}="]<x>`], languages: ['en'] }).shown()).toEqual([]);
  });

  it('stores nothing until the visitor chooses', () => {
    expect(run({ current: 'en', languages: ['th'] }).written).toEqual([]);
  });

  it('remembers a language picked from the switcher or the banner, for one year, site-wide', () => {
    const page = run({ current: 'en', languages: ['en'] });
    page.click({ 'data-set-locale': 'vi' });
    expect(page.remembered()).toBe('vi');
    expect(page.written).toEqual([`${LOCALE_COOKIE}=vi; Path=/; Max-Age=31536000; SameSite=Lax; Secure`]);
  });

  it('omits Secure on plain http so local development works', () => {
    const page = run({ current: 'en', languages: ['en'], protocol: 'http:' });
    page.click({ 'data-set-locale': 'th' });
    expect(page.written[0]).not.toContain('Secure');
  });

  it('dismissing hides the banner and remembers the current language', () => {
    const page = run({ current: 'en', languages: ['th'] });
    expect(page.shown()).toEqual(['th']);
    page.click({ 'data-dismiss': '' });
    expect(page.shown()).toEqual([]);
    expect(page.remembered()).toBe('en');
  });

  it('marks <html> with has-suggest exactly while the row shows, so the first screen can make room', () => {
    expect(run({ current: 'en', languages: ['th'] }).hasSuggest()).toBe(true);
    expect(run({ current: 'en', languages: ['en'] }).hasSuggest()).toBe(false);
    expect(run({ current: 'en', languages: ['fr'] }).hasSuggest()).toBe(false);
    const page = run({ current: 'en', languages: ['th'] });
    page.click({ 'data-dismiss': '' });
    expect(page.hasSuggest()).toBe(false);
  });
});
