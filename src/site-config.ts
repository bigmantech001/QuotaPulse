/** Where the published kit lives: GitHub Pages serves the repo root, so every committed output has a public URL. */
export const SITE_URL = (process.env.QUOTAPULSE_SITE_URL ?? "https://bigmantech001.github.io/QuotaPulse").replace(/\/$/, "");
export const REPO_URL = "https://github.com/bigmantech001/QuotaPulse";
export const SUBMISSION_URL = "https://github.com/hyper-elements/hyper-elements/discussions/408";
export const siteUrl = (path: string) => `${SITE_URL}/${path.replace(/^\//, "")}`;
export const repoFileUrl = (path: string) => `${REPO_URL}/blob/main/${path.replace(/^\//, "")}`;
