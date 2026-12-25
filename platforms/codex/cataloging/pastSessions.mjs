// Teamlib Cataloging, generated: do not edit. Licence notices: ./MEMPALACE-LICENSE.

import { existsSync } from "node:fs";
import { dirname as dirname5, join as join20 } from "node:path";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

import { readdir } from "node:fs/promises";
import { join as join2 } from "node:path";

import { readFile } from "node:fs/promises";
async function jsonRead(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return fallback;
  }
}

import { join } from "node:path";
function seedFilesOf({ seeding }) {
  return {
    runs: join(seeding, "runs"),
    progress: join(seeding, "progress"),
    lock: join(seeding, "run.lock"),
    summary: join(seeding, "summary.json")
  };
}

async function runRead(places, userId) {
  const { runs } = seedFilesOf(places);
  const names = userId === void 0 ? (await readdir(runs).catch(() => [])).filter((name) => name.endsWith(".json")) : [`${userId}.json`];
  const all = await Promise.all(names.map((name) => jsonRead(join2(runs, name), void 0)));
  const run = all.filter((each) => each !== void 0).toSorted((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  if (!run) return void 0;
  const { runId } = await jsonRead(join2(runs, `${run.userId}.stop`), {});
  return runId === run.runId && run.state !== "done" ? { ...run, state: "stopped", reason: "member" } : run;
}

import { randomUUID as randomUUID2 } from "node:crypto";
import { mkdir as mkdir3, rm as rm2 } from "node:fs/promises";
import { join as join6 } from "node:path";

var SeedingError = class extends Error {
  code;
  project;
  constructor(code, project) {
    super(code);
    this.code = code;
    if (project !== void 0) this.project = project;
  }
};

function fieldsOf(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new SeedingError("input_invalid");
  return value;
}

function idFieldOf(value) {
  if (typeof value !== "string" || !/^[\w-]{1,64}$/.test(value)) throw new SeedingError("input_invalid");
  return value;
}

function accountOf(value) {
  const { userId, orgId } = fieldsOf(value);
  return { userId: idFieldOf(userId), orgId: idFieldOf(orgId) };
}

import { join as join3 } from "node:path";
function seedingFilesOf({ seeding }, userId) {
  return { overview: join3(seeding, "overview.json"), choice: join3(seeding, "choices", `${userId}.json`), links: join3(seeding, "links", `${userId}.json`) };
}

async function choiceRead(userId, places) {
  const choice = await jsonRead(seedingFilesOf(places, userId).choice, void 0);
  return choice?.userId === userId ? choice : void 0;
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

import { join as join4 } from "node:path";
function offerFileOf({ seeding }) {
  return join4(seeding, "offer.json");
}

async function offerAnswer(places, state) {
  await jsonWrite(offerFileOf(places), { state });
}

import { mkdir as mkdir2, readFile as readFile2, rename as rename2, rm, stat, writeFile as writeFile2 } from "node:fs/promises";
import { join as join5 } from "node:path";

var libraryRetryMs = 6 * 60 * 6e4;
var libraryPlaceRetryMs = 10 * 6e4;
var dataFolderName = "cataloging";
var logBytesMax = 512 * 1024;
var processingTimeoutMs = 10 * 6e4;
var filingTimeoutMs = 5 * 6e4;
var sessionIdleMs = 6 * 60 * 6e4;
var catchUpIntervalMs = 10 * 6e4;
var partKeepMs = 7 * 24 * 60 * 6e4;
var workerDeadlineMs = 2 * 60 * 6e4;
var runOutputBytesMax = 32 * 1024 * 1024;
var lockStaleMs = 6 * 60 * 6e4;
var lockPidlessMs = 6e4;
var secretMask = "[secret removed]";
var projectUnnamed = "project";
var emailMask = "[email removed]";
var contentDefaults = [
  { id: "customers", saved: true, words: "a customer's name, its contacts' names and work roles, its needs, preferences, complaints and what was agreed with it, and who in the team owns or works on what" },
  { id: "publishedPrices", saved: true, words: "the prices the company publishes" },
  { id: "customerPrices", saved: true, words: "the prices, rates and discounts agreed with a customer, with the amounts" },
  { id: "projectBudgets", saved: true, words: "a project's budget, with the amount" },
  { id: "customerWorkEmails", saved: true, words: "the work e-mail addresses of a customer's contacts" },
  { id: "cardNumbers", saved: false, words: "card or bank account numbers" },
  { id: "personalData", saved: false, words: "sensitive personal data, such as a government ID, health, a home address, a personal phone number, a private e-mail address or a date of birth" },
  { id: "companyFinancials", saved: false, words: "the company's own money figures that are not public, such as revenue, costs, margins, the company's budget, forecasts and projections" },
  { id: "employeeMatters", saved: false, words: "employee matters, such as pay, reviews, HR cases or a colleague's private life" },
  { id: "confidential", saved: false, words: "anything said to be private or confidential" }
];
var contentSaved = (id) => contentDefaults.some((category) => category.id === id && category.saved);
var freeMailDomainPattern = new RegExp(
  `^(?:${[
    // Free mail brands, with any country ending.
    `(?:${[
      "gmail|googlemail|yahoo|ymail|rocketmail|hotmail|outlook|live|msn|icloud|aol|proton|protonmail|gmx|yandex|zoho",
      "zohomail|tutanota|tuta|fastmail|posteo|hushmail|runbox|rambler|seznam|onet|interia|libero|virgilio|tiscali|naver",
      "hanmail|rediffmail|qq|163|126|yeah|139|sina|sohu|foxmail|aliyun"
    ].join("|")})\\.[a-z]{2,3}(?:\\.[a-z]{2})?`,
    // Free mail on a common word, and internet providers' mail: the domains members use.
    [
      "me\\.com|mac\\.com|aim\\.com|mail\\.(?:com|ru)|email\\.com|hey\\.com|mailbox\\.org|web\\.de|list\\.ru|bk\\.ru",
      "inbox\\.(?:ru|lv)|ukr\\.net|wp\\.pl|o2\\.pl|daum\\.net|alice\\.it|tin\\.it|free\\.fr|pm\\.me",
      "att\\.net|sbcglobal\\.net|bellsouth\\.net|verizon\\.net|comcast\\.net|cox\\.net|charter\\.net|earthlink\\.net",
      "optonline\\.net|juno\\.com|netzero\\.(?:com|net)|frontiernet\\.net|centurylink\\.net|windstream\\.net",
      "roadrunner\\.com|mindspring\\.com|t-online\\.de|arcor\\.de|freenet\\.de|orange\\.fr|wanadoo\\.fr|laposte\\.net",
      "sfr\\.fr|btinternet\\.com|btopenworld\\.com|sky\\.com|virginmedia\\.com|ntlworld\\.com|talktalk\\.net",
      "blueyonder\\.co\\.uk|bigpond\\.(?:com|net\\.au)|optusnet\\.com\\.au|xtra\\.co\\.nz|shaw\\.ca|sympatico\\.ca"
    ].join("|"),
    // Address relays, which forward to a private address, also on a member's own subdomain.
    `(?:[^.]+\\.)*(?:${[
      "privaterelay\\.appleid\\.com|duck\\.com|mozmail\\.com|simplelogin\\.(?:com|co|fr|io)|slmail\\.me",
      "anonaddy\\.(?:com|me)|addy\\.io|aleeas\\.com|passmail\\.(?:com|net)"
    ].join("|")})`
  ].join("|")})$`,
  "i"
);
var ibanLengths = Object.fromEntries(
  [
    "AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BI27 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DJ27 DK18 DO28 EE20 EG29 ES24 FI18 FK18 FO18 FR27 GB22 GE22 GI23",
    "GL18 GR27 GT28 HN28 HR21 HU28 IE22 IL23 IQ23 IS26 IT27 JO30 KW30 KZ20 LB28 LC32 LI21 LT20 LU20 LV21 LY25 MC27 MD24 ME22 MK19 MN20 MR27 MT31 MU30 NI28",
    "NL18 NO15 OM23 PK24 PL28 PS29 PT25 QA29 RO24 RS22 RU33 SA24 SC31 SD18 SE24 SI19 SK24 SM27 SO23 ST25 SV28 TL23 TN24 TR26 UA29 VA22 VG24 XK20 YE30"
  ].join(" ").split(" ").map((code) => [code.slice(0, 2), Number(code.slice(2))])
);
var claudeModels = { processing: "sonnet", filing: "haiku" };
var codexModel = { name: "gpt-6-luna", effort: "high" };
var codexModelRetryMs = 24 * 60 * 6e4;
var modelNames = {
  sonnet: "Claude Sonnet",
  haiku: "Claude Haiku",
  "gpt-6-luna": "GPT-6 Luna"
};
var sessionStartMatcher = "startup|resume|clear|compact";
var dialogTools = ["AskUserQuestion", "request_user_input"];
var catalogingHooks = [
  { event: "SessionStart", name: "start", matcher: sessionStartMatcher, timeout: 5, required: true },
  { event: "UserPromptSubmit", name: "prompt", matcher: void 0, timeout: 5, required: true },
  { event: "PostToolUse", name: "question", matcher: dialogTools.join("|"), timeout: 5, required: false },
  { event: "Stop", name: "stop", matcher: void 0, timeout: 10, required: true },
  { event: "SessionEnd", name: "end", matcher: void 0, timeout: 3, required: true }
];

async function lockTake(lock, staleMs = lockStaleMs) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await mkdir2(lock, { mode: 448 });
      await writeFile2(join5(lock, "pid"), String(process.pid));
      return async () => {
        if (await pidOf(lock) === String(process.pid)) await rm(lock, { recursive: true, force: true });
      };
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const holder = await pidOf(lock);
      if (!await lockDead({ lock, holder, staleMs })) return void 0;
      const away = `${lock}.dead-${process.pid}`;
      try {
        await rename2(lock, away);
      } catch {
        return void 0;
      }
      if (await pidOf(away) !== holder) {
        await rename2(away, lock).catch(() => void 0);
        return void 0;
      }
      await rm(away, { recursive: true, force: true });
    }
  }
  return void 0;
}
var pidOf = (lock) => readFile2(join5(lock, "pid"), "utf8").catch(() => "");
async function lockDead({ lock, holder, staleMs }) {
  const age = Date.now() - await stat(lock).then((info) => info.mtimeMs).catch(() => Date.now());
  if (age > staleMs) return true;
  const pid = Number(holder === "" ? "NaN" : holder);
  if (!Number.isInteger(pid)) return age > lockPidlessMs;
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error.code !== "EPERM";
  }
}

