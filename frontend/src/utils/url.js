export function ensureAbsoluteUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  // If URL already has a scheme, return as-is
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return trimmed;
  }
  // If it starts with '//' (protocol-relative), add https:
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  // Otherwise assume https
  return `https://${trimmed}`;
}

export function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (e) {
    return false;
  }
}
