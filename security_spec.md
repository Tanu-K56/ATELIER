# ATELIER Firestore Security Specification

## 1. Data Invariants
- Users may only read or mutate their own `/users/{userId}` PII profile and `/users/{userId}/savedDesigns/{designId}` documents unless the caller is a verified administrator.
- Users creating a `/users/{userId}` profile cannot assign themselves `tier: "Private Client"` or create an `/admins/{uid}` record.
- Every order created at `/orders/{orderId}` must bind `userId == request.auth.uid`, initialize at `stage == "confirmed"`, use server timestamps (`request.time`), and enforce strict numeric bounds.
- Terminal orders (`stage == "dispatched"`) cannot be modified by anyone via client SDKs.
- Only verified administrators (`email_verified == true` and bootstrapped admin email or `/admins/{uid}` membership) can manage `/products/{productId}` or advance order stages.

## 2. Adversarial "Dirty Dozen" Payloads
1. Cross-user profile read (`get /users/other_uid`) as non-admin -> `PERMISSION_DENIED`.
2. Unverified-email admin spoof (`email == '261fa18001@gmail.com'`, `email_verified == false`) -> `PERMISSION_DENIED`.
3. Self-privilege escalation on create (`tier: 'Private Client'`) -> `PERMISSION_DENIED`.
4. Shadow field injection on profile update (`{ name: 'Aria', isAdmin: true }`) -> `PERMISSION_DENIED`.
5. Oversized ID poisoning (`create /users/other_uid/savedDesigns/` + 500-char ID) -> `PERMISSION_DENIED`.
6. Owner spoofing on order creation (`userId: 'victim_uid'`) -> `PERMISSION_DENIED`.
7. Order stage shortcutting on create (`stage: 'dispatched'`) -> `PERMISSION_DENIED`.
8. Non-admin updating order stage -> `PERMISSION_DENIED`.
9. Updating an already-dispatched order even as admin -> `PERMISSION_DENIED`.
10. Unauthenticated list scrape on `/orders` or `/users` -> `PERMISSION_DENIED`.
11. Unbounded wishlist array injection (> 50 items) -> `PERMISSION_DENIED`.
12. Client-forged `createdAt` timestamp instead of `request.time` -> `PERMISSION_DENIED`.
