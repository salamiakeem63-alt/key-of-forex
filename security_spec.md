# Security Specification — Key of Forex Academy

## 1. Data Invariants
1. **Owner Authority**: Only a verified admin (`request.auth != null && request.auth.token.email_verified == true` matching the bootstrapped owner email or `/admins/{uid}`) may create, update, or delete `/analyses/{analysisId}` documents.
2. **Public Feed Isolation**: Visitors may `get` and `list` `/analyses/{analysisId}` ONLY where `resource.data.isPublished == true`. Unpublished drafts are hidden from non-admins.
3. **PII Isolation**: `/subscribers/{subscriberId}` contains subscriber email addresses (PII). Visitors may only `create` a valid subscription record with `createdAt == request.time`. `get`, `list`, and `delete` on `/subscribers` are strictly restricted to `isAdmin()`, and `update` is disabled (`false`).
4. **Immutability & Temporal Integrity**: On `/analyses`, `createdAt` and `authorId` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema & Size Bounds**: Every string field has strict `.size()` caps, IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and shadow/extra fields are rejected via `hasAll` + `hasOnly` and `affectedKeys().hasOnly(...)`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Analysis Create**: Anonymous user attempts `POST /analyses/a1` -> denied (`!isAdmin()`).
2. **Non-Admin Signed-In User Create**: Authenticated user with different email attempts `POST /analyses/a2` -> denied (`!isAdmin()`).
3. **Unverified Admin Email Spoof**: User with `email_verified: false` matching owner email attempts write -> denied (`email_verified == true` required).
4. **Shadow Field Injection on Analysis**: Admin attempts `create` with extra field `{ isFeatured: true }` -> denied (`hasOnly` check).
5. **Invalid Enum Value**: Admin attempts `create` with `side: "Short"` or `status: "Deleted"` -> denied (`in ['Buy', 'Sell', 'Wait']`).
6. **Oversized Notes / Denial-of-Wallet**: Admin attempts `create` with `notes` > 4000 chars or `chartImage` > 250000 chars -> denied.
7. **ID Poisoning**: Attempt to write `/analyses/bad$id..` or 200-char ID -> denied (`isValidId`).
8. **Client-Spoofed Timestamp**: Admin sends backdated `createdAt` instead of `serverTimestamp()` -> denied (`== request.time`).
9. **Immutable Field Tampering**: Admin attempts to alter `createdAt` or `authorId` during `update` -> denied.
10. **PII Subscriber Read Leak**: Unauthenticated or non-admin user attempts `get` or `list` on `/subscribers` -> denied (`isAdmin()`).
11. **Malformed Subscriber Email**: Visitor submits `{ email: "not-an-email", createdAt: serverTimestamp() }` -> denied (`matches` regex).
12. **Self-Assigned Admin Escalation**: Visitor or non-admin user attempts `setDoc` on `/admins/{uid}` -> denied (`allow create, update, delete: if false`).
