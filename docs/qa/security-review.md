# Security Review — Todo App

**Date:** 2026-05-25  
**Reviewer:** Claude Opus 4.7 (Amelia)  
**Status:** Complete

## Summary

This document reviews the security posture of the Todo App against common web application vulnerabilities.

---

## 1. Input Validation

**Status:** Mitigated

### Client-Side Validation
- **File:** `web/src/app/components/todo-input.tsx`
- Rejects empty, whitespace-only, and >200 character titles
- Shows inline validation error before submitting

### Server-Side Validation  
- **File:** `web/src/lib/validators.ts`
- `CreateTodoSchema`: Requires non-empty string, max 200 chars, trims whitespace
- `UpdateTodoSchema`: Validates optional title/completed fields with proper types
- `TodoIdSchema`: Validates ID format

### API Routes
- **File:** `web/src/app/api/todos/route.ts`
- POST validates body with `CreateTodoSchema.safeParse()`
- Returns 400 with detailed error envelope on validation failure

---

## 2. Cross-Site Scripting (XSS)

**Status:** Mitigated

### React Default Escaping
React automatically escapes interpolated values in JSX, preventing XSS.

### Verification
```bash
grep -r "dangerouslySetInnerHTML" web/src/
# No results — no user input is rendered as raw HTML
```

---

## 3. SQL Injection

**Status:** Mitigated

### Prisma Prepared Statements
Prisma uses parameterized queries by default.

### Verification
```bash
grep -r "\$queryRaw" web/src/
# Only in web/src/app/api/health/route.ts: 
#   await prisma.$queryRaw`SELECT 1`
# This query has no user input interpolation — safe
```

---

## 4. Cross-Site Request Forgery (CSRF)

**Status:** Mitigated

### Origin Check Middleware
- **File:** `web/src/middleware.ts`
- Validates `Origin` header on POST/PATCH/PUT/DELETE to `/api/todos*`
- Compares against `APP_URL` environment variable
- Returns 403 if origin doesn't match
- Normalizes `127.0.0.1` to `localhost` for development compatibility

---

## 5. Request Body Size Limits

**Status:** Mitigated

### Explicit Size Cap
- **File:** `web/src/app/api/todos/route.ts` (lines 38-44)
- **File:** `web/src/app/api/todos/[id]/route.ts` (lines 38-44)
- Checks `Content-Length` header
- Rejects bodies > 10KB with 413 status

---

## 6. Container Security

**Status:** Mitigated

### Non-Root User
- **File:** `web/Dockerfile`
- Creates user `nextjs` with UID 1001
- Application runs as `USER nextjs` after entrypoint setup

### Minimal Attack Surface
- Base image: `node:22-alpine`
- Only production dependencies and standalone build copied
- No development tools in final image

---

## 7. Secrets Management

**Status:** Mitigated

### Environment Variables
- `DATABASE_URL` is the only secret (SQLite file path)
- No hardcoded credentials in source

### Git Exclusions
- **File:** `web/.gitignore`
- `.env`, `.env.*`, and `*.db` files are excluded

### Verification
```bash
grep -r "password\|secret\|api_key\|token" web/src/
# No hardcoded secrets found
```

---

## 8. Logging & Information Disclosure

**Status:** Mitigated

### No PII in Logs
- Todo titles are NOT logged at info level
- Only error codes and stack traces logged on failure

### Verification
```bash
grep -r "console.log" web/src/
# No user data logged — only errors via console.error
```

---

## 9. Security Headers

**Status:** Mitigated

### Headers Configured
- **File:** `web/next.config.ts`

| Header | Value |
|--------|-------|
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `same-origin` |
| `X-Frame-Options` | `DENY` |

---

## 10. Dependency Vulnerabilities

**Status:** Accepted (tracked)

### npm audit Results
```
2 moderate severity vulnerabilities

postcss  <8.5.10
  PostCSS has XSS via Unescaped </style> in CSS Stringify Output
  Via: next -> postcss
  
  Fix: npm audit fix --force (breaking change to Next.js 9.x)
```

### Disposition
**Accepted** — This vulnerability requires an attacker to inject malicious CSS that is then stringified. The Todo App does not:
1. Accept user-provided CSS
2. Stringify CSS at runtime

The fix requires downgrading Next.js to 9.x which is not practical. This will be resolved when Next.js releases a patched version.

---

## Conclusion

The Todo App implements defense-in-depth across all major security vectors:
- Input validation at both client and server
- CSRF protection via Origin header validation
- XSS prevention via React's default escaping
- SQL injection prevention via Prisma ORM
- Security headers configured
- Non-root container execution
- No hardcoded secrets

The only outstanding item is a moderate-severity vulnerability in a transitive dependency (postcss via next), which has been documented and accepted as low risk for this application.
