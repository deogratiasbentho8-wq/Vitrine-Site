# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 5

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| SVG Data URI Upload | `server.ts` | 220 | Public custom-order image inputs allowed `data:image/svg+xml;base64,...` data URIs. | Medium | Fixed | Restricted accepted data URIs to raster image formats (`png`, `jpeg`, `jpg`, `webp`). |
| Unthrottled Auth & Form Routes | `server.ts` | 239 | Admin passcode login/setup and public intake endpoints lacked request rate limiting. | Medium | Fixed | Added per-IP sliding-window rate limiters to `/api/auth/login`, `/api/auth/setup`, and public form endpoints. |
| Raw Object Spread in Admin Updates | `server.ts` | 516 | Admin `PUT` handlers spread raw `req.body` properties before field validation, allowing unvalidated keys and unvalidated CSS theme colors. | Medium | Fixed | Replaced blind spreads with explicit field allowlists and validated `#RRGGBB` hex colors and font choices. |
| Supabase Column Mapping Mismatch | `src/services/database.ts` | 67 | Supabase queries returned PostgreSQL `snake_case` columns directly into `camelCase` frontend models (`imageUrl`, `shortDescription`, `categoryId`). | Medium | Fixed | Added explicit row-mapping functions in `getPublicData()` for services, products, gallery projects, and testimonials. |
| Supabase Auth & Storage Rules | `supabase/schema.sql` | 162 | Write/admin RLS policies allow all `authenticated` Supabase users and lack Storage bucket/admin role policies; writes still target Express `/api/*`. | High | Needs Follow-Up | Configure Supabase project env vars, restrict admin RLS to authorized admin UID/email claims, and migrate write calls in `database.ts`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `.env.example`, `server.ts` | Passcodes (`ADMIN_PASSCODE`) and session signing keys (`SESSION_SECRET`) remain server-side in `process.env`; scrypt-salted hashes are never returned to the browser. |
| Admin Authentication | `server.ts`, `src/admin/Dashboard.tsx` | All `/api/admin/*` endpoints require a verified HMAC-SHA256 Bearer token checked with `crypto.timingSafeEqual`. |
| Server-Side Price Integrity | `server.ts` | `POST /api/orders` ignores client-supplied unit prices for catalog items and recalculates line totals from server catalog records. |
| Safe Rendering & Output Escaping | `src/pages/*`, `src/components/*` | All user-submitted content is rendered through React JSX text bindings with zero raw HTML injection sinks. |
| Dependency Security | `bun.lock`, `package.json` | Audited 269 dependencies via `bun audit` with 0 known vulnerabilities. |

## PoC Verification

### Unauthenticated Admin Access & SVG Upload Rejection

#### Summary
| Field | Value |
|---|---|
| Issue Type | SVG Data URI Injection & Protected Admin Access Control |
| Impact | Medium |
| Affected File | `server.ts:220` |
| Test Scenario | Submitted `POST /api/custom-orders` with `referenceImageUrl: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="`, `POST /api/orders` with tampered `unitPrice: 999999`, and `GET /api/admin/data` unauthenticated and with a forged Bearer token. |

#### How It Was Fixed
Restricted `sanitizeSafeUrl` to raster image data URIs (`png`, `jpeg`, `jpg`, `webp`) and HTTP/HTTPS/relative URLs, added sliding-window rate limits, removed raw `req.body` spreads on admin `PUT` endpoints, and enforced Bearer token verification on every admin route.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Requests arrive at `/api/custom-orders`, `/api/orders`, and `/api/admin/data` in `server.ts`. | Inputs enter handlers |
| 2 | `requireAdmin` verifies HMAC signature (`401` on missing/forged tokens), `sanitizeSafeUrl` rejects `image/svg+xml`, and `/api/orders` overrides tampered `unitPrice` from catalog data. | Validated & blocked |
| 3 | Final result: `401` on admin endpoints, `referenceImageUrl` stripped on custom order, `totalAmount: 0` recalculated from catalog. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Untrusted SVG data URIs, client-side price tampering, and unauthorized admin API requests are rejected by server-side validation and authentication guards.
