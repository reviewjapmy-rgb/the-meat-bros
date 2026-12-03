# Security Specification — The Meat Bros Live Weekly Batch & Inventory Tracker

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside `/inventory/{batchId}` and `/admins/{uid}` is unconditionally denied (`allow read, write: if false;`).
2. **Single Known Public Document**: Public visitors may only `get` `/inventory/weekly-batch` (validated by `isValidId(batchId) && batchId == 'weekly-batch'`). Collection listing (`allow list`) on `/inventory` and `/admins` is strictly denied to prevent scraping.
3. **Zero PII in Public Storefront**: `/inventory/weekly-batch` contains only stock counts, batch breed/price metadata, weekly drop date, server timestamp `updatedAt`, and admin UID `updatedBy` (no email, phone, or personal info).
4. **Verified Admin-Only Writes**: Only an authenticated, email-verified admin (`request.auth.token.email == 'skyepie721@gmail.com' && request.auth.token.email_verified == true` or verified user present in `/admins/$(request.auth.uid)`) may `create` or `update` `/inventory/weekly-batch`.
5. **Strict Schema, Bounds & Server Timestamps**: Every write must pass `isValidWeeklyBatchInventory(incoming())`, enforcing exact required/allowed keys (`hasAll` + `hasOnly`), string length bounds (matching `firebase-blueprint.json`), integer stock range (`0 <= stock <= 999`), `updatedBy == request.auth.uid`, and `updatedAt == request.time`.
6. **Zero Self-Assigned Privilege Escalation**: Client writes (`create`, `update`, `delete`) to `/admins/{uid}` are strictly forbidden.
7. **Deletion Guard**: `/inventory/weekly-batch` cannot be deleted by clients (`allow delete: if false;`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous client tries to `setDoc(/inventory/weekly-batch, { ...validPayload })`.
2. **Unverified Admin Email Spoof**: User with `email: 'skyepie721@gmail.com'` and `email_verified: false` tries to update `/inventory/weekly-batch`.
3. **Non-Admin Authenticated Write**: Regular signed-in Google user (`email: 'customer@example.com'`, `email_verified: true`) tries to update stock counts.
4. **Shadow Field Injection**: Admin sends all required fields plus ghost field `isFreePromo: true`.
5. **Negative Stock Value Poisoning**: Admin tries to set `tomahawkStock: -5`.
6. **Out-of-Bounds Stock Poisoning**: Admin tries to set `ribeyeStock: 99999` (exceeds max 999).
7. **Type Confusion Poisoning**: Admin tries to set `striploinStock: "12"` (string instead of integer).
8. **Oversized String DoS**: Admin tries to set `weeklyDropDate` to a 500-character string (exceeds `maxLength: 80`).
9. **Client Timestamp Forgery**: Admin sends a forged past/future `updatedAt` timestamp instead of `request.time`.
10. **Identity Spoofing on `updatedBy`**: Admin sets `updatedBy: 'other-admin-uid'` instead of `request.auth.uid`.
11. **Arbitrary Document ID Poisoning**: Admin tries to write `/inventory/../../evil` or `/inventory/random-batch-id`.
12. **Self-Assigned Admin Escalation**: Authenticated user attempts `create` on `/admins/{request.auth.uid}` with `{ role: 'admin', createdAt: request.time }`.
