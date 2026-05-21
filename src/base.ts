export const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

export class BaseConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BaseConversionError';
  }
}

export interface ConvertOptions {
  from?: number;
  to?: number;
  group?: number;
  upper?: boolean;
}

function assertRadix(radix: number, label: string): void {
  if (!Number.isInteger(radix) || radix < 2 || radix > 36) {
    throw new BaseConversionError(`${label} must be an integer between 2 and 36`);
  }
}

function digitValue(char: string): number {
  const index = DIGITS.indexOf(char.toLowerCase());
  if (index < 0) {
    throw new BaseConversionError(`invalid digit: ${char}`);
  }
  return index;
}

export function parseInteger(text: string, radix: number): bigint {
  assertRadix(radix, 'radix');
  const value = text.trim();
  if (value.length === 0) throw new BaseConversionError('value is empty');
  let sign = 1n;
  let start = 0;
  if (value[0] === '+' || value[0] === '-') {
    if (value[0] === '-') sign = -1n;
    start = 1;
  }
  if (start === value.length) throw new BaseConversionError('value has no digits');
  let result = 0n;
  let digits = 0;
  for (let index = start; index < value.length; index += 1) {
    const char = value[index];
    if (char === '_') continue;
    const digit = digitValue(char);
    if (digit >= radix) {
      throw new BaseConversionError(`digit ${char} is not valid for base ${radix}`);
    }
    result = result * BigInt(radix) + BigInt(digit);
    digits += 1;
  }
  if (digits === 0) throw new BaseConversionError('value has no digits');
  return result * sign;
}

export function formatInteger(value: bigint, radix: number, upper = false): string {
  assertRadix(radix, 'radix');
  const negative = value < 0n;
  let current = negative ? -value : value;
  if (current === 0n) return '0';
  const base = BigInt(radix);
  let output = '';
  while (current > 0n) {
    const digit = Number(current % base);
    output = DIGITS[digit] + output;
    current /= base;
  }
  if (upper) output = output.toUpperCase();
  return negative ? `-${output}` : output;
}

export function groupDigits(text: string, size = 4, separator = ' '): string {
  if (!Number.isInteger(size) || size < 0 || size > 16) {
    throw new BaseConversionError('group size must be an integer between 0 and 16');
  }
  if (size === 0 || text.length <= size) return text;
  const sign = text.startsWith('-') || text.startsWith('+') ? text[0] : '';
  const body = sign ? text.slice(1) : text;
  const chunks: string[] = [];
  for (let end = body.length; end > 0; end -= size) {
    chunks.unshift(body.slice(Math.max(0, end - size), end));
  }
  return sign + chunks.join(separator);
}

export function convertInteger(text: string, options: ConvertOptions = {}): string {
  const from = options.from ?? 10;
  const to = options.to ?? 16;
  const group = options.group ?? 4;
  assertRadix(from, 'from base');
  assertRadix(to, 'to base');
  const value = parseInteger(text, from);
  return groupDigits(formatInteger(value, to, options.upper ?? false), group);
}
