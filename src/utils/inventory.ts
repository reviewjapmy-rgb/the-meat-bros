import { BRAND_CONFIG, type CutId, type ProductCutItem } from '../config/links';

export type InventorySource = 'live' | 'local' | 'default';

export type StockBadgeTier = 'sold_out' | 'low' | 'in_stock';

export interface StockBadgeInfo {
  readonly tier: StockBadgeTier;
  readonly label: string;
  readonly ctaLabel: string;
  readonly isSoldOut: boolean;
}

export interface WeeklyBatchState {
  readonly breed: string;
  readonly dryAgedDays: string;
  readonly pricePerKg: string;
  readonly approxWeight: string;
  readonly weeklyDropDate: string;
  readonly stocks: Record<CutId, number>;
  readonly updatedAtIso: string;
  readonly source: InventorySource;
}

export interface FirestoreWeeklyBatchPayload {
  readonly breed: string;
  readonly dryAgedDays: string;
  readonly pricePerKg: string;
  readonly approxWeight: string;
  readonly weeklyDropDate: string;
  readonly tomahawkStock: number;
  readonly ribeyeStock: number;
  readonly striploinStock: number;
  readonly tboneStock: number;
  readonly brisketStock: number;
  readonly updatedBy: string;
}

/**
 * Exact volumetric boundaries mirroring firebase-blueprint.json & firestore.rules.
 */
export const INVENTORY_LIMITS = {
  breedMax: 60,
  dryAgedDaysMax: 40,
  pricePerKgMax: 40,
  approxWeightMax: 40,
  weeklyDropDateMax: 80,
  uidPattern: /^[a-zA-Z0-9_-]{1,128}$/,
  minStock: 0,
  maxStock: 999,
} as const;

export const LOCAL_STORAGE_INVENTORY_KEY = 'tmb_weekly_batch_state_v1';

export function getDefaultWeeklyBatchState(): WeeklyBatchState {
  const defaultStocks: Record<CutId, number> = {
    tomahawk: 4,
    ribeye: 12,
    striploin: 8,
    't-bone': 3,
    brisket: 0,
  };

  for (const cut of BRAND_CONFIG.cutsSection.items) {
    defaultStocks[cut.id] = cut.defaultStock;
  }

  return {
    breed: BRAND_CONFIG.currentBatch.breed,
    dryAgedDays: BRAND_CONFIG.currentBatch.dryAgedDays,
    pricePerKg: BRAND_CONFIG.currentBatch.pricePerKg,
    approxWeight: BRAND_CONFIG.currentBatch.approxWeight,
    weeklyDropDate: BRAND_CONFIG.currentBatch.weeklyDropDate,
    stocks: defaultStocks,
    updatedAtIso: new Date().toISOString(),
    source: 'default',
  };
}

/**
 * Clamps any numeric or string input to an integer inside [0, 999].
 */
export function sanitizeStockCount(value: number | string): number {
  const parsed =
    typeof value === 'number' ? value : Number.parseInt(String(value).trim(), 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return 0;
  }
  const intVal = Math.trunc(parsed);
  if (intVal < INVENTORY_LIMITS.minStock) {
    return INVENTORY_LIMITS.minStock;
  }
  if (intVal > INVENTORY_LIMITS.maxStock) {
    return INVENTORY_LIMITS.maxStock;
  }
  return intVal;
}

/**
 * Trims and truncates string fields to blueprint maxLength, falling back cleanly if empty.
 */
export function sanitizeBoundedString(
  raw: string,
  maxLen: number,
  fallback: string,
): string {
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : fallback.slice(0, maxLen);
}

/**
 * Normalizes a full inventory draft before saving locally or publishing to Firestore.
 */
