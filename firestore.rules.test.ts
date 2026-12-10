/**
 * Reference test suite documenting expected PERMISSION_DENIED outcomes
 * for adversarial payloads against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Cross-user PII get', path: 'users/otherUser', op: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', path: 'products/prod-1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Self-assigned tier on user create', path: 'users/selfUser', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow ghost field update', path: 'users/selfUser', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized document ID poisoning', path: 'users/selfUser/savedDesigns/' + 'a'.repeat(300), op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Order userId spoofing', path: 'orders/ord-1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Order stage shortcut on create', path: 'orders/ord-2', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Customer updating order stage', path: 'orders/ord-1', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Mutating terminal dispatched order', path: 'orders/ord-dispatched', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Blanket users list query by non-admin', path: 'users', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized wishlist array injection', path: 'users/selfUser', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', path: 'orders/ord-3', op: 'create', expected: 'PERMISSION_DENIED' },
] as const;
