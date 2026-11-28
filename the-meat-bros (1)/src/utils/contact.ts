import type { BrandContactConfig } from '../config/links';

export type ContactPlatform = 'ios' | 'android' | 'desktop';

export interface PlatformHints {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}

/**
 * Detects whether the visitor is on iOS/iPadOS (including iPadOS desktop-class Safari UA),
 * Android/Samsung, or Desktop (macOS / Windows / Linux).
 */
export function detectContactPlatform(hints: PlatformHints): ContactPlatform {
  const ua = hints.userAgent || '';
  const platform = hints.platform || '';
  const maxTouchPoints = hints.maxTouchPoints ?? 0;

  if (/android/i.test(ua)) {
    return 'android';
  }

  const isClassicIOS = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOSDesktopUA =
    (/Macintosh|MacIntel/i.test(ua) || /MacIntel/i.test(platform)) &&
    maxTouchPoints > 1;

  if (isClassicIOS || isIPadOSDesktopUA) {
    return 'ios';
  }

  return 'desktop';
}

export function getBrowserPlatform(): ContactPlatform {
  if (typeof navigator === 'undefined') {
    return 'desktop';
  }
  return detectContactPlatform({
    userAgent: navigator.userAgent || '',
    platform: navigator.platform || '',
    maxTouchPoints: navigator.maxTouchPoints || 0,
  });
}

/**
 * Escapes RFC 2426 vCard 3.0 text values.
 */
function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Generates an RFC 2426 vCard 3.0 string using CRLF line endings.
 */
export function buildVCard30(contact: BrandContactConfig): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${escapeVCardText(contact.fullName)};;;`,
    `FN:${escapeVCardText(contact.fullName)}`,
    `ORG:${escapeVCardText(contact.organization)}`,
    `TITLE:${escapeVCardText(contact.title)}`,
    `TEL;TYPE=CELL,VOICE,WHATSAPP:${contact.phoneE164}`,
    `URL:${contact.website}`,
    `NOTE:${escapeVCardText(contact.note)}`,
    'END:VCARD',
    '',
  ];
  return lines.join('\r\n');
}

/**
 * Builds a clean wa.me deep link with E.164 digits and URL-encoded prefill message.
 */
export function buildWhatsAppUrl(waDigits: string, message: string): string {
  const cleanDigits = waDigits.replace(/\D/g, '');
  const trimmed = message.trim();
  if (!trimmed) {
    return `https://wa.me/${cleanDigits}`;
  }
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(trimmed)}`;
}

/**
 * Builds a tel: URI for direct Android/Samsung Phone/Contacts handoff.
 */
export function buildTelHref(phoneE164: string): string {
  const sanitized = phoneE164.replace(/[^+\d]/g, '');
  return `tel:${sanitized}`;
}

/**
 * Legacy synchronous clipboard fallback using textarea + execCommand('copy').
 * Kept for Android WebViews or contexts where navigator.clipboard rejects or stalls.
 */
export function execCommandCopy(text: string): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  const selection = document.getSelection();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  document.body.removeChild(textarea);
  if (previousRange && selection) {
    selection.removeAllRanges();
    selection.addRange(previousRange);
  }
  return copied;
}

/**
 * Copies text to clipboard using navigator.clipboard.writeText with a 150ms timeout
 * fallback to execCommand('copy') so foreground Android handoff never stalls.
 */
export async function copyTextWithFastFallback(
  text: string,
  timeoutMs = 150,
): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      const copied = await Promise.race<boolean>([
        navigator.clipboard.writeText(text).then(() => true),
        new Promise<boolean>((resolve) => {
          window.setTimeout(() => resolve(false), timeoutMs);
        }),
      ]);
      if (copied) {
        return true;
      }
    } catch {
      // Fall through to synchronous execCommand fallback
    }
  }
  return execCommandCopy(text);
}

/**
 * Triggers a Desktop RFC 2426 vCard 3.0 .vcf download via Blob URL.
 */
export function downloadDesktopVCard(contact: BrandContactConfig): void {
  const vcard = buildVCard30(contact);
  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = contact.vcfFilename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 1500);
}
