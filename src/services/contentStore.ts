import { DEFAULT_CONTENT } from '../data/defaultContent';
import { PHOTOS, REVEAL_BACKGROUND } from '../data/assets';
import type { AssetFileInfo, SiteContent } from '../types/content';

const LS_PUBLISHED_KEY = 'backstage_published_content_v1';
const LS_DRAFT_KEY = 'backstage_draft_content_v1';

export type StorageMode = 'file' | 'browser';

function readLocalJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function removeLocal(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

function fallbackAssetsList(): AssetFileInfo[] {
  return [
    ...Object.values(PHOTOS).map((p) => ({
      filename: decodeURIComponent(p.src.split('/').pop() ?? p.src),
      src: p.src,
      folder: 'images' as const,
      sizeBytes: 0,
      modifiedAt: '',
    })),
    {
      filename: 'reveal-macbook-web.jpg',
      src: REVEAL_BACKGROUND.src,
      folder: 'BG' as const,
      sizeBytes: 0,
      modifiedAt: '',
    },
    {
      filename: 'MacBook Pro 16_ - 1.png',
      src: '/BG/MacBook%20Pro%2016_%20-%201.png',
      folder: 'BG' as const,
      sizeBytes: 0,
      modifiedAt: '',
    },
  ];
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') ?? '';
  return res.ok && ct.includes('application/json');
}

/**
 * Loads live content for the public birthday experience.
 * If `?preview=draft` is present, loads the latest draft so full-page preview works!
 */
export async function loadPublicContent(previewDraft = false): Promise<SiteContent> {
  if (previewDraft) {
    // Try disk-backed draft API first
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (isJsonResponse(res)) {
        const data = (await res.json()) as {
          draft?: SiteContent | null;
          published?: SiteContent | null;
        };
        if (data.draft) return data.draft;
        if (data.published) return data.published;
      }
    } catch {
      // Fall through to local draft
    }
    const localDraft = readLocalJson<SiteContent>(LS_DRAFT_KEY);
    if (localDraft) return localDraft;
  }

  // Primary cross-device source of truth: static JSON in public/content/
  try {
    const res = await fetch('/content/site-content.json', { cache: 'no-store' });
    if (isJsonResponse(res)) {
      const data = (await res.json()) as SiteContent;
      if (data && Array.isArray(data.sections)) {
        return data;
      }
    }
  } catch {
    // Fallback below
  }

  const localPublished = readLocalJson<SiteContent>(LS_PUBLISHED_KEY);
  return localPublished ?? DEFAULT_CONTENT;
}

/**
 * Loads published + draft content for the `/ezhuthachan` Backstage dashboard.
 */
export async function loadBackstageContent(): Promise<{
  mode: StorageMode;
  published: SiteContent;
  draft: SiteContent | null;
}> {
  try {
    const res = await fetch('/api/content', { cache: 'no-store' });
    if (isJsonResponse(res)) {
      const data = (await res.json()) as {
        mode?: string;
        published?: SiteContent | null;
        draft?: SiteContent | null;
      };
      if (data.mode === 'file') {
        return {
          mode: 'file',
          published: data.published ?? DEFAULT_CONTENT,
          draft: data.draft ?? null,
        };
      }
    }
  } catch {
    // Static hosting fallback
  }

  // Check static published file if available
  let staticPublished: SiteContent | null = null;
  try {
    const res = await fetch('/content/site-content.json', { cache: 'no-store' });
    if (isJsonResponse(res)) {
      staticPublished = (await res.json()) as SiteContent;
    }
  } catch {
    // Ignore
  }

  const localPublished = readLocalJson<SiteContent>(LS_PUBLISHED_KEY);
  const localDraft = readLocalJson<SiteContent>(LS_DRAFT_KEY);

  return {
    mode: 'browser',
    published: localPublished ?? staticPublished ?? DEFAULT_CONTENT,
    draft: localDraft,
  };
}

export async function saveDraftContent(
  content: SiteContent,
  mode: StorageMode
): Promise<{ savedAt: string }> {
  const savedAt = new Date().toISOString();
  writeLocalJson(LS_DRAFT_KEY, content);

  if (mode === 'file') {
    const res = await fetch('/api/content/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      throw new Error('Could not save draft to disk');
    }
  }
  return { savedAt };
}

export async function publishSiteContent(
  content: SiteContent,
  mode: StorageMode
): Promise<{ publishedAt: string; content: SiteContent }> {
  const stamped: SiteContent = { ...content, updatedAt: new Date().toISOString() };
  writeLocalJson(LS_PUBLISHED_KEY, stamped);
  removeLocal(LS_DRAFT_KEY);

  if (mode === 'file') {
    const res = await fetch('/api/content/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: stamped }),
    });
    if (!res.ok) {
      throw new Error('Could not publish content file');
    }
    const data = (await res.json()) as { publishedAt: string; content: SiteContent };
    return { publishedAt: data.publishedAt, content: data.content };
  }

  return { publishedAt: stamped.updatedAt, content: stamped };
}

export async function discardSavedDraft(mode: StorageMode): Promise<void> {
  removeLocal(LS_DRAFT_KEY);
  if (mode === 'file') {
    try {
      await fetch('/api/content/draft', { method: 'DELETE' });
    } catch {
      // Ignore
    }
  }
}

export async function fetchAvailableAssets(): Promise<{
  mode: StorageMode;
  assets: AssetFileInfo[];
}> {
  try {
    const res = await fetch('/api/assets', { cache: 'no-store' });
    if (isJsonResponse(res)) {
      const data = (await res.json()) as { assets?: AssetFileInfo[] };
      if (Array.isArray(data.assets)) {
        return { mode: 'file', assets: data.assets };
      }
    }
  } catch {
    // Static fallback
  }
  return { mode: 'browser', assets: fallbackAssetsList() };
}

export async function uploadAssetFile(
  file: File,
  folder: 'images' | 'BG' = 'images'
): Promise<AssetFileInfo> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/assets/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, dataUrl, folder }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? 'Upload failed');
  }

  const data = (await res.json()) as { asset: AssetFileInfo };
  return data.asset;
}
