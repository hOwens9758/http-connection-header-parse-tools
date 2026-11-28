import test from 'node:test';
import assert from 'node:assert/strict';
import { parseConnectionHeader } from '../src/core.js';

test('empty header yields no tokens and no directives', () => {
  const result = parseConnectionHeader('');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('whitespace-only header yields no tokens and no directives', () => {
  const result = parseConnectionHeader('   ');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('single hop-by-hop token is lower-cased', () => {
  const result = parseConnectionHeader('Transfer-Encoding');
  assert.deepEqual(result.hopByHop, ['transfer-encoding']);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('close directive is reported and excluded from hop-by-hop', () => {
  const result = parseConnectionHeader('close');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, true);
  assert.equal(result.keepAlive, false);
});

test('keep-alive directive is reported and excluded from hop-by-hop', () => {
  const result = parseConnectionHeader('keep-alive');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, true);
});

test('directives are case-insensitive and trimmed', () => {
  const result = parseConnectionHeader('  CLOSE , Keep-Alive ');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, true);
  assert.equal(result.keepAlive, true);
});

test('multiple tokens preserve order and are lower-cased', () => {
  const result = parseConnectionHeader('Upgrade, Transfer-Encoding, TE');
  assert.deepEqual(result.hopByHop, ['upgrade', 'transfer-encoding', 'te']);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('duplicates are removed while preserving first occurrence order', () => {
  const result = parseConnectionHeader('Upgrade, upgrade, TE, te, Upgrade');
  assert.deepEqual(result.hopByHop, ['upgrade', 'te']);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('empty tokens between commas are ignored', () => {
  const result = parseConnectionHeader('Upgrade,,TE,,,');
  assert.deepEqual(result.hopByHop, ['upgrade', 'te']);
  assert.equal(result.close, false);
  assert.equal(result.keepAlive, false);
});

test('mixed directives and hop-by-hop tokens', () => {
  const result = parseConnectionHeader('keep-alive, Upgrade, close');
  assert.deepEqual(result.hopByHop, ['upgrade']);
  assert.equal(result.close, true);
  assert.equal(result.keepAlive, true);
});

test('duplicate close and keep-alive directives still report true', () => {
  const result = parseConnectionHeader('close, close, keep-alive, keep-alive');
  assert.deepEqual(result.hopByHop, []);
  assert.equal(result.close, true);
  assert.equal(result.keepAlive, true);
});

test('non-string input throws TypeError', () => {
  assert.throws(() => parseConnectionHeader(null), TypeError);
  assert.throws(() => parseConnectionHeader(undefined), TypeError);
  assert.throws(() => parseConnectionHeader(42), TypeError);
});
