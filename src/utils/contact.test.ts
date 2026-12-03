import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRAND_CONFIG } from '../config/links';
import {
  buildTelHref,
  buildVCard30,
  buildWhatsAppUrl,
  detectContactPlatform,
} from './contact';

test('Android short copy name stays within 14 chars for Samsung SIM 1 compatibility', () => {
  assert.ok(
    BRAND_CONFIG.contact.shortCopyName.length > 0 &&
      BRAND_CONFIG.contact.shortCopyName.length <= 14,
    `Expected shortCopyName <= 14 chars, got "${BRAND_CONFIG.contact.shortCopyName}" (${BRAND_CONFIG.contact.shortCopyName.length})`,
  );
});

test('platform detection accurately classifies iOS, iPadOS desktop UA, Android/Samsung, and Desktop', () => {
  assert.equal(
    detectContactPlatform({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
      platform: 'iPhone',
      maxTouchPoints: 5,
    }),
    'ios',
  );

  assert.equal(
    detectContactPlatform({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    }),
    'ios',
  );

  assert.equal(
    detectContactPlatform({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
      platform: 'Linux armv8l',
      maxTouchPoints: 5,
    }),
    'android',
  );

  assert.equal(
    detectContactPlatform({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
      platform: 'MacIntel',
      maxTouchPoints: 0,
    }),
    'desktop',
  );
});

test('buildVCard30 emits valid RFC 2426 vCard 3.0 with CRLF endings and brand fields', () => {
  const vcard = buildVCard30(BRAND_CONFIG.contact);
  assert.ok(vcard.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(vcard.includes('FN:The Meat Bros — Amirul Hafiz\r\n'));
  assert.ok(vcard.includes('ORG:The Meat Bros\r\n'));
  assert.ok(!/magic bros/i.test(vcard), 'Magic Bros should be completely removed');
  assert.ok(vcard.includes('TEL;TYPE=CELL,VOICE,WHATSAPP:+60134441886\r\n'));
  assert.ok(
    vcard.includes(
      'URL:https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k\r\n',
    ),
  );
  assert.ok(vcard.trimEnd().endsWith('END:VCARD'));
});

test('current batch, cuts catalogue, bulk offer, and deduplicated channels are configured accurately', () => {
  assert.equal(BRAND_CONFIG.currentBatch.breed, 'Charolais');
  assert.equal(BRAND_CONFIG.currentBatch.pricePerKg, 'RM125/kg');
  assert.equal(
    BRAND_CONFIG.currentBatch.disclaimer,
    'Price varies by breed & batch',
  );
  assert.equal(
    BRAND_CONFIG.primaryCta.subtitle,
    'Check Current Stock, Weight & Pricing',
  );

  // Official Channels simplified strictly to Threads & Google Reviews (no WhatsApp or duplicate Review)
  assert.deepEqual(
    BRAND_CONFIG.socials.map((item) => item.id),
    ['threads', 'google'],
  );

  // Every cut and bulk enquiry has a tailored prefilled WhatsApp message
  assert.ok(BRAND_CONFIG.cutsSection.items.length >= 4);
  for (const cut of BRAND_CONFIG.cutsSection.items) {
    const url = buildWhatsAppUrl(BRAND_CONFIG.contact.waDigits, cut.waPrefillMessage);
    assert.ok(url.startsWith('https://wa.me/60134441886?text='));
  }

  const bulkUrl = buildWhatsAppUrl(
    BRAND_CONFIG.contact.waDigits,
    BRAND_CONFIG.bulkOffer.waPrefillMessage,
  );
  assert.ok(bulkUrl.startsWith('https://wa.me/60134441886?text='));
  assert.equal(BRAND_CONFIG.bulkOffer.title, 'Buying in Bulk?');
});

test('buildWhatsAppUrl and buildTelHref format E.164 phone numbers cleanly', () => {
  const waUrl = buildWhatsAppUrl(
    BRAND_CONFIG.contact.waDigits,
    BRAND_CONFIG.primaryCta.waPrefillMessage,
  );
  assert.ok(waUrl.startsWith('https://wa.me/60134441886?text='));
  assert.ok(waUrl.includes(encodeURIComponent('Charolais')));

  assert.equal(buildTelHref(BRAND_CONFIG.contact.phoneE164), 'tel:+60134441886');
});

test('public static vCard matches buildVCard30 output', () => {
  const vcfFile = resolve(process.cwd(), 'public', BRAND_CONFIG.contact.vcfFilename);
  assert.ok(existsSync(vcfFile), `Expected ${vcfFile} to exist`);
  const diskContent = readFileSync(vcfFile, 'utf8');
  assert.equal(diskContent, buildVCard30(BRAND_CONFIG.contact));
});