export function sanitizeWeeklyBatchDraft(
  draft: Omit<WeeklyBatchState, 'updatedAtIso' | 'source'>,
  source: InventorySource,
  updatedAtIso = new Date().toISOString(),
): WeeklyBatchState {
  const defaults = BRAND_CONFIG.currentBatch;
  return {
    breed: sanitizeBoundedString(draft.breed, INVENTORY_LIMITS.breedMax, defaults.breed),
    dryAgedDays: sanitizeBoundedString(
      draft.dryAgedDays,
      INVENTORY_LIMITS.dryAgedDaysMax,
      defaults.dryAgedDays,
    ),
    pricePerKg: sanitizeBoundedString(
      draft.pricePerKg,
      INVENTORY_LIMITS.pricePerKgMax,
      defaults.pricePerKg,
    ),
    approxWeight: sanitizeBoundedString(
      draft.approxWeight,
      INVENTORY_LIMITS.approxWeightMax,
      defaults.approxWeight,
    ),
    weeklyDropDate: sanitizeBoundedString(
      draft.weeklyDropDate,
      INVENTORY_LIMITS.weeklyDropDateMax,
      defaults.weeklyDropDate,
    ),
    stocks: {
      tomahawk: sanitizeStockCount(draft.stocks.tomahawk),
      ribeye: sanitizeStockCount(draft.stocks.ribeye),
      striploin: sanitizeStockCount(draft.stocks.striploin),
      't-bone': sanitizeStockCount(draft.stocks['t-bone']),
      brisket: sanitizeStockCount(draft.stocks.brisket),
    },
    updatedAtIso,
    source,
  };
}

/**
 * Extracts a concise next-drop label from strings like "Fresh Drop: Friday, 4 Dec".
 */
export function extractShortDropDate(weeklyDropDate: string): string {
  const cleaned = weeklyDropDate
    .replace(/^(fresh|next|weekly)?\s*drop\s*[:\-–—]?\s*/i, '')
    .trim();
  return cleaned.length > 0 ? cleaned : 'Friday';
}

/**
 * Computes the customer-facing Live Stock Badge label, tier, and CTA text for any cut.
 */
export function getStockBadgeInfo(
  stockCount: number,
  weeklyDropDate: string,
  lowThreshold = BRAND_CONFIG.admin.lowStockThreshold,
): StockBadgeInfo {
  const count = sanitizeStockCount(stockCount);

  if (count === 0) {
    const shortDrop = extractShortDropDate(weeklyDropDate);
    return {
      tier: 'sold_out',
      label: `Sold Out — Next Drop ${shortDrop}`,
      ctaLabel: 'Pre-Order Next Batch',
      isSoldOut: true,
    };
  }

  if (count <= lowThreshold) {
    const unit = count === 1 ? 'slab' : 'slabs';
    return {
      tier: 'low',
      label: `Only ${count} ${unit} left this week`,
      ctaLabel: 'Order via WhatsApp',
      isSoldOut: false,
    };
  }

  return {
    tier: 'in_stock',
    label: `In Stock (${count} slabs)`,
    ctaLabel: 'Order via WhatsApp',
    isSoldOut: false,
  };
}

/**
 * Builds a tailored pre-filled WhatsApp message depending on whether a cut is in stock or sold out.
 */
export function buildCutWhatsAppMessage(
  cut: ProductCutItem,
  batch: WeeklyBatchState,
  isSoldOut: boolean,
): string {
  const stockCount = sanitizeStockCount(batch.stocks[cut.id]);

  if (isSoldOut) {
    const shortDrop = extractShortDropDate(batch.weeklyDropDate);
    return `Hi The Meat Bros! ${cut.name} sold out untuk batch ni — saya nak Pre-Order Next Batch (${shortDrop}). Boleh reserve untuk saya?`;
  }

  if (cut.featured) {
    return `Hi The Meat Bros! Saya nak order ${cut.name} (${batch.breed} • ${batch.pricePerKg}, ${stockCount} slabs left). Boleh share available pieces & berat?`;
  }

  return `Hi The Meat Bros! Saya nak order ${cut.name} (${batch.breed} batch, ${stockCount} slabs left). Boleh share berat & harga terkini?`;
}

/**
 * Formats an ISO timestamp into a clean compact date/time label for "Last Updated".
 */
