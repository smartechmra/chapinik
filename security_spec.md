# Security Specification — Chapinik B2B Orders & Saved Designs

## 1. Data Invariants
1. **Identity Integrity**: Every document in `/orders`, `/orders/{orderId}/items`, `/orders/{orderId}/private`, and `/users/{userId}/designs` MUST belong to a verified authenticated user (`request.auth.token.email_verified == true`), and `ownerId` MUST match `request.auth.uid` on creation and remain immutable forever.
2. **Master Gate & Atomicity**: An `OrderItem` or `OrderContact` can ONLY be created when the parent `/orders/{orderId}` document exists in the same atomic batch (`getAfter(...)`) and belongs to `request.auth.uid`.
3. **PII Isolation**: Customer phone, email, and city live strictly inside `/orders/{orderId}/private/contact` and are readable ONLY by the parent order's owner or a verified admin.
4. **State & Terminal Locking**: Customers can create orders ONLY in `status == 'submitted'`. Customers may only edit `note` or cancel (`submitted` -> `cancelled`) while in `submitted` state. Once `status` reaches terminal states (`shipped` or `cancelled`), non-admin updates are permanently blocked.
5. **Temporal Integrity**: `createdAt` and `updatedAt` MUST equal `request.time`; `createdAt` is immutable on update.
6. **Strict Schema & Bounds**: Every string has explicit `.size()` bounds, every document ID is validated with `isValidId()` on single-doc operations, `specs` is bounded to `<= 10` items with element type checking, and shadow/ghost fields are blocked via `hasOnly`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Order Create**: `{ ownerId: "victim-uid", trackingCode: "CNK-111111", ... }` -> DENIED (`ownerId != request.auth.uid`).
2. **State Shortcutting on Create**: `{ status: "shipped", ... }` -> DENIED (`status != 'submitted'`).
3. **Shadow Field Injection on Create**: `{ ...validOrder, isPaid: true }` -> DENIED (`keys().hasOnly(...)`).
4. **Client Timestamp Forgery**: `{ ...validOrder, createdAt: "2020-01-01T00:00:00Z" }` -> DENIED (`createdAt != request.time`).
5. **Oversized ID Poisoning**: Document path `/orders/${"a".repeat(200)}` -> DENIED (`isValidId(orderId)`).
6. **Unverified Admin Email Spoof**: Token with `email: "mancirus@gmail.com", email_verified: false` -> DENIED (`email_verified == true` required).
7. **Cross-Tenant PII Read**: Authenticated non-owner reads `/orders/CNK-111111/private/contact` -> DENIED (Master Gate owner check).
8. **Orphaned Line Item Create**: Create `/orders/NONEXISTENT/items/item1` without parent order -> DENIED (`getAfter` parent check).
9. **Terminal State Mutation**: Owner tries to update `note` on a `cancelled` or `shipped` order -> DENIED (terminal lock).
10. **Value Poisoning on Allowed Update Field**: Owner updates `note` to a 5,000-character string or boolean -> DENIED (`isValidOrder(incoming())` enforces `note is string && note.size() <= 500`).
11. **Owner Status Escalation**: Owner tries to update `status` from `submitted` to `production` -> DENIED (owner action only allows `cancelled`).
12. **Unbounded Array / Invalid Spec Element**: `OrderItem` with `specs: [12345]` or 25 elements -> DENIED (`specs.size() <= 10` and `specs[0] is string`).
