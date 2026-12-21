# PostgreSQL schema (initial)

UUID primary keys are recommended. Money is stored as integer minor units and
currency is captured on every sale. Prices/tax rules are effective-dated.

## Organizations and identity

- `organizations(id, name, active, created_at, updated_at)`
- `branches(id, organization_id, name, code, address, timezone, active, ...)`
- `users(id, organization_id, employee_code, display_name, email, password_hash,
  active, created_at, updated_at)`
- `branch_memberships(user_id, branch_id, role_id)`
- `roles(id, organization_id, name, system_role)`
- `permissions(id, code, description)`
- `role_permissions(role_id, permission_id)`
- `refresh_sessions(id, user_id, token_hash, device_id, expires_at, revoked_at)`

## Catalog

- `categories(id, organization_id, name, parent_id, active, ...)`
- `products(id, organization_id, sku, name, category_id, base_price_minor,
  currency, tax_code_id, track_inventory, active, ...)`
- `flavours(id, organization_id, name, active, ...)`
- `product_flavours(product_id, flavour_id, extra_price_minor)`
- `tax_codes(id, organization_id, name, active)`
- `tax_rates(id, tax_code_id, region_code, rate_basis_points,
  effective_from, effective_to)`
- `price_lists(id, organization_id, name, currency, active)`
- `price_list_items(price_list_id, product_id, unit_price_minor,
  effective_from, effective_to)`

## Inventory

- `inventory_items(branch_id, product_id, flavour_id nullable, on_hand,
  reorder_point)`
- `inventory_movements(id, branch_id, product_id, flavour_id, type,
  quantity_delta, reason, reference_type, reference_id, performed_by,
  occurred_at, sync_id)`

`inventory_items` is an aggregate/cache; movements are the audit source.
Negative movement is not allowed unless a deliberate, permissioned back-order
workflow is enabled.

## Sales

- `sales(id, organization_id, branch_id, bill_number, status, employee_id,
  customer_id nullable, subtotal_minor, discount_minor, tax_minor,
  rounding_minor, total_minor, currency, opened_at, posted_at,
  client_created_at, sync_id, version, updated_at)`
- `sale_lines(id, sale_id, product_id, flavour_id nullable, quantity,
  unit_price_minor, discount_minor, tax_code_snapshot, tax_rate_basis_points,
  tax_minor, total_minor)`
- `discounts(id, organization_id, name, kind, value, active,
  effective_from, effective_to)`
- `sale_discounts(sale_id, discount_id nullable, kind, value_snapshot,
  amount_minor)`
- `payments(id, sale_id, method, amount_minor, reference, status,
  processed_at, sync_id)`
- `refunds(id, sale_id, amount_minor, reason, employee_id, status, created_at)`
- `sale_sequences(branch_id, fiscal_date, last_number)` (or atomic DB sequence)

## Printer and sync

- `printer_profiles(id, branch_id, name, transport, address_or_identifier,
  paper_width_mm, active)`
- `sync_outbox(id, device_id, aggregate_type, aggregate_id, operation,
  payload, client_version, idempotency_key, status, attempt_count,
  last_error, created_at)`
- `sync_receipts(device_id, entity_type, entity_id, server_version,
  ack_cursor, applied_at)`
- `audit_events(id, organization_id, actor_id, branch_id, action,
  entity_type, entity_id, before_json, after_json, ip, created_at)`

## Indexing and constraints

- Unique `branches(organization_id, code)`
- Unique `products(organization_id, sku)`
- Unique sale bill number per branch/fiscal period
- indexes on sales(branch_id, posted_at), movements(branch_id, occurred_at),
  payments(sale_id), and sync aggregate keys
- PostgreSQL constraints/checks for non-negative quantities/amounts and valid
  payment/sale statuses

