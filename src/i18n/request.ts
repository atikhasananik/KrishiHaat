import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "./config";

/**
 * Cookie-based locale for next-intl (no routing segments, ADR-018).
 * Missing/invalid cookie ⇒ English. The root layout reads the same
 * cookie for <html lang> and passes the locale explicitly, keeping
 * server/client in sync (no hydration mismatch).
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
