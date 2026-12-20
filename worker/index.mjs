import {guestbook} from './guestbook.mjs';
import {visits} from './visits.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    if (pathname === '/api/guestbook') return guestbook(request, env);
    if (pathname === '/api/visits') return visits(request, env);
    return env.ASSETS.fetch(request);
  }
};
