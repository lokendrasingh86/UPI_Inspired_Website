
# UPI-Inspired Wallet & QR Transaction System
## System Blueprint • Level-wise Strategy • Day-wise Execution Plan

> **Purpose**
> This Markdown document is a **working guide** while building the project.
> It is written to help you think like a backend/system engineer while developing,
> not as a tutorial or assignment.

---

## 1. Why This Project Exists
Most projects stop at CRUD. This project exists to deeply understand:
- How transactions are executed
- How backend controls money movement
- How systems evolve from basic → reliable

This is a **learning simulation**, not a real UPI system.

---

## 2. System Roles

### 2.1 Wallet User
- Owns a wallet
- Sends/receives money via QR
- Views transaction status

### 2.2 Backend System (Source of Truth)
- Controls balances
- Validates every transaction
- Maintains transaction lifecycle

---

## 3. LEVEL 1 — Baseline System (Beginner)

### Goal
Make the system **work end-to-end** with the simplest logic.

### Capabilities
- Authentication
- Wallet creation
- Add money (fake)
- QR-based receiver identification
- Direct balance transfer

### Transaction Logic (v1)
1. Sender scans QR
2. Frontend sends receiverId + amount
3. Backend validates auth
4. Backend checks balance
5. Backend debits sender
6. Backend credits receiver
7. Transaction saved as SUCCESS

### APIs
- POST /auth/login
- GET /wallet
- POST /wallet/add-money
- POST /transaction/send

---

## 4. LEVEL 2 — Correctness & Control (Intermediate)

### Why Level 1 is Not Enough
- No transaction visibility
- No duplicate protection
- No limits

### New Capabilities
- Transaction states: INITIATED, PENDING, SUCCESS, FAILED
- Idempotency (duplicate prevention)
- Daily/monthly limits

### Transaction Logic (v2)
1. Create transaction → INITIATED
2. Run validations
3. Move to PENDING
4. Execute balance update
5. Mark SUCCESS or FAILED

### APIs Added
- GET /transaction/:id/status
- GET /transaction/history

---

## 5. LEVEL 3 — Reliability & Safety (Advanced)

### Problems Still Remaining
- Partial failure can corrupt balance

### New Capabilities
- Database transactions
- Rollback on failure
- QR expiry
- Fraud-like checks

### Transaction Logic (v3)
1. Begin DB transaction
2. Debit sender
3. Credit receiver
4. If any step fails → rollback
5. Commit transaction

---

## 6. Full Transaction Lifecycle (CORE)

SCAN → VALIDATE → INITIATE → PENDING → COMMIT → SUCCESS / FAILED

This flow should always remain **true**, even if features change.

---

## 7. Failure & Edge Case Handling
- Insufficient balance
- Invalid / expired QR
- Duplicate request
- Receiver not found

---

## 8. DAY-WISE DEVELOPMENT STRATEGY

### LEVEL 1 (Days 1–7)
- Day 1: Project setup + DB schema
- Day 2: Authentication
- Day 3: Wallet & balance logic
- Day 4: Add money
- Day 5: QR generation
- Day 6: QR scanning
- Day 7: Basic transaction flow

### LEVEL 2 (Days 8–15)
- Day 8: Transaction history
- Day 9: Transaction states
- Day 10: Failure handling
- Day 11: Duplicate protection
- Day 12: Limits
- Day 13: Filters & pagination
- Day 14–15: Refactor & cleanup

### LEVEL 3 (Days 16–25)
- Day 16: DB transactions & rollback
- Day 17: QR expiry
- Day 18: Fraud simulation
- Day 19: Security hardening
- Day 20: Testing
- Day 21–22: UI polish
- Day 23: Deployment
- Day 24: Docs
- Day 25: Resume + interview prep

---

## 9. How to Use This File
- Keep this open while coding
- Build **level by level**
- Never skip transaction logic
- Add comments in code mapping to sections here

---

## 10. Final Note
If you can explain this system clearly,
you are no longer a beginner developer.
