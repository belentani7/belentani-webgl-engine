import { createServer } from 'node:http';
import { createRouter, createLimiter, createStaticHandler, HttpError, json, readBody } from './http.js';
import { verifyToken } from './auth.js';

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export function securityHeaders(extra = {}) {
  return {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'content-security-policy': CSP,
    ...extra,
  };
}

/**
 * Crea la app HTTP.
 * @param {object} opts
 * @param {import('node:sqlite').DatabaseSync} opts.db
 * @param {string} opts.secret clave HMAC para tokens
 * @param {string} [opts.staticDir]
 * @param {(ctx:object)=>Promise<any>|any} [opts.before] hook por peticion (p.ej. cargar usuario)
 */
export function createApp({ db, secret, staticDir, before, limiter, cors = false, maxBody = 1_000_000 }) {
  const router = createRouter();
  const allow = limiter || createLimiter({ max: 600, windowMs: 60_000 });
  const serveStatic = staticDir ? createStaticHandler(staticDir) : null;
  const hooks = before ? [before] : [];

  const server = createServer(async (req, res) => {
    const started = Date.now();
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      res.writeHead(400).end('bad request');
      return;
    }
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
    const extraHeaders = { ...securityHeaders(), ...(cors ? { 'access-control-allow-origin': cors } : {}) };

    if (cors && req.method === 'OPTIONS') {
      res.writeHead(204, { ...extraHeaders, 'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE', 'access-control-allow-headers': 'content-type,authorization' });
      res.end();
      return;
    }

    const finish = (status, payload) => {
      for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
      res.setHeader('x-response-time-ms', String(Date.now() - started));
      if (payload === undefined) {
        res.writeHead(status);
        res.end();
        return;
      }
      json(res, status, payload);
    };

    try {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
      const claims = token ? verifyToken(token, secret) : null;

      if (url.pathname.startsWith('/api/')) {
        if (!allow(`${ip}:${req.method}:${url.pathname}`)) {
          finish(429, { error: 'rate_limited' });
          return;
        }
        const matched = router.match(req.method, url.pathname);
        if (!matched) {
          finish(404, { error: 'not_found', path: url.pathname });
          return;
        }
        const body = req.method === 'GET' || req.method === 'DELETE' ? {} : await readBody(req, maxBody);
        const ctx = {
          req, res, url, db, secret,
          params: matched.params,
          query: Object.fromEntries(url.searchParams),
          body,
          claims,
          user: null,
          ip,
          json: (status, payload) => finish(status, payload),
          header: (k, v) => res.setHeader(k, v),
        };
        for (const hook of hooks) await hook(ctx);
        const result = await matched.handler(ctx);
        if (res.writableEnded) return;
        if (result === undefined) finish(204, undefined);
        else if (typeof result === 'object' && result !== null && Number.isInteger(result.__status)) {
          const { __status, ...rest } = result;
          finish(__status, rest);
        } else finish(200, result);
        return;
      }

      if (serveStatic && serveStatic(req, res, url.pathname)) return;

      res.writeHead(404, extraHeaders).end('not found');
    } catch (err) {
      const status = err instanceof HttpError ? err.status : Number(err?.status) || 500;
      if (status >= 500 && process.env.DEBUG !== '0') console.error('[error]', req.method, url.pathname, err?.stack || err);
      if (res.writableEnded) return;
      const message = status >= 500 ? 'internal_error' : (err?.message || 'error');
      finish(status, { error: message, details: err?.details });
    }
  });

  return { server, router, allow, hooks };
}
