export function valueReferencesUrl(value: unknown, url: string): boolean {
  if (typeof value === "string") return value === url;
  if (Array.isArray(value)) return value.some((item) => valueReferencesUrl(item, url));
  if (value && typeof value === "object")
    return Object.values(value).some((item) => valueReferencesUrl(item, url));
  return false;
}

export function collectHttpUrls(value: unknown, target = new Set<string>()): Set<string> {
  if (typeof value === "string" && /^https?:\/\//i.test(value)) target.add(value);
  else if (Array.isArray(value)) value.forEach((item) => collectHttpUrls(item, target));
  else if (value && typeof value === "object")
    Object.values(value).forEach((item) => collectHttpUrls(item, target));
  return target;
}
