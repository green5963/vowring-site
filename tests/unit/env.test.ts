import { describe, expect, it } from 'vitest';
import { resolveDeployEnv } from '../../src/config/env';
import { buildHeaders } from '../../src/integrations/cloudflare-pages';
import { PRODUCTION_URL } from '../../src/config/site';

const LAUNCHED = true;
const NOT_LAUNCHED = false;

describe('resolveDeployEnv', () => {
  it('Cloudflare Pages, production branch, launched: production and indexable', () => {
    const env = resolveDeployEnv({ CF_PAGES: '1', CF_PAGES_BRANCH: 'main' }, LAUNCHED);
    expect(env).toEqual({ name: 'production', siteUrl: PRODUCTION_URL, indexable: true });
  });

  it('production before launch is not indexable', () => {
    expect(resolveDeployEnv({ CF_PAGES: '1', CF_PAGES_BRANCH: 'main' }, NOT_LAUNCHED).indexable).toBe(false);
  });

  it('Cloudflare Pages, any other branch: preview on its own deployment URL, never indexable', () => {
    const env = resolveDeployEnv(
      { CF_PAGES: '1', CF_PAGES_BRANCH: 'feat/eng-x', CF_PAGES_URL: 'https://abc123.vowring-site.pages.dev' },
      LAUNCHED,
    );
    expect(env).toEqual({ name: 'preview', siteUrl: 'https://abc123.vowring-site.pages.dev', indexable: false });
  });

  it('SITE_ENV cannot turn a Cloudflare preview into production', () => {
    const env = resolveDeployEnv({ CF_PAGES: '1', CF_PAGES_BRANCH: 'feat/eng-x', SITE_ENV: 'production' }, LAUNCHED);
    expect(env.name).toBe('preview');
    expect(env.indexable).toBe(false);
  });

  it('SITE_ENV=launch has no effect on Cloudflare: not on a preview, not on production before launch', () => {
    const preview = resolveDeployEnv({ CF_PAGES: '1', CF_PAGES_BRANCH: 'feat/eng-x', SITE_ENV: 'launch' }, LAUNCHED);
    expect(preview.name).toBe('preview');
    expect(preview.indexable).toBe(false);
    const production = resolveDeployEnv({ CF_PAGES: '1', CF_PAGES_BRANCH: 'main', SITE_ENV: 'launch' }, NOT_LAUNCHED);
    expect(production.indexable).toBe(false);
  });

  it('a missing branch name on Cloudflare is treated as preview', () => {
    expect(resolveDeployEnv({ CF_PAGES: '1' }, LAUNCHED).indexable).toBe(false);
  });

  it('outside Cloudflare the default is local and not indexable', () => {
    expect(resolveDeployEnv({}, LAUNCHED)).toEqual({ name: 'local', siteUrl: 'http://localhost:4321', indexable: false });
  });

  it('launch: the canonical origin is the custom domain, not pages.dev', () => {
    expect(PRODUCTION_URL).toBe('https://www.vowringai.com');
  });

  it('outside Cloudflare SITE_ENV selects the variant; SITE_URL sets the origin without a trailing slash', () => {
    const env = resolveDeployEnv({ SITE_ENV: 'production', SITE_URL: 'https://www.example.com/' }, LAUNCHED);
    expect(env).toEqual({ name: 'production', siteUrl: 'https://www.example.com', indexable: true });
    expect(resolveDeployEnv({ SITE_ENV: 'preview' }, LAUNCHED).indexable).toBe(false);
  });

  it('outside Cloudflare SITE_ENV=production follows the launch switch; SITE_ENV=launch is indexable before launch', () => {
    expect(resolveDeployEnv({ SITE_ENV: 'production' }, NOT_LAUNCHED).indexable).toBe(false);
    expect(resolveDeployEnv({ SITE_ENV: 'launch' }, NOT_LAUNCHED)).toEqual({
      name: 'production',
      siteUrl: PRODUCTION_URL,
      indexable: true,
    });
  });
});

describe('buildHeaders', () => {
  const globalBlock = (headers: string) => headers.split('\n\n').find((b) => b.startsWith('/*\n')) ?? '';

  it('non-indexable build: every response is noindex', () => {
    const headers = buildHeaders({ name: 'preview', siteUrl: 'https://abc.vowring-site.pages.dev', indexable: false });
    expect(globalBlock(headers)).toContain('X-Robots-Tag: noindex, nofollow');
  });

  it('indexable build on pages.dev: canonical host is clean, deployment hosts are noindex', () => {
    const headers = buildHeaders({ name: 'production', siteUrl: 'https://vowring-site.pages.dev', indexable: true });
    expect(globalBlock(headers)).not.toContain('X-Robots-Tag');
    expect(headers).toContain('https://:deployment.vowring-site.pages.dev/*\n  X-Robots-Tag: noindex, nofollow');
    expect(headers).not.toContain('https://vowring-site.pages.dev/*');
  });

  it('indexable build on a custom domain: the bare pages.dev host is noindex too', () => {
    const headers = buildHeaders({ name: 'production', siteUrl: 'https://www.example.com', indexable: true });
    expect(headers).toContain('https://vowring-site.pages.dev/*\n  X-Robots-Tag: noindex, nofollow');
    expect(globalBlock(headers)).not.toContain('X-Robots-Tag');
  });

  it('always sets the baseline security headers and long-term caching for fingerprinted assets', () => {
    const headers = buildHeaders({ name: 'local', siteUrl: 'http://localhost:4321', indexable: false });
    expect(globalBlock(headers)).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
  });
});
