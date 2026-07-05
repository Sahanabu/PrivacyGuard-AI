# PrivacyGuard AI - Architecture

## System Overview

PrivacyGuard AI implements a **six-layer privacy protection architecture** that ensures personal data is never exposed to AI models without proper governance.

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
│  Landing │ Dashboard │ Scanner │ Consent │ Compliance │ AI  │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST API (JWT Auth)
┌──────────────────────────▼──────────────────────────────────┐
│                    BACKEND (Express.js)                      │
│                                                              │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Auth Layer  │  │ API Gateway  │  │ Rate Limiter      │  │
│  │ JWT + RBAC  │  │ + CORS       │  │ + Helmet          │  │
│  └─────────────┘  └──────────────┘  └───────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              PRIVACY PROTECTION ENGINE                │   │
│  │                                                       │   │
│  │  1. PII Detector    → Regex + Pattern Matching       │   │
│  │  2. Data Classifier → Public/Internal/Confidential   │   │
│  │  3. Anonymizer      → Mask/Encrypt/Pseudonymize     │   │
│  │  4. Consent Verifier→ Check active consent records   │   │
│  │  5. Risk Analyzer   → Calculate privacy risk score   │   │
│  │  6. AI Gateway      → Sanitize before AI processing  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Compliance  │  │ AI Services  │  │ File Parsers      │  │
│  │ GDPR/DPDP   │  │ Gemini/OpenAI│  │ PDF/DOCX/CSV      │  │
│  └─────────────┘  └──────────────┘  └───────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    MongoDB Database                          │
│  Users │ Scans │ Consents │ Compliance │ AuditLogs │ AIReq  │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Privacy Scan Flow
1. User uploads file or pastes text
2. File parser extracts text content
3. PII Detector scans for sensitive patterns
4. Data Classifier assigns sensitivity level
5. Anonymizer creates masked version
6. Risk Analyzer calculates privacy score
7. Results stored in MongoDB
8. Before/After comparison displayed

### AI Safety Gateway Flow
1. User sends message to AI Assistant
2. PII detected in prompt
3. Consent Verifier checks active consents
4. Risk Analyzer calculates risk level
5. If critical risk + no consent → **BLOCKED**
6. Otherwise → Anonymize prompt
7. Sanitized prompt sent to Gemini/OpenAI
8. Response logged in AIRequests + AuditLogs

## Security Measures

- **Authentication:** JWT with bcrypt password hashing
- **Authorization:** Role-Based Access Control (user, admin, compliance_officer)
- **MFA:** Optional TOTP-based multi-factor authentication
- **Encryption:** AES-256-CBC for highly confidential data
- **Rate Limiting:** 200 requests per 15 minutes
- **Helmet:** Security headers
- **Audit Logging:** All actions recorded with IP and timestamp

## Scalability

- Stateless API design (horizontal scaling on Render)
- MongoDB Atlas for managed database scaling
- File uploads stored on disk (can migrate to S3/Cloudinary)
- AI provider abstraction (switch between Gemini/OpenAI)
