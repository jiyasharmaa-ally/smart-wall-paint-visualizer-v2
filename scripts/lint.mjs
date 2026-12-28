import fs from 'fs';
import path from 'path';
import { transform } from 'esbuild';

const ROOTS = ['src', 'vite.config.js'];
const VALID_EXTS = new Set(['.js', '.jsx', '.mjs']);

function collectFiles(entry) {
  if (!fs.existsSync(entry)) return [];
  const stat = fs.statSync(entry);
  if (stat.isFile()) return VALID_EXTS.has(path.extname(entry)) ? [entry] : [];
  const results = [];
  for (const name of fs.readdirSync(entry)) {
    results.push(...collectFiles(path.join(entry, name)));
  }
  return results;
}

const files = ROOTS.flatMap(collectFiles);
let hasError = false;

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  const ext = path.extname(file);
  const loader = ext === '.jsx' ? 'jsx' : 'js';
  try {
    await transform(code, {
      loader,
      jsx: 'automatic',
      sourcefile: file,
    });
  } catch (err) {
    hasError = true;
    console.error(`Syntax error in ${file}:`, err.message);
  }
}

// Verify no .ts or .tsx files remain inside src/
function findTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      found.push(...findTsFiles(full));
    } else if (full.endsWith('.ts') || full.endsWith('.tsx')) {
      found.push(full);
    }
  }
  return found;
}

const remainingTs = findTsFiles('src');
if (remainingTs.length > 0) {
  hasError = true;
  console.error('Found remaining TypeScript files in src/:', remainingTs);
}

if (hasError) {
  process.exit(1);
}

console.log(`Lint passed: ${files.length} JS/JSX files verified with zero TypeScript files in src/.`);
