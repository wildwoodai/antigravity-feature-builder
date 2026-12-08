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
  '.git',
  '.qa',
  '.adherence',
  '.optimizer',
  '.security-audit',
  '.agents',
  'node_modules',
  '.DS_Store',
  '__pycache__',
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
      if (!next || next.startsWith('--')) {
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

function isInsideRoot(targetPath, rootPath) {
  const rel = path.relative(rootPath, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function shouldExclude(entryName) {
  if (EXCLUDED_NAMES.has(entryName)) return true;
  const ext = path.extname(entryName).toLowerCase();
  if (EXCLUDED_EXTS.has(ext)) return true;
  return false;
}

function collectSourceFiles(sourceRoot) {
  const files = [];
  const stack = [sourceRoot];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      if (shouldExclude(entry.name)) continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isSymbolicLink()) {
        // Never copy symlinks that escape the repository root
        let real;
        try {
          real = fs.realpathSync(fullPath);
        } catch {
          continue;
        }
        if (!isInsideRoot(real, sourceRoot)) continue;
        const st = fs.statSync(real);
        if (st.isDirectory()) {
          stack.push(fullPath);
        } else if (st.isFile()) {
          files.push({
            src: real,
            rel: path.relative(sourceRoot, fullPath),
          });
        }
      } else if (entry.isDirectory()) {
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
  const sourceRoot = fs.realpathSync(path.resolve(scriptDir, '..'));

  if (!fs.existsSync(path.join(sourceRoot, 'SKILL.md'))) {
    throw new Error(`SKILL.md not found in source directory: ${sourceRoot}`);
  }

  let destDir;
  if (mode === 'project') {
    if (!projectDir) throw new Error('projectDir is required for --project install.');
    destDir = path.resolve(projectDir, '.agents', 'skills', SKILL_NAME);
  } else {
    destDir = path.join(os.homedir(), '.gemini', 'config', 'skills', SKILL_NAME);
  }

  const resolvedDest = path.resolve(destDir);
  if (resolvedDest === sourceRoot) {
    throw new Error(`Destination matches source directory (${resolvedDest}); nothing to install.`);
  }

  const files = collectSourceFiles(sourceRoot);
  if (files.length === 0) {
    throw new Error(`No installable files found in ${sourceRoot}`);
  }

  if (!dryRun) {
    if (fs.existsSync(resolvedDest)) {
      if (path.basename(resolvedDest) !== SKILL_NAME) {
        throw new Error(`Refusing to overwrite unexpected directory: ${resolvedDest}`);
      }
      fs.rmSync(resolvedDest, { recursive: true, force: true });
    }
    fs.mkdirSync(resolvedDest, { recursive: true });

    for (const item of files) {
      const targetPath = path.join(resolvedDest, item.rel);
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
    sourceRoot,
    destDir: resolvedDest,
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
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(process.argv[1]);
  } catch {
    return import.meta.url === pathToFileURL(process.argv[1]).href;
  }
})();

if (isDirectRun) {
  main();
}
