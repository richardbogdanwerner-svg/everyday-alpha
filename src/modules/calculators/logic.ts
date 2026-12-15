function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// ── Percentage ───────────────────────────────────────────────
export function percentOf(value: number, percent: number): number {
  return (value * percent) / 100;
}

export function whatPercent(part: number, whole: number): number {
  if (whole === 0) throw new Error("The whole value cannot be zero.");
  return (part / whole) * 100;
}

export function percentChange(from: number, to: number): number {
  if (from === 0) throw new Error("The starting value cannot be zero.");
  return ((to - from) / Math.abs(from)) * 100;
}

// ── Age & dates ──────────────────────────────────────────────
export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  nextBirthday: Date;
  daysUntilNextBirthday: number;
}

/**
 * Calculates age using UTC calendar parts to avoid time zone off-by-one errors.
 * Callers should build both dates with Date.UTC(year, monthIndex, day).
 */
export function calculateAge(birth: Date, reference: Date): AgeResult {
  if (Number.isNaN(birth.getTime()) || Number.isNaN(reference.getTime())) {
    throw new Error("Invalid date.");
  }
  if (birth.getTime() > reference.getTime()) {
    throw new Error("The birth date must be before the reference date.");
  }
  const ref = new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate()));
  const b = new Date(Date.UTC(birth.getUTCFullYear(), birth.getUTCMonth(), birth.getUTCDate()));

  let years = ref.getUTCFullYear() - b.getUTCFullYear();
  let months = ref.getUTCMonth() - b.getUTCMonth();
  let days = ref.getUTCDate() - b.getUTCDate();
  if (days < 0) {
    months--;
    const prevMonthDays = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalDays = Math.floor((ref.getTime() - b.getTime()) / 86_400_000);

  let nextBirthday = new Date(Date.UTC(ref.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()));
  if (nextBirthday.getTime() <= ref.getTime()) {
    nextBirthday = new Date(Date.UTC(ref.getUTCFullYear() + 1, b.getUTCMonth(), b.getUTCDate()));
  }
  const daysUntilNextBirthday = Math.round((nextBirthday.getTime() - ref.getTime()) / 86_400_000);

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    nextBirthday,
    daysUntilNextBirthday,
  };
}

export interface DateDifference {
  totalDays: number;
  weeks: number;
  remainingDays: number;
  hours: number;
  minutes: number;
  workingDays: number;
}

export function dateDifference(from: Date, to: Date): DateDifference {
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) throw new Error("Invalid date.");
  const start = Math.min(from.getTime(), to.getTime());
  const end = Math.max(from.getTime(), to.getTime());
  const totalDays = Math.floor((end - start) / 86_400_000);
  let workingDays = 0;
  for (let i = 0; i < totalDays; i++) {
    const day = new Date(start + i * 86_400_000).getUTCDay();
    if (day !== 0 && day !== 6) workingDays++;
  }
  return {
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainingDays: totalDays % 7,
    hours: Math.floor((end - start) / 3_600_000),
    minutes: Math.floor((end - start) / 60_000),
    workingDays,
  };
}

export function addDays(date: Date, days: number): Date {
  if (Number.isNaN(date.getTime()) || !Number.isFinite(days)) throw new Error("Invalid input.");
  return new Date(date.getTime() + Math.trunc(days) * 86_400_000);
}

// ── Unit conversion ──────────────────────────────────────────
export interface UnitOption {
  id: string;
  label: string;
  factor: number;
}

