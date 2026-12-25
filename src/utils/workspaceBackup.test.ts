import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_BACKUP_IMPORT_BYTES,
  isPrivateOrLoopbackHost,
  safeExternalUrl,
  parseAndValidateBackupPayload,
  escapeCsvCell,
  buildCsvDocument,
} from './workspaceBackup';

test('safeExternalUrl allows public http/https URLs and blocks unsafe schemes and private hosts', () => {
  assert.equal(safeExternalUrl('https://ausai.tech/grants?ref=qld'), 'https://ausai.tech/grants?ref=qld');
  assert.equal(safeExternalUrl('http://example.com'), 'http://example.com/');
  assert.equal(safeExternalUrl('#'), '#');

  // Script & data URI rejection
  assert.equal(safeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(safeExternalUrl('vbscript:msgbox(1)'), '#');

  // Loopback, link-local metadata, CGNAT, IPv6 private/mapped, and private RFC1918 host rejection
  assert.equal(safeExternalUrl('http://localhost:3000/api/health'), '#');
  assert.equal(safeExternalUrl('http://sub.localhost/test'), '#');
  assert.equal(safeExternalUrl('http://127.0.0.1/admin'), '#');
  assert.equal(safeExternalUrl('http://169.254.169.254/latest/meta-data/'), '#');
  assert.equal(safeExternalUrl('http://100.64.0.1/cgnat'), '#');
  assert.equal(safeExternalUrl('http://10.0.0.5/internal'), '#');
  assert.equal(safeExternalUrl('http://192.168.1.1/router'), '#');
  assert.equal(safeExternalUrl('http://172.16.0.10/db'), '#');
  assert.equal(safeExternalUrl('http://[fd00::1]/ula'), '#');
  assert.equal(safeExternalUrl('http://[fe80::1]/link-local'), '#');
  assert.equal(safeExternalUrl('http://[::ffff:127.0.0.1]/mapped-loopback'), '#');
  assert.equal(safeExternalUrl('http://[::ffff:169.254.169.254]/mapped-meta'), '#');
  assert.equal(safeExternalUrl('http://[::]/unspecified'), '#');
  assert.equal(safeExternalUrl('http://localhost./test'), '#');
  assert.equal(safeExternalUrl('http://127.0.0.1./admin'), '#');
  assert.equal(safeExternalUrl('http://2130706433/decimal-loopback'), '#');
  assert.equal(safeExternalUrl('http://0177.0.0.1/octal-loopback'), '#');
  assert.equal(safeExternalUrl('http://[0:0:0:0:0:0:0:1]/expanded-ipv6-loopback'), '#');
  assert.equal(safeExternalUrl('https://user:pass@ausai.tech/grants'), '#');
  assert.equal(isPrivateOrLoopbackHost('service.internal'), true);
  assert.equal(isPrivateOrLoopbackHost('service.internal.'), true);
  assert.equal(isPrivateOrLoopbackHost('nas.local'), true);
});

test('parseAndValidateBackupPayload enforces allowlist, value shapes, prototype safety, and 2MB cap', () => {
  const validPayload = JSON.stringify({
    schemaVersion: 2,
    data: {
      ausai_hq_kanban_tasks: [{ id: 't-1', title: 'Call client' }],
      ausai_hq_outreach_log: [{ id: 'out-1', businessName: 'Miller Electrical', status: 'SENT' }],
      ausai_hq_boat_target_aud: 9800,
      ausai_hq_today_actions: { 't-1': true },
      ausai_hq_unknown_injected_key: ['ignored'],
      malicious_non_prefix: 'ignored',
      ausai_hq_sailing_fund: { wrongShape: 'should be array, not object' },
    },
  });

  const result = parseAndValidateBackupPayload(validPayload);
  assert.deepEqual(Object.keys(result).sort(), [
    'ausai_hq_boat_target_aud',
    'ausai_hq_kanban_tasks',
    'ausai_hq_outreach_log',
    'ausai_hq_today_actions',
  ]);
  assert.equal(result.ausai_hq_boat_target_aud, 9800);
  assert.equal('ausai_hq_unknown_injected_key' in result, false);
  assert.equal('ausai_hq_sailing_fund' in result, false);

  // Prototype pollution key attempt fails validation when no valid keys exist
  const protoPayload = '{"data":{"__proto__":{"polluted":true},"constructor":{"bad":1}}}';
  assert.throws(() => parseAndValidateBackupPayload(protoPayload), /No valid AusAI workspace keys/);

  // Oversized payload rejected before JSON.parse
  const oversized = 'x'.repeat(MAX_BACKUP_IMPORT_BYTES + 1);
  assert.throws(() => parseAndValidateBackupPayload(oversized), /2 MB safety limit/);

  // Malformed JSON rejected cleanly
  assert.throws(() => parseAndValidateBackupPayload('{bad json'), /not valid JSON/);
});

test('escapeCsvCell and buildCsvDocument neutralize spreadsheet formula injection payloads', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell(' =CMD("calc")'), `"' =CMD(""calc"")"`);
  assert.equal(escapeCsvCell('\t+SUM(A1:A2)'), `'\t+SUM(A1:A2)`);
  assert.equal(escapeCsvCell('+SUM(A1:A2)'), `'+SUM(A1:A2)`);
  assert.equal(escapeCsvCell('-2+3'), `'-2+3`);
  assert.equal(escapeCsvCell('@IMPORTXML("http://evil")'), `"'@IMPORTXML(""http://evil"")"`);
  assert.equal(escapeCsvCell('Normal, description'), '"Normal, description"');
  assert.equal(escapeCsvCell(250), '250');

  const csv = buildCsvDocument(
    ['Date', 'Description', 'Amount'],
    [['2026-12-10', '=1+1, Invoice #4', 480]]
  );
  const lines = csv.split('\r\n');
  assert.equal(lines[0], 'Date,Description,Amount');
  assert.equal(lines[1], `2026-12-10,"'=1+1, Invoice #4",480`);
});

