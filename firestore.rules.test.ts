/**
 * Security Rule Verification Suite — Chapinik B2B Orders & Designs
 * Verifies the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 * Run against the Firebase Emulator Suite when validating rules locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: "create" | "update" | "get" | "list";
  actor: { uid: string; email: string; email_verified: boolean };
  payload?: Record<string, unknown>;
  expected: "PERMISSION_DENIED";
  enforcedBy: string;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: "Identity Spoofing on Order Create",
    collectionPath: "orders/CNK-111111",
    operation: "create",
    actor: { uid: "attacker", email: "attacker@example.com", email_verified: true },
    payload: { ownerId: "victim-uid", trackingCode: "CNK-111111", status: "submitted" },
    expected: "PERMISSION_DENIED",
    enforcedBy: "incoming().ownerId == request.auth.uid",
  },
  {
    id: 2,
    name: "State Shortcutting on Order Create",
    collectionPath: "orders/CNK-222222",
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { ownerId: "user1", trackingCode: "CNK-222222", status: "shipped" },
    expected: "PERMISSION_DENIED",
    enforcedBy: "incoming().status == 'submitted'",
  },
  {
    id: 3,
    name: "Shadow Field Injection on Create",
    collectionPath: "orders/CNK-333333",
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { ownerId: "user1", trackingCode: "CNK-333333", isPaid: true },
    expected: "PERMISSION_DENIED",
    enforcedBy: "isValidOrder -> data.keys().hasOnly(...)",
  },
  {
    id: 4,
    name: "Client Timestamp Forgery",
    collectionPath: "orders/CNK-444444",
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { ownerId: "user1", trackingCode: "CNK-444444", createdAt: "2020-01-01T00:00:00Z" },
    expected: "PERMISSION_DENIED",
    enforcedBy: "incoming().createdAt == request.time",
  },
  {
    id: 5,
    name: "Oversized ID Poisoning",
    collectionPath: `orders/${"A".repeat(200)}`,
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    expected: "PERMISSION_DENIED",
    enforcedBy: "isValidId(orderId) && size() <= 128",
  },
  {
    id: 6,
    name: "Unverified Admin Email Spoof",
    collectionPath: "orders/CNK-111111",
    operation: "get",
    actor: { uid: "spoof", email: "mancirus@gmail.com", email_verified: false },
    expected: "PERMISSION_DENIED",
    enforcedBy: "isVerified() -> request.auth.token.email_verified == true",
  },
  {
    id: 7,
    name: "Cross-Tenant PII Read",
    collectionPath: "orders/CNK-111111/private/contact",
    operation: "get",
    actor: { uid: "other-user", email: "other@example.com", email_verified: true },
    expected: "PERMISSION_DENIED",
    enforcedBy: "Master Gate parent order ownerId check",
  },
  {
    id: 8,
    name: "Orphaned Line Item Create",
    collectionPath: "orders/CNK-999999/items/item-1",
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    expected: "PERMISSION_DENIED",
    enforcedBy: "getAfter(/databases/$(database)/documents/orders/$(orderId)).data.ownerId == request.auth.uid",
  },
  {
    id: 9,
    name: "Terminal State Mutation",
    collectionPath: "orders/CNK-111111",
    operation: "update",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { note: "changed after cancel" },
    expected: "PERMISSION_DENIED",
    enforcedBy: "!isTerminalStatus(existing().status)",
  },
  {
    id: 10,
    name: "Value Poisoning on Whitelisted Update Field",
    collectionPath: "orders/CNK-111111",
    operation: "update",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { note: "x".repeat(5000) },
    expected: "PERMISSION_DENIED",
    enforcedBy: "isValidOrder(incoming()) -> note.size() <= 500",
  },
  {
    id: 11,
    name: "Owner Status Escalation",
    collectionPath: "orders/CNK-111111",
    operation: "update",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { status: "production" },
    expected: "PERMISSION_DENIED",
    enforcedBy: "Owner branch restricts status transition to 'cancelled' only",
  },
  {
    id: 12,
    name: "Unbounded Array / Invalid Spec Element",
    collectionPath: "orders/CNK-111111/items/item-2",
    operation: "create",
    actor: { uid: "user1", email: "u1@example.com", email_verified: true },
    payload: { specs: [12345] },
    expected: "PERMISSION_DENIED",
    enforcedBy: "specs.size() <= 10 && (specs.size() == 0 || specs[0] is string)",
  },
];
