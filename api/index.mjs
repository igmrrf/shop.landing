import { Readable } from 'node:stream';

import server from '../dist/server/server.js';

/**
 * Adapts the TanStack Start fetch handler (`dist/server/server.js`) to the
 * Node request/response pair that Vercel's Node runtime hands us.
 */
export default async function handler(req, res) {
  try {
    const proto = req.headers['x-forwarded-proto'] ?? 'https';
    const host = req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost';
    const url = new URL(req.url ?? '/', `${proto}://${host}`);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const entry of value) headers.append(key, entry);
      } else {
        headers.set(key, value);
      }
    }

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const request = new Request(url, {
      method: req.method,
      headers,
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? 'half' : undefined,
    });

    const response = await server.fetch(request);

    res.statusCode = response.status;
    const setCookie = response.headers.getSetCookie?.() ?? [];
    for (const [key, value] of response.headers) {
      if (key.toLowerCase() === 'set-cookie') continue;
      res.setHeader(key, value);
    }
    if (setCookie.length > 0) res.setHeader('set-cookie', setCookie);

    if (!response.body) {
      res.end();
      return;
    }
    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    console.error('SSR handler failed', error);
    if (!res.headersSent) res.statusCode = 500;
    res.end('Internal Server Error');
  }
}
