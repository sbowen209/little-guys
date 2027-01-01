/**
 * What darkstalkers.pages.dev does, at Cloudflare: it shows the page that is on GitHub Pages, so that the short address is the one you see. A new version of the
 * game only has to go to GitHub Pages, and this stays as it is. To change this file, see docs/darkstalkers/PLAN.md.
 */
const GITHUB = 'https://sbowen209.github.io';
/** Where the game is there. Its pictures and scripts ask for this path here too, and nothing else of that address can be reached. */
const GAME = '/little-guys/darkstalkers/';
/** These have a code in their name that changes with what is in them. */
const isLasting = (path) => path.startsWith(`${GAME}assets/`);
const KEPT = ['content-type', 'etag', 'last-modified'];

export default {
  async fetch(request) {
    const { pathname, origin } = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
    const path = pathname === '/' ? GAME : pathname;
    if (pathname === GAME || !path.startsWith(GAME)) return Response.redirect(`${origin}/`, 302);

    const asks = new Headers();
    for (const name of ['if-none-match', 'if-modified-since']) if (request.headers.has(name)) asks.set(name, request.headers.get(name));
    const found = await fetch(`${GITHUB}${path}`, { method: request.method, headers: asks });
    const headers = new Headers();
    for (const name of KEPT) if (found.headers.has(name)) headers.set(name, found.headers.get(name));
    headers.set('cache-control', !found.ok && found.status !== 304 ? 'no-store' : isLasting(path) ? 'public, max-age=31536000, immutable' : pathname === '/' ? 'no-cache' : 'public, max-age=3600');
    return new Response(found.body, { status: found.status, headers });
  },
};
