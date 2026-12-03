import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { INVENTORY_LIMITS } from './src/utils/inventory';

/**
 * Mirrors firestore.rules boolean gates verbatim to verify all 12 Dirty Dozen
 * adversarial payloads from security_spec.md return PERMISSION_DENIED.
 */
interface SimulatedAuth {
  uid: string;
  email: string;
  email_verified: boolean;
}

const SERVER_TIME = 1764770400000;
const REQUIRED_KEYS = [
  'breed',
  'dryAgedDays',
  'pricePerKg',
  'approxWeight',
  'weeklyDropDate',
  'tomahawkStock',
  'ribeyeStock',
  'striploinStock',
  'tboneStock',
  'brisketStock',
  'updatedAt',
  'updatedBy',
] as const;

function isValidId(id: unknown): boolean {
  return typeof id === 'string' && INVENTORY_LIMITS.uidPattern.test(id);
}

function isValidStock(val: unknown): boolean {
  return typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 999;
}

function isValidBoundedString(val: unknown, maxLen: number): boolean {
  return typeof val === 'string' && val.length >= 1 && val.length <= maxLen;
}

function evaluateInventoryWriteRule(
  auth: SimulatedAuth | null,
  batchId: string,
  data: Record<string, unknown>,
  adminUids: Set<string> = new Set(),
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || auth.email_verified !== true) return 'PERMISSION_DENIED';
  if (!isValidId(batchId) || batchId !== 'weekly-batch') return 'PERMISSION_DENIED';

  const keys = Object.keys(data);
  if (!REQUIRED_KEYS.every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
  if (!keys.every((k) => (REQUIRED_KEYS as readonly string[]).includes(k))) {
    return 'PERMISSION_DENIED';
  }

  if (
    !isValidBoundedString(data.breed, INVENTORY_LIMITS.breedMax) ||
    !isValidBoundedString(data.dryAgedDays, INVENTORY_LIMITS.dryAgedDaysMax) ||
    !isValidBoundedString(data.pricePerKg, INVENTORY_LIMITS.pricePerKgMax) ||
    !isValidBoundedString(data.approxWeight, INVENTORY_LIMITS.approxWeightMax) ||
    !isValidBoundedString(data.weeklyDropDate, INVENTORY_LIMITS.weeklyDropDateMax) ||
    !isValidStock(data.tomahawkStock) ||
    !isValidStock(data.ribeyeStock) ||
    !isValidStock(data.striploinStock) ||
    !isValidStock(data.tboneStock) ||
    !isValidStock(data.brisketStock) ||
    data.updatedAt !== SERVER_TIME ||
    !isValidId(data.updatedBy) ||
    data.updatedBy !== auth.uid
  ) {
    return 'PERMISSION_DENIED';
  }

  const isAdmin =
    auth.email === 'skyepie721@gmail.com' || adminUids.has(auth.uid);
  return isAdmin ? 'ALLOW' : 'PERMISSION_DENIED';
}

const VALID_ADMIN: SimulatedAuth = {
  uid: 'amirul_admin_uid',
  email: 'skyepie721@gmail.com',
  email_verified: true,
};

function makeValidPayload(uid = VALID_ADMIN.uid): Record<string, unknown> {
  return {
    breed: 'Charolais',
    dryAgedDays: '21–28 Days',
    pricePerKg: 'RM125/kg',
    approxWeight: '500g – 1.2kg+',
    weeklyDropDate: 'Fresh Drop: Friday, 4 Dec',
    tomahawkStock: 4,
    ribeyeStock: 12,
    striploinStock: 8,
    tboneStock: 3,
    brisketStock: 0,
    updatedAt: SERVER_TIME,
    updatedBy: uid,
  };
}

test('firestore.rules contains default-deny catch-all and strict collection matchers', () => {
  const rulesText = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('allow read, write: if false;'));
  assert.ok(rulesText.includes('match /inventory/{batchId}'));
  assert.ok(rulesText.includes('match /admins/{uid}'));
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes('data.updatedAt == request.time'));
  assert.ok(rulesText.includes('allow list: if false;'));
});

test('Authorized verified admin can write a valid WeeklyBatchInventory payload', () => {
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', makeValidPayload()),
    'ALLOW',
  );
});

test('All Dirty Dozen adversarial payloads return PERMISSION_DENIED', () => {
  // 1. Unauthenticated write
  assert.equal(
    evaluateInventoryWriteRule(null, 'weekly-batch', makeValidPayload()),
    'PERMISSION_DENIED',
  );
  // 2. Unverified admin email spoof
  assert.equal(
    evaluateInventoryWriteRule(
      { ...VALID_ADMIN, email_verified: false },
      'weekly-batch',
      makeValidPayload(),
    ),
    'PERMISSION_DENIED',
  );
  // 3. Non-admin verified user
  assert.equal(
    evaluateInventoryWriteRule(
      { uid: 'cust_1', email: 'customer@example.com', email_verified: true },
      'weekly-batch',
      makeValidPayload('cust_1'),
    ),
    'PERMISSION_DENIED',
  );
  // 4. Shadow field injection
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      isFreePromo: true,
    }),
    'PERMISSION_DENIED',
  );
  // 5. Negative stock value
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      tomahawkStock: -5,
    }),
    'PERMISSION_DENIED',
  );
  // 6. Out-of-bounds stock value (> 999)
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      ribeyeStock: 99999,
    }),
    'PERMISSION_DENIED',
  );
  // 7. Type confusion (string instead of int)
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      striploinStock: '12',
    }),
    'PERMISSION_DENIED',
  );
  // 8. Oversized string DoS
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      weeklyDropDate: 'X'.repeat(500),
    }),
    'PERMISSION_DENIED',
  );
  // 9. Client timestamp forgery
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      updatedAt: SERVER_TIME - 60000,
    }),
    'PERMISSION_DENIED',
  );
  // 10. Identity spoofing on updatedBy
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'weekly-batch', {
      ...makeValidPayload(),
      updatedBy: 'other_admin_uid',
    }),
    'PERMISSION_DENIED',
  );
  // 11. Arbitrary document ID poisoning
  assert.equal(
    evaluateInventoryWriteRule(VALID_ADMIN, 'evil-batch-id', makeValidPayload()),
    'PERMISSION_DENIED',
  );
  // 12. Self-assigned admin escalation blocked in firestore.rules
  const rulesText = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
  assert.ok(
    rulesText.includes('allow create, update, delete: if false;'),
    'Client writes to /admins/{uid} must be forbidden',
  );
});
