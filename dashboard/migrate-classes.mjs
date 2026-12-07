#!/usr/bin/env node
// Usage (from dashboard/):  node migrate-classes.mjs ./src          -> dry run, prints changes + review list
//                           node migrate-classes.mjs ./src --write  -> applies the safe renames
// Only renames whole class tokens (keeps variants like hover:/lg: and opacity like /50).
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || './src';
const WRITE = process.argv.includes('--write');

// Order matters: specific rules first.
const RENAMES = [
  ['hover:bg-surface-muted', 'hover:bg-surface-hover'],
  ['bg-surface-panel', 'bg-surface-1'],
  ['bg-surface-base', 'bg-canvas'],
  ['bg-brand-subtle', 'bg-surface-selected'],
  ['text-brand', 'text-brand-text'],               // brand-colored TEXT. bg-brand is untouched (not matched).
  ['text-semantic-success', 'text-success-fg'],
  ['text-semantic-warning', 'text-warning-fg'],
  ['text-semantic-danger',  'text-danger-fg'],
  ['text-semantic-info',    'text-info-fg'],
  ['bg-semantic-success', 'bg-success-bg'],
  ['bg-semantic-warning', 'bg-warning-bg'],
  ['bg-semantic-danger',  'bg-danger-bg'],
  ['bg-semantic-info',    'bg-info-bg'],
  ['border-semantic-success', 'border-success-border'],
  ['border-semantic-warning', 'border-warning-border'],
  ['border-semantic-danger',  'border-danger-border'],
  ['border-semantic-info',    'border-info-border'],
];

// Things a script cannot decide. Reported with file:line.
const REVIEW = [
  [/(?<![\w:-])bg-surface-muted(?![\w-])/, 'bg-surface-muted: pick hover / surface-header (table head) / surface-input / surface-selected'],
  [/\b(?:bg|text|border|ring|fill|stroke|from|to|via)-(?:blue|gray|slate|zinc|neutral|red|green|amber|yellow|sky|emerald|orange)-\d{2,3}\b/, 'raw Tailwind palette color: use a semantic token'],
  [/\bdark:/, 'dark: variant: not needed, tokens switch per theme'],
  [/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/, 'hard-coded hex: use a token (ok inside tokens.css only)'],
  [/\bborder-line(?![\w-])/, 'border-line: inputs/selects/checkboxes must use border-line-control'],
  [/\b(?:w-64|w-16)\b/, 'w-64/w-16: in Sidebar use w-sidebar / w-sidebar-sm'],
  [/\bpl-16\b/, 'pl-16: check whether it reserves space for the mobile sidebar toggle'],
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, 'emoji: replace with lucide icon'],
  [/\btoLocaleString\(|\.toFixed\(|new Intl\./, 'manual number/date formatting: use lib/format.ts'],
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const compiled = RENAMES.map(([from, to]) => [new RegExp(`(?<![\\w-])${esc(from)}(?![\\w-])`, 'g'), from, to]);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(tsx?|jsx?|css|html)$/.test(e.name) && !/(tokens|components)\.css$/.test(e.name)) yield p;
  }
}

let changed = 0, reviewCount = 0;
const review = [];
for (const file of walk(root)) {
  let src = fs.readFileSync(file, 'utf8'), out = src, n = 0;
  for (const [re, from, to] of compiled) {
    out = out.replace(re, () => { n++; return to; });
  }
  if (n) { changed += n; console.log(`${WRITE ? 'FIXED ' : 'WOULD FIX'} ${n.toString().padStart(3)}  ${file}`); }
  if (WRITE && out !== src) fs.writeFileSync(file, out);
  out.split('\n').forEach((line, i) => {
    for (const [re, msg] of REVIEW) if (re.test(line)) { review.push(`${file}:${i + 1}  ${msg}`); reviewCount++; }
  });
}
console.log(`\n${changed} class renames ${WRITE ? 'applied' : 'found (dry run)'}.`);
console.log(`\nNEEDS A HUMAN (${reviewCount}):`);
console.log(review.join('\n') || '  none. Safe to delete the legacy aliases.');