export interface UnitCategory {
  id: string;
  label: string;
  units: UnitOption[];
  temperature?: boolean;
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "m", label: "Meter (m)", factor: 1 },
      { id: "km", label: "Kilometer (km)", factor: 1000 },
      { id: "cm", label: "Centimeter (cm)", factor: 0.01 },
      { id: "mm", label: "Millimeter (mm)", factor: 0.001 },
      { id: "mi", label: "Mile (mi)", factor: 1609.344 },
      { id: "yd", label: "Yard (yd)", factor: 0.9144 },
      { id: "ft", label: "Foot (ft)", factor: 0.3048 },
      { id: "in", label: "Inch (in)", factor: 0.0254 },
      { id: "nmi", label: "Nautical mile (nmi)", factor: 1852 },
    ],
  },
  {
    id: "mass",
    label: "Mass",
    units: [
      { id: "kg", label: "Kilogram (kg)", factor: 1 },
      { id: "g", label: "Gram (g)", factor: 0.001 },
      { id: "mg", label: "Milligram (mg)", factor: 1e-6 },
      { id: "t", label: "Metric ton (t)", factor: 1000 },
      { id: "lb", label: "Pound (lb)", factor: 0.45359237 },
      { id: "oz", label: "Ounce (oz)", factor: 0.028349523125 },
      { id: "st", label: "Stone (st)", factor: 6.35029318 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    temperature: true,
    units: [
      { id: "c", label: "Celsius (°C)", factor: 1 },
      { id: "f", label: "Fahrenheit (°F)", factor: 1 },
      { id: "k", label: "Kelvin (K)", factor: 1 },
    ],
  },
  {
    id: "data",
    label: "Digital storage",
    units: [
      { id: "b", label: "Byte (B)", factor: 1 },
      { id: "kb", label: "Kilobyte (KB, 1000 B)", factor: 1e3 },
      { id: "mb", label: "Megabyte (MB)", factor: 1e6 },
      { id: "gb", label: "Gigabyte (GB)", factor: 1e9 },
      { id: "tb", label: "Terabyte (TB)", factor: 1e12 },
      { id: "kib", label: "Kibibyte (KiB, 1024 B)", factor: 1024 },
      { id: "mib", label: "Mebibyte (MiB)", factor: 1024 ** 2 },
      { id: "gib", label: "Gibibyte (GiB)", factor: 1024 ** 3 },
      { id: "tib", label: "Tebibyte (TiB)", factor: 1024 ** 4 },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      { id: "s", label: "Second (s)", factor: 1 },
      { id: "ms", label: "Millisecond (ms)", factor: 0.001 },
      { id: "min", label: "Minute (min)", factor: 60 },
      { id: "h", label: "Hour (h)", factor: 3600 },
      { id: "d", label: "Day (d)", factor: 86400 },
      { id: "wk", label: "Week (wk)", factor: 604800 },
    ],
  },
  {
    id: "area",
    label: "Area",
    units: [
      { id: "m2", label: "Square meter (m²)", factor: 1 },
      { id: "km2", label: "Square kilometer (km²)", factor: 1e6 },
      { id: "ft2", label: "Square foot (ft²)", factor: 0.09290304 },
      { id: "acre", label: "Acre", factor: 4046.8564224 },
      { id: "ha", label: "Hectare (ha)", factor: 10000 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      { id: "mps", label: "Meter/second (m/s)", factor: 1 },
      { id: "kmh", label: "Kilometer/hour (km/h)", factor: 0.2777777778 },
      { id: "mph", label: "Mile/hour (mph)", factor: 0.44704 },
      { id: "knot", label: "Knot (kn)", factor: 0.5144444444 },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      { id: "l", label: "Liter (L)", factor: 1 },
      { id: "ml", label: "Milliliter (mL)", factor: 0.001 },
      { id: "m3", label: "Cubic meter (m³)", factor: 1000 },
      { id: "gal", label: "US gallon (gal)", factor: 3.785411784 },
      { id: "qt", label: "US quart (qt)", factor: 0.946352946 },
      { id: "cup", label: "US cup", factor: 0.2365882365 },
      { id: "floz", label: "US fluid ounce (fl oz)", factor: 0.0295735295625 },
    ],
  },
];

function convertTemperature(value: number, from: string, to: string): number {
  let celsius: number;
  switch (from) {
    case "c":
      celsius = value;
      break;
    case "f":
      celsius = ((value - 32) * 5) / 9;
      break;
    case "k":
      celsius = value - 273.15;
      break;
    default:
      throw new Error(`Unknown temperature unit: ${from}`);
  }
  switch (to) {
    case "c":
      return celsius;
    case "f":
      return (celsius * 9) / 5 + 32;
    case "k":
      return celsius + 273.15;
    default:
      throw new Error(`Unknown temperature unit: ${to}`);
  }
}

export function convertUnit(categoryId: string, from: string, to: string, value: number): number {
  if (!Number.isFinite(value)) throw new Error("Enter a valid number.");
  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error(`Unknown unit category: ${categoryId}`);
  if (category.temperature) {
    if (!category.units.some((u) => u.id === from) || !category.units.some((u) => u.id === to)) {
      throw new Error("Unknown temperature unit.");
    }
    return convertTemperature(value, from, to);
  }
  const fromUnit = category.units.find((u) => u.id === from);
  const toUnit = category.units.find((u) => u.id === to);
  if (!fromUnit || !toUnit) throw new Error("Unknown unit for this category.");
  return (value * fromUnit.factor) / toUnit.factor;
}

// ── Scientific calculator ────────────────────────────────────
export interface EvaluateOptions {
  angleMode?: "deg" | "rad";
}

interface Token {
  type: "number" | "ident" | "op" | "lparen" | "rparen" | "comma";
  value: string;
  position: number;
}

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expression.length) {
    const ch = expression[i] ?? "";
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      const match = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(expression.slice(i));
      if (!match) throw new Error(`Invalid number at position ${i + 1}.`);
      tokens.push({ type: "number", value: match[0], position: i });
      i += match[0].length;
      continue;
    }
    if (/[a-zA-Zπ]/.test(ch)) {
      const match = /^[a-zA-Zπ]+/.exec(expression.slice(i));
      const value = match?.[0] ?? ch;
      tokens.push({ type: "ident", value: value.toLowerCase(), position: i });
      i += value.length;
      continue;
    }
    if ("+-*/^%!".includes(ch)) {
      tokens.push({ type: "op", value: ch, position: i });
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "lparen", value: ch, position: i });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen", value: ch, position: i });
      i++;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "comma", value: ch, position: i });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}" at position ${i + 1}.`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error("Factorial is only defined for non-negative integers.");
  if (n > 170) throw new Error("Factorial input is too large.");
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

