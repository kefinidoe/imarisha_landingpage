# Imarisha Lodge Marketing Website — Developer Handoff & SaaS Integration Guide

This repository contains the public marketing website and interactive software preview for **Imarisha Lodge**. It is cleanly decoupled from tenant-scoped SaaS authentication and databases, and ready to connect directly to your live Imarisha Lodge SaaS application.

## Architecture & Key Files

- **Framework**: React 19 + TypeScript + Vite + Tailwind CSS v4
- **Brand Assets**: Transparent Imarisha Lodge emblem at `public/assets/aistudio/image_0a16ad96.png`
- **Application URL & CTA Config**: `src/config/site.ts`
- **Pricing Schedule Config**: `src/config/pricing.ts`
- **Interactive Hero SaaS Preview**: `src/components/ProductPreview.tsx`, `src/components/preview/OperationsScreens.tsx`, `src/components/preview/RevenueAdminScreens.tsx`, `src/components/preview/previewData.ts`
- **Copy & Capabilities Data**: `src/data/hotelflowContent.ts`
- **Reusable CTAs & Sections**:
  - `src/components/TrialCTA.tsx` (`Start Free Trial` → SaaS registration route)
  - `src/components/SignInCTA.tsx` (`Sign In` → SaaS login route, or `SignInModal` when unconfigured)
  - `src/components/ContactSalesCTA.tsx` (`Contact Sales` → `VITE_SALES_URL`, `mailto:VITE_CONTACT_EMAIL`, or `#demo`)

## Ways to Combine This Landing Page with the Imarisha Lodge SaaS

### Option A: Subdomain Hosting (Recommended for clean separation)
Deploy this landing page on `https://imarishalodge.com` (or `www.imarishalodge.com`) and your completed SaaS on `https://app.imarishalodge.com`:
1. Set `VITE_APP_URL="https://app.imarishalodge.com"` and `VITE_MARKETING_URL="https://imarishalodge.com"`.
2. Run `npm run build` and deploy the `dist/` folder to your marketing host.
3. All `Sign In` buttons route to `https://app.imarishalodge.com/login` and all `Start Free Trial` buttons route to `https://app.imarishalodge.com/register`.

### Option B: Same-Domain / Unified Reverse Proxy Hosting
Serve both the landing page and SaaS under the same domain (for example, Nginx/Cloudflare/Express serving `/` from this landing build and `/login`, `/register`, `/dashboard/*`, `/api/*` from your SaaS):
1. Set `VITE_SAME_ORIGIN_APP="true"` (or `VITE_APP_URL="/"`).
2. If your SaaS API handles demo requests at an internal route, set `VITE_DEMO_ENDPOINT_URL="/api/demo-enquiry"`.
3. Run `npm run build` and serve `dist/` for `/`.

> **Custom auth routes?** If your SaaS uses different routes (for instance `/signin` or `/auth/register`), set `VITE_LOGIN_PATH`, `VITE_REGISTER_PATH`, or full `VITE_SIGNIN_URL` / `VITE_SIGNUP_URL` without touching any React component code.

## Environment Variables Reference

| Variable | Purpose | Default When Unset |
| --- | --- | --- |
| `VITE_APP_URL` | Base URL of the deployed Imarisha Lodge SaaS app (or `/` for same-origin) | Keeps portal modal active without broken links |
| `VITE_SAME_ORIGIN_APP` | Set `"true"` when landing page and SaaS share the same origin | `"false"` |
| `VITE_LOGIN_PATH` / `VITE_REGISTER_PATH` | Override default `/login` and `/register` paths | `/login` & `/register` |
| `VITE_MARKETING_URL` | Canonical public URL of this marketing site | Omits `<link rel="canonical">` until set |
| `VITE_SALES_URL` | Destination URL or path for Contact Sales (201+ room band) | Falls back to `VITE_CONTACT_EMAIL` or `#demo` |
| `VITE_CONTACT_EMAIL` | Public sales/contact email address | Omitted from contact blocks and footer |
| `VITE_DEMO_ENDPOINT_URL` | Backend POST URL or `/api/...` path for Demo Enquiry submissions | Displays clear pre-launch enquiry notice |
| `VITE_PRIVACY_URL` / `VITE_TERMS_URL` | Verified Privacy Policy and Terms of Service URLs | Omitted from footer |

## Launch Checklist

- [ ] Set `VITE_APP_URL` (or `VITE_SAME_ORIGIN_APP="true"`) and verify `Sign In` and `Start Free Trial` end-to-end.
- [ ] Configure `VITE_CONTACT_EMAIL`, `VITE_SALES_URL`, or `VITE_DEMO_ENDPOINT_URL` for walkthrough & 201+ room enquiries.
- [ ] Confirm pricing bands in `src/config/pricing.ts` and verify onboarding applies the 30-day free trial.
- [ ] Add `VITE_PRIVACY_URL` and `VITE_TERMS_URL` before public launch.
- [ ] Run `npm run lint && npm run build` and verify the production bundle.
