# How "Add Money" Security Works in Your UPI Wallet System

## ✅ Your System is ALREADY Secure!

Users **CANNOT** directly add money to their wallets. They must request approval from Loki Bank first.

---

## 🔐 Security Flow (Credit Request System)

### Step 1: User Requests Money
**Endpoint:** `POST /api/wallet/add-money`

**Request:**
```json
{
  "amount": 50000,  // ₹500 in paisa
  "note": "Add money request"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Credit request created. Waiting for bank approval",
  "data": {
    "requestId": "abc-123-def",
    "amount": 50000,
    "status": "PENDING",
    "note": "Add money request"
  }
}
```

⚠️ **Money is NOT added yet! Request is just created with status: PENDING**

---

### Step 2: User Checks Request Status
**Endpoint:** `GET /api/wallet/credit-requests`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc-123-def",
      "amount": 50000,
      "status": "PENDING",  // Can be PENDING, APPROVED, or REJECTED
      "note": "Add money request",
      "createdAt": "2026-02-08T10:30:00Z"
    }
  ]
}
```

---

### Step 3: Bank Admin Views All Pending Requests
**Endpoint:** `GET /api/bank/credit-requests`
**Auth:** Only users with `role: BANK` can access

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc-123-def",
      "userId": "user-123",
      "amount": 50000,
      "status": "PENDING",
      "note": "Add money request",
      "user": {
        "fullName": "Rohan",
        "phone": "+919876543210"
      },
      "createdAt": "2026-02-08T10:30:00Z"
    }
  ]
}
```

---

### Step 4A: Bank Approves Request ✅
**Endpoint:** `POST /api/bank/approve-request`
**Auth:** Only `role: BANK`

**Request:**
```json
{
  "requestId": "abc-123-def"
}
```

**What Happens:**
1. ✅ Money is **credited to user's wallet**
2. ✅ Credit request status → **APPROVED**
3. ✅ Transaction is recorded in database
4. ✅ User's balance is updated

**Response:**
```json
{
  "success": true,
  "message": "Approved ₹500.00 for Rohan",
  "data": {
    "id": "abc-123-def",
    "status": "APPROVED",
    "amount": 50000,
    "approvedAt": "2026-02-08T10:35:00Z"
  }
}
```

---

### Step 4B: Bank Rejects Request ❌
**Endpoint:** `POST /api/bank/reject-request`
**Auth:** Only `role: BANK`

**Request:**
```json
{
  "requestId": "abc-123-def",
  "reason": "Invalid request"  // Optional
}
```

**What Happens:**
1. ❌ NO money is added
2. ❌ Request status → **REJECTED**
3. ❌ User cannot use this request

---

## 🔒 Security Features

### 1. **Role-Based Access Control**
- Only users with `role: BANK` can approve/reject credit requests
- Regular users (`role: CUSTOMER`) can only create and view their own requests

### 2. **Request Limits**
```typescript
// From creditRequest.service.ts
if (amount <= 0) throw new Error("Amount must be greater than 0");
if (amount > 100000) throw new Error("Maximum credit request is ₹1000 per request");
```

### 3. **Status Checks**
- Only `PENDING` requests can be approved/rejected
- Prevents double-approval

### 4. **Audit Trail**
- All requests are logged with:
  - User who requested
  - Bank admin who approved/rejected
  - Timestamp
  - Reason (for rejections)

---

## 🧪 Testing the Flow

### 1. Regular User (Rohan) Adds Money
```bash
POST /api/wallet/add-money
Headers: { "Authorization": "Bearer <rohan_token>" }
Body: { "amount": 50000, "note": "Add ₹500" }
```

### 2. Loki Bank Logs In
```bash
Phone: +919625448112
OTP: 123456
```

### 3. Loki Bank Views Pending Requests
```bash
GET /api/bank/credit-requests
Headers: { "Authorization": "Bearer <loki_bank_token>" }
```

### 4. Loki Bank Approves
```bash
POST /api/bank/approve-request
Headers: { "Authorization": "Bearer <loki_bank_token>" }
Body: { "requestId": "<request_id>" }
```

### 5. Rohan Checks Balance
```bash
GET /api/wallet/balance
Headers: { "Authorization": "Bearer <rohan_token>" }
```
Now shows increased balance! ✅

---

## 📊 Database Schema

### CreditRequest Model
```prisma
model CreditRequest {
  id              String    @id @default(uuid())
  userId          String
  amount          Int       // In paisa
  status          RequestStatus // PENDING, APPROVED, REJECTED
  note            String?
  rejectionReason String?
  approvedBy      String?   // Bank user ID
  approvedAt      DateTime?
  createdAt       DateTime  @default(now())
  
  user            User      @relation(fields: [userId], references: [id])
  approver        User?     @relation("ApprovedBy", fields: [approvedBy], references: [id])
}

enum RequestStatus {
  PENDING
  APPROVED
  REJECTED
}
```

---

## 🎯 Summary

**Your system is secure!** Users cannot add money directly. The flow is:

```
User Request → PENDING Status → Bank Reviews → Approve/Reject → Money Added (or not)
```

This prevents:
- ❌ Self-issued credits
- ❌ Unauthorized money creation
- ❌ Balance manipulation
- ❌ Fraud

Only the **Bank account** (Loki Bank) can actually credit money to users' wallets! 🏦🔒
