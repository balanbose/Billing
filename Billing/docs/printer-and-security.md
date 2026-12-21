# Bluetooth printing and security

## Printer compatibility

Target ESC/POS thermal printers (58 mm or 80 mm) over BLE or classic Bluetooth.
Prefer printers with a documented SDK or ESC/POS implementation. Use platform
adapters:

- Android: Bluetooth permissions, Android 12+ runtime rules, bonded/unbonded
  discovery, classic RFCOMM/SPP or BLE GATT depending on printer.
- iOS: CoreBluetooth for BLE printers or approved vendor SDKs; classic
  Bluetooth generally requires MFi/vendor integration.
- Windows: Win32 Bluetooth/Windows.Devices.Bluetooth or vendor SDK for BLE;
  classic Bluetooth via serial/SPP or vendor libraries.
- Web: Web Bluetooth for supported browsers/devices; otherwise a native bridge,
  Electron, or desktop companion. Browser support is uneven and may require
  user gesture/secure context.

ESC/POS content should be generated as a pure TypeScript receipt document then
rendered to bytes. Include text, line feeds, alignment, bold, QR where
supported, logo/raster fallback, and 58/80 mm width handling. Use 203/300 DPI
printer resolution when configured. Add print status, timeout, queue, retries,
and one retry-per-receipt idempotency record. Bluetooth can require pairing,
distance/obstruction, MTU, flow control, and vendor-specific nuances.

## Security

- OAuth/OIDC or a managed identity provider; NestJS validates short-lived
  access tokens.
- Securely stored refresh tokens/keystore/Keychain/Credential Manager.
- RBAC plus branch and organization scopes. Every API query is tenant scoped.
- Least privilege permissions for sale void/refund, discount, inventory
  adjustment, employee, report export, and sync administration.
- Password Argon2id/bcrypt (cost tuned), account lockout/rate limiting/MFA
  for privileged users.
- TLS everywhere, HSTS, secure cookies for web, CSRF protection, CSP.
- Encrypt local sensitive data and cloud secrets; KMS-managed keys and rotation.
- Audit employee/device/IP changes and posted/void/refund sales.
- Validate/size-limit sync payloads and use idempotency/rate limiting.
- Dependency scanning, SAST/DAST, secret scanning, signed builds and mobile
  binary integrity.
- Privacy/retention policy, least data collection, export/deletion workflows,
  and PCI scope minimization. Never store raw card PAN/CVV; use a PCI-approved
  payment provider tokenization flow.

