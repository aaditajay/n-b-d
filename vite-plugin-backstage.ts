import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
const MAX_BODY_BYTES = 18 * 1024 * 1024; // 18 MB upload cap

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function sanitizeFilename(raw: string): string {
  const base = path.basename(raw).replace(/[^a-zA-Z0-9._\- ]/g, '_').trim();
  if (!base || base === '.' || base === '..') return `upload-${Date.now()}.jpg`;
  return base;
}

function scanAssetsFolder(rootDir: string, folder: 'images' | 'BG') {
  const dir = path.join(rootDir, 'public', folder);
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .filter((entry) => IMAGE_EXTS.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => {
      const fullPath = path.join(dir, entry.name);
      const stat = fs.statSync(fullPath);
      return {
        filename: entry.name,
        src: `/${folder}/${encodeURIComponent(entry.name)}`,
        folder,
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => a.filename.localeCompare(b.filename));
}

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function mirrorToDistIfPresent(rootDir: string, relPath: string, data: string | Buffer) {
  const distPath = path.join(rootDir, 'dist', relPath);
  const distRoot = path.join(rootDir, 'dist');
  if (fs.existsSync(distRoot)) {
    ensureDir(path.dirname(distPath));
    fs.writeFileSync(distPath, data);
  }
}

function attachMiddleware(middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void }, rootDir: string) {
  const contentDir = path.join(rootDir, 'public', 'content');
  const publishedPath = path.join(contentDir, 'site-content.json');
  const draftPath = path.join(contentDir, 'draft-content.json');

  middlewares.use(async (req, res, next) => {
    const rawUrl = req.url ?? '';
    const urlPath = rawUrl.split('?')[0];

    if (!urlPath.startsWith('/api/')) {
      next();
      return;
    }

    try {
      // GET /api/content — returns published & draft JSON + storage flag
      if (req.method === 'GET' && urlPath === '/api/content') {
        const published = fs.existsSync(publishedPath)
          ? JSON.parse(fs.readFileSync(publishedPath, 'utf8'))
          : null;
        const draft = fs.existsSync(draftPath)
          ? JSON.parse(fs.readFileSync(draftPath, 'utf8'))
          : null;
        sendJson(res, 200, { mode: 'file', published, draft });
        return;
      }

      // POST /api/content/draft — persist working draft to disk
      if (req.method === 'POST' && urlPath === '/api/content/draft') {
        const body = (await readJsonBody(req)) as { content?: unknown };
        if (!body || typeof body.content !== 'object' || body.content === null) {
          sendJson(res, 400, { error: 'Invalid content payload' });
          return;
        }
        ensureDir(contentDir);
        const serialized = JSON.stringify(body.content, null, 2);
        fs.writeFileSync(draftPath, serialized, 'utf8');
        sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
        return;
      }

      // POST /api/content/publish — write published content JSON (and mirror to dist/)
      if (req.method === 'POST' && urlPath === '/api/content/publish') {
        const body = (await readJsonBody(req)) as { content?: Record<string, unknown> };
        if (!body || typeof body.content !== 'object' || body.content === null) {
          sendJson(res, 400, { error: 'Invalid content payload' });
          return;
        }
        const stamp = new Date().toISOString();
        const payload = { ...body.content, updatedAt: stamp };
        ensureDir(contentDir);
        const serialized = JSON.stringify(payload, null, 2);
        fs.writeFileSync(publishedPath, serialized, 'utf8');
        mirrorToDistIfPresent(rootDir, path.join('content', 'site-content.json'), serialized);
        // Clear draft once published
        if (fs.existsSync(draftPath)) {
          fs.unlinkSync(draftPath);
        }
        sendJson(res, 200, { ok: true, publishedAt: stamp, content: payload });
        return;
      }

      // DELETE /api/content/draft — discard saved draft file
      if (req.method === 'DELETE' && urlPath === '/api/content/draft') {
        if (fs.existsSync(draftPath)) {
          fs.unlinkSync(draftPath);
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      // GET /api/assets — scan actual public/images and public/BG folders
      if (req.method === 'GET' && urlPath === '/api/assets') {
        const assets = [
          ...scanAssetsFolder(rootDir, 'images'),
          ...scanAssetsFolder(rootDir, 'BG'),
        ];
        sendJson(res, 200, { assets });
        return;
      }

      // POST /api/assets/upload — save uploaded image into public/images or public/BG
      if (req.method === 'POST' && urlPath === '/api/assets/upload') {
        const body = (await readJsonBody(req)) as {
          filename?: string;
          dataUrl?: string;
          folder?: 'images' | 'BG';
        };
        if (!body.filename || !body.dataUrl) {
          sendJson(res, 400, { error: 'Missing filename or image data' });
          return;
        }
        const folder: 'images' | 'BG' = body.folder === 'BG' ? 'BG' : 'images';
        const match = /^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/.exec(body.dataUrl);
        if (!match) {
          sendJson(res, 400, { error: 'Only image data URLs are supported' });
          return;
        }

        let safeName = sanitizeFilename(body.filename);
        const ext = path.extname(safeName).toLowerCase();
        if (!IMAGE_EXTS.has(ext)) {
          sendJson(res, 400, { error: `Unsupported image extension: ${ext}` });
          return;
        }

        const targetDir = path.join(rootDir, 'public', folder);
        ensureDir(targetDir);

        // Avoid overwriting existing original files
        let finalName = safeName;
        const baseWithoutExt = safeName.slice(0, -ext.length);
        let counter = 1;
        while (fs.existsSync(path.join(targetDir, finalName))) {
          finalName = `${baseWithoutExt}-${counter}${ext}`;
          counter++;
        }

        const buffer = Buffer.from(match[1], 'base64');
        fs.writeFileSync(path.join(targetDir, finalName), buffer);
        mirrorToDistIfPresent(rootDir, path.join(folder, finalName), buffer);

        const asset = {
          filename: finalName,
          src: `/${folder}/${encodeURIComponent(finalName)}`,
          folder,
          sizeBytes: buffer.length,
          modifiedAt: new Date().toISOString(),
        };
        sendJson(res, 200, { ok: true, asset });
        return;
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal server error';
      sendJson(res, 500, { error: msg });
    }
  });
}

export function backstagePlugin(): Plugin {
  return {
    name: 'vite-plugin-backstage-cms',
    configureServer(server) {
      attachMiddleware(server.middlewares, server.config.root);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares, server.config.root);
    },
  };
}
