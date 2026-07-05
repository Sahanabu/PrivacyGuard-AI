# PrivacyGuard AI - API Documentation

Base URL: `http://localhost:5000/api` (development)

## Authentication

All protected endpoints require: `Authorization: Bearer <token>`

---

## Auth Endpoints

### POST /auth/register
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "organization": "Acme Corp"
}
```

**Response:** `{ success, data: { user, token } }`

### POST /auth/login
**Body:** `{ "email", "password", "mfaToken?" }`
**Response:** `{ success, data: { user, token }, mfaRequired? }`

### GET /auth/me
Get current user profile. Requires auth.

### PUT /auth/profile
Update profile. Body: `{ name, organization, preferences }`

### POST /auth/mfa/setup
Generate MFA secret and QR code.

### POST /auth/mfa/enable
Body: `{ "token": "123456" }`

---

## Scanner Endpoints

### POST /scanner/text
Scan text for PII.

**Body:** `{ "text": "John Doe, email: john@example.com" }`
**Response:** Scan object with sensitiveItems, anonymizedText, scores

### POST /scanner/upload
Upload file for scanning. Multipart form: `file`

**Supported:** PDF, DOCX, CSV, TXT, JPEG, PNG (max 10MB)

### GET /scanner
List user's scans (last 50).

### GET /scanner/:id
Get scan details with original and anonymized text.

### GET /scanner/:id/recommendations
Get AI-powered privacy recommendations.

### GET /scanner/files
List uploaded files.

---

## Consent Endpoints

### POST /consent
Grant consent.

**Body:**
```json
{
  "dataTypes": ["email", "phone", "name"],
  "purpose": "AI document analysis",
  "aiProcessing": true,
  "dataRetention": "30 days",
  "scope": "partial"
}
```

### GET /consent
List consents. Query: `?status=active`

### GET /consent/history
Full consent audit trail.

### PUT /consent/:id
Update consent preferences.

### POST /consent/:id/withdraw
Withdraw consent.

---

## Compliance Endpoints

### POST /compliance/check
Run compliance check.

**Body:** `{ "framework": "gdpr|dpdp|iso27001", "scanId?": "..." }`

### GET /compliance/check-all
Run all framework checks. Query: `?scanId=...`

### GET /compliance/reports
List compliance reports. Query: `?framework=gdpr`

### GET /compliance/reports/:id
Get specific report.

---

## Chatbot / Dashboard

### POST /chatbot/chat
Send message to AI Assistant (via Safety Gateway).

**Body:** `{ "message": "Is my data safe?", "scanId?": "..." }`

### GET /chatbot/dashboard
Get dashboard data (scores, recent activity, charts).

---

## Reports

### GET /reports/audit
Get audit logs. Query: `?page=1&action=login&status=success`

### GET /reports/audit/export
Export audit logs as CSV.

### POST /reports/privacy
Generate privacy report.

### GET /reports/risk
Get risk assessment report with AI predictions.

---

## Admin Endpoints (admin/compliance_officer only)

### GET /admin/users
List all users.

### PUT /admin/users/:id/role
Body: `{ "role": "admin|user|compliance_officer" }`

### PUT /admin/users/:id/toggle
Toggle user active status.

### GET /admin/stats
System statistics.

### GET /admin/ai-requests
All AI requests across users.

### GET /admin/analytics
Privacy analytics data.

---

## Health Check

### GET /api/health
```json
{
  "success": true,
  "message": "PrivacyGuard AI API is running",
  "version": "1.0.0"
}
```

## Error Responses

```json
{
  "success": false,
  "message": "Error description"
}
```

Status codes: 400 (validation), 401 (unauthorized), 403 (forbidden), 404 (not found), 500 (server error)