import { createHash } from "node:crypto";
function sessionNameOf({ tool, id }) {
  return `${tool}-${createHash("sha256").update(id).digest("hex").slice(0, 32)}`;
}

async function sessionsRead(userId, places) {
  const run = await runRead(places, userId);
  return /* @__PURE__ */ new Set([...run?.readBefore ?? [], ...(run?.sessions ?? []).filter(({ state }) => state === "read").map(sessionNameOf)]);
}

var startLockStaleMs = 6e4;
async function runStart(given, places, now = /* @__PURE__ */ new Date()) {
  const { userId } = accountOf(fieldsOf(given).account);
  await mkdir3(places.seeding, { recursive: true, mode: 448 });
  const release = await lockTake(join6(places.seeding, "start.lock"), startLockStaleMs);
  if (!release) throw new SeedingError("start_busy");
  try {
    const started = await runWrite(userId, places, now);
    await offerAnswer(places, "accepted");
    return started;
  } finally {
    await release();
  }
}
async function runWrite(userId, places, now) {
  const going = await runRead(places);
  if (going?.state === "running" || going?.state === "paused") throw new SeedingError("already_running");
  const choice = await choiceRead(userId, places);
  if (!choice) throw new SeedingError("choice_missing");
  const projects = projectsOf(choice);
  if (!choice.ready || projects.length < choice.projects.length) throw new SeedingError("libraries_missing");
  const readBefore = await sessionsRead(userId, places);
  const sessions = choice.projects.flatMap(({ key, sessions: own }) => own.map((session) => ({ ...session, projectKey: key, state: "waiting", entries: 0 }))).filter((session) => !readBefore.has(sessionNameOf(session))).toSorted((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  const { runs } = seedFilesOf(places);
  const last = await runRead(places, userId);
  const heldBack = heldBackOf(last, choice);
  const stopForget = async (written) => {
    const stop = join6(runs, `${userId}.stop`);
    if ((await jsonRead(stop, {})).runId !== written) await rm2(stop, { force: true });
  };
  const newest = (all) => all.toSorted((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  if (last?.reason === "member") {
    const kept = keptAfterStop(last, projects);
    const run2 = { ...last, runId: randomUUID2(), state: "running", waitUntil: {}, projects, sessions: newest([...sessions, ...kept]), readBefore: [...readBefore], heldBack };
    delete run2.reason;
    await jsonWrite(join6(runs, `${userId}.json`), run2);
    await stopForget(run2.runId);
    return { sessions: sessions.length, ...kept.length === 0 ? {} : { read: kept.length } };
  }
  if (sessions.length === 0) {
    if (last) await jsonWrite(join6(runs, `${userId}.json`), { ...last, heldBack, sessions: last.sessions.filter(({ state }) => state !== "waiting") });
    await stopForget(last?.runId);
    return { sessions: 0 };
  }
  const run = { runId: randomUUID2(), userId, startedAt: now.toISOString(), state: "running", waitUntil: {}, projects, sessions, readBefore: [...readBefore], heldBack };
  await jsonWrite(join6(runs, `${userId}.json`), run);
  await stopForget(run.runId);
  return { sessions: sessions.length };
}
function keptAfterStop(last, projects) {
  const libraryOf2 = (all, key) => all.find(({ projectKey }) => projectKey === key)?.library.id;
  return last.sessions.filter(({ state, projectKey }) => state === "read" && libraryOf2(projects, projectKey) !== void 0 && libraryOf2(projects, projectKey) === libraryOf2(last.projects, projectKey));
}
function heldBackOf(last, choice) {
  const chosen = new Set([...choice.projects, ...choice.skipped.filter(({ empty }) => empty === true)].map(({ key }) => key));
  const stopped = last?.reason === "member" ? last.projects.map(({ projectKey }) => projectKey) : [];
  return [.../* @__PURE__ */ new Set([...last?.heldBack ?? [], ...stopped])].filter((key) => !chosen.has(key));
}
function projectsOf({ projects }) {
  return projects.flatMap(({ key, name, library, organization, created = false }) => library.library === "existing" ? [{ projectKey: key, name, library: { id: library.id, name: library.name }, organizationId: organization.id, created }] : []);
}

import { join as join7 } from "node:path";
function catalogingPaths(env) {
  const data = env.CLAUDE_PLUGIN_DATA ?? env.PLUGIN_DATA;
  if (data === void 0 || data === "") return void 0;
  const root = join7(data, dataFolderName);
  return {
    root,
    sessions: join7(root, "sessions"),
    outbox: join7(root, "outbox"),
    setAside: join7(root, "set-aside"),
    keptTold: join7(root, "kept-told.json"),
    notSaved: join7(root, "not-saved"),
    saved: join7(root, "saved"),
    log: join7(root, "log.jsonl"),
    stats: join7(root, "stats.json"),
    lock: join7(root, "worker.lock"),
    hosts: join7(root, "hosts.json"),
    account: join7(root, "account.json"),
    runtime: join7(root, "runtime"),
    signedOut: join7(root, "signed-out.json"),
    codexModel: join7(root, "codex-model.json"),
    kick: join7(root, "worker.kick"),
    refused: join7(root, "worker.refused")
  };
}

var seedPauseMs = 30 * 6e4;
var seedUnreachableMs = [15e3, 6e4, 5 * 6e4, 15 * 6e4];
var pastSourceMark = "past-session";
var dashboardUrl = "https://app.teamlib.ai";

import { readdir as readdir2 } from "node:fs/promises";
import { join as join8 } from "node:path";
async function entriesRefused({ notSaved }) {
  const files = (await readdir2(notSaved).catch(() => [])).filter((file) => file.endsWith(".json"));
  const entries = await Promise.all(files.map((file) => jsonRead(join8(notSaved, file), void 0)));
  return entries.filter((entry) => entry !== void 0);
}

import { readdir as readdir3 } from "node:fs/promises";
import { join as join9 } from "node:path";
async function outboxRead(outbox) {
  const files = (await readdir3(outbox).catch(() => [])).filter((file) => file.endsWith(".json")).toSorted();
  const waiting = [];
  for (const file of files) {
    const entry = await jsonRead(join9(outbox, file), null);
    if (entryWhole(entry)) waiting.push({ file, entry });
  }
  return waiting;
}
var entryWhole = (entry) => [entry?.name, entry?.content, entry?.host].every((field) => typeof field === "string");

async function entriesWaiting({ catalogingData }, userId) {
  const boxes = await Promise.all(catalogingData.flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []).map(({ outbox }) => outboxRead(outbox)));
  return boxes.flat().map(({ entry }) => entry).filter(({ source, account }) => source.endsWith(`/${pastSourceMark}`) && account?.userId === userId);
}

import { rm as rm3 } from "node:fs/promises";
import { join as join10 } from "node:path";
function progressFiles(places, { userId }) {
  const folder = join10(seedFilesOf(places).progress, userId);
  const fileOf = (session) => join10(folder, `${sessionNameOf(session)}.json`);
  return {
    read: (session) => jsonRead(fileOf(session), void 0),
    write: (session, progress) => jsonWrite(fileOf(session), progress),
    remove: (session) => rm3(fileOf(session), { force: true }),
    clear: () => rm3(folder, { recursive: true, force: true })
  };
}

import { createHash as createHash2 } from "node:crypto";
function linkIdOf(key) {
  return createHash2("sha256").update(key).digest("hex").slice(0, 10);
}

function linksRead(userId, places) {
  return jsonRead(seedingFilesOf(places, userId).links, {});
}

async function accountsLast(dataFolders) {
  const all = await Promise.all([...new Set(dataFolders)].flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []).map(({ account }) => jsonRead(account, {})));
  return all.flatMap((seen) => Object.entries(seen)).toSorted(([, a], [, b]) => b.seenAt.localeCompare(a.seenAt)).map(([host, { userId, orgId }]) => ({ host, userId, orgId }));
}

async function librariesWaiting(dataFolders, userId) {
  const paths = [...new Set(dataFolders)].flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []);
  const waiting = (await Promise.all(paths.map(({ outbox }) => outboxRead(outbox)))).flat();
  return waiting.map(({ entry }) => entry).filter(({ account, libraryId, retryAt, termsAt }) => account?.userId === userId && libraryId !== void 0 && retryAt !== void 0 && termsAt === void 0);
}

async function projectsRemembered({ seeding, catalogingData, host }) {
  const person = (await accountsLast(catalogingData)).find((account) => account.host === host)?.userId;
  if (person === void 0) return { projects: [], outOfReach: { entries: 0 } };
  const links = await linksRead(person, { seeding });
  const waiting = await librariesWaiting(catalogingData, person);
  const oldest = waiting.map(({ madeAt }) => madeAt).filter((at) => at !== void 0).toSorted((a, b) => a - b)[0];
  return {
    projects: Object.entries(links).map(([key, { name, libraryName = null }]) => ({ project: linkIdOf(key), name, library: libraryName, waiting: waiting.filter(({ projectKey }) => projectKey === key).length })),
    outOfReach: { entries: waiting.length, ...oldest === void 0 ? {} : { since: new Date(oldest).toISOString() } }
  };
}

import { readdir as readdir4 } from "node:fs/promises";
import { join as join11 } from "node:path";
async function savedOfPerson(userId, dataFolders, { boundOnly = false } = {}) {
  const entries = [];
  for (const folder of dataFolders) {
    const paths = catalogingPaths({ CLAUDE_PLUGIN_DATA: folder });
    if (!paths) continue;
    for (const name of await readdir4(paths.saved).catch(() => [])) {
      if (!name.endsWith(".json")) continue;
      const list = await jsonRead(join11(paths.saved, name), {});
      if (list.account?.userId === userId) entries.push(...list.entries ?? []);
    }
    for (const { entry } of await outboxRead(paths.outbox)) {
      const { topic, name, content, account, libraryId } = entry;
      if (topic && (account === void 0 ? !boundOnly : account.userId === userId)) entries.push({ ...topic, name, content, ...libraryId === void 0 ? {} : { libraryId } });
    }
  }
  return entries;
}

async function summaryTold(places, runId) {
  const { summary } = seedFilesOf(places);
  const kept = await jsonRead(summary, {});
  if (kept.runId === runId && kept.told === false) await jsonWrite(summary, { runId, told: true });
}

async function runStatus(places) {
  const run = await runRead(places);
  const count = (state2) => run?.sessions.filter((session) => session.state === state2).length ?? 0;
  const sessions = { total: run?.sessions.length ?? 0, left: count("waiting"), read: count("read"), skipped: count("skipped"), failed: count("failed") };
  const remembered = await projectsRemembered(places);
  if (!run) return { state: "none", sessions, readSoFar: { sessions: 0, messages: 0 }, libraries: [], notSaved: [], emptyNew: [], notRead: [], ...remembered, dashboard: dashboardUrl };
  const ids = new Set(run.sessions.filter((session) => session.state !== "waiting").map(({ id }) => id));
  const dataPaths = places.catalogingData.flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []);
  const refused = (await Promise.all(dataPaths.map(entriesRefused))).flat().filter(({ userId, topic }) => userId === run.userId && ids.has(topic.sessionId));
  const libraries = librariesOf(run, await entriesWaiting(places, run.userId), refused);
  if (run.state === "done") await summaryTold(places, run.runId);
  const { state, reason } = run;
  return {
    state,
    ...reason === void 0 ? {} : { reason },
    sessions,
    readSoFar: await readSoFarOf(run, places),
    libraries,
    notSaved: notSavedOf(run, refused),
    emptyNew: state === "done" ? await emptyNewOf(run, places) : [],
    notRead: run.sessions.flatMap((session) => notReadOf(session, run)),
    ...remembered,
    dashboard: dashboardUrl
  };
}
async function readSoFarOf(run, places) {
  const files = progressFiles(places, run);
  const all = await Promise.all(run.sessions.map(async (session) => {
    if (session.state !== "waiting") return { ended: session.state === "read", messages: session.messages ?? 0 };
    const { ended = false, messages = 0 } = await files.read(session) ?? {};
    return { ended, messages };
  }));
  return { sessions: all.filter(({ ended }) => ended).length, messages: all.reduce((sum, { messages }) => sum + messages, 0) };
}
async function emptyNewOf({ userId, projects }, places) {
  const holding = new Set((await savedOfPerson(userId, places.catalogingData, { boundOnly: true })).flatMap(({ libraryId }) => libraryId ?? []));
  const created = new Map(projects.filter(({ created: made }) => made).map(({ library }) => [library.id, library.name]));
  return [...created].filter(([id]) => !holding.has(id)).map(([, name]) => name);
}
function librariesOf({ projects, sessions }, waiting, refused) {
  const libraries = new Map(projects.map(({ library }) => [library.id, library]));
  return [...libraries.values()].map((library) => {
    const keys = new Set(projects.filter((project) => project.library.id === library.id).map(({ projectKey }) => projectKey));
    const own = sessions.filter(({ projectKey }) => keys.has(projectKey));
    const given = own.reduce((sum, { entries }) => sum + entries, 0);
    const left = waiting.filter(({ topic }) => topic !== void 0 && keys.has(topic.projectKey));
    const leftOwn = left.filter(({ topic }) => own.some(({ id, state }) => id === topic?.sessionId && state !== "waiting"));
    const failed = refused.filter(({ topic }) => keys.has(topic.projectKey)).length;
    return { ...library, saved: given - leftOwn.length - failed, waiting: left.length, failed };
  });
}
function notSavedOf({ projects }, refused) {
  return projects.flatMap(({ projectKey, name }) => ["refused", "unconfirmed"].flatMap((reason) => {
    const entries = refused.filter((entry) => entry.reason === reason && entry.topic.projectKey === projectKey).length;
    return entries === 0 ? [] : [{ project: name, reason, entries }];
  }));
}
function notReadOf({ state, problem, projectKey, lastActivityAt }, { projects }) {
  if (state !== "skipped" && state !== "failed") return [];
  const project = projects.find((each) => each.projectKey === projectKey)?.name ?? "";
  return [{ project, day: lastActivityAt.slice(0, 10), state, ...problem === void 0 ? {} : { problem } }];
}

