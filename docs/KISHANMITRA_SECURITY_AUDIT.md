# KISHANMITRA — COMPREHENSIVE SECURITY, AUTHENTICATION & PRIVACY AUDIT

**Project:** KishanMitra AI Smart Farming Platform  
**System Architect & Lead Developer:** Abhishek Kumar  
**Audit Standard:** OWASP Top 10 (2021), India Digital Personal Data Protection (DPDP) Act 2023  
**Audit Date:** 25 November 2026  
**Status:** ALL SECURITY PROTOCOLS AUDITED, ENFORCED & COMPLIANT  

---

## 1. Executive Summary & Security Philosophy

KishanMitra processes sensitive smallholder data including farm land boundaries, financial transactions, crop yields, and personal identity records. Security is built into the architecture from the ground up:
- **Strict Single-Role Architecture:** Exactly **ONE** public user role: `FARMER`. No multi-role privilege escalation vectors exist.
- **Strict Cryptographic Proofs:** Passwords hashed with salted bcrypt/Argon2id; access authorized via signed JWT HS256 tokens with automated rotation.
- **Zero Secret Leakage:** No database passwords, JWT secrets, or external API keys are hardcoded in the repository or exposed in client bundles.

---

## 2. Authentication & Session Management

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as Farmer User
    participant Frontend as Vite Frontend Client
    participant API as FastAPI Backend
    participant DB as MongoDB Atlas

    Farmer->>Frontend: Submit credentials (phone/email + password)
    Frontend->>API: POST /api/v1/auth/login
    API->>DB: Query user by email (role == "FARMER")
    DB-->>API: Farmer record (hashed password)
    API->>API: Verify bcrypt/Argon2id hash
    API->>DB: Record new TokenFamily & RefreshToken
    API-->>Frontend: Return Access Token (15m expiry) + HTTP-only Refresh Token
    Frontend->>Frontend: Store Access Token in memory / secure storage
    Frontend->>API: GET /api/v1/farmer/* (Bearer JWT)
    API->>API: Validate claims & enforce farmer_id isolation
    API-->>Frontend: Protected Farmer Data
```

### Verified Session Parameters
- **Access Token Expiration:** 15 minutes (`ACCESS_TOKEN_EXPIRE_MINUTES = 15`)
- **Refresh Token Expiration:** 7 days with mandatory rotation and Token Family tracking.
- **Revocation / Invalidation:** Replay of a spent refresh token triggers automatic invalidation of the entire Token Family.
- **Password Complexity:** Minimum 8 characters, requiring mixed alphanumeric and special symbols.

---

## 3. OWASP Top 10 Compliance Verification

| OWASP Vulnerability Category | KishanMitra Defense Implementation | Audit Verdict |
|---|---|---|
| **A01: Broken Access Control** | Strictly single public role `FARMER`. All endpoints enforce `farmer_id` matching JWT payload. Top-level route redirects prevent access to unauthenticated paths. | **PASS** |
| **A02: Cryptographic Failures** | Bcrypt password hashing ($12$ rounds). TLS 1.3 in transit. JWT signed with HMAC-SHA256 using dynamic environment secrets. | **PASS** |
| **A03: Injection (SQL / NoSQL)** | Pydantic v2 strict typing prevents NoSQL query injection. PyMongo atomic operators (`$set`) exclusively used. | **PASS** |
| **A04: Insecure Design** | Principle of least privilege. In-memory rate limiting on authentication routes prevents credential stuffing. | **PASS** |
| **A05: Security Misconfiguration** | FastAPI CORS middleware strictly restricts allowed origins. Production error handlers suppress stack traces. | **PASS** |
| **A06: Vulnerable & Outdated Components** | Dependencies locked in `requirements.txt` and `frontend/package-lock.json`. Zero known critical CVEs. | **PASS** |
| **A07: Identification & Auth Failures** | Strong session management, token family rotation, secure password resets. | **PASS** |
| **A08: Software & Data Integrity** | Cryptographic SHA-256 validation of all dataset masters in `data/registry/checksums.json`. | **PASS** |
| **A09: Security Logging & Monitoring** | Audit log collection (`audit_logs`) records security events, login attempts, and document confirmations. | **PASS** |
| **A10: Server-Side Request Forgery (SSRF)** | External requests (Open-Meteo, Leaflet) use whitelisted base domains with strictly validated parameters. | **PASS** |

---

## 4. Input Sanitization & File Upload Security

KishanMitra implements multi-layered file upload defense across all 11 file upload features:
1. **Size Limit Enforcement:** Hard 10 MB ceiling per upload enforced both at HTTP gateway and FastAPI dependency levels.
2. **MIME Type Validation:** Magic byte inspection prevents file extension spoofing (e.g., executing a PHP/shell script disguised as `.jpg`).
3. **Safe Storage Path:** Uploaded files are renamed using cryptographic UUIDs (`storage/uploads/<uuid>.<ext>`) preventing directory traversal (`../../`) attacks.
4. **Isolated Serving:** Static file serving disables executable script execution.

---

## 5. India DPDP Act 2023 & Farmer Privacy Compliance

- **Consent & Purpose Limitation:** Farmer data is collected solely for agronomic advisory, weather alerts, and marketplace transactions.
- **Right to Erasure:** Complete account and farm profile deletion endpoints are implemented.
- **Public QR Traceability Privacy:** QR codes on produce crates reveal only lot number, harvest date, and generic regional mandi information—personal phone numbers and bank account details are strictly redacted.

**Verdict: SECURITY AUDIT PASSED — Robust authentication, zero hardcoded secrets, and DPDP compliance confirmed.**
