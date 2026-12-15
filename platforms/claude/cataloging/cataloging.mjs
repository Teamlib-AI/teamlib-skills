// Teamlib Cataloging, generated: do not edit. Licence notices: ./MEMPALACE-LICENSE.

import { randomUUID as randomUUID4 } from "node:crypto";
import { access as access2, appendFile, mkdir as mkdir5, readdir as readdir3, readFile as readFile5, rename as rename5, rm as rm3, stat as stat3, writeFile as writeFile5 } from "node:fs/promises";
import { dirname as dirname6, join as join8 } from "node:path";

var batchMembers = 15;
var filingAttemptsMax = 7;
var filingRunEntriesMax = 10;
var workerMarker = "TEAMLIB_CATALOGING_RUN";
var dataFolderName = "cataloging";
var logBytesMax = 512 * 1024;
var processingTimeoutMs = 10 * 6e4;
var filingTimeoutMs = 5 * 6e4;
var sessionIdleMs = 6 * 60 * 6e4;
var catchUpIntervalMs = 10 * 6e4;
var catchUpBusyMs = 6e4;
var codexPluginHooksOffMark = "codex-plugin-hooks.off";
var runFolderPrefix = "teamlib-cataloging-";
var partKeepMs = 7 * 24 * 60 * 6e4;
var madeKept = { entries: 40, contentChars: 300 };
var lineCharsMax = 8e3;
var workerDeadlineMs = 2 * 60 * 6e4;
var runOutputBytesMax = 32 * 1024 * 1024;
var lockStaleMs = 6 * 60 * 6e4;
var lockPidlessMs = 6e4;
var stepMarker = "Teamlib Cataloging step:";
var secretMask = "[secret removed]";
var emailMask = "[email removed]";
var filingTools = { create: "create_entry" };
var identityTools = { libraries: "list_libraries", members: "list_members" };
var claudeToolPrefix = "mcp__plugin_teamlib_teamlib__";
var codexToolPrefix = "mcp__teamlib__";
var claudeModels = { processing: "sonnet", filing: "haiku" };
var sourcePrefix = "teamlib-cataloging";
var statsEmpty = { filedByDay: {}, checkFlags: 0, givenUp: 0 };
var runtimeCurrent = "current";
var sessionStartMatcher = "startup|resume|clear|compact";
var catalogingHooks = [
  { event: "SessionStart", name: "start", matcher: sessionStartMatcher, timeout: 5 },
  { event: "UserPromptSubmit", name: "prompt", matcher: void 0, timeout: 5 },
  { event: "Stop", name: "stop", matcher: void 0, timeout: 10 },
  { event: "SessionEnd", name: "end", matcher: void 0, timeout: 3 }
];

var secretPatterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\bsk-(?:ant-|proj-|live-|test-)?[\w-]{20,}/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_\w{20,}/g,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  /\bxox[abprs]-[\w-]{10,}/g,
  /\bAIza[\w-]{30,}/g,
  /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g,
  /\b(?:Bearer|Basic)\s+[\w.~+/-]{16,}=*/g,
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@]+@/gi,
  /\bglpat-[\w-]{20,}/g,
  // A quoted value given to anything named like a secret, whole, spaces included: "password": "correct horse".
  /(?<=(?:password|passwd|pwd|passphrase|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|credentials?)\w*["']?\s*[:=]\s*")[^"\n]+(?=")/gi,
  /(?<=(?:password|passwd|pwd|passphrase|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|credentials?)\w*["']?\s*[:=]\s*')[^'\n]+(?=')/gi,
  // An unquoted value given to a password or secret, however short: DB_PASSWORD=abc12.
  /(?<=(?:password|passwd|pwd|passphrase|secret|credentials?)\w*["']?\s*[:=]\s*)(?!["'])[^\s"',;]+/gi,
  // An unquoted value given to a token or key; short ones are left, as "max_tokens: 4096" is no secret.
  /(?<=(?:token|api[_-]?key|access[_-]?key|private[_-]?key)\w*["']?\s*[:=]\s*)(?!["'])[^\s"',;]{6,}/gi,
  // The same said in words: "the password is ...", quoted whole or a word.
  /(?<=\b(?:password|passphrase|token|api key|secret)\s+(?:is|was|=)\s+")[^"\n]+(?=")/gi,
  /(?<=\b(?:password|passphrase|token|api key|secret)\s+(?:is|was|=)\s+')[^'\n]+(?=')/gi,
  /(?<=\b(?:password|passphrase|token|api key|secret)\s+(?:is|was|=)\s+)(?!["'])[^\s"',;]{6,}/gi,
  // A short one said in words when it holds a digit or a symbol, as a password does: "the password is abc12".
  /(?<=\b(?:password|passphrase|secret)\s+(?:is|was|=)\s+)(?!["'])(?=[^\s"',;]*[\d!@#$%^&*_+=~-])[^\s"',;]+/gi,
  // Long hex, such as a raw key: longer than a commit id (40), which entries keep.
  /\b[a-f0-9]{48,}\b/gi,
  /\b(?=[A-Za-z0-9+/_-]{32,}\b)(?=[^\s]*\d)(?=[^\s]*[a-z])(?=[^\s]*[A-Z])[A-Za-z0-9+/_-]{32,}/g
];
var emailPattern = /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi;
function secretsMask(text) {
  return secretPatterns.reduce((current, pattern) => current.replace(pattern, secretMask), text).replace(emailPattern, emailMask);
}

import { execFileSync } from "node:child_process";

import { accessSync, constants } from "node:fs";
import { basename, delimiter, isAbsolute, join } from "node:path";
var cliNames = { claude: ["claude", "claude.exe"], codex: ["codex", "codex.exe"] };
function runnable(path) {
  try {
    accessSync(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}
function cliCommandOf(command, host, path) {
  if (!cliNames[host].includes(basename(command))) return void 0;
  if (isAbsolute(command) && runnable(command)) return command;
  const name = cliNames[host][0] ?? host;
  const dirs = (path ?? "").split(delimiter).filter((dir) => isAbsolute(dir));
  return dirs.map((dir) => join(dir, name)).find(runnable) ?? name;
}

var ancestorsMax = 6;
function cliFind(host, env) {
  const named = host === "claude" && env.CLAUDE_PID !== void 0;
  let pid = named ? Number(env.CLAUDE_PID) : process.ppid;
  for (let depth = 0; depth < (named ? 1 : ancestorsMax) && Number.isInteger(pid) && pid > 1; depth += 1) {
    const found = processRead(pid);
    if (found === void 0) break;
    const command = cliCommandOf(found.command, host, env.PATH);
    if (command !== void 0) return command;
    pid = found.parent;
  }
  return host === "claude" ? "claude" : "codex";
}
function processRead(pid) {
  try {
    const line = execFileSync("ps", ["-o", "ppid=,comm=", "-p", String(pid)], { encoding: "utf8", timeout: 2e3 }).trim();
    const match = /^(\d+)\s+(.+)$/.exec(line);
    return match === null ? void 0 : { parent: Number(match[1]), command: match[2] ?? "" };
  } catch {
    return void 0;
  }
}

import { join as join2 } from "node:path";
function catalogingPaths(env) {
  const data = env.CLAUDE_PLUGIN_DATA ?? env.PLUGIN_DATA;
  if (data === void 0 || data === "") return void 0;
  const root = join2(data, dataFolderName);
  return {
    root,
    sessions: join2(root, "sessions"),
    outbox: join2(root, "outbox"),
    log: join2(root, "log.jsonl"),
    stats: join2(root, "stats.json"),
    lock: join2(root, "worker.lock"),
    hosts: join2(root, "hosts.json"),
    account: join2(root, "account.json"),
    runtime: join2(root, "runtime"),
    kick: join2(root, "worker.kick")
  };
}

import { readFile } from "node:fs/promises";
async function jsonRead(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return fallback;
  }
}

import { randomUUID } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
async function jsonWrite(path, value) {
  await mkdir(dirname(path), { recursive: true, mode: 448 });
  const temporary = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value)}
`, { mode: 384 });
  await rename(temporary, path);
}

import { join as join3 } from "node:path";
var manifests = [join3(".claude-plugin", "plugin.json"), join3(".codex-plugin", "plugin.json")];
async function pluginVersionOf(pluginRoot) {
  for (const manifest of manifests) {
    const { version } = await jsonRead(join3(pluginRoot, manifest), {});
    if (typeof version === "string" && /^\d+\.\d+\.\d+/.test(version)) return version;
  }
  return "0.0.0";
}

function versionOlder(a, b) {
  const numbers = (version) => version.split(/[^\d]/).slice(0, 3).map((part) => Number(part) || 0);
  const [left, right] = [numbers(a), numbers(b)];
  for (let index = 0; index < 3; index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) return difference < 0;
  }
  return false;
}

import { randomUUID as randomUUID2 } from "node:crypto";
import { mkdir as mkdir2, rename as rename2, stat } from "node:fs/promises";
import { join as join4 } from "node:path";
async function spoolCut(sessionDir) {
  const spool = join4(sessionDir, "spool.jsonl");
  const size = await stat(spool).then((info) => info.size).catch(() => 0);
  if (size === 0) return false;
  const parts = join4(sessionDir, "parts");
  await mkdir2(parts, { recursive: true, mode: 448 });
  return rename2(spool, join4(parts, `${String(Date.now()).padStart(15, "0")}-${process.pid}-${randomUUID2()}.jsonl`)).then(
    () => true,
    (error) => {
      if (error.code === "ENOENT") return false;
      throw error;
    }
  );
}

import { spawn } from "node:child_process";
import { mkdir as mkdir4, writeFile as writeFile3 } from "node:fs/promises";
import { dirname as dirname3 } from "node:path";

import { createHash } from "node:crypto";
import { access, cp, mkdir as mkdir3, readdir, readFile as readFile2, readlink, realpath, rename as rename3, rm, stat as stat2, symlink, writeFile as writeFile2 } from "node:fs/promises";
import { dirname as dirname2, join as join5 } from "node:path";
var runtimeFiles = [join5(".claude-plugin", "plugin.json"), join5(".codex-plugin", "plugin.json"), ".mcp.json", join5("cataloging", "cataloging.mjs"), join5("cataloging", "MEMPALACE-LICENSE"), join5("hooks", "session-start.sh")];
var usedMark = ".used";
async function runtimeInstall(paths, script) {
  const root = dirname2(dirname2(script));
  if (dirname2(root) === paths.runtime) {
    const real = await realpath(root);
    await writeFile2(join5(real, usedMark), "");
    return join5(real, "cataloging", "cataloging.mjs");
  }
  const files = (await Promise.all(runtimeFiles.map(async (file) => await exists(join5(root, file)) ? [file] : []))).flat();
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update("\0").update(await readFile2(join5(root, file))).update("\0");
  const version = await pluginVersionOf(root);
  const name = `${version}_${hash.digest("hex").slice(0, 12)}`;
  const target = join5(paths.runtime, name);
  if (!await exists(join5(target, "cataloging", "cataloging.mjs"))) {
    const temporary = `${target}.${process.pid}.tmp`;
    await rm(temporary, { recursive: true, force: true });
    for (const file of files) {
      await mkdir3(dirname2(join5(temporary, file)), { recursive: true, mode: 448 });
      await cp(join5(root, file), join5(temporary, file));
    }
    await rename3(temporary, target).catch(() => rm(temporary, { recursive: true, force: true }));
  }
  await writeFile2(join5(target, usedMark), "");
  await currentPoint(paths.runtime, name, version);
  await runtimeOldRemove(paths.runtime, name);
  return join5(target, "cataloging", "cataloging.mjs");
}
var exists = (path) => access(path).then(() => true, () => false);
async function currentPoint(runtime, name, version) {
  const link = join5(runtime, runtimeCurrent);
  const now = await readlink(link).catch(() => "");
  if (now === name || now !== "" && versionOlder(version, now.split("_")[0] ?? "")) return;
  const temporary = `${link}.${process.pid}`;
  await rm(temporary, { force: true });
  await symlink(name, temporary);
  await rename3(temporary, link).catch(() => rm(temporary, { force: true }));
}
async function runtimeOldRemove(runtime, keep) {
  const current = await readlink(join5(runtime, runtimeCurrent)).catch(() => "");
  for (const name of await readdir(runtime).catch(() => [])) {
    if (name === keep || name === current || name.startsWith(runtimeCurrent)) continue;
    const folder = join5(runtime, name);
    if (!await unusedLong(folder)) continue;
    const away = `${folder}.old-${process.pid}`;
    if (!await rename3(folder, away).then(() => true, () => false)) continue;
    if (await unusedLong(away)) await rm(away, { recursive: true, force: true });
    else await rename3(away, folder).catch(() => rm(away, { recursive: true, force: true }));
  }
}
async function unusedLong(folder) {
  const used = await stat2(join5(folder, usedMark)).catch(() => stat2(folder)).then((info) => info.mtimeMs, () => Date.now());
  return Date.now() - used > lockStaleMs;
}

async function workerSpawn(paths, script, env) {
  await mkdir4(paths.root, { recursive: true, mode: 448 });
  const runtime = await runtimeInstall(paths, script).catch(() => script);
  const root = dirname3(dirname3(runtime));
  const folders = { CLAUDE_PLUGIN_ROOT: root, ...env.PLUGIN_ROOT === void 0 ? {} : { PLUGIN_ROOT: root } };
  const child = spawn(process.execPath, [runtime, "run"], { cwd: paths.root, env: { ...env, ...folders, [workerMarker]: "1" }, detached: true, stdio: "ignore" });
  child.on("error", () => void 0);
  child.unref();
  await writeFile3(paths.kick, "").catch(() => void 0);
}

import { open } from "node:fs/promises";
var tailBytes = 1024 * 1024;
async function answerOf(transcriptPath) {
  if (transcriptPath === void 0) return "";
  const lines = (await tailRead(transcriptPath)).split("\n").filter((line) => line.startsWith("{"));
  const texts = [];
  for (const raw of lines.toReversed()) {
    let line;
    try {
      line = JSON.parse(raw);
    } catch {
      continue;
    }
    const content = line.message?.content;
    if (line.type === "user" && line.isMeta !== true && (typeof content === "string" || Array.isArray(content) && content.some((block) => block.type === "text"))) break;
    if (line.type !== "assistant" || !Array.isArray(content)) continue;
    const text = content.filter((block) => block.type === "text").map((block) => block.text ?? "").join("\n");
    if (text !== "") texts.unshift(text);
  }
  return texts.join("\n");
}
async function tailRead(path) {
  try {
    const file = await open(path, "r");
    try {
      const { size } = await file.stat();
      const length = Math.min(size, tailBytes);
      const buffer = Buffer.alloc(length);
      await file.read(buffer, 0, length, size - length);
      return buffer.toString("utf8");
    } finally {
      await file.close();
    }
  } catch {
    return "";
  }
}

import { readdir as readdir2, readFile as readFile3 } from "node:fs/promises";
import { basename as basename2, dirname as dirname4, join as join6 } from "node:path";
async function codexPluginActive(paths) {
  const data = dirname4(paths.root);
  const home = dirname4(dirname4(dirname4(data)));
  const [plugin = "", ...rest] = basename2(data).split("-");
  const marketplace = rest.join("-");
  const versions = await readdir2(join6(home, "plugins", "cache", marketplace, plugin)).catch(() => []);
  if (!versions.some((name) => !name.startsWith("."))) return false;
  const config = await readFile3(join6(home, "config.toml"), "utf8").catch(() => "");
  return !pluginSwitchedOff(config, `${plugin}@${marketplace}`);
}
function pluginSwitchedOff(config, key) {
  const name = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const quoted = `(["'])${name}\\1`;
  const header = new RegExp(`^\\[\\s*plugins\\s*\\.\\s*${quoted}\\s*\\]\\s*(#.*)?$`);
  const off = /\benabled\s*=\s*false\b/;
  let inTable = false;
  for (const line of config.split("\n").map((each) => each.trim())) {
    if (line.startsWith("[")) inTable = header.test(line);
    else if (off.test(line) && (inTable || new RegExp(quoted).test(line))) return true;
  }
  return false;
}

import { randomUUID as randomUUID3 } from "node:crypto";
import { readFile as readFile4, rename as rename4, rm as rm2, writeFile as writeFile4 } from "node:fs/promises";
import { basename as basename3, dirname as dirname5, join as join7 } from "node:path";
var addedMark = "codex-hooks.added";
var userCommand = (data, name) => {
  const copy = join7(data, "cataloging", "runtime", runtimeCurrent);
  const script = join7(copy, "cataloging", "cataloging.mjs");
  return `[ -f "${script}" ] && command -v node >/dev/null 2>&1 && PLUGIN_DATA="${data}" PLUGIN_ROOT="${copy}" node "${script}" hook ${name} codex || true`;
};
async function codexUserHooksKeep(paths) {
  for (let attempt = 0; attempt < 3; attempt += 1) if (await hooksKeepOnce(paths)) return;
}
async function hooksKeepOnce(paths) {
  const data = dirname5(paths.root);
  if (basename3(dirname5(data)) !== "data" || basename3(dirname5(dirname5(data))) !== "plugins" || /["$`\\]/.test(data)) return true;
  const file = join7(dirname5(dirname5(dirname5(data))), "hooks.json");
  const text = await readFile4(file, "utf8").catch((error) => error.code === "ENOENT" ? "{}" : void 0);
  if (text === void 0) return true;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return true;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return true;
  const hooks = parsed.hooks ?? {};
  if (typeof hooks !== "object" || Array.isArray(hooks)) return true;
  const added = await readFile4(join7(paths.root, addedMark), "utf8").then(() => true, () => false);
  const ours = (handler) => typeof handler.command === "string" && handler.command.includes(join7(data, "cataloging", "runtime", runtimeCurrent));
  let changed = false;
  for (const { event, name, matcher, timeout } of catalogingHooks) {
    const command = userCommand(data, name);
    const groups = Array.isArray(hooks[event]) ? hooks[event] : [];
    const found = groups.flatMap((group) => group.hooks ?? []).find(ours);
    if (found !== void 0) {
      if (found.command !== command) [found.command, changed] = [command, true];
    } else if (!added) {
      hooks[event] = [...groups, { ...matcher === void 0 ? {} : { matcher }, hooks: [{ type: "command", command, timeout }] }];
      changed = true;
    }
  }
  if (changed) {
    const temporary = `${file}.${randomUUID3()}.tmp`;
    await writeFile4(temporary, `${JSON.stringify({ ...parsed, hooks }, null, 2)}
`, { mode: 384 });
    const now = await readFile4(file, "utf8").catch(() => "{}");
    if (now !== text) {
      await rm2(temporary, { force: true });
      return false;
    }
    await rename4(temporary, file);
  }
  if (!added) await writeFile4(join7(paths.root, addedMark), "", { mode: 384 });
  return true;
}

import { basename as basename4 } from "node:path";
function projectNameOf(cwd) {
  const name = basename4(cwd ?? "").replace(/[^\w.-]/g, "-").replace(/^[.-]+/, "").slice(0, 60);
  return name === "" || name.split(/[-_.]/).some((part) => secretsMask(part) !== part) ? "project" : name;
}

async function hookHandle(event, host, raw, script, env) {
  const paths = catalogingPaths(env);
  if (paths === void 0 || env[workerMarker] !== void 0) return;
  const input = raw.trim() === "" ? {} : JSON.parse(raw);
  const sessionId = (input.session_id ?? "").replace(/[^\w-]/g, "");
  const dir = join8(paths.sessions, sessionId);
  const viaUser = dirname6(dirname6(dirname6(script))) === paths.runtime;
  if (viaUser && !await codexPluginActive(paths)) return;
  if (sessionId !== "") await sessionKeep(dir, { sessionId, host, cwd: input.cwd, version: await pluginVersionOf(dirname6(dirname6(script))), viaUser }, env, event !== "end");
  if (event === "start") {
    if (host === "codex") await codexUserHooksKeep(paths).catch(() => void 0);
    return workerStart(paths, host, script, env);
  }
  if (sessionId === "" || !await turnFirst(dir, event, input.turn_id)) return;
  if (event === "prompt") {
    await spoolAppend(dir, { kind: "member", text: input.prompt ?? "" });
    if (await catchUpDue(paths, sessionId)) await workerStart(paths, host, script, env);
    return;
  }
  if (event === "stop") {
    const answer = input.last_assistant_message ?? await answerOf(input.transcript_path);
    if (answer !== "") await spoolAppend(dir, { kind: "answer", text: answer });
    if (await membersSpooled(dir) < batchMembers || !await spoolCut(dir)) return;
    return workerStart(paths, host, script, env);
  }
  await spoolCut(dir);
  await writeFile5(join8(dir, "ended"), "");
  return workerStart(paths, host, script, env);
}
async function workerStart(paths, host, script, env) {
  const clis = await jsonRead(paths.hosts, {});
  const recorded = clis[host];
  const usable = recorded !== void 0 && await access2(recorded).then(() => true).catch(() => false);
  if (!usable) await jsonWrite(paths.hosts, { ...clis, [host]: cliFind(host, env) });
  await workerSpawn(paths, script, env);
}
async function catchUpDue(paths, sessionId) {
  const kicked = await stat3(paths.kick).then((info) => info.mtimeMs, () => 0);
  if (Date.now() - kicked < catchUpIntervalMs) return false;
  if ((await readdir3(paths.outbox).catch(() => [])).some((file) => file.endsWith(".json"))) return true;
  const parts = await readdir3(join8(paths.sessions, sessionId, "parts")).catch(() => []);
  if (parts.some((part) => part.endsWith(".jsonl"))) return true;
  return (await readdir3(paths.sessions).catch(() => [])).some((id) => id !== sessionId);
}
async function turnFirst(dir, event, turnId) {
  const turn = (turnId ?? "").replace(/[^\w-]/g, "");
  if (turn === "" || event !== "prompt" && event !== "stop") return true;
  await mkdir5(join8(dir, "turns"), { recursive: true, mode: 448 });
  return writeFile5(join8(dir, "turns", `${event}-${turn}`), "", { flag: "wx", mode: 384 }).then(() => true, () => false);
}
async function sessionKeep(dir, seen, env, running3) {
  const { sessionId, host } = seen;
  await mkdir5(dir, { recursive: true, mode: 448 });
  const recorded = await readFile5(join8(dir, "version"), "utf8").catch(() => "");
  if (recorded === "" || !versionOlder(seen.version, recorded)) {
    const aside = join8(dir, `version.${randomUUID4()}`);
    await writeFile5(aside, seen.version, { mode: 384 });
    await rename5(aside, join8(dir, "version"));
  }
  if (seen.viaUser) await writeFile5(join8(dir, "user-hooks"), "", { mode: 384 });
  const path = join8(dir, "state.json");
  if (await jsonRead(path, void 0) === void 0) {
    const project = projectNameOf(seen.cwd);
    const now = /* @__PURE__ */ new Date();
    await jsonWrite(path, { sessionId, host, project, stamp: now.getTime().toString(36).slice(-4), day: now.toISOString().slice(0, 10), batches: 0, failures: 0 });
  }
  if (host === "claude" && env.CLAUDE_PID !== void 0 && /^\d+$/.test(env.CLAUDE_PID)) await writeFile5(join8(dir, "host.pid"), env.CLAUDE_PID, { mode: 384 });
  if (running3) await rm3(join8(dir, "ended"), { force: true });
}
async function spoolAppend(dir, line) {
  const masked = secretsMask(line.text.slice(0, maskWindowChars));
  const kept = masked.length > lineCharsMax ? masked.slice(0, lineCharsMax) : masked;
  const open3 = /-----BEGIN [A-Z ]*PRIVATE KEY-----(?![\s\S]*-----END [A-Z ]*PRIVATE KEY-----)[\s\S]*$/;
  const text = masked.length > lineCharsMax || line.text.length > maskWindowChars ? `${kept.replace(open3, secretMask)} [cut]` : kept;
  await appendFile(join8(dir, "spool.jsonl"), `${JSON.stringify({ ...line, text })}
`, { mode: 384 });
}
var maskWindowChars = 1e6;
async function membersSpooled(dir) {
  const spool = await readFile5(join8(dir, "spool.jsonl"), "utf8").catch(() => "");
  return spool.split("\n").filter((line) => line.startsWith('{"kind":"member"')).length;
}

import { spawn as spawn2 } from "node:child_process";
import { stat as stat4 } from "node:fs/promises";
import { dirname as dirname7, join as join9 } from "node:path";
var noticeTimeoutMs = 2e3;
async function sessionStartNotice(paths, script, raw, env) {
  const copy = dirname7(dirname7(script));
  const exists2 = (file) => stat4(file).then(() => true, () => false);
  const notice = join9(copy, "hooks", "session-start.sh");
  if (dirname7(copy) !== paths.runtime || !await exists2(join9(paths.root, codexPluginHooksOffMark)) || !await exists2(notice) || !await codexPluginActive(paths)) return "";
  return new Promise((resolve) => {
    const child = spawn2("sh", [notice], { env, stdio: ["pipe", "pipe", "ignore"], timeout: noticeTimeoutMs });
    let out = "";
    child.stdout.on("data", (chunk) => out += chunk.toString("utf8"));
    child.on("error", () => resolve(""));
    child.on("close", (code) => resolve(code === 0 ? out : ""));
    child.stdin.on("error", () => void 0);
    child.stdin.end(raw);
  });
}

import { randomUUID as randomUUID5 } from "node:crypto";
import { appendFile as appendFile2, readFile as readFile6, rename as rename6, rm as rm4, writeFile as writeFile6 } from "node:fs/promises";
import { join as join10 } from "node:path";

var inputBlock = (input) => `

\`\`\`json
${JSON.stringify(input)}
\`\`\``;
var rewritePrompt = (messages) => `${stepMarker} rewrite
You turn a member's chat messages into short, plain statements for a team's knowledge library. For each message in
the JSON below, write what it says or asks in one or two short sentences: drop greetings, thanks and filler; keep
every name, number, date, time, amount, identifier, link, path, piece of code and quoted text exactly as written, and
keep every "not", "never" and "no". Add nothing that is not in the message. A message that is only small talk
becomes an empty text. Answer with the JSON object only: {"messages": [{"ordinal": n, "text": "..."}]}, one item
per message, same ordinals.${inputBlock({ messages })}`;
var extractPrompt = (batch, note, earlier = []) => `${stepMarker} extract
You catalog a work conversation for a team's knowledge library. "batch" below is the newest part of the
conversation, compacted (Member: lines are the member, Agent: lines the coding agent); "note" is the session note so
far. Answer with the JSON object only:
- "sessionNote": the session note after this part: what the session was about, what was done and settled, in at most
  120 words, plain prose; keep names, numbers, dates and identifiers exact.
- "entries": each decision, rule, fix, preference, how-to or fact that this part settled and that a teammate would
  want to find later, as {"kind", "title", "content"}: kind is one of decision, rule, fix, preference, howto, fact;
  title at most 80 characters; content one to five self-contained sentences that name who, what and why. Nothing
  settled: an empty list. "earlier" holds the entries already made from this session's earlier parts: leave out an
  entry that only says again what one of them says; one that changes or adds to it (another value, a reversal, a new
  detail) is a new entry.
Write the note and the entries in your own words: never copy a passage of the conversation (a copied one is
dropped), and never copy passwords, keys or tokens.${inputBlock({ batch, note, earlier })}`;
var guardEntriesFile = "entries.json";
var guardReadsFile = "reads.jsonl";
var guardDecisionsFile = "decisions.jsonl";
var guardRunAccountFile = "run-account.json";
var filingPrompt = (entries) => `${stepMarker} file
File each entry in the JSON below, in order, one at a time, one call after another (never several calls at once).
For each entry: first read who is signed in now: call the ${identityTools.libraries} tool with no arguments, then the
${identityTools.members} tool with {"orgId": <the defaultOrgId it answered>}; then file the entry: with the ${filingTools.create} tool, pass exactly its name,
content and source. No other arguments, no other tools. A call that is refused stays
refused: go on with the next entry, again reading who is signed in first. When all entries are done, answer
"Filed."${inputBlock({ entries: entries.map((entry) => ({ name: entry.name, content: entry.content, source: entry.source })) })}`;
var rewriteSchema = {
  type: "object",
  additionalProperties: false,
  required: ["messages"],
  properties: {
    messages: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["ordinal", "text"],
        properties: { ordinal: { type: "integer" }, text: { type: "string" } }
      }
    }
  }
};
var extractSchema = {
  type: "object",
  additionalProperties: false,
  required: ["sessionNote", "entries"],
  properties: {
    sessionNote: { type: "string" },
    entries: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "title", "content"],
        properties: { kind: { type: "string", enum: ["decision", "rule", "fix", "preference", "howto", "fact"] }, title: { type: "string" }, content: { type: "string" } }
      }
    }
  }
};

function accountSame(a, b) {
  return a !== void 0 && b !== void 0 && a.userId === b.userId && a.orgId === b.orgId;
}

function filingCallExact(entry, tool, args) {
  const keys = Object.keys(args).toSorted().join(",");
  const same = args.name === entry.name && args.content === entry.content && args.source === entry.source;
  return tool === filingTools.create && same && keys === "content,name,source";
}

var isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function objectIn(text) {
  for (const candidate of [text, text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)]) {
    try {
      const value = JSON.parse(candidate);
      if (isObject(value)) return value;
    } catch {
    }
  }
  return void 0;
}
function toolAnswerJson(answer) {
  if (isObject(answer) && (answer.isError === true || answer.is_error === true)) return void 0;
  const structured = isObject(answer) ? answer.structuredContent ?? answer.structured_content : void 0;
  const parts = Array.isArray(answer) ? answer : isObject(answer) && Array.isArray(answer.content) ? answer.content : void 0;
  let found;
  if (isObject(structured)) found = structured;
  else if (parts !== void 0) found = objectIn(parts.map((part) => typeof part === "string" ? part : isObject(part) && typeof part.text === "string" ? part.text : "").join("\n"));
  else if (typeof answer === "string") found = objectIn(answer);
  else if (isObject(answer)) found = answer;
  return found === void 0 || "error" in found ? void 0 : found;
}

var stringsOf = (values) => [...new Set(values.filter((value) => typeof value === "string" && value !== ""))];
function filingIdentityOf(reads) {
  const orgIds = stringsOf(reads.filter((read) => read.tool === identityTools.libraries).map((read) => toolAnswerJson(read.answer)?.defaultOrgId));
  if (orgIds.length !== 1) return void 0;
  const [orgId] = orgIds;
  const selves = reads.filter((read) => read.tool === identityTools.members && read.orgId === orgId).flatMap((read) => {
    const members = toolAnswerJson(read.answer)?.members;
    return Array.isArray(members) ? members : [];
  }).filter((member) => typeof member === "object" && member !== null && member.isSelf === true).map((member) => member.userId);
  const userIds = stringsOf(selves);
  return userIds.length === 1 && orgId !== void 0 ? { userId: userIds[0] ?? "", orgId } : void 0;
}

function identityReadOf(tool, args) {
  const keys = Object.keys(args).toSorted().join(",");
  if (tool === identityTools.libraries && keys === "") return { tool };
  if (tool === identityTools.members && keys === "orgId" && typeof args.orgId === "string") return { tool, orgId: args.orgId };
  return void 0;
}

function filingCallDecision(tool, args, entries, state) {
  const identity = identityReadOf(tool, args);
  if (identity !== void 0) {
    const named = state.fresh.some((read) => read.tool === identityTools.libraries && toolAnswerJson(read.answer)?.defaultOrgId === identity.orgId);
    if (identity.tool === identityTools.members && !named) return { allowed: false, reason: "Read list_libraries first, then list_members of the defaultOrgId it answered." };
    return { allowed: true, reason: "A read of who is signed in to Teamlib." };
  }
  const entry = entries.find((each) => filingCallExact(each, tool, args));
  if (entry === void 0) return { allowed: false, reason: "Only the identity reads and the exact create-only call of an entry of this filing run are allowed." };
  const account = filingIdentityOf(state.fresh);
  if (account === void 0) return { allowed: false, reason: "Right before each entry, read who is signed in: list_libraries, then list_members of its defaultOrgId.", entry };
  const expected = entry.account ?? state.runAccount ?? account;
  if (!accountSame(expected, account)) return { allowed: false, reason: "This entry was made under another Teamlib account; it waits until that account is signed in.", entry, account };
  return { allowed: true, reason: "The exact create-only call of an entry, under the account it was made under.", entry, account };
}

var filingToolNames = [filingTools.create];
var schemaLoader = "ToolSearch";
function filingGuard(hookInput, host, entries, state) {
  let call = {};
  try {
    call = JSON.parse(hookInput);
  } catch {
  }
  const event = typeof call.hook_event_name === "string" ? call.hook_event_name : "PreToolUse";
  if (call.tool_name === schemaLoader) return { output: "" };
  const prefix = host === "claude" ? claudeToolPrefix : codexToolPrefix;
  const tool = typeof call.tool_name === "string" && call.tool_name.startsWith(prefix) ? call.tool_name.slice(prefix.length) : "";
  const args = typeof call.tool_input === "object" && call.tool_input !== null ? call.tool_input : {};
  if (event === "PostToolUse") {
    const identity = identityReadOf(tool, args);
    return identity === void 0 ? { output: "" } : { output: "", read: { ...identity, answer: call.tool_response } };
  }
  const { allowed, reason, entry, account } = filingCallDecision(tool, args, entries, state);
  const record = {
    ...filingToolNames.includes(tool) ? { create: true } : {},
    ...entry === void 0 ? {} : { decision: { name: entry.name, allowed, ...account === void 0 ? {} : { account } } }
  };
  if (event === "PermissionRequest") {
    return { output: JSON.stringify({ hookSpecificOutput: { hookEventName: event, decision: allowed ? { behavior: "allow" } : { behavior: "deny", message: reason } } }), ...record };
  }
  if (allowed && host === "codex") return { output: "", ...record };
  return { output: JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: allowed ? "allow" : "deny", permissionDecisionReason: reason } }), ...record };
}

function jsonLines(stdout) {
  return stdout.split("\n").filter((line) => line.startsWith("{")).flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}

var readsPeek = async (runFolder) => jsonLines(await readFile6(join10(runFolder, guardReadsFile), "utf8").catch(() => ""));
async function readsTake(runFolder) {
  const taken = join10(runFolder, `reads-used-${randomUUID5()}.jsonl`);
  try {
    await rename6(join10(runFolder, guardReadsFile), taken);
  } catch {
    return [];
  }
  const reads = jsonLines(await readFile6(taken, "utf8").catch(() => ""));
  await rm4(taken, { force: true });
  return reads;
}
async function guardRun(runFolder, host, hookInput) {
  const entries = await readFile6(join10(runFolder, guardEntriesFile), "utf8").then((text) => JSON.parse(text)).catch(() => []);
  const runAccount = await runAccountRead(runFolder);
  const state = (fresh2) => ({ fresh: fresh2, ...runAccount === void 0 ? {} : { runAccount } });
  let answer = filingGuard(hookInput, host, entries, state(await readsPeek(runFolder)));
  if (answer.read !== void 0) await appendFile2(join10(runFolder, guardReadsFile), `${JSON.stringify(answer.read)}
`, { mode: 384 });
  if (answer.create !== true) return answer.output;
  const event = hookEventOf(hookInput);
  if (host === "codex" && event === "PreToolUse" && answer.decision?.allowed === true) return answer.output;
  const fresh = await readsTake(runFolder);
  if (!(host === "codex" && event === "PreToolUse")) answer = filingGuard(hookInput, host, entries, state(fresh));
  const { decision } = answer;
  if (decision === void 0) return answer.output;
  if (runAccount === void 0 && decision.account !== void 0) await runAccountKeep(runFolder, decision.account);
  await appendFile2(join10(runFolder, guardDecisionsFile), `${JSON.stringify(decision)}
`, { mode: 384 });
  return answer.output;
}
async function runAccountRead(runFolder) {
  let text;
  try {
    text = await readFile6(join10(runFolder, guardRunAccountFile), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return void 0;
    throw error;
  }
  let account = null;
  try {
    account = JSON.parse(text);
  } catch {
  }
  if (typeof account?.userId !== "string" || typeof account.orgId !== "string") throw new Error("The run account record names no account.");
  return { userId: account.userId, orgId: account.orgId };
}
async function runAccountKeep(runFolder, account) {
  try {
    await writeFile6(join10(runFolder, guardRunAccountFile), JSON.stringify(account), { mode: 384, flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const kept = await runAccountRead(runFolder);
    if (kept?.userId !== account.userId || kept.orgId !== account.orgId) throw new Error("The run account changed during the create attempt.");
  }
}
function hookEventOf(hookInput) {
  try {
    const event = JSON.parse(hookInput).hook_event_name;
    return typeof event === "string" ? event : "PreToolUse";
  } catch {
    return "PreToolUse";
  }
}

import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join as join11 } from "node:path";
function dataFoldersFind(env) {
  const roots = [join11(env.CLAUDE_CONFIG_DIR ?? join11(homedir(), ".claude"), "plugins", "data"), join11(env.CODEX_HOME ?? join11(homedir(), ".codex"), "plugins", "data")];
  return roots.flatMap((root) => {
    try {
      return readdirSync(root).filter((name) => name.startsWith("teamlib")).map((name) => join11(root, name));
    } catch {
      return [];
    }
  });
}

import { readdir as readdir4, rm as rm5, writeFile as writeFile7 } from "node:fs/promises";
import { basename as basename5, dirname as dirname8, join as join12 } from "node:path";

import { spawn as spawn3 } from "node:child_process";
import { createInterface } from "node:readline";

var CatalogingError = class extends Error {
  code;
  transient;
  constructor(code, transient) {
    super(code);
    this.code = code;
    this.transient = transient;
  }
};

var answerTimeoutMs = 3e4;
function codexAppServerAsk(cli, cwd, env, flags, request, code) {
  return new Promise((resolve, reject) => {
    const child = spawn3(cli, ["app-server", ...flags], { cwd, env, stdio: ["pipe", "pipe", "ignore"], detached: true });
    const stop = () => {
      try {
        if (child.pid !== void 0) process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const fail = () => {
      clearTimeout(timer);
      stop();
      reject(new CatalogingError(code, true));
    };
    const timer = setTimeout(fail, answerTimeoutMs);
    child.on("error", fail);
    child.on("close", fail);
    child.stdin.on("error", () => void 0);
    createInterface({ input: child.stdout }).on("line", (line) => {
      let message = {};
      try {
        message = JSON.parse(line);
      } catch {
        return;
      }
      if (message.id !== 2) return;
      if (message.result === void 0) return fail();
      clearTimeout(timer);
      child.removeListener("close", fail);
      stop();
      resolve(message.result);
    });
    const requests = [
      { id: 1, method: "initialize", params: { clientInfo: { name: "teamlib-cataloging", title: null, version: "1" }, capabilities: null } },
      { method: "initialized" },
      { id: 2, ...request }
    ];
    child.stdin.write(requests.map((each) => `${JSON.stringify(each)}
`).join(""));
  });
}

async function codexHooksList(cli, cwd, env, flags) {
  const result = await codexAppServerAsk(cli, cwd, env, flags, { method: "hooks/list", params: { cwds: [cwd] } }, "codex_hooks_unknown");
  const data = result?.data;
  if (!Array.isArray(data)) throw new CatalogingError("codex_hooks_unknown", true);
  return data.flatMap((entry) => Array.isArray(entry.hooks) ? entry.hooks : []);
}

var running = ["trusted", "managed"];
async function codexPluginHooksSwitch(paths, env, recoverOnly = false) {
  const cli = (await jsonRead(paths.hosts, {})).codex;
  const data = dirname8(paths.root);
  const [plugin = "", ...rest] = basename5(data).split("-");
  const marketplace = rest.join("-");
  const cache = join12(dirname8(dirname8(dirname8(data))), "plugins", "cache", marketplace, plugin);
  const versions = (await readdir4(cache).catch(() => [])).filter((name) => !name.startsWith("."));
  if (cli === void 0 || versions.length === 0) return;
  const listed = await codexHooksList(cli, paths.root, env, []);
  const command = (hook) => typeof hook.command === "string" ? hook.command : "";
  const copy = join12(data, "cataloging", "runtime", runtimeCurrent);
  const own = listed.filter((hook) => hook.source === "user" && hook.enabled !== false && command(hook).includes(copy));
  const pluginHooks = listed.filter((hook) => hook.pluginId === `${plugin}@${marketplace}` && typeof hook.key === "string");
  const mark = join12(paths.root, codexPluginHooksOffMark);
  const switchedOff = await jsonRead(mark, void 0);
  if (recoverOnly && switchedOff === void 0) return;
  const switchTo = (enabled, hooks) => hooks.length === 0 ? Promise.resolve() : codexAppServerAsk(cli, paths.root, env, [], {
    method: "config/batchWrite",
    params: { edits: [{ keyPath: "hooks.state", value: Object.fromEntries(hooks.map((hook) => [hook.key, { enabled }])), mergeStrategy: "upsert" }], filePath: null, expectedVersion: null, reloadUserConfig: true }
  }, "codex_hooks_switch");
  if (own.length >= catalogingHooks.length && own.every((hook) => running.includes(String(hook.trustStatus)))) {
    if (recoverOnly) return;
    const turnOff = pluginHooks.filter((hook) => hook.enabled !== false);
    await writeFile7(mark, JSON.stringify([.../* @__PURE__ */ new Set([...switchedOff ?? [], ...turnOff.map((hook) => String(hook.key))])]), { mode: 384 });
    await switchTo(false, turnOff);
    if (pluginHooks.length > 0 && pluginHooks.every((hook) => running.includes(String(hook.trustStatus)))) {
      const newest = versions.reduce((best, version) => versionOlder(best, version) ? version : best);
      await runtimeInstall(paths, join12(cache, newest, "cataloging", "cataloging.mjs"));
    }
    return;
  }
  if (switchedOff !== void 0) {
    await switchTo(true, pluginHooks.filter((hook) => hook.enabled === false && switchedOff.includes(String(hook.key))));
    await rm5(mark, { force: true });
  }
}

var waiting = ["untrusted", "modified"];
var running2 = ["trusted", "managed"];
var catalogingHookCount = 4;
async function codexHooksReview(cli, cwd, env) {
  let listed;
  try {
    listed = await codexHooksList(cli, cwd, env, []);
  } catch {
    return void 0;
  }
  const installed = listed.some((hook) => typeof hook.pluginId === "string" && hook.pluginId.startsWith("teamlib@"));
  const hooks = listed.filter((hook) => hook.enabled !== false);
  const command = (hook) => typeof hook.command === "string" ? hook.command : "";
  const plugin = hooks.filter((hook) => typeof hook.pluginId === "string" && hook.pluginId.startsWith("teamlib@"));
  const own = hooks.filter((hook) => hook.source === "user" && command(hook).includes(`/cataloging/runtime/${runtimeCurrent}/`) && command(hook).includes("teamlib"));
  const runs = (set) => set.length >= catalogingHookCount && set.every((hook) => running2.includes(String(hook.trustStatus)));
  const pluginCataloging = plugin.filter((hook) => command(hook).includes("cataloging.mjs"));
  const held = [...plugin, ...own].filter((hook) => waiting.includes(String(hook.trustStatus))).length;
  return { held, paused: installed && !runs(own) && !runs(pluginCataloging) };
}

import { readdir as readdir5 } from "node:fs/promises";
import { join as join13 } from "node:path";
async function statusRead(paths) {
  const stats = await jsonRead(paths.stats, statsEmpty);
  const seen = await jsonRead(paths.account, {});
  const files = (await readdir5(paths.outbox).catch(() => [])).filter((file) => file.endsWith(".json"));
  let held = 0;
  for (const file of files) {
    const entry = await jsonRead(join13(paths.outbox, file), void 0);
    if (entry?.account !== void 0 && !accountSame(entry.account, seen[entry.host])) held += 1;
  }
  const sessions = await readdir5(paths.sessions).catch(() => []);
  let parts = 0;
  for (const id of sessions) parts += (await readdir5(join13(paths.sessions, id, "parts")).catch(() => [])).filter((file) => file.endsWith(".jsonl")).length;
  return {
    entriesFiledToday: stats.filedByDay[(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)] ?? 0,
    batchesWaiting: files.length - held + parts,
    held,
    sessionsOpen: sessions.length,
    checkFlags: stats.checkFlags,
    givenUp: stats.givenUp,
    lastRunAt: stats.lastRunAt ?? null,
    lastFailure: stats.lastFailure ?? null,
    codexHooksToReview: 0,
    codexPaused: false
  };
}

var statusNone = { entriesFiledToday: 0, batchesWaiting: 0, held: 0, sessionsOpen: 0, checkFlags: 0, givenUp: 0, lastRunAt: null, lastFailure: null, codexHooksToReview: 0, codexPaused: false };
async function statusOfMachine(paths) {
  const all = paths === void 0 ? dataFoldersFind(process.env).flatMap((data) => catalogingPaths({ CLAUDE_PLUGIN_DATA: data }) ?? []) : [paths];
  const statuses = await Promise.all(all.map((each) => statusRead(each)));
  if (paths === void 0) {
    const clis = await Promise.all(all.map(async (each) => (await jsonRead(each.hosts, {})).codex));
    const cli = clis.find((each) => each !== void 0) ?? cliFind("codex", process.env);
    await Promise.all(all.map((each) => codexPluginHooksSwitch(each, process.env, true).catch(() => void 0)));
    const review = await codexHooksReview(cli, process.cwd(), process.env);
    if (review !== void 0 && (review.held > 0 || review.paused)) statuses.unshift({ ...statusNone, codexHooksToReview: review.held, codexPaused: review.paused });
  }
  return statuses.reduce((sum, status) => {
    if (sum === void 0) return status;
    const later = (a, b) => a === null ? b : b === null ? a : a > b ? a : b;
    return {
      entriesFiledToday: sum.entriesFiledToday + status.entriesFiledToday,
      batchesWaiting: sum.batchesWaiting + status.batchesWaiting,
      held: sum.held + status.held,
      sessionsOpen: sum.sessionsOpen + status.sessionsOpen,
      checkFlags: sum.checkFlags + status.checkFlags,
      givenUp: sum.givenUp + status.givenUp,
      lastRunAt: later(sum.lastRunAt, status.lastRunAt),
      lastFailure: (status.lastFailure?.at ?? "") > (sum.lastFailure?.at ?? "") ? status.lastFailure : sum.lastFailure,
      codexHooksToReview: sum.codexHooksToReview + status.codexHooksToReview,
      codexPaused: sum.codexPaused || status.codexPaused
    };
  }, void 0);
}

var codexPausedLine = "Cataloging in Codex is paused until you trust Teamlib's hooks: in Codex, run /hooks (desktop app: Settings, Hooks) and trust the Teamlib hooks; what waits is filed at the next session.";
var codexOffLine = "Cataloging in Codex is not running: Teamlib's hooks are switched off or missing. In Codex, run /hooks (desktop app: Settings, Hooks) and switch the Teamlib hooks on; if they are missing, run $teamlib:setup.";
var codexUpdateLine = "Cataloging in Codex goes on with the previous Teamlib version until you trust the updated plugin's hooks: in Codex, run /hooks (desktop app: Settings, Hooks) and trust the Teamlib hooks.";
function statusText(status, json) {
  if (json) return `${JSON.stringify(status ?? null)}
`;
  if (status === void 0) return "Teamlib Cataloging has not run on this machine yet.\n";
  const failure = status.lastFailure === null || status.lastFailure === void 0 ? "none" : `${status.lastFailure.step} (${status.lastFailure.code}) at ${status.lastFailure.at}`;
  const review = status.codexPaused ? [status.codexHooksToReview > 0 ? codexPausedLine : codexOffLine] : status.codexHooksToReview > 0 ? [codexUpdateLine] : [];
  return [
    ...review,
    `Entries filed today: ${status.entriesFiledToday}`,
    `Waiting to be cataloged or filed: ${status.batchesWaiting}`,
    `Held for another Teamlib account (filed once it is signed in again): ${status.held}`,
    `Sessions being cataloged: ${status.sessionsOpen}`,
    `Messages kept in the member's own words (check flags): ${status.checkFlags}`,
    `Given up after repeated failures: ${status.givenUp}`,
    `Last filing: ${status.lastRunAt ?? "none yet"}`,
    `Last failure: ${failure}`
  ].join("\n") + "\n";
}

import { appendFile as appendFile3, mkdir as mkdir6, rename as rename7, stat as stat5 } from "node:fs/promises";
import { dirname as dirname9 } from "node:path";
async function logWrite(path, event) {
  await mkdir6(dirname9(path), { recursive: true, mode: 448 });
  const size = await stat5(path).then((info) => info.size).catch(() => 0);
  if (size > logBytesMax) await rename7(path, `${path}.1`).catch(() => void 0);
  await appendFile3(path, `${JSON.stringify({ at: (/* @__PURE__ */ new Date()).toISOString(), ...event })}
`, { mode: 384 });
}

async function statsUpdate(paths, change) {
  const stats = await jsonRead(paths.stats, structuredClone(statsEmpty));
  change(stats);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  stats.filedByDay = Object.fromEntries(Object.entries(stats.filedByDay).filter(([day]) => day >= weekAgo));
  await jsonWrite(paths.stats, stats);
}

function failureOf(error) {
  if (error instanceof CatalogingError) return { code: error.code, transient: error.transient };
  const system = error?.code;
  if (typeof system === "string" && /^E[A-Z]+$/.test(system)) return { code: `system_${system}`, transient: true };
  return { code: "unexpected", transient: false };
}

import { readdir as readdir10, stat as stat9, utimes } from "node:fs/promises";
import { tmpdir as tmpdir2 } from "node:os";
import { join as join28 } from "node:path";

import { readdir as readdir6, rm as rm6, stat as stat6 } from "node:fs/promises";
import { join as join14 } from "node:path";
async function runFoldersSweep(tmp) {
  for (const name of await readdir6(tmp).catch(() => [])) {
    if (!name.startsWith(runFolderPrefix)) continue;
    const dir = join14(tmp, name);
    const changed = await stat6(dir).then((info) => info.mtimeMs, () => Date.now());
    if (Date.now() - changed > lockStaleMs) await rm6(dir, { recursive: true, force: true }).catch(() => void 0);
  }
}

import { mkdir as mkdir7, readFile as readFile7, rename as rename8, rm as rm7, stat as stat7, writeFile as writeFile8 } from "node:fs/promises";
import { join as join15 } from "node:path";
async function lockTake(lock) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await mkdir7(lock, { mode: 448 });
      await writeFile8(join15(lock, "pid"), String(process.pid));
      return async () => {
        if (await pidOf(lock) === String(process.pid)) await rm7(lock, { recursive: true, force: true });
      };
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const holder = await pidOf(lock);
      if (!await lockDead(lock, holder)) return void 0;
      const away = `${lock}.dead-${process.pid}`;
      try {
        await rename8(lock, away);
      } catch {
        return void 0;
      }
      if (await pidOf(away) !== holder) {
        await rename8(away, lock).catch(() => void 0);
        return void 0;
      }
      await rm7(away, { recursive: true, force: true });
    }
  }
  return void 0;
}
var pidOf = (lock) => readFile7(join15(lock, "pid"), "utf8").catch(() => "");
async function lockDead(lock, holder) {
  const age = Date.now() - await stat7(lock).then((info) => info.mtimeMs).catch(() => Date.now());
  if (age > lockStaleMs) return true;
  const pid = Number(holder === "" ? "NaN" : holder);
  if (!Number.isInteger(pid)) return age > lockPidlessMs;
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error.code !== "EPERM";
  }
}

import { readdir as readdir8 } from "node:fs/promises";
import { join as join24 } from "node:path";

import { rm as rm9 } from "node:fs/promises";
import { join as join23 } from "node:path";

import { writeFile as writeFile9 } from "node:fs/promises";
import { dirname as dirname10, join as join19 } from "node:path";

import { readFile as readFile8 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { join as join16 } from "node:path";
var authKeys = ["apiKeyHelper", "awsAuthRefresh", "awsCredentialExport", "gcpAuthRefresh", "forceLoginMethod", "forceLoginOrgUUID"];
var loadingVariables = /^(CLAUDE_CODE_PLUGIN_DIRS|CLAUDE_CODE_USE_COWORK_PLUGINS|ENABLE_CLAUDEAI_MCP_SERVERS|TEAMLIB_CATALOGING_RUN)$/;
async function claudeAuthSettings(env) {
  const folder = env.CLAUDE_CONFIG_DIR ?? join16(env.HOME ?? homedir2(), ".claude");
  let settings = {};
  try {
    const parsed = JSON.parse(await readFile8(join16(folder, "settings.json"), "utf8"));
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) settings = parsed;
  } catch {
    return {};
  }
  const kept = Object.fromEntries(Object.entries(settings).filter(([key, value]) => authKeys.includes(key) && typeof value === "string"));
  const variables = typeof settings.env === "object" && settings.env !== null ? Object.entries(settings.env) : [];
  const envKept = Object.fromEntries(variables.filter(([key, value]) => !loadingVariables.test(key) && typeof value === "string"));
  return { ...kept, ...Object.keys(envKept).length > 0 ? { env: envKept } : {} };
}

import { spawn as spawn4 } from "node:child_process";
var sessionVariables = /^(CLAUDECODE|CLAUDE_CODE_SESSION_ID|CLAUDE_CODE_ENTRYPOINT|CLAUDE_PID|CODEX_THREAD_ID)$/;
function cliRun(command, args, prompt, options) {
  const env = Object.fromEntries(Object.entries(options.env).filter(([key]) => !sessionVariables.test(key)));
  return new Promise((resolve, reject) => {
    const child = spawn4(command, args, { cwd: options.cwd, env, stdio: ["pipe", "pipe", "ignore"], detached: true });
    const chunks = [];
    let bytes = 0;
    const stop = () => {
      try {
        if (child.pid !== void 0) process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const timer = setTimeout(stop, options.timeoutMs);
    child.stdout.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > runOutputBytesMax) return stop();
      chunks.push(chunk);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout: Buffer.concat(chunks).toString("utf8"), code: bytes > runOutputBytesMax ? null : code });
    });
    child.stdin.on("error", () => void 0);
    child.stdin.end(prompt);
  });
}

