import { createHash } from "crypto";

/** PIN disimpan sebagai hash SHA-256 (hex), bukan plaintext. Server-only. */
export function hashPin(pin: string): string {
  return createHash("sha256").update(pin).digest("hex");
}

export function pinValid(pin: string, min = 4, max = 6): boolean {
  return new RegExp(`^\\d{${min},${max}}$`).test(pin);
}