export function formatLastUpdated(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Just now';
  }
  return new Intl.DateTimeFormat('en-MY', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Validates the 4-digit Admin PIN against the configured PIN.
 */
export function verifyAdminPin(
  inputPin: string,
  expectedPin = BRAND_CONFIG.admin.pin,
): boolean {
  const normalizedInput = inputPin.replace(/\D/g, '');
  return normalizedInput.length === expectedPin.length && normalizedInput === expectedPin;
}

/**
 * Converts WeeklyBatchState into the exact flat Firestore document structure
 * validated by firestore.rules and firebase-blueprint.json (minus serverTimestamp).
 */
export function toFirestoreInventoryPayload(
  state: WeeklyBatchState,
  uid: string,
): FirestoreWeeklyBatchPayload {
  const sanitized = sanitizeWeeklyBatchDraft(state, 'live', state.updatedAtIso);
  return {
    breed: sanitized.breed,
    dryAgedDays: sanitized.dryAgedDays,
    pricePerKg: sanitized.pricePerKg,
    approxWeight: sanitized.approxWeight,
    weeklyDropDate: sanitized.weeklyDropDate,
    tomahawkStock: sanitized.stocks.tomahawk,
    ribeyeStock: sanitized.stocks.ribeye,
    striploinStock: sanitized.stocks.striploin,
    tboneStock: sanitized.stocks['t-bone'],
    brisketStock: sanitized.stocks.brisket,
    updatedBy: uid,
  };
}

/**
 * Parses a Firestore WeeklyBatchInventory document snapshot into WeeklyBatchState.
 */
export function fromFirestoreInventoryDoc(
  data: Record<string, unknown>,
): WeeklyBatchState {
  const defaults = getDefaultWeeklyBatchState();

  let updatedAtIso = defaults.updatedAtIso;
  const rawUpdatedAt = data.updatedAt;
  if (
    rawUpdatedAt &&
    typeof rawUpdatedAt === 'object' &&
    'toDate' in rawUpdatedAt &&
    typeof (rawUpdatedAt as { toDate: () => Date }).toDate === 'function'
  ) {
    updatedAtIso = (rawUpdatedAt as { toDate: () => Date }).toDate().toISOString();
  } else if (typeof rawUpdatedAt === 'string') {
    updatedAtIso = rawUpdatedAt;
  }

  return sanitizeWeeklyBatchDraft(
    {
      breed: typeof data.breed === 'string' ? data.breed : defaults.breed,
      dryAgedDays:
        typeof data.dryAgedDays === 'string' ? data.dryAgedDays : defaults.dryAgedDays,
      pricePerKg:
        typeof data.pricePerKg === 'string' ? data.pricePerKg : defaults.pricePerKg,
      approxWeight:
        typeof data.approxWeight === 'string'
          ? data.approxWeight
          : defaults.approxWeight,
      weeklyDropDate:
        typeof data.weeklyDropDate === 'string'
          ? data.weeklyDropDate
          : defaults.weeklyDropDate,
      stocks: {
        tomahawk:
          typeof data.tomahawkStock === 'number'
            ? data.tomahawkStock
            : defaults.stocks.tomahawk,
        ribeye:
          typeof data.ribeyeStock === 'number'
            ? data.ribeyeStock
            : defaults.stocks.ribeye,
        striploin:
          typeof data.striploinStock === 'number'
            ? data.striploinStock
            : defaults.stocks.striploin,
        't-bone':
          typeof data.tboneStock === 'number'
            ? data.tboneStock
            : defaults.stocks['t-bone'],
        brisket:
          typeof data.brisketStock === 'number'
            ? data.brisketStock
            : defaults.stocks.brisket,
      },
    },
    'live',
    updatedAtIso,
  );
}

/**
 * Computes total remaining slabs across all active cuts for summary displays.
 */
export function getTotalRemainingSlabs(stocks: Record<CutId, number>): number {
  return (
    sanitizeStockCount(stocks.tomahawk) +
    sanitizeStockCount(stocks.ribeye) +
    sanitizeStockCount(stocks.striploin) +
    sanitizeStockCount(stocks['t-bone']) +
    sanitizeStockCount(stocks.brisket)
  );
}