function answerFailed(isError, text) {
  return isError || /"isError"\s*:\s*true|"error"\s*:\s*\{/.test(text.replaceAll('\\"', '"'));
}

var transientPattern = /unauthenticated|unauthori[sz]ed|rate.?limit|too many requests|\b(?:429|50[0234])\b|unavailable|timed? ?out|internal|connection|network|overloaded/i;
var takenPattern = /"code"\s*:\s*"(?:version_)?conflict"/;
var entryPattern = /"entry"\s*:\s*\{[^{}]*"id"\s*:\s*"[^"]+"/;
function filingOutcomeOf(isError, text) {
  const plain2 = text.replaceAll('\\"', '"');
  if (!answerFailed(isError, text)) return entryPattern.test(plain2) ? "filed" : "waiting";
  if (takenPattern.test(plain2)) return "exists";
  return transientPattern.test(plain2) ? "waiting" : "refused";
}

function filingCallOutcome(entries, tool, args, isError, answer) {
  const name = typeof args.name === "string" ? args.name : "";
  const entry = entries.get(name);
  if (entry === void 0) return void 0;
  const outcome = filingOutcomeOf(isError, answer);
  if (!answerFailed(isError, answer) && !filingCallExact(entry, tool, args)) return [name, "mismatch"];
  return [name, outcome];
}

function filingRunOutcomes(entries, calls, record, skippedCounts) {
  const { decisions, runAccount, latest } = record;
  const byName = new Map(entries.map((entry) => [entry.name, entry]));
  const outcomes = new Map(entries.map((entry) => [entry.name, "waiting"]));
  const expected = (entry) => entry?.account ?? runAccount;
  const otherAccount = (entry, account2) => account2 !== void 0 && expected(entry) !== void 0 && !accountSame(expected(entry), account2);
  const called = /* @__PURE__ */ new Set();
  const attempts = /* @__PURE__ */ new Map();
  for (const call of calls) {
    const outcome = filingCallOutcome(byName, call.tool, call.args, call.isError, call.answer);
    if (outcome === void 0) continue;
    const [name, result] = outcome;
    const entry = byName.get(name);
    const attempt = attempts.get(name) ?? 0;
    attempts.set(name, attempt + 1);
    const decision = decisions.filter((each) => each.name === name)[attempt];
    const settled = outcomes.get(name);
    if (called.has(name) && (settled === "filed" || settled === "exists" || settled === "mismatch")) continue;
    called.add(name);
    if (!answerFailed(call.isError, call.answer)) {
      const letThrough = decision?.allowed === true && decision.account !== void 0 && accountSame(expected(entry) ?? decision.account, decision.account);
      outcomes.set(name, letThrough ? result : "mismatch");
    } else if (decision?.allowed === true) outcomes.set(name, result);
    else outcomes.set(name, otherAccount(entry, decision?.account) ? "held" : "waiting");
  }
  for (const entry of entries) {
    if (called.has(entry.name)) continue;
    if (otherAccount(entry, latest)) outcomes.set(entry.name, "held");
    else if (skippedCounts && latest !== void 0) outcomes.set(entry.name, "refused");
  }
  const account = runAccount ?? latest;
  return { outcomes, ...account === void 0 ? {} : { account }, ...latest === void 0 ? {} : { latest } };
}

import { readFile as readFile9 } from "node:fs/promises";
import { join as join17 } from "node:path";
async function guardRecordRead(runFolder) {
  const decisions = jsonLines(await readFile9(join17(runFolder, guardDecisionsFile), "utf8").catch(() => ""));
  const runAccount = await readFile9(join17(runFolder, guardRunAccountFile), "utf8").then((text) => JSON.parse(text)).catch(() => void 0);
  const trailing = filingIdentityOf(jsonLines(await readFile9(join17(runFolder, guardReadsFile), "utf8").catch(() => "")));
  const latest = trailing ?? decisions.findLast((decision) => decision.account !== void 0)?.account;
  return { decisions, ...runAccount === void 0 ? {} : { runAccount }, ...latest === void 0 ? {} : { latest } };
}

import { mkdtemp, rm as rm8 } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as join18 } from "node:path";
async function runFolderWith(work) {
  const folder = await mkdtemp(join18(tmpdir(), runFolderPrefix));
  try {
    return await work(folder);
  } finally {
    await rm8(folder, { recursive: true, force: true });
  }
}

