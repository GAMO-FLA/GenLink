/**
 * Links that come from user-entered data (organizer websites, resources, demos, repositories)
 * must never be opened as-is: a `javascript:` or `data:` address would run in the visitor's page.
 */

/** Returns the address if it is a plain http(s) link, otherwise undefined. Bare domains get https. */
export function safeExternalUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Opens a user-entered link in a new tab, only if it is http(s). Returns whether it opened. */
export function openExternal(value: string | null | undefined): boolean {
  const url = safeExternalUrl(value);
  if (!url) return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
