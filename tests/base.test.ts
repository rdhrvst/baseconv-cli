import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BaseConversionError, convertInteger, formatInteger, groupDigits, parseInteger } from '../src/base.ts';

test('parses decimal and hexadecimal values', () => {
  assert.equal(parseInteger('255', 10), 255n);
  assert.equal(parseInteger('ff', 16), 255n);
  assert.equal(parseInteger('-1010', 2), -10n);
});

test('accepts underscores as input separators', () => {
  assert.equal(parseInteger('1_000', 10), 1000n);
  assert.equal(parseInteger('1111_0000', 2), 240n);
});

test('formats values in the target base', () => {
  assert.equal(formatInteger(255n, 16), 'ff');
  assert.equal(formatInteger(255n, 16, true), 'FF');
  assert.equal(formatInteger(-10n, 2), '-1010');
});

test('groups digits from the right', () => {
  assert.equal(groupDigits('1111111111111111', 4), '1111 1111 1111 1111');
  assert.equal(groupDigits('-FFFFFFFF', 4), '-FFFF FFFF');
  assert.equal(groupDigits('ff', 8), 'ff');
  assert.equal(groupDigits('1111', 0), '1111');
});

test('converts between bases', () => {
  assert.equal(convertInteger('255', { from: 10, to: 16 }), 'ff');
  assert.equal(convertInteger('1111_1111', { from: 2, to: 10 }), '255');
});

test('rejects invalid radices and digits', () => {
  assert.throws(() => parseInteger('2', 2), BaseConversionError);
  assert.throws(() => formatInteger(10n, 37), BaseConversionError);
  assert.throws(() => groupDigits('ff', -1), BaseConversionError);
});

test('keeps output intact when grouping is disabled', () => {
  assert.equal(convertInteger('65535', { from: 10, to: 2, group: 0 }), '1111111111111111');
});

test('leaves short output unchanged', () => {
  assert.equal(groupDigits('ff', 8), 'ff');
});