export function evaluateExpression(expression: string, options: EvaluateOptions = {}): number {
  const angleMode = options.angleMode ?? "rad";
  const tokens = tokenize(expression);
  if (tokens.length === 0) throw new Error("Enter an expression.");
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => {
    const token = tokens[pos];
    if (!token) throw new Error("The expression ends unexpectedly.");
    pos++;
    return token;
  };
  const isOp = (token: Token | undefined, value: string) => token?.type === "op" && token.value === value;

  const toRad = (x: number) => (angleMode === "deg" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleMode === "deg" ? (x * 180) / Math.PI : x);

  function parseExpression(): number {
    let value = parseTerm();
    for (;;) {
      const token = peek();
      if (isOp(token, "+")) {
        consume();
        value += parseTerm();
      } else if (isOp(token, "-")) {
        consume();
        value -= parseTerm();
      } else break;
    }
    return value;
  }

  function parseTerm(): number {
    let value = parseUnary();
    for (;;) {
      const token = peek();
      if (isOp(token, "*")) {
        consume();
        value *= parseUnary();
      } else if (isOp(token, "/")) {
        consume();
        const divisor = parseUnary();
        if (divisor === 0) throw new Error("Division by zero.");
        value /= divisor;
      } else if (isOp(token, "%")) {
        consume();
        const divisor = parseUnary();
        if (divisor === 0) throw new Error("Modulo by zero.");
        value %= divisor;
      } else break;
    }
    return value;
  }

  function parseUnary(): number {
    const token = peek();
    if (isOp(token, "-")) {
      consume();
      return -parseUnary();
    }
    if (isOp(token, "+")) {
      consume();
      return parseUnary();
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    if (isOp(peek(), "^")) {
      consume();
      return Math.pow(base, parseUnary());
    }
    return base;
  }

  function parsePostfix(): number {
    let value = parsePrimary();
    while (isOp(peek(), "!")) {
      consume();
      value = factorial(value);
    }
    return value;
  }

  function parsePrimary(): number {
    const token = consume();
    if (token.type === "number") {
      const value = Number(token.value);
      if (!Number.isFinite(value)) throw new Error(`Invalid number: ${token.value}`);
      return value;
    }
    if (token.type === "lparen") {
      const value = parseExpression();
      const closing = consume();
      if (closing.type !== "rparen") throw new Error("Missing closing parenthesis.");
      return value;
    }
    if (token.type === "ident") {
      const name = token.value;
      if (name === "pi" || name === "π") return Math.PI;
      if (name === "e") return Math.E;
      if (name === "tau") return Math.PI * 2;
      const next = consume();
      if (next.type !== "lparen") throw new Error(`Function ${name} needs parentheses, for example ${name}(30).`);
      const arg = parseExpression();
      const closing = consume();
      if (closing.type !== "rparen") throw new Error("Missing closing parenthesis.");
      switch (name) {
        case "sin":
          return Math.sin(toRad(arg));
        case "cos":
          return Math.cos(toRad(arg));
        case "tan":
          return Math.tan(toRad(arg));
        case "asin":
          return fromRad(Math.asin(arg));
        case "acos":
          return fromRad(Math.acos(arg));
        case "atan":
          return fromRad(Math.atan(arg));
        case "sqrt":
          if (arg < 0) throw new Error("Square root of a negative number is not supported.");
          return Math.sqrt(arg);
        case "cbrt":
          return Math.cbrt(arg);
        case "ln":
          if (arg <= 0) throw new Error("Natural log is defined for positive numbers only.");
          return Math.log(arg);
        case "log":
          if (arg <= 0) throw new Error("Log is defined for positive numbers only.");
          return Math.log10(arg);
        case "log2":
          if (arg <= 0) throw new Error("Log2 is defined for positive numbers only.");
          return Math.log2(arg);
        case "abs":
          return Math.abs(arg);
        case "exp":
          return Math.exp(arg);
        case "round":
          return Math.round(arg);
        case "floor":
          return Math.floor(arg);
        case "ceil":
          return Math.ceil(arg);
        default:
          throw new Error(`Unknown function: ${name}`);
      }
    }
    throw new Error(`Unexpected token "${token.value}" at position ${token.position + 1}.`);
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos]?.value ?? ""}" at position ${(tokens[pos]?.position ?? 0) + 1}.`);
  }
  if (!Number.isFinite(result)) throw new Error("The result is not a finite number.");
  return result;
}

