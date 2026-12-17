/**
 * Centralized configuration for connecting the Imarisha Lodge landing page
 * to the live Imarisha Lodge SaaS portal, demo enquiry endpoint, and legal links.
 *
 * Supported SaaS connection modes:
 * 1. Subdomain / separate origin: Set VITE_APP_URL="https://app.yourdomain.com"
 * 2. Same domain / combined hosting: Set VITE_SAME_ORIGIN_APP="true" (or VITE_APP_URL="/")
 *    to route Sign In -> /login and Start Free Trial -> /register on the same domain.
 * 3. Custom auth routes/URLs: Override with VITE_LOGIN_PATH / VITE_REGISTER_PATH
 *    or full VITE_SIGNIN_URL / VITE_SIGNUP_URL if your SaaS uses different paths.
 */

function normalizeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function normalizeUrlOrPath(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    return trimmed === '/' ? '/' : trimmed.replace(/\/+$/, '');
  }
  return normalizeHttpUrl(trimmed);
}

function normalizeRoutePath(raw: string | undefined, fallback: string): string {
  const value = (raw ?? '').trim();
  if (!value) return fallback;
  return value.startsWith('/') ? value : `/${value}`;
}

function normalizeEmail(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

const rawAppUrl = (import.meta.env.VITE_APP_URL ?? '').trim();
const isSameOriginMode =
  import.meta.env.VITE_SAME_ORIGIN_APP === 'true' || rawAppUrl === '/';

const appBaseUrl = isSameOriginMode ? '' : normalizeHttpUrl(rawAppUrl);
const isAppConfigured = isSameOriginMode || Boolean(appBaseUrl);

const loginPath = normalizeRoutePath(import.meta.env.VITE_LOGIN_PATH, '/login');
const registerPath = normalizeRoutePath(import.meta.env.VITE_REGISTER_PATH, '/register');
const onboardingPath = normalizeRoutePath(import.meta.env.VITE_ONBOARDING_PATH, '/onboarding');
const dashboardPath = normalizeRoutePath(import.meta.env.VITE_DASHBOARD_PATH, '/dashboard');

const explicitSignInUrl = normalizeUrlOrPath(import.meta.env.VITE_SIGNIN_URL);
const explicitSignUpUrl = normalizeUrlOrPath(import.meta.env.VITE_SIGNUP_URL);

function resolveAppRoute(path: string): string | null {
  if (!isAppConfigured) return null;
  return isSameOriginMode ? path : `${appBaseUrl}${path}`;
}

const marketingBaseUrl = normalizeHttpUrl(import.meta.env.VITE_MARKETING_URL);
const demoEndpointUrl = normalizeUrlOrPath(import.meta.env.VITE_DEMO_ENDPOINT_URL);
const salesUrl = normalizeUrlOrPath(import.meta.env.VITE_SALES_URL);
const contactEmail = normalizeEmail(import.meta.env.VITE_CONTACT_EMAIL);
const privacyUrl = normalizeUrlOrPath(import.meta.env.VITE_PRIVACY_URL);
const termsUrl = normalizeUrlOrPath(import.meta.env.VITE_TERMS_URL);

// Verified destination for "Contact Sales" (201+ rooms custom quote & sales inquiries)
const contactSalesHref =
  salesUrl ??
  (contactEmail
    ? `mailto:${contactEmail}?subject=Imarisha%20Lodge%20Enterprise%20Pricing`
    : demoEndpointUrl
      ? '#demo'
      : null);

export const siteConfig = {
  brandName: 'Imarisha Lodge',
  trialDurationDays: 30,
  trialOfferCopy: 'Start with a 30-day free trial.',
  appBaseUrl: appBaseUrl || null,
  isSameOriginMode,
  marketingBaseUrl,
  demoEndpointUrl,
  salesUrl,
  contactEmail,
  contactSalesHref,
  privacyUrl,
  termsUrl,
  isAppConfigured,
  isDemoEndpointConfigured: Boolean(demoEndpointUrl),
  isContactSalesConfigured: Boolean(contactSalesHref),
  routes: {
    signIn: explicitSignInUrl ?? resolveAppRoute(loginPath),
    startFreeTrial: explicitSignUpUrl ?? resolveAppRoute(registerPath),
    onboarding: resolveAppRoute(onboardingPath),
    dashboard: resolveAppRoute(dashboardPath),
  },
} as const;