test('parseAndValidateBackupPayload recursively strips nested prototype keys, caps arrays at 500, and clamps nesting depth', () => {
  const nestedProtoJson =
    '{"schemaVersion":2,"data":{"ausai_hq_kanban_tasks":[{"id":"t-1","title":"Safe","__proto__":{"polluted":true},"constructor":{"bad":1},"meta":{"prototype":{"evil":true},"ok":"yes"}}]}}';
  const cleaned = parseAndValidateBackupPayload(nestedProtoJson);
  const tasks = cleaned.ausai_hq_kanban_tasks as Array<Record<string, unknown>>;
  assert.equal(tasks.length, 1);
  assert.equal(Object.prototype.hasOwnProperty.call(tasks[0], '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(tasks[0], 'constructor'), false);
  const meta = tasks[0].meta as Record<string, unknown>;
  assert.equal(Object.prototype.hasOwnProperty.call(meta, 'prototype'), false);
  assert.equal(meta.ok, 'yes');

  // Cap imported arrays to 500 entries
  const hugeTasks = Array.from({ length: 620 }, (_, i) => ({ id: `t-${i}`, title: `Task ${i}` }));
  const capped = parseAndValidateBackupPayload(
    JSON.stringify({ schemaVersion: 2, data: { ausai_hq_kanban_tasks: hugeTasks } })
  );
  assert.equal((capped.ausai_hq_kanban_tasks as unknown[]).length, 500);

  // Clamp deeply nested objects beyond depth 10 to null
  let deep: Record<string, unknown> = { leaf: 'too-deep' };
  for (let i = 0; i < 14; i += 1) {
    deep = { child: deep };
  }
  const deepRes = parseAndValidateBackupPayload(
    JSON.stringify({ schemaVersion: 2, data: { ausai_hq_today_actions: deep } })
  );
  let cursor: unknown = deepRes.ausai_hq_today_actions;
  let depthReached = 0;
  while (cursor && typeof cursor === 'object' && 'child' in (cursor as Record<string, unknown>)) {
    cursor = (cursor as Record<string, unknown>).child;
    depthReached += 1;
  }
  assert.ok(depthReached <= 11, `Expected depth <= 11, got ${depthReached}`);
  assert.equal(cursor, null);
});

