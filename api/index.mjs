import app from '../backend/src/app.js';

export default function handler(req, res) {
  const parsedUrl = new URL(req.url, 'http://localhost');
  const rewrittenRoute = parsedUrl.searchParams.get('route');

  if (rewrittenRoute !== null) {
    parsedUrl.searchParams.delete('route');
    const qs = parsedUrl.searchParams.toString();
    req.url = `/api/${rewrittenRoute.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  } else if (!req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }

  return app(req, res);
}