import { join as join12 } from "node:path";
async function runStop(places) {
  const run = await runRead(places);
  const going = run?.state === "running" || run?.state === "paused";
  if (run && going) await jsonWrite(join12(seedFilesOf(places).runs, `${run.userId}.stop`), { runId: run.runId });
  return { stopped: going, ...await runStatus(places) };
}

function choiceConfirmedOf({ days, projects, skipped }) {
  return {
    days,
    projects: projects.map(({ project, name, library, visibleTo, sessions }) => ({ project, name, sessions: sessions.length, library, visibleTo })),
    skipped: skipped.map(({ project, name }) => ({ project, name }))
  };
}

function textFieldOf(value) {
  if (typeof value !== "string" || value.trim() === "") throw new SeedingError("input_invalid");
  return value;
}

function answersOf(value) {
  if (!Array.isArray(value)) throw new SeedingError("input_invalid");
  const answers = value.map(answerOf);
  if (new Set(answers.map(({ project }) => project)).size < answers.length) throw new SeedingError("input_invalid");
  return answers;
}
function answerOf(value) {
  const { project: projectGiven, answer, libraryId, name } = fieldsOf(value);
  const project = idFieldOf(projectGiven);
  if (answer === "keep" || answer === "skip") return { project, answer };
  if (answer === "library") return { project, answer, libraryId: idFieldOf(libraryId) };
  if (answer === "new") return { project, answer, name: textFieldOf(name) };
  throw new SeedingError("input_invalid");
}

function choiceInputOf(value) {
  const { overviewId, account, includeUnsure = false, projects } = fieldsOf(value);
  if (typeof includeUnsure !== "boolean") throw new SeedingError("input_invalid");
  return { overviewId: idFieldOf(overviewId), account: accountOf(account), includeUnsure, projects: answersOf(projects) };
}

