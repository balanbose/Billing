# Ice Cream POS

Cross-platform, offline-first POS for a multi-branch ice cream shop.  

## Repository layout

```text
apps/
  web/                 React web application
  mobile/              React Native + Expo application
  admin/               Central React admin application
services/
  api/                 NestJS API
packages/
  billing-core/        Shared, framework-independent billing rules
  shared-types/        Shared contracts and enums
docs/
  architecture.md
  database-schema.md
  sync-strategy.md
  printer-and-security.md
```

The initial implementation is intentionally limited to project scaffolding and
a tested billing calculation module. It does not implement all product
requirements yet.

## Billing core

```bash
cd packages/billing-core
npm install
npm test
```

The core accepts integer minor units for all monetary values and returns a
calculation containing line totals, discount, tax, and grand total.

