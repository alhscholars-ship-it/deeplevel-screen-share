export function generateSessionCode(): string {
  const random = Math.floor(
    10000 + Math.random() * 90000
  );

  return `DL-${random}`;
}
