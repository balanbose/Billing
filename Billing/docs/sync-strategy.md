# Offline-first synchronisation

## Local data

- Web: IndexedDB (for example Dexie), with a resilient service worker.
- Mobile/desktop: SQLite via platform adapters. Keep data encrypted at rest
  where platform support permits.
- Local tables mirror cloud entities plus `_sync` metadata:
  `id`, `server_version`, `local_version`, `updated_at`, `deleted_at`,
  `operation`, `dirty`, `sync_attempt`, and `last_error`.

## Identity and ordering

Every offline mutation uses a ULID/UUID and an idempotency key. The API stores
an immutable sync receipt for `(device_id, idempotency_key)`, so retries are
safe. Each entity has a monotonic server version. Local clocks are not used
for authoritative server timestamps.

## Online/offline flow

1. Validate and apply a sale locally in a transaction.
2. Write a local outbox row and UI "queued/syncing/synced" state.
3. Pull server changes by cursor; apply in server-version order.
4. Push outbox batches with idempotency keys.
5. Server validates tenant/branch permissions, current catalog/tax/pricing,
   inventory and sale rules, then atomically records the sale and changes.
6. Return canonical server IDs and versions; the client reconciles its UUID.

Sales should be posted locally so a receipt can be printed even offline.
Inventory decreases locally and is reconciled server-side. Use a sellable-stock
reservation/negative-stock policy chosen by the shop.

## Conflict policy

- Scalar reference-data edits: last-writer-wins only if a field merge is
  unsafe; otherwise surface an admin conflict.
- Catalog/pricing/tax: server effective-dated catalog wins for later sync;
  posted receipts retain snapshots.
- Sales: immutable after posted. Corrections/refunds create new records.
- Inventory: use movement append semantics and a server recomputed balance.
- No silent overwrite of employee/user/permission changes.

## Edge cases

- Add per-device/branch cursors and resumable paging.
- Deleting locally dirty entities is tombstone + conflict/review, not hard
  deletion.
- Large payloads use paging and bounded batches.
- Syncable clocks are represented in UTC; branch local date is a computed
  field for reports.
- A token-expiry or permission change pauses sync and prompts re-authentication.

