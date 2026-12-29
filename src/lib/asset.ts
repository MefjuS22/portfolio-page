/** Resolves a file in public/ against the Vite base (/portfolio-page/ on GitHub Pages). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
