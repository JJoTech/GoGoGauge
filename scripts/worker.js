// Runs only for addresses with no file: answers robots.txt and sends other spellings, such as /gogogauge, to the site.
import brand from '../app/brand.json';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n');
    if (pathname.startsWith(`${brand.path}/`)) return env.ASSETS.fetch(request);
    const app = /^\/gogogauge\/app(\/|$)/i.test(pathname);
    return Response.redirect(`${brand.site}${brand.path}/${app ? 'app/' : ''}`, 302);
  },
};
