'use strict';

// Guards GitHub Actions triggers so repository secrets cannot reach code from
// forks. A workflow that reads any secret must never run on pull_request or
// pull_request_target, and the hosted E2E workflow (DXP licence) may only run
// on workflow_dispatch and schedule.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const WORKFLOWS = path.join(__dirname, '..', '..', '.github', 'workflows');
const FORK_TRIGGERS = ['pull_request', 'pull_request_target'];

// Returns the trigger names of a workflow's top-level `on:` key. Handles the
// block form (`on:` followed by indented keys) and the inline forms
// (`on: push` and `on: [push, pull_request]`).
function getTriggers(yaml) {
  const lines = yaml.split(/\r?\n/);
  const start = lines.findIndex((l) => /^(on|'on'|"on"):/.test(l));
  assert.notStrictEqual(start, -1, 'no top-level on: key');
  const inline = lines[start]
    .replace(/^[^:]+:/, '')
    .replace(/#.*/, '')
    .trim();
  if (inline) {
    return inline
      .replace(/[[\]]/g, '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  const triggers = [];
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const match = line.match(/^ {2}([A-Za-z_]+):/);
    if (match) triggers.push(match[1]);
  }
  return triggers;
}

const workflows = fs
  .readdirSync(WORKFLOWS)
  .filter((f) => /\.ya?ml$/.test(f))
  .map((f) => ({
    file: f,
    yaml: fs.readFileSync(path.join(WORKFLOWS, f), 'utf8'),
  }));

test('getTriggers parses block and inline forms', () => {
  assert.deepStrictEqual(getTriggers('on:\n  push:\n  schedule:\njobs:\n'), [
    'push',
    'schedule',
  ]);
  assert.deepStrictEqual(getTriggers('on: [push, pull_request]\n'), [
    'push',
    'pull_request',
  ]);
});

test('no workflow that reads secrets runs on fork-reachable triggers', () => {
  for (const { file, yaml } of workflows) {
    if (!/secrets\./.test(yaml)) continue;
    const triggers = getTriggers(yaml);
    for (const t of FORK_TRIGGERS) {
      assert.ok(
        !triggers.includes(t),
        `${file} reads secrets but runs on ${t}`
      );
    }
  }
});

test('hosted E2E runs only on workflow_dispatch and schedule', () => {
  const hosted = workflows.find((w) => w.file === 'e2e-hosted.yml');
  assert.ok(hosted, 'e2e-hosted.yml not found');
  assert.deepStrictEqual(getTriggers(hosted.yaml).sort(), [
    'schedule',
    'workflow_dispatch',
  ]);
});
