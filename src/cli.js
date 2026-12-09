#!/usr/bin/env node
// rea-remake-cli — command-line interface over the rea-remake-anything engine.

import { analyze, detect, strings, entropyProfile, scanSecrets } from "rea-remake-anything";
import { readFile, stat, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const USAGE = `rea — reverse engineer anything (remake)

Usage:
  rea analyze  <target>      full JSON report (type, strings, entropy, secrets, headers)
  rea detect   <target>      file type detection only
  rea strings  <target>      ASCII + UTF-16 string extraction
  rea secrets  <target>      credential / IOC findings
  rea entropy  <target>      entropy profile and verdict
  rea batch    <dir>         analyze every file under a directory (recursive)
  rea version                print versions

Exit codes: 0 ok, 1 target unreadable, 2 usage error.
`;

function fail(msg, code = 2) {
  console.error(`rea: ${msg}`);
  process.exit(code);
}

function out(value) {
  console.log(JSON.stringify(value, null, 2));
}

async function load(path) {
  try {
    const info = await stat(path);
    if (!info.isFile()) throw new Error("not a file");
    return await readFile(path);
  } catch (error) {
    fail(`cannot read target: ${path} (${error.message})`, 1);
  }
}

async function walk(dir, list = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, list);
    else if (entry.isFile()) list.push(full);
  }
  return list;
}

const [cmd, target, ...rest] = process.argv.slice(2);

if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
  process.stdout.write(USAGE);
  process.exit(0);
}

if (cmd === "version") {
  const pkg = JSON.parse(await readFile(new URL("./../package.json", import.meta.url), "utf8"));
  out({ cli: pkg.version, engine: "0.1.0", node: process.version });
  process.exit(0);
}

if (rest.length > 0) fail(`unexpected extra arguments: ${rest.join(" ")}`);
if (!target) fail(`"${cmd}" needs a <target>`);

const path = resolve(target);

switch (cmd) {
  case "analyze": {
    const report = await analyze(path);
    out(report);
    break;
  }
  case "detect": {
    const buf = await load(path);
    out(detect(buf, path));
    break;
  }
  case "strings": {
    const buf = await load(path);
    out(strings(buf, { minLength: 4, limit: 2000 }));
    break;
  }
  case "secrets": {
    const buf = await load(path);
    out(scanSecrets(buf));
    break;
  }
  case "entropy": {
    const buf = await load(path);
    out(entropyProfile(buf));
    break;
  }
  case "batch": {
    const info = await stat(path).catch(() => null);
    if (!info?.isDirectory()) fail(`batch target is not a directory: ${path}`, 1);
    const files = await walk(path);
    const results = [];
    for (const file of files) {
      try {
        const report = await analyze(file, { maxFindings: 100 });
        results.push({ file, ok: true, ...report.summary ?? {} });
        await writeFile(`${file}.rea.json`, JSON.stringify(report, null, 2));
      } catch (error) {
        results.push({ file, ok: false, error: String(error.message ?? error) });
      }
    }
    const summary = {
      total: results.length,
      ok: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      results,
    };
    out(summary);
    await writeFile(join(path, "rea-batch-summary.json"), JSON.stringify(summary, null, 2));
    break;
  }
  default:
    fail(`unknown command "${cmd}"`);
}
