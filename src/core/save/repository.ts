/** Atomic compare-and-swap is required, including when the current slot is empty. */
export interface SaveRepository {
  read(): Promise<string | null>;
  replace(expected: string | null, next: string | null): Promise<boolean>;
}
