import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAND_CONFIG } from '../config/links';
import {
  buildCutWhatsAppMessage,
  extractShortDropDate,
  fromFirestoreInventoryDoc,
  getDefaultWeeklyBatchState,
  getStockBadgeInfo,
  getTotalRemainingSlabs,
  INVENTORY_LIMITS,
  sanitizeStockCount,
  sanitizeWeeklyBatchDraft,
  toFirestoreInventoryPayload,
  verifyAdminPin,
} from './inventory';

test('getStockBadgeInfo produces correct low, in-stock, and sold-out badges & CTA labels', () => {
  const low = getStockBadgeInfo(4, 'Fresh Drop: Friday, 4 Dec');
  assert.equal(low.tier, 'low');
  assert.equal(low.label, 'Only 4 slabs left this week');
  assert.equal(low.ctaLabel, 'Order via WhatsApp');
  assert.equal(low.isSoldOut, false);

  const single = getStockBadgeInfo(1, 'Fresh Drop: Friday, 4 Dec');
  assert.equal(single.tier, 'low');
  assert.equal(single.label, 'Only 1 slab left this week');

  const plenty = getStockBadgeInfo(12, 'Fresh Drop: Friday, 4 Dec');
  assert.equal(plenty.tier, 'in_stock');
  assert.equal(plenty.label, 'In Stock (12 slabs)');
  assert.equal(plenty.ctaLabel, 'Order via WhatsApp');
  assert.equal(plenty.isSoldOut, false);

  const soldOut = getStockBadgeInfo(0, 'Fresh Drop: Friday, 4 Dec');
  assert.equal(soldOut.tier, 'sold_out');
  assert.equal(soldOut.label, 'Sold Out — Next Drop Friday, 4 Dec');
  assert.equal(soldOut.ctaLabel, 'Pre-Order Next Batch');
  assert.equal(soldOut.isSoldOut, true);
});

test('extractShortDropDate strips drop prefixes cleanly', () => {
  assert.equal(extractShortDropDate('Fresh Drop: Friday, 4 Dec'), 'Friday, 4 Dec');
  assert.equal(extractShortDropDate('Next Drop - Saturday'), 'Saturday');
  assert.equal(extractShortDropDate('   '), 'Friday');
});

test('sanitizeStockCount clamps integers safely within [0, 999]', () => {
  assert.equal(sanitizeStockCount(-10), 0);
  assert.equal(sanitizeStockCount(0), 0);
  assert.equal(sanitizeStockCount(4.9), 4);
  assert.equal(sanitizeStockCount('15'), 15);
  assert.equal(sanitizeStockCount(9999), 999);
  assert.equal(sanitizeStockCount('not-a-number'), 0);
});

test('sanitizeWeeklyBatchDraft enforces blueprint maxLength bounds and fallbacks', () => {
  const sanitized = sanitizeWeeklyBatchDraft(
    {
      breed: 'A'.repeat(200),
      dryAgedDays: '   ',
      pricePerKg: 'RM140/kg',
      approxWeight: '600g – 1.4kg',
      weeklyDropDate: 'B'.repeat(200),
      stocks: {
        tomahawk: -3,
        ribeye: 1500,
        striploin: 7,
        't-bone': 2,
        brisket: 0,
      },
    },
    'live',
  );

  assert.equal(sanitized.breed.length, INVENTORY_LIMITS.breedMax);
  assert.equal(sanitized.dryAgedDays, BRAND_CONFIG.currentBatch.dryAgedDays);
  assert.equal(sanitized.weeklyDropDate.length, INVENTORY_LIMITS.weeklyDropDateMax);
  assert.equal(sanitized.stocks.tomahawk, 0);
  assert.equal(sanitized.stocks.ribeye, 999);
  assert.equal(getTotalRemainingSlabs(sanitized.stocks), 0 + 999 + 7 + 2 + 0);
});

test('verifyAdminPin accepts default PIN 8822 and rejects wrong or short PINs', () => {
  assert.equal(verifyAdminPin('8822'), true);
  assert.equal(verifyAdminPin('8821'), false);
  assert.equal(verifyAdminPin('882'), false);
  assert.equal(verifyAdminPin(''), false);
});

test('buildCutWhatsAppMessage switches cleanly between Order and Pre-Order Next Batch', () => {
  const state = getDefaultWeeklyBatchState();
  const tomahawk = BRAND_CONFIG.cutsSection.items[0];
  const brisket = BRAND_CONFIG.cutsSection.items[4];

  const inStockMsg = buildCutWhatsAppMessage(tomahawk, state, false);
  assert.ok(inStockMsg.includes('Dry-Aged Tomahawk'));
  assert.ok(inStockMsg.includes('Charolais'));
  assert.ok(inStockMsg.includes('RM125/kg'));

  const soldOutMsg = buildCutWhatsAppMessage(brisket, state, true);
  assert.ok(soldOutMsg.includes('Pre-Order Next Batch'));
  assert.ok(soldOutMsg.includes('Friday, 4 Dec'));
});

test('Firestore payload round-trip preserves all 5 cut stocks and batch fields', () => {
  const state = getDefaultWeeklyBatchState();
  const payload = toFirestoreInventoryPayload(state, 'admin_uid_123');
  assert.equal(payload.tomahawkStock, state.stocks.tomahawk);
  assert.equal(payload.ribeyeStock, state.stocks.ribeye);
  assert.equal(payload.striploinStock, state.stocks.striploin);
  assert.equal(payload.tboneStock, state.stocks['t-bone']);
  assert.equal(payload.brisketStock, state.stocks.brisket);
  assert.equal(payload.updatedBy, 'admin_uid_123');

  const restored = fromFirestoreInventoryDoc({
    ...payload,
    updatedAt: { toDate: () => new Date('2026-12-03T08:00:00.000Z') },
  });
  assert.equal(restored.source, 'live');
  assert.equal(restored.updatedAtIso, '2026-12-03T08:00:00.000Z');
  assert.deepEqual(restored.stocks, state.stocks);
});
