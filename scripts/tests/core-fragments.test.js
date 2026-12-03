'use strict';

// Guards core-fragments.json, the single source of truth for which fragments
// are curated core (README Status column, todo.md audit, E2E scope).

const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const core = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'core-fragments.json'), 'utf8')
);

test('core-fragments.json has no duplicates', () => {
  assert.strictEqual(new Set(core.fragments).size, core.fragments.length);
});

test('every core fragment exists and is not deprecated', () => {
  for (const rel of core.fragments) {
    assert.ok(!rel.startsWith('deprecated/'), `${rel} is deprecated`);
    const fragmentJson = path.join(ROOT, rel, 'main', 'fragment.json');
    assert.ok(fs.existsSync(fragmentJson), `${rel}: missing fragment.json`);
    const { name = '' } = JSON.parse(fs.readFileSync(fragmentJson, 'utf8'));
    assert.ok(!/deprecated/i.test(name), `${rel}: named as deprecated`);
  }
});

test('every core fragment has a real (non-placeholder, non-rejected) thumbnail', () => {
  const placeholders = new Set([
    ...core.placeholderThumbnailMd5,
    ...core.rejectedThumbnailMd5,
  ]);
  for (const rel of core.fragments) {
    const thumb = path.join(ROOT, rel, 'main', 'thumbnail.png');
    assert.ok(fs.existsSync(thumb), `${rel}: missing thumbnail.png`);
    const md5 = crypto
      .createHash('md5')
      .update(fs.readFileSync(thumb))
      .digest('hex');
    assert.ok(!placeholders.has(md5), `${rel}: thumbnail is a placeholder`);
  }
});
