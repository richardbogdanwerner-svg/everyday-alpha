export function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > 0xffffffff) {
    throw new Error("maxExclusive must be an integer between 1 and 2^32.");
  }
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    const value = buffer[0] ?? 0;
    if (value < limit) return value % maxExclusive;
  }
}

export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

const CHARSETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};
const AMBIGUOUS = new Set("Il1O0o|`'\"{}[]");

function filterChars(chars: string, excludeAmbiguous: boolean): string {
  if (!excludeAmbiguous) return chars;
  return [...chars].filter((c) => !AMBIGUOUS.has(c)).join("");
}

export function generatePassword(options: PasswordOptions = DEFAULT_PASSWORD_OPTIONS): string {
  const length = Math.floor(options.length);
  if (length < 8) throw new Error("Password length must be at least 8 characters.");
  if (length > 256) throw new Error("Password length must be 256 characters or fewer.");

  const pools: string[] = [];
  if (options.lowercase) pools.push(filterChars(CHARSETS.lowercase, options.excludeAmbiguous));
  if (options.uppercase) pools.push(filterChars(CHARSETS.uppercase, options.excludeAmbiguous));
  if (options.numbers) pools.push(filterChars(CHARSETS.numbers, options.excludeAmbiguous));
  if (options.symbols) pools.push(filterChars(CHARSETS.symbols, options.excludeAmbiguous));

  const activePools = pools.filter((p) => p.length > 0);
  if (activePools.length === 0) throw new Error("Select at least one character type.");
  if (length < activePools.length) throw new Error("Password length is too short for the selected character types.");

  const all = activePools.join("");
  const chars: string[] = [];
  for (const pool of activePools) {
    chars.push(pool[secureRandomInt(pool.length)] ?? "");
  }
  while (chars.length < length) {
    chars.push(all[secureRandomInt(all.length)] ?? "");
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j] ?? "";
    chars[j] = tmp ?? "";
  }
  return chars.join("");
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong";
  entropyBits: number;
  suggestions: string[];
}

export function passwordStrength(password: string): PasswordStrength {
  let poolSize = 0;
  const suggestions: string[] = [];
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33;
  const entropyBits = password.length === 0 || poolSize === 0 ? 0 : password.length * Math.log2(poolSize);
  const hasRepeat = /(.)\1{2,}/.test(password);
  const hasSequence = /(?:abc|bcd|cde|123|234|345|456|567|678|789|qwe|asd|zxc)/i.test(password);

  let score: PasswordStrength["score"];
  if (entropyBits < 28) score = 0;
  else if (entropyBits < 40) score = 1;
  else if (entropyBits < 60) score = 2;
  else if (entropyBits < 80) score = 3;
  else score = 4;
  if ((hasRepeat || hasSequence) && score > 0) score = (score - 1) as PasswordStrength["score"];

  if (password.length < 12) suggestions.push("Use at least 12 characters.");
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) suggestions.push("Mix uppercase and lowercase letters.");
  if (!/[0-9]/.test(password)) suggestions.push("Add numbers.");
  if (!/[^a-zA-Z0-9]/.test(password)) suggestions.push("Add symbols.");
  if (hasRepeat) suggestions.push("Avoid repeated characters like 'aaa'.");
  if (hasSequence) suggestions.push("Avoid common sequences like 'abc' or '123'.");

  const labels: PasswordStrength["label"][] = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
  return { score, label: labels[score] ?? "Very weak", entropyBits: Math.round(entropyBits), suggestions };
}

export function randomIntegers(
  count: number,
  min: number,
  max: number,
  unique = false,
): number[] {
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new Error("Count must be a whole number between 1 and 1,000.");
  if (!Number.isInteger(min) || !Number.isInteger(max)) throw new Error("Min and max must be whole numbers.");
  if (max < min) throw new Error("Max must be greater than or equal to min.");
  const range = max - min + 1;
  if (unique && count > range) throw new Error("Cannot generate more unique numbers than the range allows.");
  if (range > 0xffffffff) throw new Error("Range is too large.");

  if (unique) {
    const chosen = new Set<number>();
    while (chosen.size < count) chosen.add(min + secureRandomInt(range));
    return [...chosen];
  }
  const out: number[] = [];
  for (let i = 0; i < count; i++) out.push(min + secureRandomInt(range));
  return out;
}

export function pickRandom<T>(items: readonly T[]): T {
  if (items.length === 0) throw new Error("Add at least one option.");
  const item = items[secureRandomInt(items.length)];
  if (item === undefined) throw new Error("Add at least one option.");
  return item;
}
