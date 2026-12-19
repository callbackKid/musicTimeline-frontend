---
name: security-review
description: Review the Music Timeline frontend for unsafe recording links, browser storage, URL handling, deployment headers, dependency and hook risks. Use for a security review or hardening request.
---

# Music Timeline security review

Review the requested diff or the current frontend. Default to a read-only review. Do not inspect credentials, environment files or local Vercel metadata. Separate repository settings from the behavior of a deployed site.

## Trace inputs to consumers

- Follow query parameters and academic paths from `src/app/App.tsx` through the relevant URL parser. Check unknown IDs, numeric bounds, malformed paths and encoding when links are built.
- Follow custom links from the editor and storage events through `src/shared/lib/customLinks.ts` to `DirectLinkControls.tsx`. Check catalog links in the American jazz drawer too. Inspect protocols, exact service hostnames, credentials, ports, redirect paths, direct resource paths, search fallback encoding and external link isolation.
- Review parsing, migration and error handling for stored values. Check that React renders data as text and that catalog values cannot inject markup or arbitrary navigation targets.

## Review configuration

- Compare `index.html`, `public/theme-init.js`, font sources and actual resource usage against `vercel.json`. Check CSP, framing, permissions, academic deep-link rewrites and separation of immutable build assets from revalidated HTML.
- Inspect dependency and lockfile diffs for unexplained registry changes or install scripts. Use existing advisory reports if available. Never infer a clean dependency scan from a successful build.
- For hook changes check both clients' event formats, patch paths, shell quoting, symlinks, generated files and whether the hook may expose sensitive output. Treat local guards as reminders with limited coverage.

Report each actionable finding with location, affected data, plausible impact and a concrete mitigation. Distinguish confirmed code behavior from deployment assumptions. Keep sensitive content out of the report.
