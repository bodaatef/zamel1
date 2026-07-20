# PRE_REFACTOR_AUDIT.md

**Date:** 2026-07-20
**Branch:** fix/core-platform-audit
**Commit:** main@3bf3af0

---

## 1. Build Status

| Check | Status | Notes |
|-------|--------|-------|
| `npm run build` | PASS* | Builds with `ignoreBuildErrors: true` — real TS errors hidden |
| TypeScript errors | UNKNOWN | `ignoreBuildErrors: true` masks all TS errors |
| ESLint | PASS | Rules overly relaxed, many disabled |
| Prisma generate | PASS | 37 models, SQLite provider in .env but PostgreSQL in schema |
| Migrations | **MISSING** | No `prisma/migrations/` folder — only `db push` used |

---

## 2. Schema Audit

| Metric | Count |
|--------|-------|
| Total Models | 37 |
| Models to DELETE | 8 (Consultation, ConsultationMessage, Transaction, PlatformCommission, LawyerPayout, Conversation, ConversationParticipant, Message) |
| Models after cleanup | 29 |
| String ID fields needing join tables | 8 |
| Enum-like String fields | 25+ |
| JSON-in-String anti-patterns | 10 |
| Missing migrations | Yes |

**Provider mismatch:** `schema.prisma` declares `postgresql` but `.env` has `DATABASE_URL="file:./db/custom.db"` (SQLite). Two schema files exist (`schema.prisma` + `schema.postgresql.prisma`).

---

## 3. Out-of-Scope Systems Found

### Models to DELETE:
- Consultation, ConsultationMessage
- Transaction, PlatformCommission, LawyerPayout
- Conversation, ConversationParticipant, Message

### API Routes to DELETE (7 files):
- `src/app/api/consultations/route.ts`
- `src/app/api/consultations/commission/route.ts`
- `src/app/api/payments/route.ts`
- `src/app/api/payments/callback/route.ts`
- `src/app/api/notifications/route.ts`
- `src/app/api/linkedin/search/route.ts`
- `src/app/api/linkedin/callback/route.ts`

### Components to DELETE (5 dirs + 1 file):
- `src/components/chat/`
- `src/components/consultations/`
- `src/components/ratings/`
- `src/components/calendar/`
- `src/components/linkedin-search/`
- `src/app/consultations/page.tsx`

### Lib Files to DELETE (7 files):
- `src/lib/payments/paymob.ts`
- `src/lib/websocket/client.ts`, `server.ts`, `production-server.ts`
- `src/lib/notifications/email.ts`, `sms.ts`, `index.ts`
- `src/lib/linkedin/api.ts`

---

## 4. Security Issues

### Critical
| # | Issue | Location |
|---|-------|----------|
| C1 | No auth on payment routes | `api/payments/route.ts` |
| C2 | No auth on notifications | `api/notifications/route.ts` |
| C3 | No auth on consultation creation | `api/consultations/route.ts` |
| C4 | Two incompatible JWT systems | `jwt.ts` vs `websocket/server.ts` |
| C5 | JWT signature not timing-safe | `auth/jwt.ts:145` |

### High
| # | Issue | Location |
|---|-------|----------|
| H1 | CSRF not timing-safe | `middleware.ts:137` |
| H2 | User email leaked in response headers | `middleware.ts:362` |
| H3 | x-powered-by re-added by performance middleware | `middleware/performance.ts:262` |
| H4 | OTP uses Math.random() not crypto | `notifications/route.ts:277` |
| H5 | Audit log in-memory only | `audit-log.ts` |
| H6 | Dev JWT fallback secret hardcoded | `security.ts:20` |
| H7 | `unsafe-inline` + `unsafe-eval` in CSP | `middleware.ts:163` |
| H8 | LinkedIn callback hardcodes empty userId | `linkedin/callback/route.ts:91` |

---

## 5. Files & Dirs to Clean Up

### Remove from git tracking:
- `.env` (git-tracked despite .gitignore)
- `db/custom.db` (SQLite database)
- `tool-results/` (13 files)
- `upload/Pasted Content_*.txt`
- `scripts/*-results.json` (5 files)

### Delete:
- `server.cluster.js` (superseded by `server.production.js`)
- `schema.postgresql.prisma` (will be merged into main schema)
- `LOAD_TEST_REPORT.md` (SQLite-based, misleading)
- `PRODUCTION_READINESS.md` (stale dates)
- `examples/websocket/` (out of scope)
- `mini-services/` (empty)

### Remove dependencies:
- `next-auth` (unused)
- `crypto-js` (unused)
- `@types/socket.io` (out of scope)
- Move `prisma` to devDependencies

---

## 6. Missing Features

| Feature | Status |
|---------|--------|
| User registration API | Missing |
| User profile CRUD API | Missing |
| Opportunity CRUD API | Missing (only GET exists) |
| Application submission API | Missing |
| Contact request API | Missing |
| Admin routes | Missing |
| 25+ dashboard pages | Missing |
| Tests (any kind) | **COMPLETELY ABSENT** |
| CI/CD | **COMPLETELY ABSENT** |
| Prisma migrations | **COMPLETELY ABSENT** |
| Environment validation | Missing |
| Platform mode | Missing |

---

## 7. Configuration Issues

| Issue | Severity |
|-------|----------|
| `ignoreBuildErrors: true` | CRITICAL |
| `reactStrictMode: false` | HIGH |
| `images.unoptimized: true` | HIGH |
| `noImplicitAny: false` | MEDIUM |
| Cache-Control `max-age=31536000` on ALL routes | HIGH |
| Dual lockfiles (bun.lock + package-lock.json) | MEDIUM |
| Package name `nextjs_tailwind_shadcn_ts` | LOW |
| `start` script uses Bash syntax (Windows incompatible) | MEDIUM |
| CORS origins hardcoded (not from env vars) | HIGH |

---

## 8. Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| No tests | HIGH | Add tests before any feature work |
| No migrations | HIGH | Create proper migrations before production |
| Security holes in API routes | CRITICAL | Fix auth on all routes |
| Provider mismatch (SQLite vs PostgreSQL) | HIGH | Standardize on PostgreSQL |
| Dead code complexity | MEDIUM | Remove out-of-scope systems first |
| No CI/CD | HIGH | Add GitHub Actions |

---

## Recommended Phase Order

1. **Phase 1:** Remove out-of-scope systems (Consultations, Payments, Chat, Ratings, LinkedIn)
2. **Phase 2:** Rebuild Prisma Schema (PostgreSQL, Enums, Relational IDs, new models)
3. **Phase 3:** Fix Auth, Middleware, Security Headers
4. **Phase 4:** Implement RBAC, Tenant Isolation, Platform Mode
5. **Phase 5:** Rebuild API Routes with Zod validation
6. **Phase 6:** Rebuild UI Pages & Components
7. **Phase 7:** Add Tests
8. **Phase 8:** CI/CD, Docs, Seed Data, Final Audit
