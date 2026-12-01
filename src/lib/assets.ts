import defaultMatchBanner from '../assets/images/default_match_banner_1795012798300.jpg';
import defaultPlayerAvatar from '../assets/images/default_player_avatar_1795012797771.jpg';

export const DEFAULT_MATCH_BANNER = defaultMatchBanner;
export const DEFAULT_PLAYER_AVATAR = defaultPlayerAvatar;

export function normalizeImageUrl(url?: string | null): string {
  if (!url) return '';
  let clean = url.trim();
  if (!clean) return '';

  // Support Google Drive share links directly
  const gdriveFileMatch = clean.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (gdriveFileMatch && gdriveFileMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${gdriveFileMatch[1]}`;
  }
  const gdriveOpenMatch = clean.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (gdriveOpenMatch && gdriveOpenMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${gdriveOpenMatch[1]}`;
  }

  if (
    !clean.startsWith('http://') &&
    !clean.startsWith('https://') &&
    !clean.startsWith('data:image/') &&
    !clean.startsWith('/')
  ) {
    clean = `https://${clean}`;
  }
  return clean;
}

export function getSafeImageUrl(url?: string | null, fallback: string = DEFAULT_MATCH_BANNER): string {
  const normalized = normalizeImageUrl(url);
  if (!normalized) {
    return fallback;
  }
  return normalized;
}

export function normalizeSocialUrl(
  raw?: string | null,
  platform?: 'instagram' | 'telegram' | 'youtube' | 'discord'
): string {
  if (!raw) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const withoutLeadingSlashes = trimmed.replace(/^\/+/, '');
  if (
    /^(www\.)?(instagram\.com|instagr\.am|t\.me|telegram\.me|telegram\.dog|youtube\.com|youtu\.be|discord\.gg|discord\.com)\b/i.test(
      withoutLeadingSlashes
    )
  ) {
    return `https://${withoutLeadingSlashes}`;
  }

  const handle = withoutLeadingSlashes.replace(/^@+/, '').trim();
  if (!handle) return '';

  if (platform === 'instagram') {
    return `https://www.instagram.com/${handle.replace(/\/+$/, '')}/`;
  }
  if (platform === 'telegram') {
    return `https://t.me/${handle}`;
  }
  if (platform === 'youtube') {
    return `https://www.youtube.com/@${handle.replace(/^@+/, '')}`;
  }
  if (platform === 'discord') {
    return `https://discord.gg/${handle}`;
  }

  return `https://${withoutLeadingSlashes}`;
}

export function normalizeWhatsAppUrl(raw?: string | null): string {
  if (!raw) return 'https://wa.me/919876543210';
  const trimmed = String(raw).trim();
  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) {
    return 'https://wa.me/919876543210';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\b/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 10) {
    return `https://wa.me/${digits}`;
  }
  return `https://${trimmed}`;
}

