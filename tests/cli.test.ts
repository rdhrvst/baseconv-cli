import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/cli.ts';

test('converts decimal to hexadecimal', () => {
  assert.deepEqual(run(['255', '--from', '10', '--to', '16']), { code: 0, output: 'ff' });
});

test('groups binary output', () => {
  assert.deepEqual(run(['65535', '--from', '10', '--to', '2']), {
    code: 0,
    output: '1111 1111 1111 1111',
  });
});

test('supports uppercase and negative input', () => {
  assert.deepEqual(run(['-255', '--from', '10', '--to', '16', '--upper']), { code: 0, output: '-FF' });
});

test('reports invalid digits with exit code two', () => {
  const result = run(['2', '--from', '2']);
  assert.equal(result.code, 2);
  assert.match(result.output, /not valid for base 2/);
});

test('prints help without a value', () => {
  const result = run(['--help']);
  assert.equal(result.code, 0);
  assert.match(result.output, /Usage: baseconv/);
});