// ── Statistics ───────────────────────────────────────────────
export interface StatisticsResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  mode: number[];
  min: number;
  max: number;
  range: number;
  variance: number;
  sampleStdDev: number;
  populationStdDev: number;
  q1: number;
  q3: number;
}

export function parseNumberList(input: string): number[] {
  const parts = input.split(/[\s,;]+/).filter(Boolean);
  if (parts.length === 0) throw new Error("Enter at least one number.");
  const numbers = parts.map((part) => {
    const n = Number(part);
    if (!Number.isFinite(n)) throw new Error(`"${part}" is not a valid number.`);
    return n;
  });
  if (numbers.length > 100_000) throw new Error("Too many numbers. Limit is 100,000.");
  return numbers;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const lower = sorted[base] ?? 0;
  const upper = sorted[base + 1];
  return upper === undefined ? lower : lower + rest * (upper - lower);
}

export function computeStatistics(values: number[]): StatisticsResult {
  if (values.length === 0) throw new Error("Enter at least one number.");
  if (values.some((v) => !Number.isFinite(v))) throw new Error("All values must be finite numbers.");
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const median = count % 2 === 1 ? (sorted[(count - 1) / 2] ?? 0) : ((sorted[count / 2 - 1] ?? 0) + (sorted[count / 2] ?? 0)) / 2;
  const frequencies = new Map<number, number>();
  for (const v of values) frequencies.set(v, (frequencies.get(v) ?? 0) + 1);
  const maxFrequency = Math.max(...frequencies.values());
  const mode = maxFrequency > 1 ? [...frequencies.entries()].filter(([, f]) => f === maxFrequency).map(([v]) => v).sort((a, b) => a - b) : [];
  const squared = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const variance = count > 1 ? squared / (count - 1) : 0;
  const min = sorted[0] ?? 0;
  const max = sorted[count - 1] ?? 0;
  return {
    count,
    sum,
    mean,
    median,
    mode,
    min,
    max,
    range: max - min,
    variance,
    sampleStdDev: Math.sqrt(variance),
    populationStdDev: Math.sqrt(squared / count),
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
  };
}

