import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { checkCopy } from '../sable-core/testing/check.mjs';

test('sable-core/ is an untouched copy of the shared core', async () => {
  assert.deepEqual(await checkCopy(fileURLToPath(new URL('../sable-core', import.meta.url))), []);
});
