/** "$29.99" or "Item total: $29.99" → 29.99 */
export function parsePrice(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
}

/** Round to cents, avoiding floating-point drift (0.1 + 0.2). */
export const toCents = (value: number) => Math.round(value * 100) / 100;

export const sum = (values: number[]) => toCents(values.reduce((a, b) => a + b, 0));
