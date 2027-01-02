#!/usr/bin/env node
// Makes an n8n export safe to share.
// Usage: node scripts/clean-workflow.js <exported.json> <workflows/day-XX-name.json>
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/clean-workflow.js <exported.json> <output.json>');
  process.exit(1);
}

const wf = JSON.parse(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
const trimKeys = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.trim(), v]));

const nodes = wf.nodes.map((node) => {
  const n = structuredClone(node);
  delete n.credentials;
  if (n.webhookId) n.webhookId = randomUUID();

  const p = n.parameters || {};
  if (n.type === 'n8n-nodes-base.googleSheets') {
    if (p.documentId) p.documentId = { __rl: true, value: 'YOUR_SHEET_ID', mode: 'id' };
    if (p.sheetName && typeof p.sheetName === 'object') {
      p.sheetName = { __rl: true, value: p.sheetName.cachedResultName || p.sheetName.value, mode: 'name' };
    }
    if (p.columns) {
      if (p.columns.value) p.columns.value = trimKeys(p.columns.value);
      for (const c of p.columns.schema || []) {
        c.id = c.id.trim();
        c.displayName = c.displayName.trim();
      }
    }
  }
  return n;
});

// Pinned data, instance details and version history are left out on purpose.
const settings = { ...wf.settings };
for (const k of ['availableInMCP', 'errorWorkflow', 'callerPolicy', 'callerIds']) delete settings[k];
const clean = { name: wf.name, nodes, connections: wf.connections, active: false, settings, tags: [] };

// Replace real email addresses, but keep fake example.com ones.
const text = JSON.stringify(clean, null, 2).replace(
  /[A-Za-z0-9._%+-]+@(?!example\.(?:com|org)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g,
  'YOUR_EMAIL',
);

const risky = {
  'Google file link': /docs\.google\.com|drive\.google\.com/,
  'API key': /\b(?:sk-[\w-]{16,}|AIza[\w-]{20,}|gsk_\w{16,}|gh[pousr]_\w{20,}|xox[baprs]-[\w-]{10,})/,
  'Bearer token': /Bearer\s+[\w.-]{16,}/,
  'private n8n address': /[\w-]+\.app\.n8n\.cloud/,
};
const found = Object.entries(risky).filter(([, re]) => re.test(text)).map(([name]) => name);
if (found.length) {
  console.error(`Not saved. Remove this from the workflow first: ${found.join(', ')}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, text + '\n');
console.log(`Saved ${output} (${nodes.length} nodes). Open it once and check it before you push.`);
