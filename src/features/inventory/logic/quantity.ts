/** Manual input remains editable; shortcuts clamp to the available stack. */
export function adjustQuantity(input: string, delta: -10 | 10, max: number): string {
  const parsed = Number(input);
  const base = input.trim() && Number.isSafeInteger(parsed) ? parsed : 1;
  return String(Math.max(1, Math.min(max, base + delta)));
}

export function parseQuantity(input: string, max: number): number | null {
  if (!/^\d+$/.test(input)) return null;
  const quantity = Number(input);
  return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= max ? quantity : null;
}