function audienceOf(organization, library) {
  if (library?.team?.visibility === "team") return { who: "team", name: library.team.name };
  return organization.kind === "private" ? { who: "only_you" } : { who: "organization", name: organization.name };
}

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
var ssnPatterns = [
  /\b(?!000|666|9)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g,
  /(?<=(?:\b(?:ssn|social security(?: number)?)\b|\bss#)[^\d\n]{0,20})(?!000|666|9)\d{3} ?(?!00)\d{2} ?(?!0000)\d{4}\b/gi
];
var cardGroupedPattern = /\b[2-6]\d{3}([ .\u00a0-])\d{4}\1\d{4}\1\d{1,7}(?:\1\d{1,3})?\b|\b3\d{3}([ .\u00a0-])\d{6}\2\d{4,5}\b/g;
var cardWholePattern = /\b[2-6]\d{12,18}\b/g;
var cardWordBefore = /(?:^|[^a-z])(?:card|cards|visa|master ?card|amex|american express|discover|diners|jcb|unionpay|credit|debit|cc|pan)(?![a-z])(?![^\n]*\d{13})[^\n]{0,30}$/i;
function cardGroupedMasked(number) {
  if (cardNumberIs(number)) return secretMask;
  const shorter = number.replace(/[ .\u00a0-]\d{1,3}$/, "");
  return shorter !== number && cardNumberIs(shorter) ? secretMask + number.slice(shorter.length) : number;
}
function cardNumberIs(number) {
  const digits = number.replace(/\D/g, "");
  const length = digits.length;
  const four = Number(digits.slice(0, 4));
  const networkFits = digits.startsWith("4") ? [13, 16, 19].includes(length) : /^5[1-5]/.test(digits) || four >= 2221 && four <= 2720 ? length === 16 : /^3[47]/.test(digits) ? length === 15 : /^3(?:0[0-5]|[689])|^35(?:2[89]|[3-8])|^6(?:011|2|4[4-9]|5)/.test(digits) && length >= 14;
  if (!networkFits) return false;
  let sum = 0;
  for (let index = 0; index < length; index += 1) {
    const digit = Number(digits[length - 1 - index]);
    const doubled = index % 2 === 1 ? digit * 2 : digit;
    sum += doubled > 9 ? doubled - 9 : doubled;
  }
  return sum % 10 === 0;
}
var ibanPattern = /\b[A-Z]{2}\d{2}(?:[A-Z0-9]{11,30}|(?: [A-Z0-9]{4}){2,7}(?: [A-Z0-9]{1,3})?)\b/gi;
function ibanIs(text2) {
  const iban = text2.replace(/ /g, "").toUpperCase();
  const account = iban.slice(4);
  if (ibanLengths[iban.slice(0, 2)] !== iban.length || account.replace(/\D/g, "").length * 2 < account.length) return false;
  let rest = 0;
  for (const character of account + iban.slice(0, 4)) {
    const value = /\d/.test(character) ? character : String(character.charCodeAt(0) - 55);
    for (const digit of value) rest = (rest * 10 + Number(digit)) % 97;
  }
  return rest === 1;
}
function ibanMasked(candidate) {
  const length = ibanLengths[candidate.slice(0, 2).toUpperCase()] ?? 0;
  let end = 0;
  for (let count = 0; end < candidate.length && count < length; end += 1) if (candidate[end] !== " ") count += 1;
  const iban = candidate.slice(0, end);
  return /^ ?$/.test(candidate.charAt(end)) && ibanIs(iban) ? secretMask + candidate.slice(end) : candidate;
}
var emailPattern = new RegExp("(?<![\\p{L}\\p{N}_.+-])[\\p{L}\\p{N}_.+-]{1,256}(?:@|%40)((?:[\\p{L}\\p{N}-]{1,63}\\.)+\\p{L}{2,63})(?![\\p{L}\\p{N}-])", "gu");
function secretsMask(text2, emails = "every") {
  let masked = secretPatterns.reduce((current, pattern) => current.replace(pattern, secretMask), text2);
  if (!contentSaved("personalData")) masked = ssnPatterns.reduce((current, pattern) => current.replace(pattern, secretMask), masked);
  if (!contentSaved("cardNumbers")) {
    masked = masked.replace(ibanPattern, ibanMasked).replace(cardGroupedPattern, cardGroupedMasked).replace(
      cardWholePattern,
      (number, offset, whole) => cardNumberIs(number) && cardWordBefore.test(whole.slice(Math.max(0, offset - 40), offset)) ? secretMask : number
    );
  }
  if (emails === "every") return masked.replace(emailPattern, emailMask);
  const [workKept, privateKept] = [contentSaved("customerWorkEmails"), contentSaved("personalData")];
  return masked.replace(emailPattern, (address, domain) => (privateDomainIs(domain) ? privateKept : workKept) ? address : emailMask);
}
function privateDomainIs(domain) {
  const labels = domain.split(".");
  return labels.some((_, index) => index > 0 && freeMailDomainPattern.test(labels.slice(0, index + 1).join(".")));
}

var dayMs = 24 * 60 * 6e4;
var appReaders = {
  claude: { app: "Claude Code", model: modelNames[claudeModels.processing], waitsWithoutModel: false },
  codex: { app: "Codex", model: modelNames[codexModel.name], waitsWithoutModel: true }
};
var libraryNameMax = 80;
var libraryNameRefused = /[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800<>`]/u;
var appFolders = [
  /^\.(claude|codex)(\/|$)/,
  /^(Library\/Application Support|AppData\/Roaming|\.config)\/Claude(\/|$)/,
  /^Documents\/Codex\/\d{4}-\d{2}-\d{2}(\/|$)/
];
var noFolderKey = "no folder";

function libraryNameCheck(given, project) {
  const name = given.trim();
  if (name.length > libraryNameMax || libraryNameRefused.test(name)) throw new SeedingError("name_invalid", project);
  if ([name, ...name.split(/[-_.\s]/)].some((part) => secretsMask(part) !== part)) throw new SeedingError("name_secret", project);
  return name;
}

function libraryOfAnswer({ answer, libraries, organization }) {
  if (answer.answer === "new") return { library: { library: "new", name: libraryNameCheck(answer.name, answer.project) }, visibleTo: audienceOf(organization), organization };
  const picked = libraries.find(({ id }) => id === answer.libraryId);
  if (!picked) throw new SeedingError("library_unknown", answer.project);
  return { library: { library: "existing", id: picked.id, name: picked.name }, visibleTo: picked.visibleTo, organization: picked.organization };
}

async function linksKeep({ userId, projects }, places) {
  const links = await linksRead(userId, places);
  const chosenAt = (/* @__PURE__ */ new Date()).toISOString();
  for (const { key, name, library, organization } of projects) {
    if (library.library === "existing" && key !== noFolderKey) links[key] = { name, libraryId: library.id, libraryName: library.name, organization, chosenAt };
  }
  await jsonWrite(seedingFilesOf(places, userId).links, links);
}

function newNamesCheck(projects, libraries) {
  const nameOf2 = (organizationId, name) => `${organizationId} ${name.toLowerCase()}`;
  const taken = new Set(libraries.map(({ organization, name }) => nameOf2(organization.id, name)));
  for (const { project, library, organization } of projects) {
    if (library.library !== "new") continue;
    const name = nameOf2(organization.id, library.name);
    if (taken.has(name)) throw new SeedingError("name_taken", project);
    taken.add(name);
  }
}

async function choiceConfirm(given, places, now = /* @__PURE__ */ new Date()) {
  const { overviewId, account, includeUnsure, projects: answers } = choiceInputOf(given);
  const files = seedingFilesOf(places, account.userId);
  const overview = await jsonRead(files.overview, void 0);
  if (!overview) throw new SeedingError("overview_missing");
  if (overview.userId !== account.userId || overview.organization.id !== account.orgId) throw new SeedingError("account_changed");
  if (overview.overviewId !== overviewId) throw new SeedingError("overview_outdated");
  const unknown = answers.find(({ project }) => !overview.projects.some(({ row }) => row.project === project));
  if (unknown) throw new SeedingError("project_unknown", unknown.project);
  const choice = { overviewId, userId: account.userId, organization: overview.organization, confirmedAt: now.toISOString(), ready: false, days: overview.days, projects: [], skipped: [] };
  for (const { key, row, sessions: all } of overview.projects) {
    const answer = answers.find(({ project: project2 }) => project2 === row.project);
    if (!answer) throw new SeedingError("answer_missing", row.project);
    const sessions = all.filter(({ kind }) => includeUnsure || kind === "interactive");
    const { project, name } = row;
    if (answer.answer === "skip" || sessions.length === 0) choice.skipped.push({ key, project, name, ...answer.answer === "skip" ? {} : { empty: true } });
    else choice.projects.push({ key, project, name, ...libraryChosen(row, answer, overview), sessions });
  }
  newNamesCheck(choice.projects, overview.libraries);
  choice.ready = choice.projects.every(({ library }) => library.library === "existing");
  await jsonWrite(files.choice, choice);
  await linksKeep(choice, places);
  return choiceConfirmedOf(choice);
}
function libraryChosen({ project, goesTo }, answer, { organization, libraries }) {
  if (answer.answer === "new" || answer.answer === "library") return libraryOfAnswer({ answer, libraries, organization });
  if (goesTo.library === "choose") throw new SeedingError("answer_missing", project);
  if (goesTo.library === "new") return { library: { library: "new", name: goesTo.name }, visibleTo: goesTo.visibleTo, organization };
  return libraryOfAnswer({ answer: { project, answer: "library", libraryId: goesTo.id }, libraries, organization });
}

import { isDeepStrictEqual } from "node:util";

function librariesFieldOf(value) {
  if (!Array.isArray(value)) throw new SeedingError("input_invalid");
  return value.map(libraryOf);
}
function libraryOf(value) {
  const { id, orgId, name, isDefault, team } = fieldsOf(value);
  const library = { id: idFieldOf(id), orgId: idFieldOf(orgId), name: textFieldOf(name), isDefault: isDefault === true };
  if (team === void 0 || team === null) return library;
  const { name: teamName, visibility } = fieldsOf(team);
  if (visibility !== "org" && visibility !== "team") throw new SeedingError("input_invalid");
  return { ...library, team: { name: textFieldOf(teamName), visibility } };
}

function librariesInputOf(value) {
  const { account, libraries, created = [], changes = [] } = fieldsOf(value);
  if (!Array.isArray(created)) throw new SeedingError("input_invalid");
  return {
    account: accountOf(account),
    libraries: librariesFieldOf(libraries),
    created: created.map((each) => {
      const { project, libraryId } = fieldsOf(each);
      return { project: idFieldOf(project), libraryId: idFieldOf(libraryId) };
    }),
    changes: answersOf(changes)
  };
}

function librariesOffered({ organization, libraries, links }) {
  const before = new Map(Object.values(links).flatMap(({ libraryId, organization: own }) => libraryId === void 0 ? [] : [[libraryId, own]]));
  return libraries.flatMap((library) => {
    const own = library.orgId === organization.id ? organization : before.get(library.id);
    return own?.id === library.orgId ? [{ id: library.id, name: library.name, isDefault: library.isDefault, visibleTo: audienceOf(own, library), organization: own }] : [];
  });
}

async function librariesRecord(given, places) {
  const { account, libraries: all, created, changes } = librariesInputOf(given);
  const choice = await choiceRead(account.userId, places);
  if (!choice) throw new SeedingError("choice_missing");
  const { organization } = choice;
  const libraries = librariesOffered({ organization, libraries: all, links: await linksRead(account.userId, places) });
  for (const { project, libraryId } of created) createdRecord(projectOf(choice, project), libraryId, libraries.filter(({ id }) => !choice.taken?.includes(id)));
  for (const answer of changes) {
    const chosen = projectOf(choice, answer.project);
    if (answer.answer === "skip") {
      choice.projects = choice.projects.filter((each) => each !== chosen);
      choice.skipped.push({ key: chosen.key, project: chosen.project, name: chosen.name });
    } else if (answer.answer === "library" || answer.answer === "new") {
      Object.assign(chosen, libraryOfAnswer({ answer, libraries, organization }));
    }
  }
  const named = new Set(changes.map(({ project }) => project));
  newNamesCheck(choice.projects.filter(({ project }) => named.has(project)), libraries);
  newNamesCheck(choice.projects, []);
  const missing = missingOf(choice, libraries);
  choice.ready = missing.toCreate.length + missing.taken.length + missing.gone.length === 0;
  choice.taken = [.../* @__PURE__ */ new Set([...choice.taken ?? [], ...missing.taken.map(({ id }) => id)])];
  await jsonWrite(seedingFilesOf(places, account.userId).choice, choice);
  await linksKeep(choice, places);
  return { ready: choice.ready, defaultChanged: account.orgId !== organization.id, ...missing, ...choiceConfirmedOf(choice) };
}
function projectOf({ projects }, id) {
  const chosen = projects.find(({ project }) => project === id);
  if (!chosen) throw new SeedingError("project_unknown", id);
  return chosen;
}
function createdRecord(chosen, libraryId, libraries) {
  const library = libraries.find(({ id, organization }) => id === libraryId && organization.id === chosen.organization.id);
  if (library?.name.toLowerCase() !== chosen.library.name.toLowerCase() || !isDeepStrictEqual(library?.visibleTo, chosen.visibleTo)) throw new SeedingError("library_unknown", chosen.project);
  chosen.library = { library: "existing", id: library.id, name: library.name };
  chosen.visibleTo = library.visibleTo;
  chosen.created = true;
}
function missingOf({ projects }, libraries) {
  const missing = { toCreate: [], taken: [], gone: [] };
  for (const { project, library, organization } of projects) {
    if (library.library === "existing") {
      if (!libraries.some(({ id }) => id === library.id)) missing.gone.push({ project, name: library.name });
      continue;
    }
    const taken = libraries.find((each) => each.organization.id === organization.id && each.name.toLowerCase() === library.name.toLowerCase());
    if (taken) missing.taken.push({ project, id: taken.id, name: taken.name, visibleTo: taken.visibleTo });
    else missing.toCreate.push({ project, name: library.name, orgId: organization.id });
  }
  return missing;
}

function organizationFieldOf(value) {
  if (value === void 0 || value === null) throw new SeedingError("default_missing");
  const { id, name, kind } = fieldsOf(value);
  if (kind !== "private" && kind !== "team") throw new SeedingError("input_invalid");
  return { id: idFieldOf(id), name: textFieldOf(name), kind };
}

async function libraryChange(given, places, now = /* @__PURE__ */ new Date()) {
  const fields = fieldsOf(given);
  const { userId } = accountOf(fields.account);
  if (!(await accountsLast(places.catalogingData)).some((seen) => seen.userId === userId)) throw new SeedingError("not_signed_in");
  const organization = organizationFieldOf(fields.organization);
  const links = await linksRead(userId, places);
  const project = idFieldOf(fields.project);
  const [key, link] = Object.entries(links).find(([each]) => linkIdOf(each) === project) ?? [];
  if (key === void 0 || link === void 0) throw new SeedingError("project_unknown", project);
  const libraries = librariesOffered({ organization, libraries: librariesFieldOf(fields.libraries), links });
  const wanted = fields.libraryId === null ? void 0 : idFieldOf(fields.libraryId);
  const library = libraries.find(({ id, isDefault, organization: own }) => wanted === void 0 ? isDefault && own.id === organization.id : id === wanted);
  if (!library) throw new SeedingError("library_unknown", project);
  const changed = fields.confirmed === true;
  if (changed) {
    links[key] = { name: link.name, organization: library.organization, chosenAt: now.toISOString(), ...wanted === void 0 ? {} : { libraryId: library.id, libraryName: library.name } };
    await jsonWrite(seedingFilesOf(places, userId).links, links);
  }
  const waiting = (await librariesWaiting(places.catalogingData, userId)).filter(({ projectKey }) => projectKey === key).length;
  return { changed, name: link.name, library: { id: library.id, name: library.name }, visibleTo: library.visibleTo, waiting };
}

import { mkdir as mkdir4, stat as stat3, writeFile as writeFile3 } from "node:fs/promises";
import { dirname as dirname2 } from "node:path";

function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.flatMap(
    (block) => (block?.type === "text" || block?.type === "Text") && typeof block.text === "string" ? [block.text] : []
  ).join("\n\n");
}

var appTextStart = /^\s*(<(command-|local-command-|bash-)|\[Request interrupted)/;
function claudePromptOf(row) {
  if (row.isSidechain === true) return void 0;
  if (row.type === "attachment" && row.attachment?.type === "queued_command") {
    const { origin, commandMode, prompt, isMeta } = row.attachment;
    const sender = commandMode === "prompt" ? senderOf(origin, void 0) : "other";
    return promptOf({ sender, text: textOf(prompt), added: isMeta === true });
  }
  if (row.type !== "user" || row.toolUseResult !== void 0) return void 0;
  const added = row.isMeta === true || row.isCompactSummary === true;
  return promptOf({ sender: senderOf(row.origin, row.promptSource), text: textOf(row.message?.content), added });
}
function senderOf(origin, promptSource) {
  if (origin) return origin.kind === "human" ? "human" : "other";
  if (promptSource === void 0) return "unmarked";
  return promptSource === "sdk" ? "program" : "other";
}
function promptOf({ sender, text: text2, added }) {
  if (sender === "unmarked" && (added || text2 === "" || appTextStart.test(text2))) return void 0;
  return { sender, text: text2, message: (sender === "human" || sender === "unmarked") && !added && text2 !== "" };
}

var plainWrappers = ["wake", "relay"];
var tagFirst = /^<([a-z][\w:.-]*)(?=[\s>/])/i;
var wrapperLine = new RegExp(`^[ \\t]*<(${plainWrappers.join("|")}|[a-z]\\w*[-_][\\w-]*)(?=[\\s>/])`, "gim");
var machineText = /^(?:Another Claude session sent a message:|This session is being continued from a previous conversation|Stop hook feedback:|\[auto-continue\]|\[Request interrupted by user)/;
function memberWordsOf(prompt) {
  let rest = prompt.trim();
  while (rest !== "" && !machineText.test(rest)) {
    const tag = tagFirst.exec(rest)?.[1];
    if (tag === "wake") return lineOf("member", wakeWords(rest.slice(0, Math.max(0, rest.indexOf("</wake>")))));
    if (tag === void 0) return lineOf("member", wrappersCut(rest));
    if (!/[-_]/.test(tag) && !plainWrappers.includes(tag)) return lineOf("unsure", wrappersCut(rest));
    const closing = `</${tag}>`;
    const end = rest.lastIndexOf(closing);
    if (end === -1) break;
    rest = rest.slice(end + closing.length).trim();
  }
  return lineOf("machine", "");
}
var lineOf = (kind, text2) => text2 === "" ? { kind: "machine", text: text2 } : { kind, text: text2 };
function wrappersCut(text2) {
  const closed = new Set([...text2.matchAll(/<\/([\w:.-]+)>/g)].map(([, tag]) => tag));
  const found = [...text2.matchAll(wrapperLine)].find(([, tag]) => closed.has(tag));
  if (found === void 0) return text2;
  const closing = `</${found[1]}>`;
  const end = text2.lastIndexOf(closing);
  return end < found.index ? text2 : `${text2.slice(0, found.index).trimEnd()}
${wrappersCut(text2.slice(end + closing.length).trim())}`.trim();
}
function wakeWords(body) {
  const woke = body.split("</message>").slice(0, -1).flatMap((part) => {
    const [, attributes = "", text2 = ""] = /^([^>]*)>([\s\S]*)$/.exec(part.slice(part.indexOf("<message ") + "<message".length)) ?? [];
    return part.includes("<message ") && [/\strigger="true"/, /\sfrom="human"/, /\strust="principal"/].every((mark) => mark.test(attributes)) ? [plainOf(text2)] : [];
  });
  return woke.filter((text2) => text2 !== "").join("\n\n");
}
var entities = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
var plainOf = (text2) => text2.trim().replace(
  /&(?:#(\d{1,6})|#x([\da-f]{1,5})|([a-z]{2,4}));/gi,
  (entity, decimal, hex, name) => name === void 0 ? String.fromCodePoint(decimal === void 0 ? Number.parseInt(hex ?? "", 16) : Number(decimal)) : entities[name] ?? entity
);

function claudeMessageOf(row) {
  const at = typeof row.timestamp === "string" ? { at: row.timestamp } : {};
  const prompt = claudePromptOf(row);
  if (prompt) {
    const { kind, text: text3 } = memberWordsOf(prompt.message ? prompt.text : "");
    return { type: "message", from: kind === "member" && prompt.sender === "unmarked" ? "unsure" : kind, text: text3, ...at };
  }
  if (row.type !== "assistant" || row.isSidechain === true || row.isApiErrorMessage === true) return void 0;
  if (row.message?.stop_reason === "tool_use") return void 0;
  const text2 = textOf(row.message?.content);
  return text2 === "" ? void 0 : { type: "message", from: "agent", text: text2, ...at };
}

import { createReadStream } from "node:fs";
import { pipeline } from "node:stream";
import * as zlib from "node:zlib";

var codexInteractiveOriginators = ["codex-tui", "codex_cli_rs", "codex_vscode", "Codex Desktop"];
var codexExecOriginator = "codex_exec";
var compressedEnding = ".zst";

var HistoryFileError = class extends Error {
  problem;
  constructor(problem) {
    super(problem);
    this.problem = problem;
  }
};

var newline = 10;
async function* fileLinesRead(file) {
  let number = 0;
  let pieces = [];
  for await (const chunk of fileOpen(file)) {
    let rest = chunk;
    for (let end = rest.indexOf(newline); end !== -1; end = rest.indexOf(newline)) {
      number += 1;
      yield* lineOf2(number, [...pieces, rest.subarray(0, end)]);
      pieces = [];
      rest = rest.subarray(end + 1);
    }
    if (rest.length > 0) pieces.push(rest);
  }
  yield* lineOf2(number + 1, pieces);
}
function fileOpen(file) {
  const bytes = createReadStream(file);
  if (!file.endsWith(compressedEnding)) return bytes;
  if (typeof zlib.createZstdDecompress !== "function") {
    bytes.destroy();
    throw new HistoryFileError("compression_unsupported");
  }
  return pipeline(bytes, zlib.createZstdDecompress(), () => void 0);
}
function* lineOf2(number, pieces) {
  try {
    const text2 = Buffer.concat(pieces).toString("utf8");
    if (text2.trim() === "") return;
    const value = JSON.parse(text2);
    yield typeof value === "object" && value !== null ? { number, row: value } : { number };
  } catch {
    yield { number };
  }
}

async function* claudeRowsRead(file) {
  const seen = /* @__PURE__ */ new Set();
  for await (const line of fileLinesRead(file)) {
    const id = line.row?.uuid;
    if (id !== void 0 && seen.has(id)) continue;
    if (id !== void 0) seen.add(id);
    yield line;
  }
}

function codexKindOf(meta) {
  if (meta.originator === codexExecOriginator || meta.source === "exec") return "automated";
  const byPerson = meta.thread_source === void 0 || meta.thread_source === "user";
  return byPerson && codexInteractiveOriginators.includes(meta.originator) ? "interactive" : "unsure";
}

function codexMessageOf(row) {
  if (row.type !== "event_msg" || row.payload?.type !== "item_completed") return void 0;
  const item = row.payload.item;
  if (item?.type !== "UserMessage" && item?.type !== "AgentMessage") return void 0;
  if (item.phase === "commentary") return void 0;
  const text2 = textOf(item.content);
  if (text2 === "") return void 0;
  const at = typeof row.timestamp === "string" ? { at: row.timestamp } : {};
  if (item.type === "AgentMessage") return { type: "message", from: "agent", text: text2, ...at };
  const words = memberWordsOf(text2);
  return { type: "message", from: words.kind, text: words.text, ...at };
}

import { basename } from "node:path";
function codexMetaOf(row, file) {
  const payload = row.payload;
  if (row.type !== "session_meta" || typeof payload?.id !== "string") return void 0;
  return basename(file).replace(/\.jsonl(\.zst)?$/, "").endsWith(payload.id) ? { ...payload, id: payload.id } : void 0;
}

function fileProblemOf(error) {
  return error instanceof HistoryFileError ? error.problem : "unreadable";
}

import { basename as basename2 } from "node:path";

function activityAdd(activity, timestamp) {
  const at = typeof timestamp === "string" ? Date.parse(timestamp) : Number.NaN;
  if (Number.isNaN(at)) return activity;
  return activity ? { first: Math.min(activity.first, at), last: Math.max(activity.last, at) } : { first: at, last: at };
}

async function claudeFactsRead(file) {
  const senders = /* @__PURE__ */ new Set();
  let activity;
  let folder;
  let branch;
  let memberMessages = 0;
  let unreadableLines = 0;
  let helper = false;
  for await (const { row } of claudeRowsRead(file)) {
    if (!row) unreadableLines += 1;
    if (row?.isSidechain === true) helper = true;
    if (row?.uuid === void 0 || row.isSidechain === true) continue;
    activity = activityAdd(activity, row.timestamp);
    if (folder === void 0 && typeof row.cwd === "string") folder = row.cwd;
    if (branch === void 0 && typeof row.gitBranch === "string") branch = row.gitBranch;
    const prompt = claudePromptOf(row);
    if (prompt) senders.add(prompt.sender);
    if (["member", "unsure"].includes(claudeMessageOf(row)?.from ?? "")) memberMessages += 1;
  }
  if (!activity && helper) return void 0;
  if (!activity) throw new HistoryFileError("unrecognised");
  return {
    id: basename2(file, ".jsonl"),
    kind: kindOf(senders),
    ...folder === void 0 ? {} : { folder },
    // Outside a repository Claude Code writes the branch as `HEAD`.
    ...branch === void 0 || branch === "" || branch === "HEAD" ? {} : { repository: { branch } },
    firstActivityAt: new Date(activity.first).toISOString(),
    lastActivityAt: new Date(activity.last).toISOString(),
    memberMessages,
    unreadableLines
  };
}
function kindOf(senders) {
  if (senders.has("human")) return "interactive";
  return senders.size === 1 && senders.has("program") ? "automated" : "unsure";
}

function remoteUrlClean(url) {
  const [, scheme, rest] = /^([a-z][a-z\d+.-]*:\/\/)(.*)$/is.exec(url.trim()) ?? [];
  if (scheme === void 0 || rest === void 0) return url.trim().replace(/[?#].*$/s, "");
  const address = URL.canParse(`${scheme}${rest}`) ? rest.replace(/^[^/?#]*@/, "") : rest.slice(rest.lastIndexOf("@") + 1);
  return `${scheme}${address.replace(/[?#].*$/s, "")}`;
}

async function codexFactsRead(file) {
  let meta;
  let activity;
  let memberMessages = 0;
  let unreadableLines = 0;
  let answered = false;
  let itemsKnown = false;
  for await (const { row } of fileLinesRead(file)) {
    if (!row) {
      unreadableLines += 1;
      continue;
    }
    const payload = row.payload;
    meta ??= codexMetaOf(row, file);
    if (meta && sourceIsHelper(meta.source)) return void 0;
    activity = activityAdd(activity, row.timestamp);
    if (payload?.type === "message" && payload.role === "assistant") answered = true;
    if (payload?.type === "item_completed") itemsKnown = true;
    if (["member", "unsure"].includes(codexMessageOf(row)?.from ?? "")) memberMessages += 1;
  }
  if (!activity || !meta || answered && !itemsKnown) throw new HistoryFileError("unrecognised");
  const repository = repositoryOf(meta.git);
  const kind = codexKindOf(meta);
  return {
    id: meta.id,
    kind,
    ...typeof meta.cwd === "string" ? { folder: meta.cwd } : {},
    ...repository ? { repository } : {},
    firstActivityAt: new Date(activity.first).toISOString(),
    lastActivityAt: new Date(activity.last).toISOString(),
    // An automated run's prompts are a program's words.
    memberMessages: kind === "automated" ? 0 : memberMessages,
    unreadableLines
  };
}
function sourceIsHelper(source) {
  return typeof source === "object" && source !== null && "subagent" in source;
}
function repositoryOf(git) {
  const repository = {
    ...typeof git?.branch === "string" ? { branch: git.branch } : {},
    ...typeof git?.commit_hash === "string" ? { commit: git.commit_hash } : {},
    ...typeof git?.repository_url === "string" ? { remoteUrl: remoteUrlClean(git.repository_url) } : {}
  };
  return Object.keys(repository).length > 0 ? repository : void 0;
}

import { homedir } from "node:os";
import { join as join13 } from "node:path";
function historyFoldersOf(env) {
  return { claude: env.CLAUDE_CONFIG_DIR || join13(homedir(), ".claude"), codex: env.CODEX_HOME || join13(homedir(), ".codex") };
}

import { readdir as readdir5 } from "node:fs/promises";
import { basename as basename3, join as join14 } from "node:path";
async function sessionFilesFind(tool, folders) {
  const found = { files: [], unread: [] };
  if (tool === "claude") {
    await filesAdd({ tool, folder: join14(folders.claude, "projects"), depth: 1, found });
    return found;
  }
  await filesAdd({ tool, folder: join14(folders.codex, "sessions"), depth: 3, found });
  await filesAdd({ tool, folder: join14(folders.codex, "archived_sessions"), depth: 3, found });
  const plain = new Set(found.files.map((file) => basename3(file)));
  return { ...found, files: found.files.filter((file) => !file.endsWith(compressedEnding) || !plain.has(basename3(file, compressedEnding))) };
}
async function filesAdd({ tool, folder, depth, found }) {
  let entries;
  try {
    entries = await readdir5(folder, { withFileTypes: true });
  } catch (error) {
    if (error.code !== "ENOENT") found.unread.push({ tool, file: folder, problem: "unreadable" });
    return;
  }
  for (const entry of entries) {
    const path = join14(folder, entry.name);
    if (entry.isDirectory() && depth > 0) await filesAdd({ tool, folder: path, depth: depth - 1, found });
    if (entry.isFile() && /\.jsonl(\.zst)?$/.test(entry.name)) found.files.push(path);
  }
}

var dayMs2 = 24 * 60 * 6e4;
var factsReaders = { claude: claudeFactsRead, codex: codexFactsRead };
async function sessionsList({ days, now = /* @__PURE__ */ new Date(), folders = historyFoldersOf(process.env) }) {
  const listed = { sessions: [], oldestActivityAt: {}, unread: [] };
  const since = now.getTime() - days * dayMs2;
  for (const tool of ["claude", "codex"]) {
    const { files, unread } = await sessionFilesFind(tool, folders);
    listed.unread.push(...unread);
    for (const file of files) {
      const session = await sessionOf(tool, file, listed);
      if (!session) continue;
      const oldest = listed.oldestActivityAt[tool];
      if (session.kind !== "automated" && (oldest === void 0 || session.lastActivityAt < oldest)) {
        listed.oldestActivityAt[tool] = session.lastActivityAt;
      }
      if (Date.parse(session.lastActivityAt) >= since) listed.sessions.push(session);
    }
  }
  listed.sessions.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  return listed;
}
async function sessionOf(tool, file, listed) {
  try {
    const facts = await factsReaders[tool](file);
    return facts && { tool, file, ...facts };
  } catch (error) {
    listed.unread.push({ tool, file, problem: fileProblemOf(error) });
    return void 0;
  }
}

function daysBackOf(oldestActivityAt, now) {
  const oldest = Object.values(oldestActivityAt).toSorted()[0];
  return oldest === void 0 ? void 0 : Math.max(1, Math.ceil((now.getTime() - Date.parse(oldest)) / dayMs));
}

import { readdir as readdir6, readFile as readFile3, stat as stat2 } from "node:fs/promises";
import { join as join15 } from "node:path";
var startMarginMs = 6e4;
async function sessionsKnownRead(dataFolders) {
  const open = /* @__PURE__ */ new Map();
  const read = /* @__PURE__ */ new Map();
  for (const folder of dataFolders) {
    const root = join15(folder, "cataloging");
    const rows = [];
    for (const name of ["log.jsonl.1", "log.jsonl"]) rows.push(...rowsOf(await readFile3(join15(root, name), "utf8").catch(() => "")));
    const began = await beganAt(root, rows);
    for (const id of await readdir6(join15(root, "sessions")).catch(() => [])) open.set(id, began);
    for (const { event, host, session } of rows) if (event === "batch") read.set(`${String(host)} ${String(session)}`, began);
  }
  return ({ tool, id, firstActivityAt }) => {
    const began = open.get(id) ?? read.get(`${tool} ${id}`) ?? read.get(`${tool} ${id.slice(0, 8)}`);
    if (began === void 0) return void 0;
    return Date.parse(firstActivityAt) < began - startMarginMs ? "later_part" : "whole";
  };
}
function rowsOf(log) {
  return log.split("\n").flatMap((line) => {
    try {
      const row = JSON.parse(line);
      return typeof row === "object" && row !== null ? [row] : [];
    } catch {
      return [];
    }
  });
}
async function beganAt(root, rows) {
  const made = await stat2(root).then(({ birthtimeMs }) => birthtimeMs || Infinity, () => Infinity);
  const first = rows.map(({ at }) => Date.parse(String(at))).find((at) => !Number.isNaN(at)) ?? Infinity;
  return Math.min(made, first);
}

async function historyLook(places, now) {
  const { sessions, oldestActivityAt } = await sessionsList({ days: Number.MAX_SAFE_INTEGER, now, folders: places.history });
  const knownOf = await sessionsKnownRead(places.catalogingData);
  const left = sessions.some((session) => session.kind !== "automated" && session.memberMessages > 0 && knownOf(session) === void 0);
  return left ? daysBackOf(oldestActivityAt, now) : void 0;
}

async function offerCheck(places) {
  const file = offerFileOf(places);
  if (await stat3(file).then(() => true, () => false)) return;
  const state = await historyLook(places, /* @__PURE__ */ new Date()) === void 0 ? "nothing" : "open";
  await mkdir4(dirname2(file), { recursive: true, mode: 448 });
  await writeFile3(file, `${JSON.stringify({ state })}
`, { flag: "wx", mode: 384 }).catch(() => void 0);
}

var offerEnded = ["nothing", "accepted", "declined"];
async function offerMake(places, { attended, now = /* @__PURE__ */ new Date() }) {
  const historyDays = await historyLook(places, now);
  const { state } = await jsonRead(offerFileOf(places), {});
  return { ask: attended && historyDays !== void 0 && (state === void 0 || !offerEnded.includes(state)), ...historyDays === void 0 ? {} : { historyDays } };
}

import { randomUUID as randomUUID3 } from "node:crypto";

function librariesSuggest({ groups, libraries, organization, links }) {
  const inDefault = libraries.filter((library) => library.organization.id === organization.id);
  const taken = new Set(inDefault.map(({ name }) => name.toLowerCase()));
  return groups.map(({ key, place }) => {
    const before = libraries.find(({ id }) => id === links[key]?.libraryId);
    if (before) return { library: "existing", id: before.id, name: before.name, visibleTo: before.visibleTo };
    if (!place.traced) return { library: "choose", reason: "not_traced" };
    if (!place.nameOwn) return { library: "choose", reason: "name_needed" };
    const among = inDefault.filter(({ name: name2, isDefault }) => !isDefault && name2.toLowerCase() === place.name.toLowerCase()).map(({ id, name: name2, visibleTo }) => ({ id, name: name2, visibleTo }));
    const [only, ...others] = among;
    if (others.length > 0) return { library: "choose", reason: "several_match", among };
    if (only) return { library: "existing", ...only };
    const name = nameFree(place.name, taken);
    taken.add(name.toLowerCase());
    return { library: "new", name, visibleTo: audienceOf(organization) };
  });
}
function nameFree(name, taken) {
  let free = name;
  for (let number = 2; taken.has(free.toLowerCase()); number += 1) free = `${name}-${number}`;
  return free;
}

function overviewInputOf(value) {
  const { days, userId, organization, libraries } = fieldsOf(value);
  if (userId === void 0 || userId === null || userId === "") throw new SeedingError("not_signed_in");
  const own = organizationFieldOf(organization);
  if (typeof days !== "number" || !Number.isSafeInteger(days) || days < 1) throw new SeedingError("days_invalid");
  return { days, userId: idFieldOf(userId), organization: own, libraries: librariesFieldOf(libraries) };
}

function projectsGroup(placed) {
  const groups = /* @__PURE__ */ new Map();
  let outside = 0;
  for (const { session, place, scratch } of placed.toSorted((a, b) => Number(a.scratch) - Number(b.scratch) || Number(b.place.present) - Number(a.place.present))) {
    const group = place.key === void 0 ? void 0 : groups.get(place.key);
    if (group) group.sessions.push(session);
    else if (place.key === void 0 || scratch) outside += 1;
    else groups.set(place.key, { key: place.key, place, sessions: [session] });
  }
  const sure = ({ sessions }) => sessions.filter(({ kind }) => kind === "interactive").length;
  return {
    groups: [...groups.values()].sort((a, b) => sure(b) - sure(a) || b.sessions.length - a.sessions.length || a.key.localeCompare(b.key)),
    outside
  };
}

import { realpath as realpath2 } from "node:fs/promises";
import { basename as basename6, dirname as dirname4, join as join17, sep as sep2 } from "node:path";

function addressKeyOf(address) {
  const clean = address.replace(/^([a-z][a-z\d+.-]*:\/\/)[^/]*@/i, "$1").replace(/[?#].*$/s, "");
  const parts = /^[a-z][a-z\d+.-]*:\/\/([^/]*)\/(.+)$/i.exec(clean) ?? /^(?:[^/@:]+@)?([^/:]{2,}):(.+)$/.exec(clean);
  const host = parts?.[1]?.replace(/:\d+$/, "") ?? "";
  const path = (parts?.[2] ?? "").replace(/^\/+|\/+$/g, "").replace(/\.git$/i, "");
  return host === "" || path === "" ? void 0 : `${host}/${path}`.toLowerCase();
}

import { basename as basename5 } from "node:path";

import { readFile as readFile4, realpath, stat as stat4 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { basename as basename4, dirname as dirname3, join as join16, resolve } from "node:path";

function originOf(config) {
  let inOrigin = false;
  for (const line of config.split(/\r?\n/)) {
    const section = /^\s*\[([\w.-]+)(?:\s+"([^"]*)")?\]/.exec(line);
    if (section !== null) inOrigin = section[1]?.toLowerCase() === "remote" && section[2] === "origin";
    const url = inOrigin ? /^\s*url\s*=\s*(?:"([^"]*)"|([^;#]*))/i.exec(line) : null;
    if (url !== null) return (url[1] ?? url[2] ?? "").trim();
  }
  return void 0;
}

async function repositoryNameOf(cwd, home = homedir2()) {
  for (let top = resolve(cwd); top !== home; top = dirname3(top)) {
    const mark = join16(top, ".git");
    const found = await stat4(mark).catch(() => void 0);
    if (found !== void 0) {
      const gitDir = found.isDirectory() ? mark : await gitDirNamed(mark);
      return gitDir === void 0 ? void 0 : repositoryOf2(top, gitDir);
    }
    if (dirname3(top) === top) return void 0;
  }
  return void 0;
}
async function gitDirNamed(file) {
  const named = /^gitdir: (.+)$/m.exec(await readFile4(file, "utf8"))?.[1];
  return named === void 0 ? void 0 : resolve(dirname3(file), named.trim());
}
async function repositoryOf2(top, gitDir) {
  const common = await readFile4(join16(gitDir, "commondir"), "utf8").then(
    (path) => resolve(gitDir, path.trim()),
    () => /^(.+)[\\/]worktrees[\\/][^\\/]+$/.exec(gitDir)?.[1] ?? gitDir
  );
  const address = originOf(await readFile4(join16(common, "config"), "utf8").catch(() => ""));
  const folder = basename4(common).startsWith(".") ? dirname3(common) : top;
  const folderName = folder === top && common !== gitDir ? basename4(common, ".git") : basename4(folder);
  const key = addressKeyOf(address ?? "") ?? await realpath(common).catch(() => common);
  return { name: addressNameOf(address) ?? folderName, key, folder };
}
function addressNameOf(address = "") {
  const path = address.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, "").replace(/[?#].*$/, "");
  const name = path.replace(/[\\/]+$/, "").replace(/[\\/]?\.git$/, "").split(/[\\/:]/).at(-1) ?? "";
  return /^[^@]*\w[^@]*$/.test(name) ? name : void 0;
}

async function projectNameOf(given) {
  const cwd = typeof given === "string" ? given : "";
  const repository = cwd === "" ? void 0 : (await repositoryNameOf(cwd).catch(() => void 0))?.name;
  const own = repository ?? basename5(cwd);
  if (secretsMask(own).includes(emailMask)) return projectUnnamed;
  const name = own.replace(/[^\w.-]/g, "-").replace(/^[.-]+/, "").slice(0, 60);
  return name === "" || name.split(/[-_.]/).some((part) => secretsMask(part) !== part) ? projectUnnamed : name;
}

import { relative, sep } from "node:path";
function folderIsScratch(folder, { home, temporary }) {
  if (within(home, folder)) return true;
  if (temporary.some((each) => within(folder, each) && !within(home, each))) return true;
  const below = relative(home, folder).split(sep).join("/");
  return !below.split("/").includes("worktrees") && appFolders.some((pattern) => pattern.test(below));
}
function within(folder, outer) {
  const path = relative(outer, folder);
  return path === "" || path !== ".." && !path.startsWith(`..${sep}`) && path !== folder;
}

async function sessionPlaceOf({ folder, repository }, places) {
  if (folder === void 0 || folder === "") return { key: noFolderKey, name: "project", nameOwn: false, traced: false, present: false, scratch: false };
  const real = await realpath2(folder).catch(() => void 0);
  const here = real ?? folder;
  const address = repository?.remoteUrl;
  const recorded = real === void 0 && address !== void 0 ? addressKeyOf(address) : void 0;
  if (recorded !== void 0) {
    return { ...await nameOf(join17(sep2, basename6(recordedPathOf(address ?? "")))), key: recorded, traced: true, present: false, scratch: folderIsScratch(here, places) };
  }
  const found = await repositoryNameOf(here, places.home).catch(() => void 0);
  const main = found?.folder ?? here;
  const scratch = folderIsScratch(main, places);
  return {
    ...await nameOf(here),
    ...withinOf(main),
    ...scratch && found === void 0 ? {} : { key: found?.key ?? here },
    traced: real !== void 0 || found !== void 0,
    present: real !== void 0,
    scratch
  };
}
function recordedPathOf(address) {
  return address.replace(/\/+$/, "").replace(/\.git$/i, "").replaceAll(":", "/");
}
async function nameOf(folder) {
  const own = (await repositoryNameOf(folder).catch(() => void 0))?.name ?? basename6(folder);
  if (secretsMask(own) !== own) return { name: "project", nameOwn: false };
  const name = await projectNameOf(folder);
  return { name, nameOwn: name !== "project" || own === "project" };
}
function withinOf(main) {
  const name = basename6(dirname4(main));
  return name === "" || [name, ...name.split(/[-_.]/)].some((part) => secretsMask(part) !== part) ? {} : { within: name };
}

async function overviewMake(given, places, now = /* @__PURE__ */ new Date()) {
  const { days, userId, organization, libraries: all } = overviewInputOf(given);
  const { sessions, oldestActivityAt, unread } = await sessionsList({ days, now, folders: places.history });
  const historyDays = daysBackOf(oldestActivityAt, now);
  if (historyDays === void 0) throw new SeedingError("no_history");
  const { kept, leftOut } = sessionsChoose(sessions, await knownRead(userId, places));
  const placed = await Promise.all(kept.map(async (session) => {
    const { scratch, ...place } = await sessionPlaceOf(session, places);
    return { session, place, scratch };
  }));
  const { groups, outside } = projectsGroup(placed);
  const links = await linksRead(userId, places);
  const libraries = librariesOffered({ organization, libraries: all, links });
  const projects = rowsOf2(groups, librariesSuggest({ groups, libraries, organization, links }));
  const overviewId = randomUUID3();
  const record = {
    overviewId,
    userId,
    organization,
    days,
    libraries,
    projects: projects.map(({ key, sessions: own, row }) => ({ key, row, sessions: own.map(({ tool, id, kind, file, firstActivityAt, lastActivityAt }) => ({ tool, id, kind, file, firstActivityAt, lastActivityAt })) }))
  };
  await jsonWrite(seedingFilesOf(places, userId).overview, record);
  return {
    overviewId,
    days,
    historyDays,
    projects: projects.map(({ row }) => row),
    // The keys of a Record<Host, …> are its hosts, in the order the member reads them.
    readBy: Object.keys(appReaders).filter((tool) => projects.some(({ sessions: own }) => own.some((session) => session.tool === tool))).map((tool) => appReaders[tool]),
    leftOut: { ...leftOut, outsideProjects: outside, unreadFiles: unread.length }
  };
}
async function knownRead(userId, places) {
  const [live, read] = await Promise.all([sessionsKnownRead(places.catalogingData), sessionsRead(userId, places)]);
  return (session) => live(session) ?? (read.has(sessionNameOf(session)) ? "whole" : void 0);
}
function sessionsChoose(sessions, knownOf) {
  const kept = [];
  const leftOut = { automated: 0, alreadyKnown: 0, partlyKnown: 0, empty: 0 };
  for (const session of sessions) {
    const known = knownOf(session);
    if (session.kind === "automated") leftOut.automated += 1;
    else if (known === "later_part") leftOut.partlyKnown += 1;
    else if (known === "whole") leftOut.alreadyKnown += 1;
    else if (session.memberMessages === 0 && session.kind === "interactive") leftOut.empty += 1;
    else kept.push(session);
  }
  return { kept, leftOut };
}
function rowsOf2(groups, suggestions) {
  return groups.map((group, at) => {
    const { place, sessions } = group;
    const shared = groups.some((other) => other !== group && other.place.name.toLowerCase() === place.name.toLowerCase());
    const row = {
      project: `p${at + 1}`,
      name: place.name,
      ...shared && place.within !== void 0 ? { within: place.within } : {},
      traced: place.traced,
      sessions: sessions.filter(({ kind }) => kind === "interactive").length,
      unsureSessions: sessions.filter(({ kind }) => kind === "unsure").length,
      firstActivityAt: sessions.map(({ firstActivityAt }) => firstActivityAt).toSorted()[0] ?? "",
      lastActivityAt: sessions.map(({ lastActivityAt }) => lastActivityAt).toSorted().at(-1) ?? "",
      goesTo: suggestions[at] ?? { library: "choose", reason: "name_needed" }
    };
    return { ...group, row };
  });
}

import { realpathSync } from "node:fs";
import { homedir as homedir5, tmpdir } from "node:os";

import { readdirSync } from "node:fs";
import { homedir as homedir3 } from "node:os";
import { join as join18 } from "node:path";
function dataFoldersFind(env) {
  const home = env.HOME || homedir3();
  const roots = [join18(env.CLAUDE_CONFIG_DIR || join18(home, ".claude"), "plugins", "data"), join18(env.CODEX_HOME || join18(home, ".codex"), "plugins", "data")];
  return roots.flatMap((root) => {
    try {
      return readdirSync(root).filter((name) => name.startsWith("teamlib")).map((name) => join18(root, name));
    } catch {
      return [];
    }
  });
}

import { homedir as homedir4 } from "node:os";
import { join as join19 } from "node:path";
function seedingFolderOf(env) {
  return join19(env.HOME || homedir4(), ".teamlib", "seeding");
}

function overviewPlacesOf(env, host) {
  const temporary = ["/tmp", "/var/tmp", "/var/folders", tmpdir()];
  return {
    host,
    home: homedir5(),
    // On a Mac these are links: a session may name either path.
    temporary: [...new Set(temporary.flatMap((folder) => [folder, realOf(folder)]))],
    history: historyFoldersOf(env),
    catalogingData: dataFoldersFind(env),
    seeding: seedingFolderOf(env)
  };
}
function realOf(folder) {
  try {
    return realpathSync(folder);
  } catch {
    return folder;
  }
}

import { basename as basename7 } from "node:path";
async function sessionAttended(env, folders) {
  const { CLAUDE_CODE_SESSION_ATTENDED: marker, CLAUDE_CODE_ENTRYPOINT: entrypoint, CODEX_THREAD_ID: thread } = env;
  if (marker === "0" || marker === void 0 && entrypoint?.startsWith("sdk-")) return false;
  if (!thread) return true;
  const { files } = await sessionFilesFind("codex", folders);
  const file = files.find((each) => basename7(each).includes(thread));
  const facts = file === void 0 ? void 0 : await codexFactsRead(file).catch(() => void 0);
  return facts !== void 0 && facts.kind !== "automated";
}

var hostOwn = () => existsSync(join20(dirname5(dirname5(fileURLToPath(import.meta.url))), ".codex-plugin")) ? "codex" : "claude";
var personOnly = /* @__PURE__ */ new Set(["choose", "start", "library"]);
async function commandRun(command) {
  const places = overviewPlacesOf(process.env, hostOwn());
  const attended = () => sessionAttended(process.env, places.history);
  if (command === "offer") return offerMake(places, { attended: await attended() });
  if (command === "check") {
    await offerCheck(places);
    return {};
  }
  if (command === "decline") {
    const declined = await attended();
    const going = declined ? await runRead(places) : void 0;
    if (going?.state === "running" || going?.state === "paused") throw new SeedingError("already_running");
    if (declined) await offerAnswer(places, "declined");
    return { declined };
  }
  if (command === "status") return runStatus(places);
  if (command === "stop") return runStop(places);
  const input = await text(process.stdin).then(JSON.parse).catch(() => {
    throw new SeedingError("input_invalid");
  });
  if (command !== void 0 && personOnly.has(command) && !await attended()) throw new SeedingError("not_attended");
  if (command === "overview") return overviewMake(input, places);
  if (command === "choose") return choiceConfirm(input, places);
  if (command === "libraries") return librariesRecord(input, places);
  if (command === "start") return runStart(input, places);
  if (command === "library") return libraryChange(input, places);
  throw new SeedingError("input_invalid");
}
function codeOf(error) {
  if (error instanceof SeedingError) return error.code;
  const { code } = error;
  return code === "EPERM" || code === "EACCES" || code === "EROFS" ? "folder_locked" : "failed";
}
try {
  process.stdout.write(`${JSON.stringify({ ok: true, ...await commandRun(process.argv[2]) })}
`);
} catch (error) {
  const project = error instanceof SeedingError ? error.project : void 0;
  process.stdout.write(`${JSON.stringify({ ok: false, error: { code: codeOf(error), ...project === void 0 ? {} : { project } } })}
`);
  process.exitCode = 1;
}
