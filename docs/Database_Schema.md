# PrivacyGuard AI - Database Schema

Database: `privacyguard-ai` (MongoDB)

## Collections

### Users
```javascript
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: 'user' | 'admin' | 'compliance_officer',
  organization: String,
  isActive: Boolean,
  mfaEnabled: Boolean,
  mfaSecret: String,
  preferences: { theme, language, notifications },
  lastLogin: Date,
  timestamps: true
}
```

### UploadedFiles
```javascript
{
  userId: ObjectId → Users,
  originalName: String,
  fileName: String,
  filePath: String,
  mimeType: String,
  fileSize: Number,
  fileType: 'text|pdf|docx|csv|image|other',
  extractedText: String,
  status: 'uploaded|processing|scanned|failed',
  timestamps: true
}
```

### Scans (SensitiveData)
```javascript
{
  userId: ObjectId → Users,
  fileId: ObjectId → UploadedFiles,
  originalText: String,
  anonymizedText: String,
  sensitiveItems: [{
    type: 'name|email|phone|aadhaar|pan|passport|bank_account|credit_card|address',
    value: String,
    maskedValue: String,
    position: { start, end },
    confidence: Number,
    classification: 'public|internal|confidential|highly_confidential'
  }],
  classification: String,
  privacyScore: Number (0-100),
  riskLevel: 'low|medium|high|critical',
  recommendations: [String],
  status: 'pending|completed|failed',
  timestamps: true
}
```

### ConsentRecords (Consents)
```javascript
{
  userId: ObjectId → Users,
  dataTypes: [String],
  purpose: String,
  aiProcessing: Boolean,
  dataRetention: String,
  status: 'active|withdrawn|expired|pending',
  scope: 'full|partial|minimal',
  grantedAt: Date,
  withdrawnAt: Date,
  expiresAt: Date,
  history: [{ action, timestamp, details }],
  timestamps: true
}
```

### AIRequests
```javascript
{
  userId: ObjectId → Users,
  scanId: ObjectId → Scans,
  provider: 'gemini|openai',
  originalPrompt: String,
  sanitizedPrompt: String,
  response: String,
  consentVerified: Boolean,
  riskScore: Number,
  riskLevel: String,
  piiRemoved: Number,
  status: 'pending|approved|blocked|completed|failed',
  blockedReason: String,
  timestamps: true
}
```

### AuditLogs
```javascript
{
  userId: ObjectId → Users,
  action: 'login|logout|register|upload|scan|ai_request|consent_grant|consent_withdraw|...',
  resource: String,
  resourceId: String,
  details: Mixed,
  ipAddress: String,
  userAgent: String,
  status: 'success|failure|warning',
  timestamps: true
}
// Indexes: { userId, createdAt }, { action }
```

### ComplianceReports (Compliances)
```javascript
{
  userId: ObjectId → Users,
  scanId: ObjectId → Scans,
  framework: 'gdpr|dpdp|iso27001|hipaa',
  score: Number (0-100),
  status: 'compliant|partial|non_compliant',
  findings: [{
    category: String,
    severity: 'low|medium|high|critical',
    description: String,
    recommendation: String,
    resolved: Boolean
  }],
  report: String,
  timestamps: true
}
```

### PrivacyScores
```javascript
{
  userId: ObjectId → Users,
  privacyScore: Number,
  aiTrustScore: Number,
  complianceScore: Number,
  riskLevel: String,
  sensitiveDataCount: Number,
  consentCoverage: Number,
  encryptionStatus: Number,
  aiRequestCount: Number,
  metrics: Mixed,
  timestamps: true
}
```

### Reports
```javascript
{
  userId: ObjectId → Users,
  type: 'privacy|compliance|risk|audit|ai_activity',
  title: String,
  data: Mixed,
  format: 'json|pdf|csv',
  filePath: String,
  timestamps: true
}
```

## Relationships

```
Users ──1:N──→ Scans
Users ──1:N──→ Consents
Users ──1:N──→ AIRequests
Users ──1:N──→ AuditLogs
Users ──1:N──→ Compliances
Users ──1:1──→ PrivacyScores
Users ──1:N──→ UploadedFiles
Scans ──N:1──→ UploadedFiles
```
