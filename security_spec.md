# CampusIQ Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Identity & Email Verification**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: Sensitive user PII (`email`, `phone`, `rollNumber`, `cgpa`) lives exclusively in `/users/{userId}/private/profile` and is strictly readable/writable only by `isOwner(userId)` or `isAdmin()`.
3. **Anti-Privilege-Escalation**: Users creating `/users/{userId}` can only self-register as `STUDENT` (unless they are the bootstrapped admin email or already hold a verified `/admins/{uid}` or `/faculty/{uid}` marker). Users cannot change their own `role` field on update; only an admin can promote/demote via `/admins` or `/faculty` and user updates.
4. **Master Gate on Subcollections**: `/support_tickets/{ticketId}/messages/{messageId}` checks parent ticket ownership (`userId == request.auth.uid`) or staff role (`isStaff()`). `/chat_sessions/{sessionId}/messages/{messageId}` verifies the parent session belongs to `request.auth.uid`.
5. **Terminal State Locking**: Closed support tickets (`status == 'Closed'`) cannot be modified by students; only `isAdmin()` can reopen or adjust closed tickets.
6. **Knowledge Base Governance**: Only `isAdmin()` can create, update, or delete `/kb_documents` and `/kb_chunks`.
7. **Immutable Audit Logs**: `/audit_logs` are append-only (`allow update, delete: if false`) and readable only by `isAdmin()`.
8. **Temporal Integrity**: Creation timestamps (`createdAt`) and update timestamps (`updatedAt`) are verified against `request.time`, and `createdAt` / `userId` / `uid` are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Role Escalation on Registration**: Student creates `/users/{uid}` with `role: "ADMIN"`.
2. **Role Mutation on Update**: Student updates `/users/{uid}` changing `role` from `"STUDENT"` to `"FACULTY"`.
3. **Unverified Email Spoof**: Request has `email: "24wh1a6633@bvrithyderabad.edu.in"` with `email_verified: false`.
4. **Cross-User PII Read**: Student A attempts `get` on `/users/{studentB}/private/profile`.
5. **Shadow Field Injection**: Student creates `/support_tickets/{id}` with extra ghost field `isApproved: true`.
6. **ID Poisoning**: Client writes to `/support_tickets/` with a 500-character ID or invalid characters (`../../etc`).
7. **Blanket Chat Scrape**: Student attempts `list` on `/chat_sessions` without filtering by `userId == request.auth.uid`.
8. **Orphaned Ticket Message**: Student posts to `/support_tickets/nonexistent/messages/m1` or another student's ticket.
9. **Unauthorized KB Poisoning**: Student attempts to write a prompt-injected document to `/kb_chunks/c1`.
10. **Closed Ticket Tampering**: Student updates a `Closed` ticket back to `Submitted`.
11. **Timestamp Forgery**: Client submits `createdAt` in the past/future instead of `request.time`.
12. **Audit Log Erasure**: Any user (even admin) attempts `delete` on `/audit_logs/{logId}`.
