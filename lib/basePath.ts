// Deployment subpath (e.g. "/PRG-AI-Recruitment" on GitHub Pages).
// Empty on Netlify/root deployments, so behaviour there is unchanged.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => `${BASE_PATH}${path}`;
