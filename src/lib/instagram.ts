/**
 * Utilities for parsing Instagram Reel / Post URLs into safe embed URLs
 * and matching thread color names to cozy visual swatches.
 */

export function parseInstagramEmbedUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (!url.hostname.includes('instagram.com')) return null;

    const match = url.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match) return null;

    const type = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
    const shortcode = match[2];
    return `https://www.instagram.com/${type}/${shortcode}/embed/`;
  } catch {
    return null;
  }
}

export function normalizeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

const COLOR_MAP: Array<{ keywords: string[]; hex: string }> = [
  { keywords: ['rose', 'blush', 'pink', 'peony', 'mauve', 'lotus pink'], hex: '#C95A7A' },
  { keywords: ['dusty pink', 'soft pink'], hex: '#D989A0' },
  { keywords: ['deep rose', 'berry', 'magenta'], hex: '#9E3A58' },
  { keywords: ['forest', 'emerald', 'pine', 'deep green'], hex: '#2F4838' },
  { keywords: ['sage', 'eucalyptus', 'olive', 'leaf', 'green'], hex: '#6F8A72' },
  { keywords: ['navy', 'royal', 'indigo', 'midnight'], hex: '#1F2E4D' },
  { keywords: ['sky', 'blue', 'powder'], hex: '#6C84A8' },
  { keywords: ['gold', 'antique gold', 'zari', 'mustard', 'ochre'], hex: '#C69C3A' },
  { keywords: ['cream', 'ivory', 'linen', 'white', 'pearl', 'ecru'], hex: '#EFE7DA' },
  { keywords: ['terracotta', 'rust', 'copper', 'peach', 'coral'], hex: '#C8785B' },
  { keywords: ['lavender', 'lilac', 'plum', 'purple'], hex: '#8874A3' },
  { keywords: ['brown', 'walnut', 'wood', 'chestnut'], hex: '#6E4F3A' },
];

export interface ThreadSwatch {
  name: string;
  hex: string;
}

export function parseThreadColors(colorsUsed: string): ThreadSwatch[] {
  if (!colorsUsed.trim()) return [];
  return colorsUsed
    .split(/[,•|;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((name) => {
      const hexMatch = name.match(/#([0-9a-fA-F]{3,6})\b/);
      if (hexMatch) {
        return {
          name: name.replace(hexMatch[0], '').trim() || hexMatch[0],
          hex: hexMatch[0],
        };
      }
      const lower = name.toLowerCase();
      const matched = COLOR_MAP.find((entry) =>
        entry.keywords.some((kw) => lower.includes(kw)),
      );
      return {
        name,
        hex: matched ? matched.hex : '#C69C3A',
      };
    });
}

