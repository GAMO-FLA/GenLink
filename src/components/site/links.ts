/**
 * Links that come from user-entered data (organizer websites, resources, demos, repositories)
 * must never be opened as-is: a `javascript:` or `data:` address would run in the visitor's page.
 */

/** Returns the address if it is a plain http(s) link, otherwise undefined. Bare domains get https. */
export function safeExternalUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  // "example.com:8080" has no scheme; "javascript:x" and "mailto:x" do. Only "//"-style schemes skip the prefix.
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const otherScheme = !hasScheme && /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(trimmed);
  if (otherScheme) return undefined;
  try {
    const url = new URL(hasScheme ? trimmed : `https://${trimmed}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return undefined;
    // "https://bank.com@evil.example" shows one site and opens another: drop the sign-in part.
    url.username = '';
    url.password = '';
    return url.href;
  } catch {
    return undefined;
  }
}

/**
 * Returns the value if it is a path inside this site ("/challenge/1?x#y"), otherwise undefined.
 * Use for "return here after login" targets taken from the address bar: anything with a scheme
 * or a host would send the visitor off-site or run as a script.
 */
export function safeInternalPath(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  if (!/^\/(?![/\\])/.test(value)) return undefined;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(value)) return undefined;
  return value;
}

/** Opens a user-entered link in a new tab, only if it is http(s). Returns whether it opened. */
export function openExternal(value: string | null | undefined): boolean {
  const url = safeExternalUrl(value);
  if (!url) return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