// ── Finance helpers ──────────────────────────────────────────
export interface DiscountResult {
  discountAmount: number;
  priceAfterDiscount: number;
  taxAmount: number;
  finalPrice: number;
  totalSaved: number;
}

export function calculateDiscount(price: number, discountPercent: number, taxPercent = 0): DiscountResult {
  if (!Number.isFinite(price) || price < 0) throw new Error("Price must be zero or more.");
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new Error("Discount must be between 0 and 100.");
  }
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw new Error("Tax must be between 0 and 100.");
  }
  const discountAmount = roundMoney((price * discountPercent) / 100);
  const priceAfterDiscount = roundMoney(price - discountAmount);
  const taxAmount = roundMoney((priceAfterDiscount * taxPercent) / 100);
  return {
    discountAmount,
    priceAfterDiscount,
    taxAmount,
    finalPrice: roundMoney(priceAfterDiscount + taxAmount),
    totalSaved: discountAmount,
  };
}

export interface SplitBillResult {
  tipAmount: number;
  taxAmount: number;
  grandTotal: number;
  perPerson: number;
}

export function splitBill(total: number, people: number, tipPercent = 0, taxPercent = 0): SplitBillResult {
  if (!Number.isFinite(total) || total < 0) throw new Error("Total must be zero or more.");
  if (!Number.isInteger(people) || people < 1) throw new Error("Number of people must be a whole number of at least 1.");
  if (!Number.isFinite(tipPercent) || tipPercent < 0) throw new Error("Tip must be zero or more.");
  if (!Number.isFinite(taxPercent) || taxPercent < 0) throw new Error("Tax must be zero or more.");
  const tipAmount = roundMoney((total * tipPercent) / 100);
  const taxAmount = roundMoney((total * taxPercent) / 100);
  const grandTotal = roundMoney(total + tipAmount + taxAmount);
  return { tipAmount, taxAmount, grandTotal, perPerson: roundMoney(grandTotal / people) };
}

export interface SavingsResult {
  finalBalance: number;
  totalContributions: number;
  totalInterest: number;
  months: number;
}

export function savingsProjection(initial: number, monthly: number, annualRatePercent: number, years: number): SavingsResult {
  if (![initial, monthly, annualRatePercent, years].every((v) => Number.isFinite(v))) {
    throw new Error("All values must be numbers.");
  }
  if (initial < 0 || monthly < 0) throw new Error("Amounts must be zero or more.");
  if (annualRatePercent < 0) throw new Error("Interest rate must be zero or more.");
  if (years <= 0 || years > 80) throw new Error("Years must be between 0 and 80.");
  const months = Math.round(years * 12);
  const monthlyRate = annualRatePercent / 100 / 12;
  let balance = initial;
  for (let i = 0; i < months; i++) balance = balance * (1 + monthlyRate) + monthly;
  const totalContributions = roundMoney(initial + monthly * months);
  const finalBalance = roundMoney(balance);
  return {
    finalBalance,
    totalContributions,
    totalInterest: roundMoney(finalBalance - totalContributions),
    months,
  };
}
