import test from 'node:test';
import assert from 'node:assert/strict';
import { apiUrl } from '../api-url.js';
import origins from '../../server/origins.js';

test('only development defaults to localhost', () => {
  assert.equal(apiUrl(undefined, false), 'http://localhost:5001/api');
  for (const input of [undefined, '', 'bad', '/api', 'http://example.org/api',
    'https://localhost/api', 'https://127.1/api', 'https://[::1]/api',
    'https://example.org', 'https://user@example.org/api', 'https://example.org/api?key=x']) {
    assert.throws(() => apiUrl(input, true), /VITE_API_URL/);
  }
  assert.equal(apiUrl(' https://example.org/api/ ', true), 'https://example.org/api');
});

test('CORS includes current domains and explicit previews only', () => {
  const allowed = origins('https://preview.example.org/, https://other.example.org');
  for (const host of ['rvscas-devsphere.vercel.app', 'rvscasmcafsd2k25.in',
    'www.rvscasmcafsd2k25.in', 'preview.example.org', 'other.example.org']) {
    assert.ok(allowed.includes('https://' + host));
  }
  assert.ok(!allowed.includes('https://rvscas-dev-sphere.vercel.app'));
  assert.ok(!allowed.includes('https://unrelated.vercel.app'));
});
