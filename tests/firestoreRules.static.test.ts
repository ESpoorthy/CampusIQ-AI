import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

describe('Firestore Security Rules Invariants', () => {
  it('enforces global default-deny safety net', () => {
    expect(rulesContent).toContain('match /{document=**}');
    expect(rulesContent).toContain('allow read, write: if false;');
  });

  it('requires verified tokens and prevents client-side privilege escalation on user create', () => {
    expect(rulesContent).toContain('request.auth.token.email_verified == true');
    expect(rulesContent).toContain("incoming().role == 'STUDENT'");
    expect(rulesContent).toContain("incoming().role == 'ADMIN' && isBootstrappedAdmin()");
  });

  it('isolates PII inside /users/{userId}/private/{docId}', () => {
    expect(rulesContent).toContain('match /private/{docId}');
    expect(rulesContent).toContain('allow get: if isValidId(userId) && isValidId(docId) && (isOwner(userId) || isAdmin())');
  });

  it('enforces immutable audit logs and terminal closed-ticket state locking', () => {
    expect(rulesContent).toContain('match /audit_logs/{logId}');
    expect(rulesContent).toContain('allow update, delete: if false;');
    expect(rulesContent).toContain("existing().status != 'Closed'");
  });
});
