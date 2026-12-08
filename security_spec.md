# AquaGrid Firestore Security Specification (Phase 0)

## 1. Data Invariants
- Private user PII (`email`, `role`) is strictly isolated in `/users/{userId}/private/info` and readable only by the owning user or an admin.
- Public leaderboard profiles in `/userProfiles/{userId}` contain zero PII and restrict `badges` to at most 10 strings.
- Self-assigned admin escalation is impossible: new `/users/{userId}/private/info` documents must have `role == 'citizen'`.
- `leakageReports/{reportId}` must originate from `request.auth.uid`, initialize with `status == 'reported'`, enforce server timestamps (`request.time`), and allow status transitions (`dispatched`, `resolved`) only by admins.
- `usageLogs/{logId}` and `rainwaterPlans/{planId}` are strictly scoped to `ownerUid == request.auth.uid` (or `isAdmin()`) on both single-document reads and list queries.
- `wardAlerts/{alertId}` can only be created, updated, or deleted by admins.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/leakageReports/rep1`.
2. Unverified email user creating `/userProfiles/u1`.
3. User creating `/users/{uid}/private/info` with `role: "admin"`.
4. User reading another user's `/users/{otherUid}/private/info`.
5. Shadow update adding `extraFlag: true` to `/leakageReports/rep1`.
6. State shortcutting creating `/leakageReports/rep1` directly with `status: "resolved"`.
7. Non-admin updating `status` on `/leakageReports/rep1`.
8. Resource poisoning with >500 char description or >128 char document ID.
9. Client forging `createdAt` timestamp instead of `request.time`.
10. Unbounded array >10 items in `/userProfiles/{uid}.badges`.
11. Unscoped list query on `/usageLogs` for another user's `ownerUid`.
12. Non-admin creating or modifying `/wardAlerts/alert1`.