var filingToolNames2 = [`${claudeToolPrefix}${filingTools.create}`];
var shellWord = (word) => `'${word.replaceAll("'", "'\\''")}'`;
var filingSettingsFile = "settings.json";
var filingSettings = async (script, runFolder, env) => {
  const guard = [{ matcher: "*", hooks: [{ type: "command", command: `${shellWord(process.execPath)} ${shellWord(script)} guard ${shellWord(runFolder)} claude || exit 2`, timeout: 10 }] }];
  const settings = { ...await claudeAuthSettings(env), disableAllHooks: false, permissions: { defaultMode: "dontAsk" }, hooks: { PreToolUse: guard, PostToolUse: guard } };
  const path = join19(runFolder, filingSettingsFile);
  await writeFile9(path, JSON.stringify(settings), { mode: 384 });
  return path;
};
var pluginVariables = /^(CLAUDE_CODE_PLUGIN_DIRS|CLAUDE_CODE_USE_COWORK_PLUGINS)$/;
function claudeRuns(cli, env, script = process.argv[1] ?? "") {
  const common = ["-p", "--no-session-persistence", "--tools", ""];
  const runEnv = { ...Object.fromEntries(Object.entries(env).filter(([key]) => !pluginVariables.test(key))), ENABLE_CLAUDEAI_MCP_SERVERS: "false", [workerMarker]: "1" };
  const pluginRoot = dirname10(dirname10(script));
  return {
    processing: (prompt, schema) => runFolderWith(async (cwd) => {
      const args = [...common, "--safe-mode", "--strict-mcp-config", "--disable-slash-commands", "--json-schema", JSON.stringify(schema), "--output-format", "json", "--model", claudeModels.processing];
      const { stdout, code } = await cliRun(cli, args, prompt, { cwd, env: runEnv, timeoutMs: processingTimeoutMs });
      const event = resultOf(stdout);
      if (event === void 0 || event.is_error === true || code !== 0) throw new CatalogingError(`claude_processing_${code ?? "killed"}`, true);
      try {
        return { answer: event.structured_output ?? JSON.parse(event.result ?? ""), usage: usageOf(event) };
      } catch {
        throw new CatalogingError("claude_processing_answer", false);
      }
    }),
    filing: (entries) => runFolderWith(async (cwd) => {
      await writeFile9(join19(cwd, guardEntriesFile), JSON.stringify(entries), { mode: 384 });
      const settings = await filingSettings(script, cwd, env);
      const isolation = ["--setting-sources", "", "--plugin-dir", pluginRoot, "--disable-slash-commands"];
      const args = [...common, ...isolation, "--settings", settings, "--output-format", "stream-json", "--verbose", "--model", claudeModels.filing];
      const { stdout } = await cliRun(cli, args, filingPrompt(entries), { cwd, env: runEnv, timeoutMs: filingTimeoutMs });
      return { ...outcomesOf(stdout, entries, await guardRecordRead(cwd)), usage: usageOf(resultOf(stdout)) };
    })
  };
}
var resultOf = (stdout) => jsonLines(stdout).findLast((event) => event.type === "result");
function usageOf(event) {
  const usage = event?.usage;
  if (usage === void 0) return {};
  const inputTokens = (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
  return { inputTokens, outputTokens: usage.output_tokens ?? 0, ...event?.total_cost_usd === void 0 ? {} : { costUsd: event.total_cost_usd } };
}
function outcomesOf(stdout, entries, record) {
  const pending = /* @__PURE__ */ new Map();
  const calls = [];
  const events = jsonLines(stdout);
  const inReach = events.some((event) => event.type === "system" && Array.isArray(event.tools) && event.tools.some((tool) => filingToolNames2.includes(String(tool))));
  const result = resultOf(stdout);
  for (const event of events) {
    const content = event.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (block.type === "tool_use" && typeof block.name === "string" && block.name.startsWith(claudeToolPrefix)) {
        const tool = block.name.slice(claudeToolPrefix.length);
        const args = typeof block.input === "object" && block.input !== null ? block.input : {};
        pending.set(String(block.id), { tool, args });
      }
      const call = block.type === "tool_result" ? pending.get(String(block.tool_use_id)) : void 0;
      if (call === void 0) continue;
      const isError = block.is_error === true;
      if (filingToolNames2.includes(`${claudeToolPrefix}${call.tool}`)) calls.push({ tool: call.tool, args: call.args, isError, answer: JSON.stringify(block.content ?? "") });
    }
  }
  return filingRunOutcomes(entries, calls, record, inReach && result !== void 0 && result.is_error !== true);
}

import { writeFile as writeFile10 } from "node:fs/promises";
import { join as join21 } from "node:path";

