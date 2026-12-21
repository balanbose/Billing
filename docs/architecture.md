# Production architecture

## Logical components

- **React web POS/admin**: responsive POS and branch management on supported
  browsers.
- **React Native + Expo POS**: Android, iOS, and Windows via Expo tooling.
  Platform adapters isolate SQLite, secure storage, Bluetooth, camera/barcode,
  and printer APIs.
- **NestJS API**: REST (and, where useful, WebSocket) BFF; authentication,
  authorization, business rules, sync import, idempotency, reports, and audit.
- **PostgreSQL**: system of record for cloud state.
- **Object storage**: optional product images and report exports.
- **Redis**: optional API cache/rate limiting/job coordination.
- **Workers**: report generation, cloud backups, exports, and sync-heavy jobs.
- **Cloud gateway/load balancer**: TLS termination, routing, WAF/rate limiting.

## Platform packaging

One shared TypeScript domain package should contain billing, validation,
permissions, and sync conflict policy. React web and Expo should share UI
components only where practical; platform-specific native modules stay behind
adapters. Windows desktop is packaged from the web app (for example Electron)
or an Expo Windows target only if feature/API support is approved. Electron is
the safer Windows desktop recommendation for direct printer hardware access,
with web/Electron IPC.

## Core bounded contexts

- Identity and employees
- Organization and branches
- Catalog (products, variants/flavours, prices)
- Inventory (stock, movements, adjustments)
- Sales (bills, lines, payments, refunds)
- Pricing and taxes
- Printing
- Synchronisation
- Reports and audit

## API shape

- `/auth/*`, `/branches/*`, `/catalog/*`, `/inventory/*`
- `/sales/*`, `/payments/*`, `/reports/*`, `/sync/*`, `/admin/*`
- Mutating sync/API requests carry an idempotency key and `ifMatch` version
  where applicable.
- Authoritative server timestamps are used for reports and audit. Client
  timestamps are captured separately.

## Reliability

- Stateless API replicas behind a load balancer.
- PostgreSQL transactions for inventory/sales/payment consistency.
- Append-only inventory movements and immutable posted sales.
- Outbox pattern for downstream effects (receipts, reports, webhooks).
- Health checks, structured logs, metrics, traces, and alerting.
- Tested backup/restore and point-in-time recovery.

## Project structure

The monorepo should remain the implementation target:

```text
apps/web
apps/admin
apps/mobile
services/api
packages/billing-core
packages/shared-types
packages/domain
packages/ui
infra/
docs/
```

Deployable app/API manifests, migrations, and environment examples should live
with their owning package.

