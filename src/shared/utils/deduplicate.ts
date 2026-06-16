export function deduplicateBy<T>(items: T[], key: keyof T): T[] {
  const seen = new Set<unknown>();
  return items.filter((item) => {
    const value = item[key];
    if (value === null || value === undefined || value === '') {
      return false;
    }
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}
