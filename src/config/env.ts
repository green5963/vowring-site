import { INDEXING_ENABLED, PRODUCTION_BRANCH, PRODUCTION_URL } from './site';

export type DeployEnvName = 'production' | 'preview' | 'local';

export interface DeployEnv {
  name: DeployEnvName;
  /** Origin used for canonical, hreflang and sitemap URLs. No trailing slash. */
  siteUrl: string;
  /** True only for a production build of a launched site. Everything else ships noindex. */
  indexable: boolean;
}

type EnvVars = Record<string, string | undefined>;

const trimSlash = (url: string) => url.replace(/\/+$/, '');

/**
 * Decides which environment a build is for. Fails closed: a build is indexable only when it is
 * provably production and the site has been launched (`INDEXING_ENABLED`).
 *
 * - On Cloudflare Pages (CF_PAGES=1) the git branch decides and nothing can override it:
 *   the production branch is production, every other branch is a preview.
 * - Elsewhere (laptop, CI) the build is `local` unless SITE_ENV=production|preview is set,
 *   which exists so CI can exercise both variants.
 */
export function resolveDeployEnv(env: EnvVars, launched: boolean = INDEXING_ENABLED): DeployEnv {
  if (env.CF_PAGES === '1') {
    if (env.CF_PAGES_BRANCH === PRODUCTION_BRANCH) {
      return { name: 'production', siteUrl: trimSlash(env.SITE_URL || PRODUCTION_URL), indexable: launched };
    }
    return { name: 'preview', siteUrl: trimSlash(env.CF_PAGES_URL || PRODUCTION_URL), indexable: false };
  }
  if (env.SITE_ENV === 'production') {
    return { name: 'production', siteUrl: trimSlash(env.SITE_URL || PRODUCTION_URL), indexable: launched };
  }
  if (env.SITE_ENV === 'preview') {
    return { name: 'preview', siteUrl: trimSlash(env.SITE_URL || PRODUCTION_URL), indexable: false };
  }
  return { name: 'local', siteUrl: trimSlash(env.SITE_URL || 'http://localhost:4321'), indexable: false };
}

/** Environment of the current build. Evaluated in Node at build time, never in the browser. */
export const deployEnv: DeployEnv = resolveDeployEnv(process.env);
