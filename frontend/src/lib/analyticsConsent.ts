export const googleAnalyticsConsentKey = "hostingqr-google-analytics-consent";
export const openAnalyticsSettingsEvent = "hostingqr:open-analytics-settings";

export type GoogleAnalyticsConsent = "accepted" | "rejected";

export function clearGoogleAnalyticsCookies() {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (name !== "_ga" && !name?.startsWith("_ga_")) continue;

    const expiredCookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    const parentDomain = window.location.hostname.split(".").slice(-2).join(".");
    document.cookie = expiredCookie;
    document.cookie = `${expiredCookie}; domain=${window.location.hostname}`;
    if (parentDomain.includes(".")) {
      document.cookie = `${expiredCookie}; domain=.${parentDomain}`;
    }
  }
}
