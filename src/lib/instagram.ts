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
  { keywords: ['crimson', 'maroon', 'ruby', 'deep red', 'red'], hex: '#B82534' },
  { keywords: ['deep rose', 'berry', 'magenta', 'fuchsia'], hex: '#A92F67' },
  { keywords: ['rose', 'blush', 'pink', 'peony', 'mauve', 'lotus pink'], hex: '#C95A7A' },
  { keywords: ['dusty pink', 'soft pink', 'dusty rose'], hex: '#C57B8E' },
  { keywords: ['charcoal', 'black', 'ink'], hex: '#2B2B2E' },
  { keywords: ['forest', 'emerald', 'pine', 'deep green'], hex: '#2F4838' },
  { keywords: ['olive', 'moss', 'sage', 'eucalyptus', 'leaf', 'green'], hex: '#637A3D' },
  { keywords: ['navy', 'royal blue', 'royal', 'indigo', 'midnight'], hex: '#1F2E4D' },
  { keywords: ['sky', 'blue', 'powder', 'cobalt'], hex: '#3B6CB7' },
  { keywords: ['marigold', 'yellow', 'sunburst'], hex: '#E3A11E' },
  { keywords: ['gold', 'antique gold', 'zari', 'mustard', 'ochre', 'soft gold'], hex: '#C69C3A' },
  { keywords: ['cream', 'ivory', 'linen', 'white', 'pearl', 'ecru'], hex: '#EFE7DA' },
  { keywords: ['terracotta', 'rust', 'copper', 'peach', 'coral'], hex: '#B65A38' },
  { keywords: ['deep purple', 'royal purple', 'violet', 'purple'], hex: '#6E2A8F' },
  { keywords: ['lavender', 'lilac', 'plum'], hex: '#9A67B8' },
  { keywords: ['espresso', 'brown', 'walnut', 'wood', 'chestnut'], hex: '#5A3A28' },
];

export interface ThreadSwatch {
  name: string;
  hex: string;
}

export function formatHoopPrice(price?: number | null): string | null {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return null;
  }
  const numeric = Number(price);
  if (numeric <= 0) return null;
  return `₹${numeric.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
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

