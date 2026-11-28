// The docs host starts at the docs, the main host at the landing page.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" && url.hostname.startsWith("docs.")) {
      return Response.redirect(`${url.origin}/intro/`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