async function codexHooksTrust(cli, cwd, env, flags, guardCount) {
  const hooks = await codexHooksList(cli, cwd, env, flags);
  const guards = hooks.filter((hook) => hook.source === "sessionFlags");
  if (guards.length !== guardCount || !guards.every((hook) => typeof hook.key === "string" && typeof hook.currentHash === "string")) throw new CatalogingError("codex_hooks_unknown", true);
  const state = hooks.flatMap((hook) => {
    if (typeof hook.key !== "string" || hook.isManaged === true) return [];
    if (hook.source === "sessionFlags") return typeof hook.currentHash === "string" ? [`${JSON.stringify(hook.key)}={trusted_hash=${JSON.stringify(hook.currentHash)}}`] : [];
    return [`${JSON.stringify(hook.key)}={enabled=false}`];
  });
  return `state={${state.join(",")}}`;
}

import { readFile as readFile10 } from "node:fs/promises";
import { dirname as dirname11, join as join20 } from "node:path";
async function codexTeamlibUrl(env, script) {
  const root = env.PLUGIN_ROOT || env.CLAUDE_PLUGIN_ROOT || dirname11(dirname11(script));
  const config = JSON.parse(await readFile10(join20(root, ".mcp.json"), "utf8"));
  const url = config?.mcpServers?.teamlib?.url;
  if (typeof url !== "string" || !/^https?:\/\//.test(url)) throw new CatalogingError("codex_teamlib_url_missing", true);
  return url;
}

function serversOffArgs(names, kept = []) {
  return names.filter((name) => !kept.includes(name)).flatMap((name) => ["-c", `mcp_servers.${name}.enabled=false`]);
}

var teamlibServer = "teamlib";
var featuresOff = ["hooks", "plugins", "apps", "browser_use", "computer_use", "multi_agent", "shell_tool", "unified_exec", "view_image", "image_generation", "goals", "tool_suggest", "sleep_tool", "memories"];
var featureFlags = (off) => off.flatMap((feature) => ["--disable", feature]);
var baseArgs = (off) => [
  "exec",
  "--skip-git-repo-check",
  "--ephemeral",
  "--json",
  ...featureFlags(off),
  "-s",
  "read-only",
  "-c",
  'approval_policy="never"',
  "-c",
  'web_search="disabled"',
  "-c",
  "skills.include_instructions=false"
];
var filingServerTools = [filingTools.create, identityTools.libraries, identityTools.members];
var filingApprovals = `default_tools_approval_mode="prompt",tools={${filingServerTools.map((tool) => `${tool}={approval_mode="prompt"}`).join(",")}}`;
var shellWord2 = (word) => `'${word.replaceAll("'", "'\\''")}'`;
var guardEvents = ["PreToolUse", "PermissionRequest", "PostToolUse"];
var guardHooks = (script, runFolder) => {
  const command = JSON.stringify(`${shellWord2(process.execPath)} ${shellWord2(script)} guard ${shellWord2(runFolder)} codex`);
  const guard = `[{matcher="*",hooks=[{type="command",command=${command},timeout=10}]}]`;
  return guardEvents.map((event) => `${event}=${guard}`).join(",");
};
function codexRuns(cli, env, script = process.argv[1] ?? "") {
  const runArgs = async (cwd, off) => [...baseArgs(off), ...serversOffArgs(await serversOff(cli, cwd, env))];
  return {
    processing: (prompt, schema) => runFolderWith(async (cwd) => {
      const schemaPath = join21(cwd, "schema.json");
      await writeFile10(schemaPath, JSON.stringify(schema));
      const { stdout, code } = await cliRun(cli, [...await runArgs(cwd, featuresOff), "--output-schema", schemaPath, "-"], prompt, { cwd, env, timeoutMs: processingTimeoutMs });
      const text = code === 0 ? jsonLines(stdout).findLast((event) => event.type === "item.completed" && event.item?.type === "agent_message")?.item?.text : void 0;
      if (text === void 0) throw new CatalogingError(`codex_processing_${code ?? "killed"}`, true);
      try {
        return { answer: JSON.parse(text), usage: usageOf2(stdout) };
      } catch {
        throw new CatalogingError("codex_processing_answer", false);
      }
    }),
    filing: (entries) => runFolderWith(async (cwd) => {
      const url = await codexTeamlibUrl(env, script);
      await writeFile10(join21(cwd, guardEntriesFile), JSON.stringify(entries), { mode: 384 });
      const server = `mcp_servers.${teamlibServer}={url=${JSON.stringify(url)},enabled_tools=${JSON.stringify(filingServerTools)},${filingApprovals}}`;
      const off = featuresOff.filter((feature) => feature !== "hooks");
      const offServers = serversOffArgs(await serversOff(cli, cwd, env), [teamlibServer]);
      const guard = guardHooks(script, cwd);
      const trust = await codexHooksTrust(cli, cwd, env, [...featureFlags(off), ...offServers, "-c", `hooks={${guard}}`, "-c", server], guardEvents.length);
      const args = [...baseArgs(off), ...offServers, "-c", `hooks={${guard},${trust}}`, "-c", server, "-"];
      const { stdout } = await cliRun(cli, args, filingPrompt(entries), { cwd, env, timeoutMs: filingTimeoutMs });
      return { ...outcomesOf2(stdout, entries, await guardRecordRead(cwd)), usage: usageOf2(stdout) };
    })
  };
}
async function serversOff(cli, cwd, env) {
  const { stdout, code } = await cliRun(cli, ["--disable", "plugins", "--disable", "apps", "mcp", "list", "--json"], "", { cwd, env, timeoutMs: 3e4 });
  let servers;
  try {
    servers = code === 0 ? JSON.parse(stdout) : void 0;
  } catch {
    servers = void 0;
  }
  if (!Array.isArray(servers)) throw new CatalogingError("codex_servers_unknown", true);
  const names = servers.map((server) => server?.name);
  if (!names.every((name) => typeof name === "string" && /^[\w-]+$/.test(name))) throw new CatalogingError("codex_server_name", true);
  return names;
}
function usageOf2(stdout) {
  const usage = jsonLines(stdout).findLast((event) => event.type === "turn.completed")?.usage;
  return usage === void 0 ? {} : { inputTokens: usage.input_tokens ?? 0, outputTokens: usage.output_tokens ?? 0 };
}
function outcomesOf2(stdout, entries, record) {
  const calls = [];
  for (const event of jsonLines(stdout)) {
    const item = event.item;
    if (event.type !== "item.completed" || item?.type !== "mcp_tool_call" || item.server !== void 0 && item.server !== teamlibServer) continue;
    const tool = item.tool ?? "";
    const args = argsOf(item.arguments);
    const failed = item.status === "failed" || item.error !== void 0 && item.error !== null;
    if (tool === filingTools.create) calls.push({ tool, args, isError: failed, answer: JSON.stringify(item.result ?? item.error ?? "") });
  }
  return filingRunOutcomes(entries, calls, record, false);
}
function argsOf(value) {
  try {
    const args = typeof value === "string" ? JSON.parse(value) : value;
    return typeof args === "object" && args !== null ? args : {};
  } catch {
    return {};
  }
}

async function hostRunsFor(host, paths, env) {
  const clis = await jsonRead(paths.hosts, {});
  const cli = clis[host] ?? host;
  return host === "claude" ? claudeRuns(cli, env) : codexRuns(cli, env);
}

import { readdir as readdir7 } from "node:fs/promises";
import { join as join22 } from "node:path";
async function outboxBind(paths, host, account, latest, before) {
  const seen = await jsonRead(paths.account, {});
  seen[host] = { userId: latest.userId, orgId: latest.orgId, seenAt: (/* @__PURE__ */ new Date()).toISOString() };
  await jsonWrite(paths.account, seen);
  for (const file of (await readdir7(paths.outbox).catch(() => [])).filter((name) => name.endsWith(".json"))) {
    const entry = await jsonRead(join22(paths.outbox, file), void 0);
    if (entry === void 0 || entry.host !== host || entry.account !== void 0 || (entry.madeAt ?? 0) > before) continue;
    await jsonWrite(join22(paths.outbox, file), { ...entry, account: { userId: account.userId, orgId: account.orgId } });
  }
}

async function outboxChunkFile(paths, env, host, chunk) {
  const started = Date.now();
  let run = { outcomes: /* @__PURE__ */ new Map(), usage: {} };
  let code;
  try {
    const runs = await hostRunsFor(host, paths, env);
    run = await runs.filing(chunk.map(({ entry }) => ({ name: entry.name, content: entry.content, source: entry.source, ...entry.account === void 0 ? {} : { account: entry.account } })));
  } catch (error) {
    code = failureOf(error).code;
  }
  const counts = { filed: 0, exists: 0, mismatch: 0, refused: 0, waiting: 0, held: 0, givenUp: 0 };
  for (const { file, entry } of chunk) {
    const outcome = run.outcomes.get(entry.name) ?? "waiting";
    counts[outcome] += 1;
    if (outcome === "waiting" || outcome === "held") continue;
    if (outcome !== "refused") {
      await rm9(join23(paths.outbox, file), { force: true });
      continue;
    }
    entry.attempts += 1;
    if (entry.attempts >= filingAttemptsMax) {
      counts.givenUp += 1;
      await rm9(join23(paths.outbox, file), { force: true });
    } else await jsonWrite(join23(paths.outbox, file), entry);
  }
  if (run.account !== void 0) await outboxBind(paths, host, run.account, run.latest ?? run.account, started);
  const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  await statsUpdate(paths, (stats) => {
    stats.filedByDay[day] = (stats.filedByDay[day] ?? 0) + counts.filed + counts.exists;
    stats.givenUp += counts.givenUp + counts.mismatch;
    stats.lastRunAt = (/* @__PURE__ */ new Date()).toISOString();
    if (counts.refused + counts.waiting + counts.mismatch > 0) stats.lastFailure = { at: (/* @__PURE__ */ new Date()).toISOString(), step: "file", code: code ?? (counts.mismatch > 0 ? "mismatch" : counts.refused > 0 ? "refused" : run.account === void 0 ? "account_unknown" : "not_reached") };
  });
  await logWrite(paths.log, { event: "file", host, ...counts, account: run.account !== void 0, ...code === void 0 ? {} : { code }, inputTokens: run.usage.inputTokens, outputTokens: run.usage.outputTokens, costUsd: run.usage.costUsd, ms: Date.now() - started });
  return run.account;
}

async function outboxFile(paths, env, tried, deadline) {
  for (const host of ["claude", "codex"]) {
    let seen = false;
    let probed = false;
    while (Date.now() < deadline) {
      const waiting2 = (await outboxRead(paths.outbox)).filter(({ file, entry }) => entry.host === host && !tried.has(file));
      const last = (await jsonRead(paths.account, {}))[host];
      const ready = waiting2.filter(({ entry }) => entry.account === void 0 || accountSame(entry.account, last));
      const held = waiting2.filter(({ entry }) => entry.account !== void 0 && !accountSame(entry.account, last));
      const chunk = (ready.length > 0 ? ready : seen || probed ? [] : heldOldest(held)).slice(0, filingRunEntriesMax);
      if (chunk.length === 0) break;
      probed ||= ready.length === 0;
      for (const { file } of chunk) tried.add(file);
      seen = await outboxChunkFile(paths, env, host, chunk) !== void 0 || seen;
    }
  }
}
async function outboxRead(outbox) {
  const files = (await readdir8(outbox).catch(() => [])).filter((file) => file.endsWith(".json")).toSorted();
  const waiting2 = [];
  for (const file of files) {
    const entry = await jsonRead(join24(outbox, file), void 0);
    if (entry !== void 0) waiting2.push({ file, entry });
  }
  return waiting2;
}
function heldOldest(held) {
  const byAge = held.toSorted((a, b) => (a.entry.madeAt ?? 0) - (b.entry.madeAt ?? 0));
  const account = byAge[0]?.entry.account;
  return byAge.filter(({ entry }) => accountSame(entry.account, account));
}

import { readdir as readdir9, readFile as readFile13, rm as rm10, rmdir, stat as stat8, writeFile as writeFile11 } from "node:fs/promises";
import { dirname as dirname13, join as join27 } from "node:path";

import { readFile as readFile11 } from "node:fs/promises";
import { dirname as dirname12, join as join25 } from "node:path";
async function codexUserHooksListed(paths) {
  const data = dirname12(paths.root);
  const text = await readFile11(join25(dirname12(dirname12(dirname12(data))), "hooks.json"), "utf8").catch(() => "");
  return text.includes(JSON.stringify(join25(data, "cataloging", "runtime", runtimeCurrent)).slice(1, -1));
}

var aaakRulesVersion = "aaak-static-2";
var aaakMinWords = 8;
var stopWords = /* @__PURE__ */ new Set([
  "the",
  "a",
  "an",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "shall",
  "can",
  "to",
  "of",
  "in",
  "for",
  "on",
  "with",
  "at",
  "by",
  "from",
  "as",
  "into",
  "about",
  "between",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "up",
  "down",
  "out",
  "off",
  "over",
  "under",
  "again",
  "further",
  "then",
  "once",
  "here",
  "there",
  "when",
  "where",
  "why",
  "how",
  "all",
  "each",
  "every",
  "both",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "just",
  "don",
  "now",
  "and",
  "but",
  "or",
  "if",
  "while",
  "that",
  "this",
  "these",
  "those",
  "it",
  "its",
  "i",
  "we",
  "you",
  "he",
  "she",
  "they",
  "me",
  "him",
  "her",
  "us",
  "them",
  "my",
  "your",
  "his",
  "our",
  "their",
  "what",
  "which",
  "who",
  "whom",
  "also",
  "much",
  "many",
  "like",
  "because",
  "since",
  "get",
  "got",
  "use",
  "used",
  "using",
  "make",
  "made",
  "thing",
  "things",
  "way",
  "well",
  "really",
  "want",
  "need"
]);
var importanceSignals = [
  "decided",
  "chose",
  "switched",
  "migrated",
  "replaced",
  "instead of",
  "because",
  "core",
  "fundamental",
  "essential",
  "principle",
  "belief",
  "always",
  "never forget",
  "api",
  "database",
  "architecture",
  "deploy",
  "infrastructure",
  "algorithm",
  "framework",
  "server",
  "config"
];
var functionWordsSafe = [
  "the",
  "a",
  "an",
  "of",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "also",
  "simply",
  "already",
  "still",
  "very",
  "quite",
  "rather",
  "fairly",
  "really",
  "actually",
  "basically",
  "essentially",
  "currently",
  "previously",
  "subsequently",
  "then",
  "thus",
  "hence"
];
var auxiliariesSafe = ["has", "have", "had"];
var functionWordsProse = ["in", "at", "on", "as", "this", "these", "those", "it"];
var abbreviations = [
  ["package manager", "pkg-mgr"],
  ["operational data", "ops data"],
  ["command outputs", "cmd outputs"],
  ["authentication", "auth"],
  ["authorization", "authz"],
  ["infrastructure", "infra"],
  ["documentation", "docs"],
  ["architecture", "arch"],
  ["orchestration", "orch"],
  ["configuration", "config"],
  ["organizations", "orgs"],
  ["conversations", "convs"],
  ["notifications", "notifs"],
  ["dependencies", "deps"],
  ["repositories", "repos"],
  ["operational", "ops"],
  ["organization", "org"],
  ["conversation", "conv"],
  ["notification", "notif"],
  ["environments", "envs"],
  ["environment", "env"],
  ["integration", "integ"],
  ["performance", "perf"],
  ["dependency", "dep"],
  ["repository", "repo"],
  ["implementation", "impl"],
  ["requests", "reqs"],
  ["context", "ctx"],
  ["command", "cmd"],
  ["request", "req"],
  ["messages", "msgs"],
  ["message", "msg"]
];
var connectives = [
  [/\bleads to\b/g, "→"],
  [/\bresults in\b/g, "→"],
  [/\bto ensure\b/g, "→"],
  [/\binstead of\b/g, ">"],
  [/\brather than\b/g, ">"],
  [/\bis assigned to\b/g, ":"],
  [/\bbelongs to\b/g, ":"],
  [/\bcombined with\b/g, "+"],
  [/\btogether with\b/g, "+"],
  [/\bto prevent\b/g, "→prevent"],
  [/\bto avoid\b/g, "→avoid"],
  [/\bsuch as\b/g, "e.g."],
  [/\bfor all\b/g, "all"],
  [/\bif and only if\b/g, "⟺"],
  [/\bin other words\b/g, "i.e."],
  [/\bwith respect to\b/g, "w.r.t."],
  [/\bat least\b/g, "≥"],
  [/\bmore than\b/g, ">"],
  [/\bless than\b/g, "<"],
  [/\bfor example\b/g, "e.g."],
  [/\bfor instance\b/g, "e.g."],
  [/\bsuch that\b/g, "s.t."],
  [/\bequivalent to\b/g, "≡"],
  [/\bdefined as\b/g, ":="],
  [/\bcompared to\b/g, "vs"],
  [/\bdue to\b/g, "∵"],
  [/\btherefore\b/g, "∴"],
  [/\bbecause\b/g, "∵"],
  [/\bthus\b/g, "∴"],
  [/\bhence\b/g, "∴"],
  [/\bapproximately\b/g, "~"],
  [/\bincreases?\b/g, "↑"],
  [/\bgrows?\b/g, "↑"],
  [/\bdecreases?\b/g, "↓"],
  [/\breduces?\b/g, "↓"],
  [/\bversus\b/g, "vs"]
];
var suffixRules = [
  [/ization$/, "zn"],
  [/isation$/, "zn"],
  [/ification$/, "fn"],
  [/ication$/, "cn"],
  [/ation$/, "n"],
  [/tion$/, "n"],
  [/sion$/, "sn"],
  [/ment$/, "mt"],
  [/ness$/, "ns"],
  [/ance$/, "nc"],
  [/ence$/, "nc"],
  [/ings$/, "gs"],
  [/ing$/, "g"],
  [/ized$/, "zd"],
  [/ised$/, "zd"],
  [/ically$/, "cly"],
  [/ially$/, "ly"],
  [/ful$/, "fl"],
  [/less$/, "ls"],
  [/able$/, "bl"],
  [/ible$/, "bl"],
  [/ive$/, "v"],
  [/ous$/, "s"],
  [/ical$/, "cl"],
  [/ality$/, "ty"],
  [/ity$/, "ty"],
  [/ary$/, "ry"],
  [/ery$/, "ry"],
  [/ory$/, "ry"]
];
var suffixProtected = /* @__PURE__ */ new Set([
  "using",
  "running",
  "string",
  "setting",
  "testing",
  "routing",
  "logging",
  "caching",
  "polling",
  "binding",
  "hosting",
  "staging",
  "mapping",
  "blocking",
  "locking",
  "streaming",
  "processing",
  "following",
  "existing",
  "remaining",
  "pending",
  "matching"
]);
var vowelProtected = /* @__PURE__ */ new Set([
  "initialize",
  "indicate",
  "evaluate",
  "generate",
  "integrate",
  "coordinate",
  "propagate",
  "configure",
  "container",
  "parameter",
  "interface",
  "mechanism",
  "procedure",
  "structure",
  "attribute",
  "algorithm",
  "exception",
  "directory",
  "reference",
  "component"
]);
var noisePhrases = [
  "good morning",
  "good afternoon",
  "good evening",
  "morning",
  "hi there",
  "hi",
  "hello",
  "hey",
  "thanks so much",
  "thanks a lot",
  "thank you so much",
  "thank you",
  "thanks",
  "thx",
  "cheers",
  "please",
  "ok cool",
  "okay cool",
  "ok",
  "okay",
  "cool",
  "great",
  "awesome",
  "perfect",
  "sounds good",
  "got it",
  "hmm",
  "um",
  "uh",
  "well",
  "so",
  "you know",
  "i mean",
  "basically",
  "actually",
  "that is all for today",
  "that is all",
  "that's all for today",
  "that's all",
  "all good",
  "nice",
  "no worries",
  "oh"
];
var noiseProtected = ["thanks to", "thank-you page", "what kind of", "just in time", "well-known", "so that", "so far"];
var negationPattern = /\b(?:no\s+(?:more|less|fewer|later|earlier|longer|sooner|greater|higher|lower)\s+than|not|no|never|none|nor|neither|nothing|nobody|nowhere|without|cannot|(?:ca|wo|do|does|did|is|are|was|were|should|would|could|must|have|has|had|ai)n['’]t)\b/gi;

function entrySource(state) {
  return `${sourcePrefix}/${state.host === "claude" ? "claude-code" : "codex"}/${state.project}/${aaakRulesVersion}`;
}

import { createHash as createHash2 } from "node:crypto";
import { access as access3 } from "node:fs/promises";
import { join as join26 } from "node:path";
async function outboxAdd(outbox, entry) {
  const file = createHash2("sha256").update(entry.name).digest("hex").slice(0, 32);
  const path = join26(outbox, `${file}.json`);
  if (await access3(path).then(() => true).catch(() => false)) return;
  await jsonWrite(path, { ...entry, madeAt: entry.madeAt ?? Date.now() });
}

import { readFile as readFile12 } from "node:fs/promises";

var bullet = /^(\s*)[-*]\s+(.*)$/;
function aaakBulletsCollapse({ lines, frozen, marked }) {
  const out = { lines: [], frozen: [], marked: [] };
  let index = 0;
  while (index < lines.length) {
    const first = frozen[index] === true ? null : bullet.exec(lines[index] ?? "");
    if (first === null) {
      out.lines.push(lines[index] ?? "");
      out.frozen.push(frozen[index] === true);
      out.marked.push(marked[index] === true);
      index += 1;
      continue;
    }
    const indent = first[1] ?? "";
    const items = [];
    let end = index;
    let sameIndent = true;
    let match = first;
    while (match !== null) {
      if (match[1] !== indent) sameIndent = false;
      items.push((match[2] ?? "").trim());
      end += 1;
      match = end < lines.length && frozen[end] !== true ? bullet.exec(lines[end] ?? "") : null;
    }
    if (sameIndent && items.length >= 2 && items.length <= 5) {
      out.lines.push(indent + items.join(" | "));
      out.frozen.push(false);
      out.marked.push(marked.slice(index, end).includes(true));
    } else {
      for (let kept = index; kept < end; kept += 1) {
        out.lines.push(lines[kept] ?? "");
        out.frozen.push(frozen[kept] === true);
        out.marked.push(marked[kept] === true);
      }
    }
    index = end;
  }
  return out;
}

function aaakCodesApply(lines, frozen, codes) {
  if (codes.substitutions.length === 0) return { lines, legend: "" };
  const codeOf = new Map(codes.substitutions);
  const pattern = new RegExp(`(?<![\\w-])(?:${codes.substitutions.map(([phrase]) => phrase).join("|")})(?![\\w-])`, "gi");
  const used = /* @__PURE__ */ new Set();
  const coded = lines.map((line, index) => {
    if (frozen[index] === true) return line;
    return line.replace(pattern, (phrase) => {
      const code = codeOf.get(phrase.toLowerCase()) ?? phrase;
      used.add(code);
      return code;
    });
  });
  const legend = codes.substitutions.filter(([, code]) => used.has(code)).map(([phrase, code]) => `${code}=${phrase.replaceAll(" ", "-")}`).join(" | ");
  return { lines: coded, legend };
}

var minOccurrences = 3;
var maxCodes = 12;
var plainWord = /^[A-Za-z]{3,}$/;
var codeUnitCompare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
function aaakCodesDiscover(lines, frozen, original) {
  const taken = /* @__PURE__ */ new Set(["CODES", ...original.match(/\b[A-Z][A-Z0-9]*\b/g) ?? []]);
  const counts = /* @__PURE__ */ new Map();
  lines.forEach((line, index) => {
    if (frozen[index] === true) return;
    const words = line.split(" ");
    for (const size of [2, 3]) {
      for (let start = 0; start + size <= words.length; start += 1) {
        const gram = words.slice(start, start + size);
        if (gram.some((word) => !plainWord.test(word) || stopWords.has(word.toLowerCase()))) continue;
        const phrase = gram.join(" ").toLowerCase();
        counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
      }
    }
  });
  const ranked = [...counts.entries()].filter(([, count]) => count > minOccurrences).toSorted(([a, countA], [b, countB]) => countB * b.length - countA * a.length || codeUnitCompare(a, b));
  const substitutions = [];
  for (const [phrase] of ranked) {
    if (substitutions.length >= maxCodes) break;
    const overlaps = substitutions.some(([coded]) => phraseWithin(coded, phrase) || phraseWithin(phrase, coded));
    const code = phraseCodeMake(phrase, taken);
    if (overlaps || phrase.length <= code.length + 2) continue;
    taken.add(code);
    substitutions.push([phrase, code]);
  }
  return { substitutions: substitutions.toSorted(([a], [b]) => b.length - a.length || codeUnitCompare(a, b)) };
}
var phraseWithin = (part, whole) => ` ${whole} `.includes(` ${part} `);
function phraseCodeMake(phrase, taken) {
  const words = phrase.split(" ");
  let base = words.map((word) => word[0] ?? "").join("").toUpperCase();
  if (base.length < 2) base = (words[0] ?? "").slice(0, 3).toUpperCase();
  let code = base;
  for (let suffix = 2; taken.has(code); suffix += 1) code = `${base}${suffix}`;
  return code;
}

function aaakWordShorten(word, dropVowels) {
  let shortened = word;
  if (word.length >= 8 && !suffixProtected.has(word.toLowerCase()) && word !== word.toUpperCase()) {
    const rule = suffixRules.find(([ending]) => ending.test(word));
    if (rule !== void 0) shortened = word.replace(rule[0], rule[1]);
  }
  if (!dropVowels || shortened.length < 9 || vowelProtected.has(shortened.toLowerCase()) || /^[A-Z]/.test(shortened)) return shortened;
  const result = shortened[0] + shortened.slice(1, -1).replace(/[aeiou]/gi, "") + shortened.slice(-1);
  if (result.length < 4 || /[bcdfghjklmnpqrstvwxyz]{4,}/i.test(result)) return shortened;
  return result;
}

var wordsPattern = (words) => words.toSorted((a, b) => b.length - a.length).map((word) => word.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|");
var abbreviationMap = new Map(abbreviations.map(([term, short]) => [term, short]));
var abbreviationPattern = new RegExp(`\\b(?:${wordsPattern(abbreviations.map(([term]) => term))})\\b`, "gi");
var safePattern = new RegExp(
  `(?<=\\s)(?:(?:${wordsPattern(functionWordsSafe)})|(?:${wordsPattern(auxiliariesSafe)})(?!\\s+to\\b))(?=\\s)`,
  "gi"
);
var prosePattern = new RegExp(`(?<=\\s)(?:${wordsPattern(functionWordsProse)})(?=\\s)`, "gi");
var touchingWord = /(?<![A-Za-z])[A-Za-z]+(?=[^A-Za-z\s])|(?<=[^A-Za-z\s])[A-Za-z]+/g;
function aaakLineDensify(line, technical) {
  const leading = /^\s*/.exec(line)?.[0] ?? "";
  let body = line.slice(leading.length);
  body = body.replace(abbreviationPattern, (term) => abbreviationMap.get(term.toLowerCase()) ?? term);
  for (const [pattern, symbol] of connectives) body = body.replace(pattern, symbol);
  if (body.includes("|")) body = body.replace(/\band\b/g, "&");
  body = body.replace(safePattern, " ");
  if (!technical) body = body.replace(prosePattern, " ");
  body = body.replace(/ {2,}/g, " ").trim();
  const words = body.split(" ");
  body = words.map(
    (word, index) => /^[A-Za-z]+$/.test(word) ? aaakWordShorten(word, index > 0 && index < words.length - 1 && words.length >= 3) : word
  ).join(" ");
  body = body.replace(touchingWord, (word) => aaakWordShorten(word, false));
  return leading + body;
}

var patternEscape = (text) => text.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
var noiseAlternation = noisePhrases.toSorted((a, b) => b.length - a.length).map(patternEscape).join("|");
var noiseEnd = "(?:[ \\t]*[,!.;:…]+|[ \\t]+[—–-]+(?=[ \\t]|$)|[ \\t]*$)[ \\t]*";
var leadingNoise = new RegExp(`^(?:(?:${noiseAlternation})\\b${noiseEnd})+`, "i");
var protectedPattern = new RegExp(noiseProtected.map(patternEscape).join("|"), "i");
var linePrefix = /^[ \t]*(?:[-*+][ \t]+)?/;
function aaakNoiseRemove(line) {
  const prefix = linePrefix.exec(line)?.[0] ?? "";
  const sentences = line.slice(prefix.length).match(/[^.!?]+[.!?]*\s*|[.!?]+\s*/g) ?? [];
  let changed = false;
  const cleaned = sentences.map((sentence) => {
    if (protectedPattern.test(sentence)) return sentence;
    const rest = sentence.replace(leadingNoise, "");
    if (rest.length === sentence.length) return sentence;
    changed = true;
    return rest;
  }).join("");
  if (!changed) return line;
  return cleaned.trim() === "" ? "" : prefix + cleaned.trimEnd();
}

function aaakLinesSplit(text) {
  const lines = [];
  let start = 0;
  for (; ; ) {
    const lineBreak = text.indexOf("\n", start);
    if (lineBreak === -1) break;
    lines.push({ start, end: lineBreak });
    start = lineBreak + 1;
  }
  lines.push({ start, end: text.length });
  return lines;
}

function aaakParagraphsFind(text) {
  const paragraphs = [];
  let current = null;
  for (const line of aaakLinesSplit(text)) {
    if (text.slice(line.start, line.end).trim() === "") {
      if (current !== null) paragraphs.push(current);
      current = null;
    } else if (current === null) {
      current = { start: line.start, end: line.end };
    } else {
      current.end = line.end;
    }
  }
  if (current !== null) paragraphs.push(current);
  return paragraphs;
}

var fenceOpen = /^[ \t]*(`{3,}|~{3,})/;
var fenceClose = /^[ \t]*(`{3,}|~{3,})[ \t]*\r?$/;
function aaakCodeRangesFind(text) {
  const fences = fencesFind(text);
  const ranges = [...fences];
  let fenceIndex = 0;
  const inFence = (position) => {
    while ((fences[fenceIndex]?.end ?? Infinity) <= position) fenceIndex += 1;
    return (fences[fenceIndex]?.start ?? Infinity) <= position;
  };
  for (const paragraph of aaakParagraphsFind(text)) {
    const runs = [...text.slice(paragraph.start, paragraph.end).matchAll(/`+/g)].map((run) => ({ start: paragraph.start + run.index, length: run[0].length })).filter((run) => !inFence(run.start));
    const next = [];
    const lastOfLength = /* @__PURE__ */ new Map();
    for (let index = runs.length - 1; index >= 0; index -= 1) {
      const length = runs[index]?.length ?? 0;
      next[index] = lastOfLength.get(length);
      lastOfLength.set(length, index);
    }
    for (let index = 0; index < runs.length; ) {
      const open3 = runs[index];
      const closeIndex = next[index];
      const close2 = closeIndex === void 0 ? void 0 : runs[closeIndex];
      if (open3 === void 0) break;
      if (close2 !== void 0 && closeIndex !== void 0) {
        ranges.push({ start: open3.start, end: close2.start + close2.length, verbatim: true });
        index = closeIndex + 1;
      } else {
        const lineEnd = text.indexOf("\n", open3.start);
        ranges.push({ start: open3.start, end: lineEnd === -1 ? text.length : lineEnd, verbatim: true });
        index += 1;
      }
    }
  }
  return ranges;
}
function fencesFind(text) {
  const fences = [];
  let open3 = null;
  for (const line of aaakLinesSplit(text)) {
    const content = text.slice(line.start, line.end);
    if (open3 === null) {
      const fence2 = fenceOpen.exec(content)?.[1];
      if (fence2 !== void 0) open3 = { start: line.start, fence: fence2 };
      continue;
    }
    const fence = fenceClose.exec(content)?.[1];
    if (fence !== void 0 && fence[0] === open3.fence[0] && fence.length >= open3.fence.length) {
      fences.push({ start: open3.start, end: line.end, verbatim: true });
      open3 = null;
    }
  }
  if (open3 !== null) fences.push({ start: open3.start, end: text.length, verbatim: true });
  return fences;
}

var strictDirective = /\b(?:MUST|NEVER|DO NOT|DON'T|DON’T|FORBIDDEN)\b|⚠/;
var layoutLine = /^\s*[#|>]/;
var indentedCode = /^(?: {4}|\t)(?!\s*(?:[-*+]|\d+[.)])\s)\S/;
var pureLink = /^\s*[-*]?\s*(?:`?https?:\/\/\S+`?|`?\/[\w./-]+`?)\s*$/;
function aaakLineRangesFind(text, hidden) {
  const prose = hiddenBlank(text, hidden);
  const ranges = [];
  for (const line of aaakLinesSplit(text)) {
    const content = text.slice(line.start, line.end);
    const frozen = layoutLine.test(content) || indentedCode.test(content) || pureLink.test(content);
    if (frozen || strictDirective.test(prose.slice(line.start, line.end))) {
      ranges.push({ start: line.start, end: line.end, verbatim: true });
    }
  }
  return ranges;
}
function hiddenBlank(text, hidden) {
  let blanked = "";
  let cursor = 0;
  for (const range of hidden.toSorted((a, b) => a.start - b.start)) {
    if (range.end <= cursor) continue;
    const start = Math.max(cursor, range.start);
    blanked += text.slice(cursor, start) + text.slice(start, range.end).replace(/[^\n]/g, " ");
    cursor = range.end;
  }
  return blanked + text.slice(cursor);
}

var closers = { '"': '"', "“": "”", "'": "'", "‘": "’" };
var beforeOpening = /[\s([{<"“—–-]/;
var afterClosing = /[\s.,;:!?)\]}>"”—–-]/;
function aaakQuoteRangesFind(text, code) {
  const sortedCode = code.toSorted((a, b) => a.start - b.start);
  const ranges = [];
  let codeIndex = 0;
  for (const paragraph of aaakParagraphsFind(text)) {
    let open3 = null;
    for (let index = paragraph.start; index < paragraph.end; index += 1) {
      while ((sortedCode[codeIndex]?.end ?? Infinity) <= index) codeIndex += 1;
      const inCode = sortedCode[codeIndex];
      if (inCode !== void 0 && inCode.start <= index) {
        index = inCode.end - 1;
        continue;
      }
      const mark = text[index] ?? "";
      const before = index === paragraph.start ? " " : text[index - 1] ?? " ";
      const after = index + 1 >= paragraph.end ? " " : text[index + 1] ?? " ";
      if (open3 === null) {
        if (quoteOpens(mark, before, after)) open3 = { start: index, closer: closers[mark] ?? mark };
      } else if (mark === open3.closer && quoteCloses(mark, before, after)) {
        ranges.push({ start: open3.start, end: index + 1, verbatim: true });
        open3 = null;
      }
    }
    if (open3 !== null) ranges.push({ start: open3.start, end: paragraph.end, verbatim: true });
  }
  return ranges;
}
function quoteOpens(mark, before, after) {
  if (mark === '"') return before !== "\\";
  if (mark === "“") return true;
  if (mark === "'" || mark === "‘") return beforeOpening.test(before) && /\S/.test(after);
  return false;
}
function quoteCloses(mark, before, after) {
  if (mark === '"') return before !== "\\";
  if (mark === "”") return true;
  return /\S/.test(before) && afterClosing.test(after);
}

var tokenPatterns = [
  /(?<![\w+.-])[a-z][a-z0-9+.-]*:\/\/[^\s<>"'`)\]]*[^\s<>"'`)\].,;:!?]/gi,
  /(?<![\w.@+~\\/-])(?:[A-Za-z]:)?[\w.@+~-]*(?:[\\/]+[\w.@+~-]+)+[\\/]?/g,
  /(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
  /(?<![\w-])--?[A-Za-z][\w-]*(?:=\S+)?/g,
  /\b\w*_\w*\b|(?<![\w.:])\w+(?:[.:]\w+)+|\b[a-z]+[A-Z]\w*\b|\b[A-Z]{2,}\w*\b|\b[A-Z][a-z]+[A-Z]\w*\b/g,
  /(?<![\w-])[A-Za-z]\w*(?:-\w+)+/g,
  negationPattern
];
var digitToken = /(?<![\w.:/+%$€£#,-])[$€£#]?(?:[\w.:/+%-]|,(?=\d))*[\w%]/g;
var capitalized = /\b[A-Z][\w'’-]*/g;
var noiseStarts = new Set(noisePhrases.map((phrase) => phrase.split(" ")[0] ?? ""));
var lineStart = /^[ \t]*(?:(?:[-*+>]|\d+[.)])[ \t]+)?$/;
var afterSentence = /[.!?:][ \t]+$/;
function aaakTokenRangesFind(text) {
  const ranges = [];
  const add = (start, token) => {
    const trimmed = token.replace(/[,;:!?]+$|(?<=[^.])\.$/, "");
    if (trimmed !== "") ranges.push({ start, end: start + trimmed.length, verbatim: false });
  };
  for (const pattern of tokenPatterns) for (const match of text.matchAll(pattern)) add(match.index, match[0]);
  for (const match of text.matchAll(digitToken)) if (/\d/.test(match[0])) add(match.index, match[0]);
  for (const match of text.matchAll(capitalized)) {
    const word = match[0];
    const plain2 = /^[A-Z][a-z]*$/.test(word) && (stopWords.has(word.toLowerCase()) || noiseStarts.has(word.toLowerCase()));
    if (!plain2 || !sentenceStartIs(text, match.index)) add(match.index, word);
  }
  return ranges;
}
function sentenceStartIs(text, index) {
  const window = text.slice(Math.max(0, index - 12), index);
  const lineBreak = window.lastIndexOf("\n");
  if (lineBreak !== -1) return lineStart.test(window.slice(lineBreak + 1)) || afterSentence.test(window);
  return index <= 12 && lineStart.test(window) || afterSentence.test(window);
}

var open2 = "";
var close = "";
var digitBase = 57360;
var placeholderCharacter = /[-]/;
var placeholderPattern = /([-]+)/g;
var indexEncode = (index) => String(index).split("").map((digit) => String.fromCharCode(digitBase + Number(digit))).join("");
var indexDecode = (encoded) => Number(
  encoded.split("").map((char) => String(char.charCodeAt(0) - digitBase)).join("")
);
function aaakSpansMask(text) {
  if (placeholderCharacter.test(text)) return null;
  const code = aaakCodeRangesFind(text);
  const quotes = aaakQuoteRangesFind(text, code);
  const lines = aaakLineRangesFind(text, [...code, ...quotes]);
  const spans = [];
  const verbatim = [];
  let masked = "";
  let cursor = 0;
  for (const range of rangesMerge([...code, ...quotes, ...lines, ...aaakTokenRangesFind(text)])) {
    masked += text.slice(cursor, range.start) + open2 + indexEncode(spans.length) + close;
    spans.push(text.slice(range.start, range.end));
    verbatim.push(range.verbatim);
    cursor = range.end;
  }
  masked += text.slice(cursor);
  const restore = (edited) => {
    const seen = spans.map(() => false);
    let intact = true;
    const restored = edited.replace(placeholderPattern, (_match, encoded) => {
      const index = indexDecode(encoded);
      if (seen[index] !== false) intact = false;
      seen[index] = true;
      return spans[index] ?? "";
    });
    return intact && seen.every(Boolean) && !placeholderCharacter.test(restored) ? restored : null;
  };
  const reveal = (edited) => edited.replace(placeholderPattern, (whole, encoded) => {
    const index = indexDecode(encoded);
    return verbatim[index] === false ? spans[index] ?? whole : whole;
  });
  return { masked, restore, reveal };
}
function rangesMerge(ranges) {
  const merged = [];
  for (const range of ranges.toSorted((a, b) => a.start - b.start || b.end - a.end)) {
    const last = merged.at(-1);
    if (last !== void 0 && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
      last.verbatim ||= range.verbatim;
    } else if (range.end > range.start) {
      merged.push({ ...range });
    }
  }
  return merged;
}

function aaakTokensCount(text) {
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  return words.length === 0 ? 0 : Math.max(1, Math.floor(words.length * 1.3));
}

var importance = new RegExp(`\\b(?:${importanceSignals.join("|")})\\b`, "i");
var technicalRelation = /\b(?:redis|tls|ssl|http|https|tcp|udp|port|host|endpoint|socket|bind|listen|connect)\b/i;
var placeholdersOnly = /^\s*(?:[-]+\s*)+$/;
function aaakCompact(text) {
  const tokensBefore = aaakTokensCount(text);
  const unchanged = { text, rulesVersion: aaakRulesVersion, tokensBefore, tokensAfter: tokensBefore };
  if (text.split(/\s+/).filter(Boolean).length < aaakMinWords) return unchanged;
  const mask = aaakSpansMask(text);
  if (mask === null) return unchanged;
  const collapsed = aaakBulletsCollapse(proseLinesRewrite(mask.masked.split("\n"), mask.reveal));
  const marked = collapsed.lines.map((line, index) => collapsed.marked[index] === true ? importanceMarkAdd(line) : line);
  const codes = aaakCodesDiscover(marked, collapsed.frozen, text);
  const { lines, legend } = aaakCodesApply(marked, collapsed.frozen, codes);
  const body = lines.join("\n").trim();
  const compact = mask.restore(legend === "" ? body : `CODES: ${legend}
${body}`);
  if (compact === null || compact.length >= text.length) return unchanged;
  const tokensAfter = aaakTokensCount(compact);
  if (tokensAfter > tokensBefore) return unchanged;
  return { text: compact, rulesVersion: aaakRulesVersion, tokensBefore, tokensAfter };
}
function proseLinesRewrite(lines, reveal) {
  const out = { lines: [], frozen: [], marked: [] };
  const push = (line, frozen, marked) => {
    out.lines.push(line);
    out.frozen.push(frozen);
    out.marked.push(marked);
  };
  let blankSkip = false;
  for (const line of lines) {
    if (line.trim() === "") {
      if (!blankSkip) push("", false, false);
      blankSkip = false;
    } else if (placeholdersOnly.test(line)) {
      push(line, true, false);
      blankSkip = false;
    } else {
      const cleaned = aaakNoiseRemove(line);
      if (cleaned === "") {
        blankSkip = (out.lines.at(-1) ?? "") === "";
        continue;
      }
      blankSkip = false;
      const shown = reveal(cleaned);
      push(aaakLineDensify(cleaned, technicalRelation.test(shown)), false, importance.test(shown));
    }
  }
  return out;
}
function importanceMarkAdd(line) {
  if (/^\s*(?:[-*+]\s+)?\*\*\*/.test(line)) return line;
  return line.replace(/^(\s*(?:[-*+]\s+)?)/, "$1*** ");
}

var fillers = new Set(
  "a an the and or but so to of in on at by for from with through via into as is are was were be been being it its this that these those them they their there here we our us you your he she his her i me my rule decision fix fact preference how-to howto also now from then than which who what when where why do does did done has have had use uses used using".split(" ")
);
var coverMin = 0.8;
function wordsOf(text) {
  const words = [];
  for (const sentence of text.split(/(?<=[.;:!?])\s+/)) {
    const raw = sentence.split(/[^\p{L}\p{N}_<>*.:/#@-]+/u).map((word) => word.replace(/^[.:/-]+|[.:/-]+$/g, "")).filter((word) => word !== "");
    raw.forEach((original, index) => {
      const lower = original.toLowerCase();
      if (fillers.has(lower)) return;
      const word = new RegExp("^\\p{L}{4,}$", "u").test(lower) ? lower.replace(/(?:ing|ed|es|s|e)$/, "") : lower;
      words.push({ word, named: !new RegExp("^\\p{L}+$", "u").test(original) || index > 0 && new RegExp("^\\p{Lu}", "u").test(original) });
    });
  }
  return words;
}
var namedOrder = (words, keep) => [...new Set(words.filter((each) => each.named && keep.has(each.word)).map((each) => each.word))];
function entryRepeated(entry, earlier) {
  const words = wordsOf(`${entry.title}. ${entry.content}`);
  const own = new Set(words.map((each) => each.word));
  if (own.size === 0) return false;
  return earlier.some((made) => {
    const madeWords = wordsOf(`${made.title}. ${made.content}`);
    const known = new Set(madeWords.map((each) => each.word));
    if (![...own].every((word) => known.has(word)) || own.size < coverMin * known.size) return false;
    return namedOrder(words, known).join("\0") === namedOrder(madeWords, own).join("\0");
  });
}

var passageWordsMin = 16;
var wordsOf2 = (text) => text.toLowerCase().split(/\s+/u).map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter((word) => word !== "");
function passageCheck(sources) {
  const runs = /* @__PURE__ */ new Set();
  for (const source of sources) {
    const words = wordsOf2(source);
    for (let start = 0; start + passageWordsMin <= words.length; start += 1) runs.add(words.slice(start, start + passageWordsMin).join(" "));
  }
  return (text) => {
    const words = wordsOf2(text);
    for (let start = 0; start + passageWordsMin <= words.length; start += 1) if (runs.has(words.slice(start, start + passageWordsMin).join(" "))) return true;
    return false;
  };
}

var keeperPatterns = [
  /`[^`\n]+`/g,
  /\bhttps?:\/\/[^\s<>"')\]]*[^\s<>"')\].,;:!?]/g,
  /"[^"\n]+"/g,
  /(?<![\w.])(?:~|\.{1,2})?\/[\w.\-/@]+/g,
  /[$€£#]?[\w.:/+-]*\d[\w.:/+%-]*(?<![.:,-])/g,
  /\b\w*_\w*\b|\b\w+\.\w+\b|\b[a-z]+[A-Z]\w*\b|\b[A-Z]{2,}\w*\b/g,
  /(?<![.!?]\s|^)(?<=\s)[A-Z][\w'-]*/g
];
var sentenceStartPattern = /(?:^|[.!?]\s+)([A-Z][\w'-]*)/g;
var openers = /* @__PURE__ */ new Set(["thanks", "thank", "please", "ok", "okay", "yes", "yeah", "no", "hi", "hello", "hey", "sure", "great", "cool", "nice", "perfect", "awesome", "alright", "right", "well", "actually", "also", "maybe", "let's", "lets", "now", "then", "good", "can", "could", "would", "should", "will", "i'm", "i'd", "i'll", "i've"]);
var lengthRatioMax = 1.5;
var lengthRatioMin = 0.15;
function rewriteCheck(originalText, rewriteText) {
  const original = plain(originalText);
  const rewrite = plain(rewriteText);
  const rewriteLower = rewrite.toLowerCase();
  if (keepersOf(original).some((keeper) => !tokenIn(rewrite, keeper))) return "lost";
  if (namesOpening(original).some((name) => !rewriteLower.includes(name.toLowerCase()))) return "lost";
  const originalLower = original.toLowerCase();
  if (keepersOf(rewrite).some((keeper) => !tokenIn(originalLower, keeper.toLowerCase()))) return "added";
  if (namesOpening(rewrite).some((name) => !originalLower.includes(name.toLowerCase()))) return "added";
  if (negationsOf(rewrite) !== negationsOf(original)) return "negation";
  if (rewrite.trim() === "" && aaakNoiseRemove(original).trim() !== "") return "length";
  if (rewrite.length > original.length * lengthRatioMax + 20) return "length";
  if (original.trim().length > 40 && rewrite.trim().length < original.trim().length * lengthRatioMin) return "length";
  return void 0;
}
var plain = (text) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
function keepersOf(text) {
  const found = /* @__PURE__ */ new Set();
  for (const pattern of keeperPatterns) for (const match of text.matchAll(pattern)) found.add(match[0]);
  return [...found];
}
function namesOpening(text) {
  return [...text.matchAll(sentenceStartPattern)].map((match) => match[1] ?? "").filter((word) => word !== "" && !stopWords.has(word.toLowerCase()) && !openers.has(word.toLowerCase()) && word.length > 1);
}
function tokenIn(text, keeper) {
  const escaped = keeper.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const before = /^\w/.test(keeper) ? "(?<!\\w)" : "";
  const after = /\w$/.test(keeper) ? "(?!\\w)" : "";
  return new RegExp(`${before}${escaped}${after}`).test(text);
}
function negationsOf(text) {
  return text.match(negationPattern)?.length ?? 0;
}

var kinds = ["decision", "rule", "fix", "preference", "howto", "fact"];
function extractionOf(answer) {
  const value = typeof answer === "object" && answer !== null ? answer : {};
  const entries = Array.isArray(value.entries) ? value.entries : void 0;
  const valid = typeof value.sessionNote === "string" && entries !== void 0 && entries.every((entry) => {
    const { kind, title, content } = typeof entry === "object" && entry !== null ? entry : {};
    return kinds.includes(kind) && typeof title === "string" && title.trim() !== "" && typeof content === "string" && content.trim() !== "";
  });
  if (!valid) throw new CatalogingError("extract_answer", false);
  return value;
}

async function batchProcess(spooled, state, runs) {
  const usage = [];
  const lines = spooled.map((line) => line.text.length > lineCharsMax ? { ...line, text: `${line.text.slice(0, lineCharsMax)} [cut]` } : line);
  const members = lines.flatMap((line, ordinal) => line.kind === "member" ? [{ ordinal, text: line.text }] : []);
  const rewritten = /* @__PURE__ */ new Map();
  let pending = members;
  for (let round = 0; round < 2 && pending.length > 0; round += 1) {
    const answer = await runs.processing(rewritePrompt(pending), rewriteSchema);
    usage.push(answer.usage);
    const texts = new Map((answer.answer.messages ?? []).map((item) => [item.ordinal, String(item.text)]));
    pending = pending.filter(({ ordinal, text }) => {
      const rewrite = texts.get(ordinal);
      if (rewrite === void 0 || rewriteCheck(text, rewrite) !== void 0) return true;
      rewritten.set(ordinal, rewrite);
      return false;
    });
  }
  let tokensBefore = 0;
  let tokensAfter = 0;
  const batch = lines.map((line, ordinal) => {
    const text = line.kind === "member" ? rewritten.get(ordinal) ?? line.text : line.text;
    const compact = aaakCompact(text);
    tokensBefore += compact.tokensBefore;
    tokensAfter += compact.tokensAfter;
    return compact.text.trim() === "" ? "" : `${line.kind === "member" ? "Member" : "Agent"}: ${compact.text}`;
  }).filter((line) => line !== "").join("\n");
  const extracted = await runs.processing(extractPrompt(batch, state.note ?? "", state.made ?? []), extractSchema);
  usage.push(extracted.usage);
  const { sessionNote, entries } = extractionOf(extracted.answer);
  const written = lines.map((line) => line.text);
  const spoken = lines.map((line, ordinal) => line.kind === "member" ? rewritten.get(ordinal) ?? line.text : line.text);
  const compacted = batch.split("\n").map((line) => line.replace(/^(?:Member|Agent): /, ""));
  const copied = passageCheck([...written, ...spoken, ...compacted, written.join("\n"), spoken.join("\n"), compacted.join("\n"), batch]);
  const own = entries.filter((entry) => !copied(entry.title) && !copied(entry.content));
  const noteCopied = copied(sessionNote);
  const made = [];
  for (const entry of own) {
    const kept = { title: `${kindLabels[entry.kind]}: ${secretsMask(entry.title).slice(0, 120)}`, content: secretsMask(entry.content) };
    if (!entryRepeated(kept, [...state.made ?? [], ...made])) made.push(kept);
  }
  const source = entrySource(state);
  const tag = `${state.sessionId.slice(0, 8)}.${state.stamp}-${state.batches + 1}`;
  const outbox = made.map((entry, index) => ({ name: `${entry.title} (${state.project} ${tag}${letter(index)})`, content: entry.content, source, host: state.host, attempts: 0 }));
  const note = noteCopied ? state.note ?? "" : secretsMask(sessionNote);
  const ledger = made.map((entry) => ({ title: entry.title, content: entry.content.slice(0, madeKept.contentChars) }));
  return {
    entries: outbox,
    note,
    checkFlags: pending.length,
    copied: entries.length - own.length + (noteCopied ? 1 : 0),
    repeated: own.length - made.length,
    made: ledger,
    tokensBefore,
    tokensAfter,
    usage
  };
}
var kindLabels = { decision: "Decision", rule: "Rule", fix: "Fix", preference: "Preference", howto: "How-to", fact: "Fact" };
var letter = (index) => index < 26 ? String.fromCharCode(97 + index) : String(index + 1);

async function partWork(paths, env, partPath, state) {
  const resultPath = `${partPath}.result`;
  const lines = linesOf(await readFile12(partPath, "utf8"));
  let result = await jsonRead(resultPath, void 0);
  if (result === void 0) {
    result = await batchProcess(lines, state, await hostRunsFor(state.host, paths, env));
    await jsonWrite(resultPath, result);
  }
  for (const entry of result.entries) await outboxAdd(paths.outbox, entry);
  return { ...result, lines: lines.length };
}
function linesOf(text) {
  return text.split("\n").flatMap((line) => {
    try {
      const parsed = JSON.parse(line);
      return (parsed.kind === "member" || parsed.kind === "answer") && typeof parsed.text === "string" ? [{ kind: parsed.kind, text: parsed.text }] : [];
    } catch {
      return [];
    }
  });
}

async function sessionsWork(paths, env, attempted, deadline) {
  const ids = await readdir9(paths.sessions).catch(() => []);
  const version = await pluginVersionOf(dirname13(dirname13(process.argv[1] ?? "")));
  const userHooksOn = await codexUserHooksListed(paths);
  let processed = 0;
  for (const id of ids.toSorted()) {
    const dir = join27(paths.sessions, id);
    const state = await jsonRead(join27(dir, "state.json"), void 0);
    if (state === void 0) continue;
    const endedMark = join27(dir, "ended");
    let ended = await stat8(endedMark).then(() => true).catch(() => false);
    if (!ended && await sessionGone(dir, state, version, userHooksOn)) {
      await writeFile11(endedMark, "");
      ended = await sessionGone(dir, state, version, userHooksOn);
      if (!ended) await rm10(endedMark, { force: true });
    }
    if (ended) await spoolCut(dir);
    processed += await partsWork(paths, env, dir, state, attempted, deadline);
    if (ended && !await partsPending(dir)) await sessionClose(paths, dir, state);
  }
  return processed;
}
async function partsPending(dir) {
  return (await readdir9(join27(dir, "parts")).catch(() => [])).some((part) => part.endsWith(".jsonl"));
}
async function sessionClose(paths, dir, state) {
  const stillEnded = await stat8(join27(dir, "ended")).then(() => true).catch(() => false);
  const spooling = await stat8(join27(dir, "spool.jsonl")).then((info) => info.size > 0).catch(() => false);
  if (!stillEnded || spooling || await partsPending(dir)) return;
  if ((state.note ?? "") !== "") {
    const day = state.day ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const name = `Session note: ${state.project} ${day} (${state.sessionId.slice(0, 8)}.${state.stamp})`;
    await outboxAdd(paths.outbox, { name, content: state.note ?? "", source: entrySource(state), host: state.host, attempts: 0 });
  }
  await rm10(join27(dir, "state.json"), { force: true });
  await rm10(join27(dir, "ended"), { force: true });
  await rm10(join27(dir, "host.pid"), { force: true });
  await rm10(join27(dir, "version"), { force: true });
  await rm10(join27(dir, "turns"), { recursive: true, force: true });
  await rm10(join27(dir, "user-hooks"), { force: true });
  for (const left of await readdir9(join27(dir, "parts")).catch(() => [])) if (!left.endsWith(".jsonl")) await rm10(join27(dir, "parts", left), { force: true });
  await rmdir(join27(dir, "parts")).catch(() => void 0);
  await rmdir(dir).catch(() => void 0);
}
async function partsWork(paths, env, dir, state, attempted, deadline) {
  const partsDir = join27(dir, "parts");
  const parts = (await readdir9(partsDir).catch(() => [])).filter((part) => part.endsWith(".jsonl")).toSorted();
  let processed = 0;
  for (const part of parts) {
    const partPath = join27(partsDir, part);
    if (attempted.has(partPath) || Date.now() >= deadline) break;
    attempted.add(partPath);
    if (Date.now() - Number(part.split("-")[0]) > partKeepMs) {
      await partFailed(paths, dir, state, partPath, { code: "part_expired", transient: false }, true);
      continue;
    }
    const started = Date.now();
    let result;
    try {
      result = await partWork(paths, env, partPath, state);
      const made = [...state.made ?? [], ...result.made ?? []].slice(-madeKept.entries);
      Object.assign(state, { note: result.note, batches: state.batches + 1, failures: 0, made });
      await jsonWrite(join27(dir, "state.json"), state);
      await partRemove(partPath);
    } catch (error) {
      await partFailed(paths, dir, state, partPath, failureOf(error));
      break;
    }
    processed += 1;
    await batchRecord(paths, state, result, Date.now() - started).catch(() => void 0);
  }
  return processed;
}
async function batchRecord(paths, state, result, ms) {
  await statsUpdate(paths, (stats) => {
    stats.checkFlags += result.checkFlags;
  });
  const usage = result.usage.reduce((sum, run) => ({ input: sum.input + (run.inputTokens ?? 0), output: sum.output + (run.outputTokens ?? 0), cost: sum.cost + (run.costUsd ?? 0) }), { input: 0, output: 0, cost: 0 });
  await logWrite(paths.log, {
    event: "batch",
    host: state.host,
    session: state.sessionId.slice(0, 8),
    lines: result.lines,
    entries: result.entries.length,
    checkFlags: result.checkFlags,
    copied: result.copied,
    repeated: result.repeated,
    aaakTokensBefore: result.tokensBefore,
    aaakTokensAfter: result.tokensAfter,
    runs: result.usage.length,
    inputTokens: usage.input,
    outputTokens: usage.output,
    costUsd: usage.cost,
    ms
  });
}
async function partFailed(paths, dir, state, partPath, failure, giveUp = false) {
  if (!failure.transient) state.failures = (state.failures ?? 0) + 1;
  const givenUp = giveUp || state.failures >= filingAttemptsMax;
  if (givenUp) {
    await partRemove(partPath);
    state.failures = 0;
  }
  await jsonWrite(join27(dir, "state.json"), state);
  await statsUpdate(paths, (stats) => {
    stats.lastFailure = { at: (/* @__PURE__ */ new Date()).toISOString(), step: "batch", code: failure.code };
    if (givenUp) stats.givenUp += 1;
  });
  await logWrite(paths.log, { event: givenUp ? "batch_given_up" : "batch_failed", host: state.host, session: state.sessionId.slice(0, 8), code: failure.code, transient: failure.transient });
}
async function partRemove(partPath) {
  await rm10(partPath, { force: true });
  await rm10(`${partPath}.result`, { force: true });
}
var userHooksSlackMs = 6e4;
async function sessionGone(dir, state, version, userHooksOn) {
  const sessionVersion = await readFile13(join27(dir, "version"), "utf8").catch(() => "0.0.0") || version;
  const mtimeOf = (file) => stat8(join27(dir, file)).then((info) => info.mtimeMs, () => 0);
  const userMark = await mtimeOf("user-hooks");
  const viaUser = userHooksOn && userMark > 0 && userMark >= await mtimeOf("version") - userHooksSlackMs;
  if (state.host === "codex" && !viaUser && versionOlder(sessionVersion, version)) return true;
  const hostPid = Number(await readFile13(join27(dir, "host.pid"), "utf8").catch(() => ""));
  if (Number.isInteger(hostPid) && hostPid > 0) {
    try {
      process.kill(hostPid, 0);
    } catch (error) {
      if (error.code === "ESRCH") return true;
    }
  }
  const newestPart = (await readdir9(join27(dir, "parts")).catch(() => [])).filter((part) => part.endsWith(".jsonl")).toSorted().at(-1);
  const cutAt = newestPart === void 0 ? void 0 : Number(newestPart.split("-")[0]);
  const touched = await stat8(join27(dir, "spool.jsonl")).then((info) => info.mtimeMs).catch(async () => cutAt !== void 0 && Number.isFinite(cutAt) ? cutAt : await stat8(join27(dir, "state.json")).then((info) => info.mtimeMs).catch(() => 0));
  return Date.now() - touched > sessionIdleMs;
}

var roundsMax = 20;
async function workerRun(paths, env) {
  const attempted = /* @__PURE__ */ new Set();
  const tried = /* @__PURE__ */ new Set();
  const deadline = Date.now() + workerDeadlineMs;
  for (let pass = 0; pass < 2; pass += 1) {
    const release = await lockTake(paths.lock);
    if (release === void 0) {
      const due = new Date(Date.now() - catchUpIntervalMs + catchUpBusyMs);
      await utimes(paths.kick, due, due).catch(() => void 0);
      return;
    }
    try {
      await runFoldersSweep(tmpdir2());
      for (let round = 0; round < roundsMax && Date.now() < deadline; round += 1) {
        const processed = await sessionsWork(paths, env, attempted, deadline);
        await outboxFile(paths, env, tried, deadline);
        if (processed === 0) break;
      }
      if (pass === 0) await codexPluginHooksSwitch(paths, env).catch((error) => logWrite(paths.log, { event: "hooks_switch_failed", code: failureOf(error).code }));
    } finally {
      await release();
    }
    if (Date.now() >= deadline || !await workWaiting(paths, attempted)) return;
  }
}
async function workWaiting(paths, attempted) {
  for (const id of await readdir10(paths.sessions).catch(() => [])) {
    const partsDir = join28(paths.sessions, id, "parts");
    const parts = await readdir10(partsDir).catch(() => []);
    if (parts.some((part) => part.endsWith(".jsonl") && !attempted.has(join28(partsDir, part)))) return true;
    const ended = await stat9(join28(paths.sessions, id, "ended")).then(() => true).catch(() => false);
    if (ended && !parts.some((part) => part.endsWith(".jsonl"))) return true;
  }
  return false;
}

var hookEvents = ["start", "prompt", "stop", "end"];
async function stdinRead() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}
async function failureRecord(paths, step, error) {
  if (paths === void 0) return;
  const { code } = failureOf(error);
  try {
    await logWrite(paths.log, { event: `${step}_failed`, code });
    await statsUpdate(paths, (stats) => {
      stats.lastFailure = { at: (/* @__PURE__ */ new Date()).toISOString(), step, code };
    });
  } catch {
  }
}
async function main(args) {
  const [command, first, second] = args;
  const script = process.argv[1] ?? "";
  const paths = catalogingPaths(process.env);
  if (command === "hook") {
    if (!hookEvents.includes(first)) return;
    try {
      const raw = await stdinRead();
      if (first === "start" && second === "codex" && paths !== void 0) process.stdout.write(await sessionStartNotice(paths, script, raw, process.env).catch(() => ""));
      await hookHandle(first, second === "codex" ? "codex" : "claude", raw, script, process.env);
    } catch (error) {
      await failureRecord(paths, "hook", error);
    }
    return;
  }
  if (command === "run") {
    if (paths !== void 0) await workerRun(paths, process.env).catch((error) => failureRecord(paths, "worker", error));
    return;
  }
  if (command === "guard") {
    process.stdout.write(await guardRun(first ?? "", second === "codex" ? "codex" : "claude", await stdinRead()));
    return;
  }
  if (command === "status") {
    process.stdout.write(statusText(await statusOfMachine(paths), first === "--json"));
    return;
  }
  process.stdout.write("Usage: cataloging.mjs hook <start|prompt|stop|end> <claude|codex> | run | status [--json] | guard <run folder> <claude|codex>\n");
}
await main(process.argv.slice(2));
