#!/usr/bin/env node
/**
 * install.mjs
 * Zero-dependency installer for the standalone Antigravity /feature-builder skill.
 *
 * Usage:
 *   node scripts/install.mjs [--global] [--dry-run]
 *   node scripts/install.mjs --project <dir> [--dry-run]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL_NAME = 'feature-builder';

const EXCLUDED_NAMES = new Set([
  '.agents',
  '.git',
  '__pycache__',
  'node_modules',
  '.DS_Store',
  '.qa',
  '.adherence',
  '.optimizer',
  '.security-audit',
]);

const EXCLUDED_EXTS = new Set(['.tmp', '.pyc', '.pyo']);

function printHelp() {
  console.log(`install.mjs — Install Antigravity Feature Builder (/feature-builder)

Usage:
  node scripts/install.mjs [--global] [--dry-run]
  node scripts/install.mjs --project <dir> [--dry-run]

Options:
  --global           Install globally to ~/.gemini/config/skills/${SKILL_NAME} (default)
  --project <dir>    Install into a project at <dir>/.agents/skills/${SKILL_NAME}
  --dry-run          Preview target directory and files without modifying disk
  --help, -h         Show this help message
`);
}

function parseCliArgs(argv) {
  const opts = {
    mode: null,
    projectDir: null,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--help' || tok === '-h') {
      opts.help = true;
    } else if (tok === '--global') {
      if (opts.mode === 'project') {
        throw new Error('Cannot combine --global and --project.');
      }
      opts.mode = 'global';
    } else if (tok === '--project') {
      if (opts.mode === 'global') {
        throw new Error('Cannot combine --global and --project.');
      }
      const next = argv[++i];
      if (!next || next.startsWith('-')) {
        throw new Error('--project requires a target directory path.');
      }
      opts.mode = 'project';
      opts.projectDir = next;
    } else if (tok.startsWith('--project=')) {
      if (opts.mode === 'global') {
        throw new Error('Cannot combine --global and --project.');
      }
      const val = tok.slice('--project='.length).trim();
      if (!val) throw new Error('--project requires a target directory path.');
      opts.mode = 'project';
      opts.projectDir = val;
    } else if (tok === '--dry-run') {
      opts.dryRun = true;
    } else {
      throw new Error(`Unknown argument: ${tok}`);
    }
  }

  if (!opts.mode) {
    opts.mode = 'global';
  }
  return opts;
}

const CASE_INSENSITIVE_FS = process.platform === 'darwin' || process.platform === 'win32';

function realpathNative(targetPath) {
  return typeof fs.realpathSync.native === 'function'
    ? fs.realpathSync.native(targetPath)
    : fs.realpathSync(targetPath);
}

function lstatOrNull(targetPath) {
  try {
    return fs.lstatSync(targetPath);
  } catch {
    return null;
  }
}

function normalizeForCompare(targetPath) {
  const resolved = path.resolve(targetPath);
  return CASE_INSENSITIVE_FS ? resolved.toLowerCase() : resolved;
}

function canonicalizePath(targetPath, depth = 0) {
  if (depth > 40) {
    throw new Error(`Too many levels of symbolic links while resolving "${targetPath}".`);
  }
  const abs = path.resolve(targetPath);
  const trailing = [];
  let cursor = abs;

  while (true) {
    const st = lstatOrNull(cursor);
    if (st !== null) {
      if (st.isSymbolicLink()) {
        try {
          const realLink = realpathNative(cursor);
          return trailing.length > 0 ? path.join(realLink, ...trailing) : realLink;
        } catch {
          // Dangling symlink: resolve link target recursively instead of walking past it.
          const linkTarget = fs.readlinkSync(cursor);
          const nextAbs = path.resolve(path.dirname(cursor), linkTarget);
          const resolvedTarget = canonicalizePath(nextAbs, depth + 1);
          return trailing.length > 0 ? path.join(resolvedTarget, ...trailing) : resolvedTarget;
        }
      }
      let realBase = cursor;
      try {
        realBase = realpathNative(cursor);
      } catch {
        // Keep resolved cursor if realpath cannot be queried
      }
      return trailing.length > 0 ? path.join(realBase, ...trailing) : realBase;
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    trailing.unshift(path.basename(cursor));
    cursor = parent;
  }

  return trailing.length > 0 ? path.join(cursor, ...trailing) : cursor;
}

function isSubPath(parentDir, childDir) {
  const normParent = normalizeForCompare(parentDir);
  const normChild = normalizeForCompare(childDir);
  const rel = path.relative(normParent, normChild);
  return rel !== '' && rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function hasPathOverlap(canonA, canonB) {
  const normA = normalizeForCompare(canonA);
  const normB = normalizeForCompare(canonB);
  return normA === normB || isSubPath(normA, normB) || isSubPath(normB, normA);
}

function assertSafeDestination(baseDir, relComponents, expectedLeafName) {
  const canonBase = canonicalizePath(baseDir);
  let cursor = canonBase;
  for (const part of relComponents) {
    cursor = path.join(cursor, part);
    const st = lstatOrNull(cursor);
    if (st && st.isSymbolicLink()) {
      throw new Error(`Refusing to install through symbolic link: "${cursor}".`);
    }
  }
  const canonDest = canonicalizePath(cursor);
  if (!isSubPath(canonBase, canonDest)) {
    throw new Error(
      `Refusing to install because destination "${canonDest}" escapes target root "${canonBase}".`
    );
  }
  const leaf = path.basename(canonDest);
  const leafMatches = CASE_INSENSITIVE_FS
    ? leaf.toLowerCase() === expectedLeafName.toLowerCase()
    : leaf === expectedLeafName;
  if (!leafMatches) {
    throw new Error(`Refusing to overwrite unexpected directory: "${canonDest}".`);
  }
  return { canonBase, canonDest };
}

function shouldExclude(entryName) {
  if (EXCLUDED_NAMES.has(entryName)) return true;
  const ext = path.extname(entryName).toLowerCase();
  if (EXCLUDED_EXTS.has(ext)) return true;
  return false;
}

function dirIdentity(dirPath) {
  try {
    const st = fs.statSync(dirPath);
    if (st.dev !== undefined && st.ino !== undefined && st.ino !== 0) {
      return `${st.dev}:${st.ino}`;
    }
  } catch {
    // Fallback to canonical path
  }
  try {
    return realpathNative(dirPath);
  } catch {
    return path.resolve(dirPath);
  }
}

function collectSourceFiles(sourceRoot) {
  const files = [];
  const stack = [sourceRoot];
  const visitedDirs = new Set();

  while (stack.length > 0) {
    const current = stack.pop();
    const id = dirIdentity(current);
    if (visitedDirs.has(id)) continue;
    visitedDirs.add(id);

    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      if (shouldExclude(entry.name)) continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile()) {
        files.push({
          src: fullPath,
          rel: path.relative(sourceRoot, fullPath),
        });
      }
    }
  }

  files.sort((a, b) => a.rel.localeCompare(b.rel));
  return files;
}

export function installSkill({ mode = 'global', projectDir = null, dryRun = false } = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const canonSource = realpathNative(path.resolve(scriptDir, '..'));

  if (!fs.existsSync(path.join(canonSource, 'SKILL.md'))) {
    throw new Error(`SKILL.md not found in source directory: ${canonSource}`);
  }

  let baseDir;
  let relComponents;
  if (mode === 'project') {
    if (!projectDir) throw new Error('projectDir is required for --project install.');
    baseDir = path.resolve(projectDir);
    relComponents = ['.agents', 'skills', SKILL_NAME];
  } else {
    baseDir = path.join(os.homedir(), '.gemini', 'config', 'skills');
    relComponents = [SKILL_NAME];
  }

  const { canonDest } = assertSafeDestination(baseDir, relComponents, SKILL_NAME);
  if (hasPathOverlap(canonSource, canonDest)) {
    throw new Error(
      `Refusing to install because destination "${canonDest}" overlaps with source repository "${canonSource}".`
    );
  }

  const files = collectSourceFiles(canonSource);
  if (files.length === 0) {
    throw new Error(`No installable files found in ${canonSource}`);
  }

  if (!dryRun) {
    const existingDest = lstatOrNull(canonDest);
    if (existingDest !== null) {
      if (existingDest.isSymbolicLink()) {
        throw new Error(`Refusing to overwrite symbolic link: ${canonDest}`);
      }
      const leaf = path.basename(canonDest);
      const leafMatches = CASE_INSENSITIVE_FS
        ? leaf.toLowerCase() === SKILL_NAME.toLowerCase()
        : leaf === SKILL_NAME;
      if (!leafMatches) {
        throw new Error(`Refusing to overwrite unexpected directory: ${canonDest}`);
      }
      fs.rmSync(canonDest, { recursive: true, force: true });
    }
    fs.mkdirSync(canonDest, { recursive: true });

    for (const item of files) {
      const targetPath = path.join(canonDest, item.rel);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(item.src, targetPath);
      if (item.rel.startsWith(`scripts${path.sep}`) || item.rel.startsWith('scripts/')) {
        if (item.rel.endsWith('.mjs')) {
          try {
            fs.chmodSync(targetPath, 0o755);
          } catch {
            // ignore chmod errors on filesystems that do not support POSIX modes
          }
        }
      }
    }
  }

  return {
    mode,
    sourceRoot: canonSource,
    destDir: canonDest,
    dryRun,
    installedFiles: files.map((f) => f.rel.replace(/\\/g, '/')),
  };
}

function main() {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
      printHelp();
      process.exit(0);
    }

    const res = installSkill(opts);
    const scopeLabel = res.mode === 'project' ? 'Project' : 'Global';
    if (res.dryRun) {
      console.log(`[dry-run] Would install ${SKILL_NAME} (${scopeLabel}) to:\n  ${res.destDir}`);
      console.log(`[dry-run] Files (${res.installedFiles.length}):`);
      for (const f of res.installedFiles) {
        console.log(`  - ${f}`);
      }
      return;
    }

    console.log(`Installed Antigravity Feature Builder (${scopeLabel}) to:`);
    console.log(`  ${res.destDir}`);
    console.log(`Copied ${res.installedFiles.length} file(s):`);
    for (const f of res.installedFiles) {
      console.log(`  - ${f}`);
    }
    console.log('');
    console.log('Next steps in Google Antigravity:');
    console.log('  1. Run /skills reload (or open a fresh conversation)');
    console.log('  2. Invoke /feature-builder <your feature or task request>');
  } catch (err) {
    console.error(`ERROR: ${err.message || String(err)}`);
    process.exit(1);
  }
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return normalizeForCompare(realpathNative(fileURLToPath(import.meta.url))) === normalizeForCompare(realpathNative(process.argv[1]));
  } catch {
    return import.meta.url === pathToFileURL(process.argv[1]).href;
  }
})();

if (isDirectRun) {
  main();
}
