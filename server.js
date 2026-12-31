'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = __dirname;

const EXACT_ROUTES = new Map([
  ['/', { file: path.join(ROOT, 'index.html'), mime: 'text/html; charset=utf-8' }],
  ['/index.html', { file: path.join(ROOT, 'index.html'), mime: 'text/html; charset=utf-8' }],
  ['/robots.txt', { file: path.join(ROOT, 'robots.txt'), mime: 'text/plain; charset=utf-8' }],
  ['/config.js', { file: path.join(ROOT, 'config.js'), mime: 'application/javascript; charset=utf-8' }]
]);

const STATIC_DIRS = new Map([
  ['/css/', { dir: 'css', mimes: new Map([['.css', 'text/css; charset=utf-8']]) }],
  ['/js/', { dir: 'js', mimes: new Map([['.js', 'application/javascript; charset=utf-8']]) }],
  ['/lib/', { dir: 'lib', mimes: new Map([['.js', 'application/javascript; charset=utf-8']]) }],
  ['/audio/', { dir: 'audio', mimes: new Map([['.mp3', 'audio/mpeg'], ['.ogg', 'audio/ogg'], ['.m4a', 'audio/mp4']]) }],
  ['/images/', { dir: 'images', mimes: new Map([['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'], ['.svg', 'image/svg+xml']]) }]
]);

function isWithinDir(baseDir, targetPath) {
  const rel = path.relative(baseDir, targetPath);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

function resolveStaticRoute(rawUrl, options) {
  const opts = options || {};
  const rootDir = opts.rootDir ? path.resolve(opts.rootDir) : ROOT;
  const rawPath = String(rawUrl || '/').split('?')[0];

  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return { status: 400 };
  }

  if (decoded.includes('\0') || decoded.includes('\\')) {
    return { status: 404 };
  }

  if (EXACT_ROUTES.has(decoded)) {
    const exact = EXACT_ROUTES.get(decoded);
    const rel = path.relative(ROOT, exact.file);
    return { status: 200, file: path.join(rootDir, rel), mime: exact.mime };
  }

  for (const [prefix, entry] of STATIC_DIRS.entries()) {
    if (decoded.startsWith(prefix)) {
      const subPath = decoded.slice(prefix.length);
      if (!subPath || subPath.endsWith('/')) return { status: 404 };
      const ext = path.extname(subPath).toLowerCase();
      const mime = entry.mimes.get(ext);
      if (!mime) return { status: 404 };

      const baseDir = path.resolve(rootDir, entry.dir);
      const resolved = path.resolve(baseDir, subPath);
      if (!isWithinDir(baseDir, resolved)) {
        return { status: 404 };
      }
      return { status: 200, file: resolved, mime, baseDir };
    }
  }

  return { status: 404 };
}

function createServer(options) {
  return http.createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const match = resolveStaticRoute(request.url, options);
    if (match.status !== 200) {
      response.writeHead(match.status).end();
      return;
    }

    let handle = null;
    try {
      let targetFile = match.file;
      if (match.baseDir) {
        const [canonicalBaseDir, canonicalFile] = await Promise.all([
          fs.realpath(match.baseDir),
          fs.realpath(match.file)
        ]);
        if (!isWithinDir(canonicalBaseDir, canonicalFile)) {
          response.writeHead(404).end();
          return;
        }
        targetFile = canonicalFile;
      }

      handle = await fs.open(targetFile, 'r');
      const stat = await handle.stat();
      if (!stat.isFile()) {
        await handle.close();
        handle = null;
        response.writeHead(404).end();
        return;
      }

      const headers = {
        'Content-Type': match.mime,
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow'
      };

      if (request.method === 'HEAD') {
        await handle.close();
        handle = null;
        response.writeHead(200, headers).end();
        return;
      }

      if (response.destroyed) {
        await handle.close();
        handle = null;
        return;
      }

      const stream = handle.createReadStream();
      handle = null;
      response.once('close', () => {
        if (!stream.destroyed) stream.destroy();
      });
      stream.once('error', error => {
        console.error(error.message);
        if (!response.destroyed) response.destroy(error);
      });
      response.writeHead(200, headers);
      stream.pipe(response);
    } catch (error) {
      if (handle) {
        await handle.close().catch(() => {});
      }
      if (error && (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'EISDIR')) {
        response.writeHead(404).end();
        return;
      }
      console.error(error.message);
      if (!response.headersSent) {
        response.writeHead(500).end('Cannot load resource');
      } else if (!response.destroyed) {
        response.destroy(error);
      }
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8766);
  const host = '127.0.0.1';
  const server = createServer();
  server.on('error', error => {
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log('Happy New Year 2027 — http://' + host + ':' + server.address().port);
  });
}

module.exports = { createServer, resolveStaticRoute };
