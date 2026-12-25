// Teamlib Cataloging, generated: do not edit. Licence notices: ./MEMPALACE-LICENSE.

var signInSteps = {
  claude: "/mcp, then plugin:teamlib:teamlib, then Authenticate",
  codex: "codex mcp login teamlib, in a terminal"
};
var batchMembers = 15;
var filingAttemptsMax = 7;
var termsRefusalCode = "terms_not_accepted";
var filingNamesMax = 9;
var libraryRetryMs = 6 * 60 * 6e4;
var libraryPlaceRetryMs = 10 * 6e4;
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
var madeKept = { entries: 40, contentChars: 4e3 };
var savedKept = { entries: 2e3, shown: 20, open: 10, shownChars: 1200 };
var openKept = { topics: 20, contentChars: 2e3 };
var openLabel = "Open, not decided";
var droppedLabel = "Dropped";
var noteLabel = "Session note";
var beforeCharsMax = 2e3;
var lineCharsMax = 8e3;
var workerDeadlineMs = 2 * 60 * 6e4;
var runOutputBytesMax = 32 * 1024 * 1024;
var lockStaleMs = 6 * 60 * 6e4;
var lockPidlessMs = 6e4;
var stepMarker = "Teamlib Cataloging step:";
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
var contentDefaultsLines = (saved, end = "") => contentDefaults.filter((category) => category.saved === saved).map(({ words }) => `  - ${words}${end}`).join("\n");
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
var entryChangeTool = "update_entry";
var filingTools = { create: "create_entry", library: "read_library", link: "link_entries", update: entryChangeTool };
var identityTools = { libraries: "list_libraries", members: "list_members" };
var claudeToolPrefix = "mcp__plugin_teamlib_teamlib__";
var codexToolPrefix = "mcp__teamlib__";
var claudeModels = { processing: "sonnet", filing: "haiku" };
var codexModel = { name: "gpt-6-luna", effort: "high" };
var codexModelRetryMs = 24 * 60 * 6e4;
var modelNames = {
  sonnet: "Claude Sonnet",
  haiku: "Claude Haiku",
  "gpt-6-luna": "GPT-6 Luna"
};
var hostNames = { claude: "claude-code", codex: "codex" };
var sourcePrefix = "teamlib-cataloging";
var statsEmpty = { filedByDay: {}, checkFlags: 0, givenUp: 0 };
var runtimeCurrent = "current";
var sessionStartMatcher = "startup|resume|clear|compact";
var dialogTools = ["AskUserQuestion", "request_user_input"];
var catalogingHooks = [
  { event: "SessionStart", name: "start", matcher: sessionStartMatcher, timeout: 5, required: true },
  { event: "UserPromptSubmit", name: "prompt", matcher: void 0, timeout: 5, required: true },
  { event: "PostToolUse", name: "question", matcher: dialogTools.join("|"), timeout: 5, required: false },
  { event: "Stop", name: "stop", matcher: void 0, timeout: 10, required: true },
  { event: "SessionEnd", name: "end", matcher: void 0, timeout: 3, required: true }
];
var entryKinds = ["decision", "rule", "preference", "principle", "workflow", "profile", "fix", "howto", "fact"];
var kindLabels = { decision: "Decision", rule: "Rule", preference: "Preference", principle: "Principle", workflow: "Workflow", profile: "Profile", fix: "Fix", howto: "How-to", fact: "Fact" };
var sourceLine = /(?:^|(?<=[.!?])\s+|\s*\n)\s*source:[^\n]*$/i;
var negationWords = ["not", "no", "never", "none", "nor", "neither", "nothing", "nobody", "nowhere", "without", "cannot"];
var scopeWords = ["always", "usually", "often", "sometimes", "must", "may", "might", "should", "only", "every", "each", "all", "both", "any", "some", "before", "after", "first", "last"];

import { randomUUID as randomUUID4 } from "node:crypto";
import { access as access2, appendFile, mkdir as mkdir5, readdir as readdir4, readFile as readFile7, rename as rename5, rm as rm3, stat as stat4, writeFile as writeFile5 } from "node:fs/promises";
import { dirname as dirname7, join as join13 } from "node:path";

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

var maskWindowChars = 1e6;
function messageMasked(message) {
  const masked = secretsMask(message.slice(0, maskWindowChars), "workKept");
  if (masked.length <= lineCharsMax && message.length <= maskWindowChars) return masked;
  const open3 = /-----BEGIN [A-Z ]*PRIVATE KEY-----(?![\s\S]*-----END [A-Z ]*PRIVATE KEY-----)[\s\S]*$/;
  return `${masked.slice(0, lineCharsMax).replace(open3, secretMask)} [cut]`;
}

var promptKinds = ["member", "unsure", "machine"];
function clickedBy(lastPrompt) {
  return lastPrompt === "member" ? "member" : "unsure";
}

var fieldsOf = (value) => (
  // Any object's fields can be read by name; each value stays unknown until its reader checks it.
  typeof value === "object" && value !== null ? value : {}
);

var labelPlain = (label) => label.replace(/\s*\(recommended\)\s*$/i, "");
function optionsChosen(offered, answer) {
  const options = (Array.isArray(offered) ? offered : []).flatMap((option) => {
    const { label, description } = fieldsOf(option);
    return typeof label === "string" && label !== "" ? [{ label, description: typeof description === "string" ? description : "" }] : [];
  });
  const longest = options.toSorted((a, b) => b.label.length - a.label.length);
  const chosen = [];
  let text2 = answer.trim();
  for (; ; ) {
    const found = longest.find(({ label }) => text2 === label || text2.startsWith(`${label}, `));
    if (found === void 0) return text2 === "" ? { chosen, text: text2 } : { chosen: [], text: answer.trim() };
    chosen.push({ ...found, label: labelPlain(found.label) });
    text2 = text2.slice(found.label.length + 2).trim();
  }
}

var codexNote = /^user_note:\s*/;
function dialogAnswersOf(input, output) {
  const { questions, answers, annotations, response, afkTimeoutMs } = outputFields(output);
  if (typeof afkTimeoutMs === "number") return [];
  const asked = [fieldsOf(input).questions, questions].find(Array.isArray)?.map(fieldsOf).filter(({ question }) => typeof question === "string") ?? [];
  if (typeof response === "string" && response.trim() !== "" && asked.length > 0) {
    return asked.some(({ isSecret }) => isSecret === true) ? [] : [{ question: asked.map(({ question }) => question).join("\n"), answer: response.trim() }];
  }
  return asked.flatMap(({ id, question, options, isSecret }) => {
    const { notes, unanswered } = fieldsOf(fieldsOf(annotations)[String(question)]);
    if (isSecret === true || unanswered !== void 0) return [];
    const given = fieldsOf(answers);
    const { picked, note } = answerParts(given[String(question)] ?? given[String(id)]);
    const { chosen, text: text2 } = optionsChosen(options, picked);
    const answer = [chosen.map(({ label }) => label).join(", "), text2, note, typeof notes === "string" ? notes.trim() : ""].filter((part) => part !== "").join(", ");
    const described = chosen.filter(({ description }) => description !== "").map(({ label, description }) => `${label}: ${description}`);
    return answer === "" ? [] : [{ question: [question, ...described].join("\n"), answer }];
  });
}
function answerParts(value) {
  const listed = Array.isArray(value) ? value : fieldsOf(value).answers;
  const texts = (Array.isArray(listed) ? listed : [value]).filter((text2) => typeof text2 === "string");
  return { picked: texts.filter((text2) => !codexNote.test(text2)).join(", "), note: texts.filter((text2) => codexNote.test(text2)).map((text2) => text2.replace(codexNote, "").trim()).join(", ") };
}
function outputFields(output) {
  if (typeof output !== "string") return fieldsOf(output);
  try {
    return fieldsOf(JSON.parse(output));
  } catch {
    return {};
  }
}

var envelope = /^<send_user_message_question_reply>([\s\S]*)<\/send_user_message_question_reply>$/;
var editorContext = /^# Context from my IDE setup:\n[\s\S]*\n## My request for Codex:\n/;
function dialogReplyOf(prompt) {
  const body = envelope.exec(prompt.trim().replace(editorContext, "").trim())?.[1];
  if (body === void 0) return void 0;
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return void 0;
  }
  const replies = (Array.isArray(parsed) ? parsed : [parsed]).flatMap((reply) => {
    const { question, answer } = fieldsOf(reply);
    return typeof question === "string" && typeof answer === "string" && answer.trim() !== "" ? [{ question, answer: answer.trim() }] : [];
  });
  return replies.length === 0 ? void 0 : replies;
}

import { homedir } from "node:os";
import { join } from "node:path";
function seedingFolderOf(env) {
  return join(env.HOME || homedir(), ".teamlib", "seeding");
}

import { execFileSync } from "node:child_process";

import { accessSync, constants } from "node:fs";
import { basename, delimiter, isAbsolute, join as join2 } from "node:path";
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
  return dirs.map((dir) => join2(dir, name)).find(runnable) ?? name;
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

import { readFile as readFile2 } from "node:fs/promises";
import { join as join5 } from "node:path";

import { readdir } from "node:fs/promises";
import { join as join4 } from "node:path";

import { readFile } from "node:fs/promises";
async function jsonRead(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return fallback;
  }
}

import { join as join3 } from "node:path";
function seedFilesOf({ seeding }) {
  return {
    runs: join3(seeding, "runs"),
    progress: join3(seeding, "progress"),
    lock: join3(seeding, "run.lock"),
    summary: join3(seeding, "summary.json")
  };
}

async function runRead(places, userId) {
  const { runs } = seedFilesOf(places);
  const names = userId === void 0 ? (await readdir(runs).catch(() => [])).filter((name) => name.endsWith(".json")) : [`${userId}.json`];
  const all = await Promise.all(names.map((name) => jsonRead(join4(runs, name), void 0)));
  const run = all.filter((each) => each !== void 0).toSorted((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  if (!run) return void 0;
  const { runId } = await jsonRead(join4(runs, `${run.userId}.stop`), {});
  return runId === run.runId && run.state !== "done" ? { ...run, state: "stopped", reason: "member" } : run;
}

async function runDue(places, host) {
  const run = await runRead(places);
  if (!run || run.state === "stopped" || run.state === "done") return void 0;
  const waitUntil = run.waitUntil[host];
  if (waitUntil !== void 0 && Date.parse(waitUntil) > Date.now()) return void 0;
  const holder = Number(await readFile2(join5(seedFilesOf(places).lock, "pid"), "utf8").catch(() => "NaN"));
  return Number.isInteger(holder) && alive(holder) ? void 0 : run;
}
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

import { join as join6 } from "node:path";
function catalogingPaths(env) {
  const data = env.CLAUDE_PLUGIN_DATA ?? env.PLUGIN_DATA;
  if (data === void 0 || data === "") return void 0;
  const root = join6(data, dataFolderName);
  return {
    root,
    sessions: join6(root, "sessions"),
    outbox: join6(root, "outbox"),
    setAside: join6(root, "set-aside"),
    keptTold: join6(root, "kept-told.json"),
    notSaved: join6(root, "not-saved"),
    saved: join6(root, "saved"),
    log: join6(root, "log.jsonl"),
    stats: join6(root, "stats.json"),
    lock: join6(root, "worker.lock"),
    hosts: join6(root, "hosts.json"),
    account: join6(root, "account.json"),
    runtime: join6(root, "runtime"),
    signedOut: join6(root, "signed-out.json"),
    codexModel: join6(root, "codex-model.json"),
    kick: join6(root, "worker.kick"),
    refused: join6(root, "worker.refused")
  };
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

import { join as join7 } from "node:path";
var manifests = [join7(".claude-plugin", "plugin.json"), join7(".codex-plugin", "plugin.json")];
async function pluginVersionOf(pluginRoot) {
  for (const manifest of manifests) {
    const { version } = await jsonRead(join7(pluginRoot, manifest), {});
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
import { join as join8 } from "node:path";
async function spoolCut(sessionDir) {
  const spool = join8(sessionDir, "spool.jsonl");
  const size = await stat(spool).then((info) => info.size).catch(() => 0);
  if (size === 0) return false;
  const parts = join8(sessionDir, "parts");
  await mkdir2(parts, { recursive: true, mode: 448 });
  return rename2(spool, join8(parts, `${String(Date.now()).padStart(15, "0")}-${process.pid}-${randomUUID2()}.jsonl`)).then(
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
import { access, cp, mkdir as mkdir3, readdir as readdir2, readFile as readFile3, readlink, realpath, rename as rename3, rm, stat as stat2, symlink, writeFile as writeFile2 } from "node:fs/promises";
import { dirname as dirname2, join as join9 } from "node:path";
var runtimeFiles = [join9(".claude-plugin", "plugin.json"), join9(".codex-plugin", "plugin.json"), ".mcp.json", join9("cataloging", "cataloging.mjs"), join9("cataloging", "MEMPALACE-LICENSE"), join9("hooks", "session-start.sh"), join9("cataloging", "pastSessions.mjs")];
var usedMark = ".used";
async function runtimeInstall(paths, script) {
  const root = dirname2(dirname2(script));
  if (dirname2(root) === paths.runtime) {
    const real = await realpath(root);
    await writeFile2(join9(real, usedMark), "");
    return join9(real, "cataloging", "cataloging.mjs");
  }
  const files = (await Promise.all(runtimeFiles.map(async (file) => await exists(join9(root, file)) ? [file] : []))).flat();
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update("\0").update(await readFile3(join9(root, file))).update("\0");
  const version = await pluginVersionOf(root);
  const name = `${version}_${hash.digest("hex").slice(0, 12)}`;
  const target = join9(paths.runtime, name);
  if (!await exists(join9(target, "cataloging", "cataloging.mjs"))) {
    const temporary = `${target}.${process.pid}.tmp`;
    await rm(temporary, { recursive: true, force: true });
    for (const file of files) {
      await mkdir3(dirname2(join9(temporary, file)), { recursive: true, mode: 448 });
      await cp(join9(root, file), join9(temporary, file));
    }
    await rename3(temporary, target).catch(() => rm(temporary, { recursive: true, force: true }));
  }
  await writeFile2(join9(target, usedMark), "");
  await currentPoint(paths.runtime, name, version);
  await runtimeOldRemove(paths.runtime, name);
  return join9(target, "cataloging", "cataloging.mjs");
}
var exists = (path) => access(path).then(() => true, () => false);
async function currentPoint(runtime, name, version) {
  const link = join9(runtime, runtimeCurrent);
  const now = await readlink(link).catch(() => "");
  if (now === name || now !== "" && versionOlder(version, now.split("_")[0] ?? "")) return;
  const temporary = `${link}.${process.pid}`;
  await rm(temporary, { force: true });
  await symlink(name, temporary);
  await rename3(temporary, link).catch(() => rm(temporary, { force: true }));
}
async function runtimeOldRemove(runtime, keep) {
  const current = await readlink(join9(runtime, runtimeCurrent)).catch(() => "");
  for (const name of await readdir2(runtime).catch(() => [])) {
    if (name === keep || name === current || name.startsWith(runtimeCurrent)) continue;
    const folder = join9(runtime, name);
    if (!await unusedLong(folder)) continue;
    const away = `${folder}.old-${process.pid}`;
    if (!await rename3(folder, away).then(() => true, () => false)) continue;
    if (await unusedLong(away)) await rm(away, { recursive: true, force: true });
    else await rename3(away, folder).catch(() => rm(away, { recursive: true, force: true }));
  }
}
async function unusedLong(folder) {
  const used = await stat2(join9(folder, usedMark)).catch(() => stat2(folder)).then((info) => info.mtimeMs, () => Date.now());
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
    const text2 = content.filter((block) => block.type === "text").map((block) => block.text ?? "").join("\n");
    if (text2 !== "") texts.unshift(text2);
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

import { readdir as readdir3, readFile as readFile4 } from "node:fs/promises";
import { basename as basename2, dirname as dirname4, join as join10 } from "node:path";
async function codexPluginActive(paths) {
  const data = dirname4(paths.root);
  const home = dirname4(dirname4(dirname4(data)));
  const [plugin = "", ...rest] = basename2(data).split("-");
  const marketplace = rest.join("-");
  const versions = await readdir3(join10(home, "plugins", "cache", marketplace, plugin)).catch(() => []);
  if (!versions.some((name) => !name.startsWith("."))) return false;
  const config = await readFile4(join10(home, "config.toml"), "utf8").catch(() => "");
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
import { readFile as readFile5, rename as rename4, rm as rm2, writeFile as writeFile4 } from "node:fs/promises";
import { basename as basename3, dirname as dirname5, join as join11 } from "node:path";
var addedMark = "codex-hooks.added";
var addedFirst = ["start", "prompt", "stop", "end"];
var userCommand = (data, name) => {
  const copy = join11(data, "cataloging", "runtime", runtimeCurrent);
  const script = join11(copy, "cataloging", "cataloging.mjs");
  return `[ -f "${script}" ] && command -v node >/dev/null 2>&1 && PLUGIN_DATA="${data}" PLUGIN_ROOT="${copy}" node "${script}" hook ${name} codex || true`;
};
async function codexUserHooksKeep(paths) {
  for (let attempt = 0; attempt < 3; attempt += 1) if (await hooksKeepOnce(paths)) return;
}
async function hooksKeepOnce(paths) {
  const data = dirname5(paths.root);
  if (basename3(dirname5(data)) !== "data" || basename3(dirname5(dirname5(data))) !== "plugins" || /["$`\\]/.test(data)) return true;
  const file = join11(dirname5(dirname5(dirname5(data))), "hooks.json");
  const text2 = await readFile5(file, "utf8").catch((error) => error.code === "ENOENT" ? "{}" : void 0);
  if (text2 === void 0) return true;
  let parsed;
  try {
    parsed = JSON.parse(text2);
  } catch {
    return true;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return true;
  const hooks = parsed.hooks ?? {};
  if (typeof hooks !== "object" || Array.isArray(hooks)) return true;
  const marked = await readFile5(join11(paths.root, addedMark), "utf8").then((names) => names.trim() === "" ? addedFirst : names.split("\n"), () => void 0);
  const ours = (handler) => typeof handler.command === "string" && handler.command.includes(join11(data, "cataloging", "runtime", runtimeCurrent));
  const wanted = marked === void 0 || Object.values(hooks).some((groups) => Array.isArray(groups) && groups.some((group) => (group.hooks ?? []).some(ours)));
  let changed = false;
  for (const { event, name, matcher, timeout } of catalogingHooks) {
    const command = userCommand(data, name);
    const groups = Array.isArray(hooks[event]) ? hooks[event] : [];
    const found = groups.flatMap((group) => group.hooks ?? []).find(ours);
    if (found !== void 0) {
      if (found.command !== command) [found.command, changed] = [command, true];
    } else if (wanted && marked?.includes(name) !== true) {
      hooks[event] = [...groups, { ...matcher === void 0 ? {} : { matcher }, hooks: [{ type: "command", command, timeout }] }];
      changed = true;
    }
  }
  if (changed) {
    const temporary = `${file}.${randomUUID3()}.tmp`;
    await writeFile4(temporary, `${JSON.stringify({ ...parsed, hooks }, null, 2)}
`, { mode: 384 });
    const now = await readFile5(file, "utf8").catch(() => "{}");
    if (now !== text2) {
      await rm2(temporary, { force: true });
      return false;
    }
    await rename4(temporary, file);
  }
  if (wanted) await writeFile4(join11(paths.root, addedMark), catalogingHooks.map(({ name }) => name).join("\n"), { mode: 384 });
  return true;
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

import { realpath as realpath3 } from "node:fs/promises";

import { readFile as readFile6, realpath as realpath2, stat as stat3 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { basename as basename4, dirname as dirname6, join as join12, resolve } from "node:path";

function addressKeyOf(address) {
  const clean = address.replace(/^([a-z][a-z\d+.-]*:\/\/)[^/]*@/i, "$1").replace(/[?#].*$/s, "");
  const parts = /^[a-z][a-z\d+.-]*:\/\/([^/]*)\/(.+)$/i.exec(clean) ?? /^(?:[^/@:]+@)?([^/:]{2,}):(.+)$/.exec(clean);
  const host = parts?.[1]?.replace(/:\d+$/, "") ?? "";
  const path = (parts?.[2] ?? "").replace(/^\/+|\/+$/g, "").replace(/\.git$/i, "");
  return host === "" || path === "" ? void 0 : `${host}/${path}`.toLowerCase();
}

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
  for (let top = resolve(cwd); top !== home; top = dirname6(top)) {
    const mark = join12(top, ".git");
    const found = await stat3(mark).catch(() => void 0);
    if (found !== void 0) {
      const gitDir = found.isDirectory() ? mark : await gitDirNamed(mark);
      return gitDir === void 0 ? void 0 : repositoryOf(top, gitDir);
    }
    if (dirname6(top) === top) return void 0;
  }
  return void 0;
}
async function gitDirNamed(file) {
  const named = /^gitdir: (.+)$/m.exec(await readFile6(file, "utf8"))?.[1];
  return named === void 0 ? void 0 : resolve(dirname6(file), named.trim());
}
async function repositoryOf(top, gitDir) {
  const common = await readFile6(join12(gitDir, "commondir"), "utf8").then(
    (path) => resolve(gitDir, path.trim()),
    () => /^(.+)[\\/]worktrees[\\/][^\\/]+$/.exec(gitDir)?.[1] ?? gitDir
  );
  const address = originOf(await readFile6(join12(common, "config"), "utf8").catch(() => ""));
  const folder = basename4(common).startsWith(".") ? dirname6(common) : top;
  const folderName = folder === top && common !== gitDir ? basename4(common, ".git") : basename4(folder);
  const key = addressKeyOf(address ?? "") ?? await realpath2(common).catch(() => common);
  return { name: addressNameOf(address) ?? folderName, key, folder };
}
function addressNameOf(address = "") {
  const path = address.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, "").replace(/[?#].*$/, "");
  const name = path.replace(/[\\/]+$/, "").replace(/[\\/]?\.git$/, "").split(/[\\/:]/).at(-1) ?? "";
  return /^[^@]*\w[^@]*$/.test(name) ? name : void 0;
}

async function projectKeyOf(cwd) {
  if (typeof cwd !== "string" || cwd === "") return void 0;
  const repository = await repositoryNameOf(cwd).catch(() => void 0);
  return repository?.key ?? await realpath3(cwd).catch(() => cwd);
}

import { basename as basename5 } from "node:path";
async function projectNameOf(given) {
  const cwd = typeof given === "string" ? given : "";
  const repository = cwd === "" ? void 0 : (await repositoryNameOf(cwd).catch(() => void 0))?.name;
  const own = repository ?? basename5(cwd);
  if (secretsMask(own).includes(emailMask)) return projectUnnamed;
  const name = own.replace(/[^\w.-]/g, "-").replace(/^[.-]+/, "").slice(0, 60);
  return name === "" || name.split(/[-_.]/).some((part) => secretsMask(part) !== part) ? projectUnnamed : name;
}

async function hookHandle(event, host, raw, script, env) {
  const paths = catalogingPaths(env);
  if (paths === void 0 || env[workerMarker] !== void 0) return;
  const input = raw.trim() === "" ? {} : JSON.parse(raw);
  const places = { seeding: seedingFolderOf(env) };
  const sessionId = (input.session_id ?? "").replace(/[^\w-]/g, "");
  const dir = join13(paths.sessions, sessionId);
  const viaUser = dirname7(dirname7(dirname7(script))) === paths.runtime;
  if (viaUser && !await codexPluginActive(paths)) return;
  if (sessionId !== "") await sessionKeep(dir, { sessionId, host, cwd: input.cwd, version: await pluginVersionOf(dirname7(dirname7(script))), viaUser }, env, event !== "end");
  if (event === "start") {
    if (host === "codex") await codexUserHooksKeep(paths).catch(() => void 0);
    return workerStart(paths, host, script, env);
  }
  if (event === "question" && !dialogTools.includes(input.tool_name ?? "")) return;
  if (sessionId === "" || !await turnFirst(dir, event, event === "question" ? input.tool_use_id : input.turn_id)) return;
  if (event === "question") return dialogAppend(dir, dialogAnswersOf(input.tool_input, input.tool_response), clickedBy(await lastPromptOf(dir)));
  if (event === "prompt") {
    const reply = dialogReplyOf(input.prompt ?? "");
    const line = reply === void 0 ? memberWordsOf(input.prompt ?? "") : void 0;
    await writeFile5(join13(dir, lastPromptMark), line?.kind ?? "member", { mode: 384 });
    if (line !== void 0) await spoolAppend(dir, line);
    if (reply !== void 0) await dialogAppend(dir, reply, "member");
    if (await catchUpDue(paths, sessionId) || await runDue(places, host)) await workerStart(paths, host, script, env);
    return;
  }
  if (event === "stop") {
    const answer = input.last_assistant_message ?? await answerOf(input.transcript_path);
    if (answer !== "") await spoolAppend(dir, { kind: "answer", text: answer });
    const cut = await messagesSpooled(dir) >= batchMembers && await spoolCut(dir);
    if (cut || await runDue(places, host)) await workerStart(paths, host, script, env);
    return;
  }
  await spoolCut(dir);
  await writeFile5(join13(dir, "ended"), "");
  return workerStart(paths, host, script, env);
}
var lastPromptMark = "last-prompt";
async function lastPromptOf(dir) {
  const noted = await readFile7(join13(dir, lastPromptMark), "utf8").catch(() => "");
  return promptKinds.find((kind) => kind === noted);
}
async function dialogAppend(dir, answered, by) {
  const lines = answered.flatMap(({ question, answer }) => [{ kind: "answer", text: question }, { kind: by, text: answer }]);
  if (lines.length > 0) await appendFile(join13(dir, "spool.jsonl"), lines.map(spoolLineOf).join(""), { mode: 384 });
}
async function workerStart(paths, host, script, env) {
  const clis = await jsonRead(paths.hosts, {});
  const recorded = clis[host];
  const usable = recorded !== void 0 && await access2(recorded).then(() => true).catch(() => false);
  if (!usable) await jsonWrite(paths.hosts, { ...clis, [host]: cliFind(host, env) });
  await workerSpawn(paths, script, env);
}
async function catchUpDue(paths, sessionId) {
  const kicked = await stat4(paths.kick).then((info) => info.mtimeMs, () => 0);
  if (Date.now() - kicked < catchUpIntervalMs) return false;
  if ((await readdir4(paths.outbox).catch(() => [])).some((file) => file.endsWith(".json"))) return true;
  const parts = await readdir4(join13(paths.sessions, sessionId, "parts")).catch(() => []);
  if (parts.some((part) => part.endsWith(".jsonl"))) return true;
  return (await readdir4(paths.sessions).catch(() => [])).some((id) => id !== sessionId);
}
async function turnFirst(dir, event, turnId) {
  const turn = (turnId ?? "").replace(/[^\w-]/g, "");
  if (turn === "" || event === "start" || event === "end") return true;
  await mkdir5(join13(dir, "turns"), { recursive: true, mode: 448 });
  return writeFile5(join13(dir, "turns", `${event}-${turn}`), "", { flag: "wx", mode: 384 }).then(() => true, () => false);
}
async function sessionKeep(dir, seen, env, running2) {
  const { sessionId, host } = seen;
  await mkdir5(dir, { recursive: true, mode: 448 });
  const recorded = await readFile7(join13(dir, "version"), "utf8").catch(() => "");
  if (recorded === "" || !versionOlder(seen.version, recorded)) {
    const aside = join13(dir, `version.${randomUUID4()}`);
    await writeFile5(aside, seen.version, { mode: 384 });
    await rename5(aside, join13(dir, "version"));
  }
  if (seen.viaUser) await writeFile5(join13(dir, "user-hooks"), "", { mode: 384 });
  const path = join13(dir, "state.json");
  if (await jsonRead(path, void 0) === void 0) {
    const [project, projectKey] = await Promise.all([projectNameOf(seen.cwd), projectKeyOf(seen.cwd)]);
    await jsonWrite(path, { sessionId, host, project, ...projectKey === void 0 ? {} : { projectKey }, batches: 0, failures: 0 });
  }
  if (host === "claude" && env.CLAUDE_PID !== void 0 && /^\d+$/.test(env.CLAUDE_PID)) await writeFile5(join13(dir, "host.pid"), env.CLAUDE_PID, { mode: 384 });
  if (running2) await rm3(join13(dir, "ended"), { force: true });
}
async function spoolAppend(dir, line) {
  await appendFile(join13(dir, "spool.jsonl"), spoolLineOf(line), { mode: 384 });
}
function spoolLineOf(line) {
  return `${JSON.stringify({ ...line, text: messageMasked(line.text), at: (/* @__PURE__ */ new Date()).toISOString() })}
`;
}
async function messagesSpooled(dir) {
  const spool = await readFile7(join13(dir, "spool.jsonl"), "utf8").catch(() => "");
  return spool.split("\n").filter((line) => /^\{"kind":"(?:member|unsure|machine)"/.test(line)).length;
}

import { spawn as spawn2 } from "node:child_process";
import { stat as stat5 } from "node:fs/promises";
import { dirname as dirname8, join as join14 } from "node:path";
var noticeTimeoutMs = 2e3;
async function sessionStartNotice(paths, script, raw, env) {
  const copy = dirname8(dirname8(script));
  const exists2 = (file) => stat5(file).then(() => true, () => false);
  const notice = join14(copy, "hooks", "session-start.sh");
  if (dirname8(copy) !== paths.runtime || !await exists2(join14(paths.root, codexPluginHooksOffMark)) || !await exists2(notice) || !await codexPluginActive(paths)) return "";
  return new Promise((resolve2) => {
    const child = spawn2("sh", [notice], { env, stdio: ["pipe", "pipe", "ignore"], timeout: noticeTimeoutMs });
    let out = "";
    child.stdout.on("data", (chunk) => out += chunk.toString("utf8"));
    child.on("error", () => resolve2(""));
    child.on("close", (code) => resolve2(code === 0 ? out : ""));
    child.stdin.on("error", () => void 0);
    child.stdin.end(raw);
  });
}

import { randomUUID as randomUUID5 } from "node:crypto";
import { appendFile as appendFile2, readFile as readFile8, rename as rename6, rm as rm4, writeFile as writeFile6 } from "node:fs/promises";
import { join as join15 } from "node:path";

var seedingNotes = false;
var seedFailuresMax = 3;
var seedPauseMs = 30 * 6e4;
var seedUnreachableMs = [15e3, 6e4, 5 * 6e4, 15 * 6e4];
var seedWaitHereMs = 6e4;
var seedLockLookMs = 2e3;
var partMessagesFull = 50;
var partMessagesMax = 60;
var pastSourceMark = "past-session";
var dashboardUrl = "https://app.teamlib.ai";

async function pastHeldBack(places, waiting2) {
  const personOf = ({ source, account }) => source.endsWith(`/${pastSourceMark}`) ? account?.userId : void 0;
  const people = [...new Set(waiting2.flatMap((entry) => personOf(entry) ?? []))];
  const holds = new Map(await Promise.all(people.map(async (userId) => {
    const run = await runRead(places, userId);
    return [userId, { stopped: run?.reason === "member", projects: run?.heldBack ?? [] }];
  })));
  return (entry) => {
    const hold = holds.get(personOf(entry) ?? "");
    return hold !== void 0 && (hold.stopped || entry.projectKey !== void 0 && hold.projects.includes(entry.projectKey));
  };
}

var replacesLink = "replaces";
function filingCallOf({ name, content, source, agentSessionId, libraryId, libraryCheck, link, update }) {
  const library = libraryId === void 0 ? {} : { libraryId };
  if (link !== void 0) return { tool: filingTools.link, args: { ...link, type: replacesLink } };
  if (update !== void 0) return { tool: filingTools.update, args: { id: update.id, content, expectedVersion: update.expectedVersion } };
  if (libraryCheck === true && libraryId !== void 0) return { tool: filingTools.library, args: { libraryId } };
  return { tool: filingTools.create, args: { name, content, source, ...library, ...agentSessionId === void 0 ? {} : { agentSessionId } } };
}

var inputBlock = (input) => `

\`\`\`json
${JSON.stringify(input)}
\`\`\``;
var rewritePrompt = (messages) => `${stepMarker} rewrite
You turn a member's chat messages into short, plain statements for a team's knowledge library. For each message in
the JSON below, write what it says or asks in one or two short sentences: drop greetings, thanks and filler; keep
every answer that shows where the member stands, in their own words ("yes", "okay", "sounds good", "great", "hmm",
"maybe", "not sure"), as the first words when it came first: it is never small talk; keep every name, number, date, time, amount, identifier, link, path, piece of code and quoted text exactly as written, and
keep every "not", "never" and "no". Add nothing that is not in the message. A message that is only small talk
becomes an empty text. Answer with the JSON object only: {"messages": [{"ordinal": n, "text": "..."}]}, one item
per message, same ordinals.${inputBlock({ messages })}`;
var privateMattersRule = `- Leave out private matters and other people's personal details, in entries, open topics and the session note: the
  member's health, family, money, relationships or feelings about colleagues, and anyone's private contact details,
  private life or HR matters (such as an illness, a performance review or a dismissal). Keep the work facts next to
  them, also when their reason is private: save them without that reason. Work facts are who decided something, who
  owns or does a task and who does not, when someone can work, what a customer asked for, and the customer details the
  next rule keeps. "quote" is only checked, never saved, so it may hold a private part. Leave out a topic that is only
  private.`;
var knowledgeClues = `Read all of it for what a teammate could use again, not only decisions and fixes: how something is done, step by step;
pushbacks, corrections and complaints, and the reason behind them; rules for the future; limits; what something is or is
not; models and competitors; links and places; facts said in passing; requests to keep something. These are hints, not
a filter. Said once is enough. One sentence can give several entries: "look in Linear for this customer" gives two
profile answers, where the company keeps customer information and where this customer's is.
A pushback or an ask to redo, rename, move or test something differently that shows a general way of working ("tests
go in area folders", "write a failing test first") is a principle, also when nobody asked to keep it; a fix to the
piece of work itself ("make this title shorter", a word, a color) is not saved. What the member took back is never
mentioned in any entry. Thinking aloud is open.
An exception ("just this time", "only for this one"), also one in "exceptions", is never a rule, principle, preference
or workflow, and what was done under it is not how it is done.`;
var keptOut = `- Customers are the team's work. Keep, with the amounts and the work e-mail addresses as they were said:
${contentDefaultsLines(true, ";")}
- Never write down, anywhere in your answer except "quote" (titles, entries, links, file names, the note, open topics,
  exceptions):
${contentDefaultsLines(false, ";")}
  This rule overrides keeping numbers exact and copying an entry word for word. When a sentence holds both, keep the
  useful part without the values ("next year's forecast is in the board deck"): never drop the whole topic for them.
  Keep a link only when it leads to a place colleagues share, and never a link or file name whose words carry a value
  that is never written down: name it by what it is instead ("the board deck").`;
var newKinds = `  - principle: how the member, the company or a customer wants work done or judged, with the reason.
  - workflow: a way of working the member explained or approved. Content: when to use it, numbered steps, templates
    or files, checks. Give a file by a link colleagues can open, never a path on one computer; without one, name it and
    say that no shared link is known yet.
  - profile: one answer about a project, customer or company (never a tool, file or person), a small entry each. Title:
    "<its name>: " and one of: what it is, what it is not, who it is for, which tools it uses, where it lives, what it
    is modeled on, who competes with it, where its information is kept. Content ends with "Source:" and who said it,
    or the file or link.`;
var extractPrompt = (input) => `${stepMarker} extract
You catalog a work conversation for a team's knowledge library. "batch" below is the newest part of the
conversation, compacted (a line that starts with "Member:" is the member, one with "Agent:" their AI agent, one with
"Unsure:" a pasted text or a message of somebody else: take facts and fixes from it, never a yes or a no; the
indented lines below one go on with the same speaker, whatever they say). "memberWords" are the member's messages of
the batch as they wrote them: quote from there, as the batch words them otherwise. "before" is the last exchange before this part,
for context only: it is already cataloged, but an answer in the batch may be about it. "note" is the session note so
far. "openTopics" are the topics earlier parts left open, each with an "id"; "exceptions" what the member allowed only once. "project" is the project the session works in. "earlier"
holds entries already saved: this session's own, and the closest ones of other sessions, each with its project and
where its topic stands (long ones cut), and an "id" when a new entry may replace or improve it.
${knowledgeClues}
Go through the batch topic by topic and ask: what is the topic, and where does it stand?
- decided: the member agreed to it or stated it in their own words. An agent's suggestion, recommendation or summary
  is never a decision by itself. A choice the agent made alone is not decided either.
- dropped: the member clearly said no to it. Doubt ("not sure", "not fully sold", "hmm") is not a no, and the agent
  then saying it is parked does not make it one: the topic is open.
- open: discussed, but the member has not answered or is still thinking. It stays open even if the agent sounds
  certain. A fix or how-to that was only proposed is open too, until it is done or the member agrees.
First go through "openTopics" one by one and look for the member's answer in the batch. When the member approves a
solution as a whole ("this looks good", "agreed"), every part of it that was presented just before is decided; save it
with its content, not only the fact that it was agreed.
Answer with the JSON object only:
- "sessionNote": the session note after this part: what the session was about, what was done and settled, in at most
  120 words, plain prose; keep names, numbers, dates and identifiers of the work exact (never contact details).
- "entries": what to save now. Only decided topics, dropped topics whose rejection a teammate would need to know (with
  what was rejected and why, unless the reason is private), and lasting facts, fixes or how-tos that were established. Each is {"status", "kind",
  "title", "content", "quote", "basis", "settles", "everywhere", "replaces", "improves"}: status is decided, dropped or fact; kind is one of decision, rule, preference (the
  member settled it), fix, howto, fact, or:
${newKinds}
  quote is the member's words that decide it, copied exactly
  from one message of "memberWords": a whole sentence, or several that follow each other, with nothing left out or
  replaced by "..."; without such words, or when the member took them back right after, the topic is not decided. It is empty for a fact. A text that says somebody decided is never a fact; basis is what
  makes it settled: member (the quote), done (it was carried out in the conversation), seen (it was measured, read or
  looked up there), proposed (somebody suggested it and nobody answered: then it belongs to "openTopics"); settles is
  the "id" of the topic in "openTopics" that the entry answers, whatever title you give it now, empty for none; everywhere is true only if the entry plainly holds in every project of the member, such as how they
  like to work, and false if it is about this project or if you are unsure; replaces is the "id" of the entry in
  "earlier" that answered the same question and no longer counts, because the member now answers it otherwise, withdraws
  it, or settles what was saved as open. Empty if there is none or you are unsure: an entry on a related question, or one
  that still counts beside the new one, is not replaced.
  improves is the "id" of the entry in "earlier" that this one adds to: the same decision, rule, workflow, principle or
  profile answer, which still says the same, and now gets more, such as a step, a template or link, a check, a reason
  or an answer. Its content is then the whole improved entry: the earlier one's content copied word for word (this
  rule overrides the ten-word one below), with what is new added where it belongs, and replaces stays empty. An entry that says something else than the earlier one, or takes part of
  it back, improves nothing: it replaces it. Empty if there is none or you are unsure.
- "openTopics": only the topics this part opened, and earlier ones it changed, each {"id", "title", "content"}: id is
  the earlier one's, empty for a new one. An earlier topic you do not name stays open as it is, so never repeat one that
  did not change. Content says what is proposed, by whom, and what the member said of it so far. An open topic is a
  question someone still has to decide: a next step, a check to run, a merge that waits or an offer of help is none.
- "closedTopics": the ids of earlier topics that are no question any more although no entry settles them.
- "exceptions": the exceptions this part made, each {"title", "content"}: what was allowed, for what, and that it holds
  only there.
- "skipped": what you left out on purpose, each {"what", "why"}: already saved, or only true for a day.
Rules:
- Put everything about one topic in one entry, as long as it needs to be to understand it alone: what, why (never a
  private reason), what was ruled out, limits.
- If an entry in "earlier" already says it, skip it, also when it says it in other words. If it changes or adds to one,
  save the new version. One saved as open that the member decides or drops now is saved as decided or dropped; one
  that comes up again without an answer is listed in "openTopics" under its title, so that the next part knows of it. An entry of another project speaks for this one only if it plainly applies everywhere.
- Ask of every entry and open topic: "will this still be useful in a month?" If not (a status, a count of today, a PR that is ready, a step that is
  done), skip it. If such a status holds a lesson that lasts, save the lesson without the status.
- Title: plain words, at most 100 characters, without the kind, the project in brackets, a code or a date; an entry
  about one customer, company or project itself starts with its name and a colon.
- Write everything except "quote" in your own words: never take over more than ten words in a row from the
  conversation, the agent's included (an entry that does is dropped whole), and never copy passwords, keys or tokens.
${privateMattersRule}
${keptOut}${inputBlock(input)}`;
var guardEntriesFile = "entries.json";
var guardSeedingFile = "seeding.json";
var guardHeldFile = "held.jsonl";
var guardReadsFile = "reads.jsonl";
var guardDecisionsFile = "decisions.jsonl";
var guardRunAccountFile = "run-account.json";
var filingPrompt = (entries) => `${stepMarker} file
Make each of the "calls" in the JSON below, in order, one at a time, one call after another (never several calls at
once). Before each of them, read who is signed in now: call the ${identityTools.libraries} tool with no arguments, then the
${identityTools.members} tool with {"orgId": <the defaultOrgId it answered>}. Then make the call itself: its "tool", with exactly its
"arguments", every one of them, each value copied word for word. No other arguments, no other tools. A call that is
refused stays refused: go on with the next one, again reading who is signed in first. When all calls are done, answer
"Filed."${inputBlock({
  calls: entries.map((entry) => {
    const { tool, args } = filingCallOf(entry);
    return { tool, arguments: args };
  })
})}`;
var accountPrompt = `${stepMarker} account
Read who is signed in to Teamlib now: call the ${identityTools.libraries} tool with no arguments, then the ${identityTools.members} tool with
{"orgId": <the defaultOrgId it answered>}. No other tools and no other arguments. Then answer "Read."${inputBlock({})}`;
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
var objectOf = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
var text = { type: "string" };
var extractSchema = objectOf({
  sessionNote: text,
  entries: {
    type: "array",
    items: objectOf({
      status: { type: "string", enum: ["decided", "dropped", "fact"] },
      kind: { type: "string", enum: [...entryKinds] },
      title: text,
      content: text,
      quote: text,
      basis: { type: "string", enum: ["member", "done", "seen", "proposed"] },
      settles: text,
      everywhere: { type: "boolean" },
      replaces: text,
      improves: text
    })
  },
  openTopics: { type: "array", items: objectOf({ id: text, title: text, content: text }) },
  closedTopics: { type: "array", items: text },
  exceptions: { type: "array", items: objectOf({ title: text, content: text }) },
  skipped: { type: "array", items: objectOf({ what: text, why: text }) }
});
var replacePrompt = (pairs) => `${stepMarker} replace
Each pair in the JSON below holds two entries of a team's knowledge library: "older" is saved, "newer" is about to be
saved. Somebody says that the newer one replaces the older one, so that readers of the older one are sent to the newer.
Check it. For each pair, first write the question the older entry answers and the question the newer one answers. Then
"same" is true only if it is one and the same question about the same thing, and a reader who follows the newer answer
must no longer follow the older one. It is false if the two only share a topic or some words, if both can hold side by
side, if the newer one is about one part of the older one and the rest still holds, or if you are unsure. An older one
that begins with "Open, not decided" has no answer yet: it is replaced when the newer one answers its question.
Answer with the JSON object only: {"pairs": [{"pair": n, "olderQuestion": "...", "newerQuestion": "...", "same": true or
false}]}, one item per pair, same numbers.${inputBlock({ pairs })}`;
var replaceSchema = objectOf({
  pairs: { type: "array", items: objectOf({ pair: { type: "integer" }, olderQuestion: text, newerQuestion: text, same: { type: "boolean" } }) }
});
var quotedList = (words) => words.map((word) => `"${word}"`).join(", ");
var improvePrompt = (pairs) => `${stepMarker} improve
Each pair in the JSON below holds two entries of a team's knowledge library: "older" is saved, "newer" is about to take
its place as an improved version of it, and the older text is then kept only in its history. Check it. For each pair,
first write what the older entry says and what the newer one adds to it. Then "adds" is true only if the newer one still
says everything the older one says, meaning the same, and only adds to it: more steps, a template or link, a check, a
reason, an answer, more detail. It is false if the newer one changes, narrows or takes back anything the older one says
(another day, owner, number or way, a "no longer"), if it is about another question, or if you are unsure.
Answer with the JSON object only: {"pairs": [{"pair": n, "olderSays": "...", "newerAdds": "...", "adds": true or
false}]}, one item per pair, same numbers.${inputBlock({ pairs })}`;
var improveSchema = objectOf({
  pairs: { type: "array", items: objectOf({ pair: { type: "integer" }, olderSays: text, newerAdds: text, adds: { type: "boolean" } }) }
});
var rewordPrompt = (entries) => `${stepMarker} reword
Each entry in the JSON below repeats a passage of a conversation word for word. Write it again in your own words: build
the sentences differently, so that nowhere more than eight words in a row stay as they are. Keep the meaning, every
name, number, date, link and identifier, every negation (${quotedList(negationWords)} and every "n't" form, such as
"isn't") and every word of how often, how sure, how many or in which order (${quotedList(scopeWords)}), using the same
words and adding none of these, and the steps in their order. Add nothing. Answer with
the JSON object only: {"entries": [{"ordinal": n, "title": "...", "content": "..."}]}, one item per entry, same
ordinals.${inputBlock({ entries })}`;
var rewordSchema = objectOf({ entries: { type: "array", items: objectOf({ ordinal: { type: "integer" }, title: text, content: text }) } });

function accountSame(a, b) {
  return a !== void 0 && b !== void 0 && a.userId === b.userId && a.orgId === b.orgId;
}

var optionalArg = "agentSessionId";
function filingCallExact(entry, tool, args) {
  const expected = filingCallOf(entry);
  const given = (name) => args[name] === expected.args[name] || name === optionalArg && !(name in args);
  return tool === expected.tool && Object.keys(args).every((name) => name in expected.args) && Object.keys(expected.args).every(given);
}

var isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function objectIn(text2) {
  for (const candidate of [text2, text2.slice(text2.indexOf("{"), text2.lastIndexOf("}") + 1)]) {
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
  if (entry === void 0) return { allowed: false, reason: "Only the identity reads and the exact call of an entry of this filing run are allowed." };
  const account = filingIdentityOf(state.fresh);
  if (state.heldBack?.includes(entry.name)) return { allowed: false, stopped: true, reason: "The member stopped learning from past sessions; this entry waits.", entry, ...account === void 0 ? {} : { account } };
  if (account === void 0) return { allowed: false, reason: "Right before each entry, read who is signed in: list_libraries, then list_members of its defaultOrgId.", entry };
  const expected = entry.account ?? state.runAccount ?? account;
  if (!accountSame(expected, account)) return { allowed: false, reason: "This entry was made under another Teamlib account; it waits until that account is signed in.", entry, account };
  return { allowed: true, reason: "The exact call of an entry, under the account it was made under.", entry, account };
}

var filingToolNames = Object.values(filingTools);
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
  const { allowed, reason, entry, account, stopped } = filingCallDecision(tool, args, entries, state);
  const record = {
    ...filingToolNames.includes(tool) ? { create: true } : {},
    ...entry === void 0 ? {} : { decision: { name: entry.name, allowed, ...account === void 0 ? {} : { account }, ...stopped ? { stopped } : {} } }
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

var readsPeek = async (runFolder) => jsonLines(await readFile8(join15(runFolder, guardReadsFile), "utf8").catch(() => ""));
async function readsTake(runFolder) {
  const taken = join15(runFolder, `reads-used-${randomUUID5()}.jsonl`);
  try {
    await rename6(join15(runFolder, guardReadsFile), taken);
  } catch {
    return [];
  }
  const reads = jsonLines(await readFile8(taken, "utf8").catch(() => ""));
  await rm4(taken, { force: true });
  return reads;
}
async function guardRun(runFolder, host, hookInput) {
  const entries = await readFile8(join15(runFolder, guardEntriesFile), "utf8").then((text2) => JSON.parse(text2)).catch(() => []);
  const runAccount = await runAccountRead(runFolder);
  let heldBack = [];
  const state = (fresh2) => ({ fresh: fresh2, ...runAccount === void 0 ? {} : { runAccount }, heldBack });
  const peeked = await readsPeek(runFolder);
  let answer = filingGuard(hookInput, host, entries, state(peeked));
  if (answer.read !== void 0) await appendFile2(join15(runFolder, guardReadsFile), `${JSON.stringify(answer.read)}
`, { mode: 384 });
  if (answer.create !== true) return answer.output;
  heldBack = await heldBackNow(runFolder, entries);
  if (heldBack.length > 0) {
    await appendFile2(join15(runFolder, guardHeldFile), `${JSON.stringify({ heldBack })}
`, { mode: 384 });
    answer = filingGuard(hookInput, host, entries, state(peeked));
  }
  const event = hookEventOf(hookInput);
  if (host === "codex" && event === "PreToolUse" && answer.decision?.allowed === true) return answer.output;
  const fresh = await readsTake(runFolder);
  if (!(host === "codex" && event === "PreToolUse")) answer = filingGuard(hookInput, host, entries, state(fresh));
  const { decision } = answer;
  if (decision === void 0) return answer.output;
  if (runAccount === void 0 && decision.account !== void 0) await runAccountKeep(runFolder, decision.account);
  await appendFile2(join15(runFolder, guardDecisionsFile), `${JSON.stringify(decision)}
`, { mode: 384 });
  return answer.output;
}
async function heldBackNow(runFolder, entries) {
  const seeding = await readFile8(join15(runFolder, guardSeedingFile), "utf8").then((text2) => JSON.parse(text2), () => void 0);
  if (typeof seeding !== "string") return [];
  const held = await pastHeldBack({ seeding }, entries);
  return entries.filter(held).map(({ name }) => name);
}
async function runAccountRead(runFolder) {
  let text2;
  try {
    text2 = await readFile8(join15(runFolder, guardRunAccountFile), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return void 0;
    throw error;
  }
  let account = null;
  try {
    account = JSON.parse(text2);
  } catch {
  }
  if (typeof account?.userId !== "string" || typeof account.orgId !== "string") throw new Error("The run account record names no account.");
  return { userId: account.userId, orgId: account.orgId };
}
async function runAccountKeep(runFolder, account) {
  try {
    await writeFile6(join15(runFolder, guardRunAccountFile), JSON.stringify(account), { mode: 384, flag: "wx" });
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

import { join as join45 } from "node:path";

import { realpathSync } from "node:fs";
import { homedir as homedir5, tmpdir } from "node:os";

import { homedir as homedir3 } from "node:os";
import { join as join16 } from "node:path";
function historyFoldersOf(env) {
  return { claude: env.CLAUDE_CONFIG_DIR || join16(homedir3(), ".claude"), codex: env.CODEX_HOME || join16(homedir3(), ".codex") };
}

import { readdirSync } from "node:fs";
import { homedir as homedir4 } from "node:os";
import { join as join17 } from "node:path";
function dataFoldersFind(env) {
  const home = env.HOME || homedir4();
  const roots = [join17(env.CLAUDE_CONFIG_DIR || join17(home, ".claude"), "plugins", "data"), join17(env.CODEX_HOME || join17(home, ".codex"), "plugins", "data")];
  return roots.flatMap((root) => {
    try {
      return readdirSync(root).filter((name) => name.startsWith("teamlib")).map((name) => join17(root, name));
    } catch {
      return [];
    }
  });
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

import { writeFile as writeFile8 } from "node:fs/promises";
import { dirname as dirname9, join as join22 } from "node:path";

var CatalogingError = class extends Error {
  code;
  transient;
  constructor(code, transient) {
    super(code);
    this.code = code;
    this.transient = transient;
  }
};

import { readFile as readFile9 } from "node:fs/promises";
import { homedir as homedir6 } from "node:os";
import { join as join18 } from "node:path";
var authKeys = ["apiKeyHelper", "awsAuthRefresh", "awsCredentialExport", "gcpAuthRefresh", "forceLoginMethod", "forceLoginOrgUUID"];
var loadingVariables = /^(CLAUDE_CODE_PLUGIN_DIRS|CLAUDE_CODE_USE_COWORK_PLUGINS|ENABLE_CLAUDEAI_MCP_SERVERS|TEAMLIB_CATALOGING_RUN)$/;
async function claudeAuthSettings(env) {
  const folder = env.CLAUDE_CONFIG_DIR ?? join18(env.HOME ?? homedir6(), ".claude");
  let settings = {};
  try {
    const parsed = JSON.parse(await readFile9(join18(folder, "settings.json"), "utf8"));
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) settings = parsed;
  } catch {
    return {};
  }
  const kept = Object.fromEntries(Object.entries(settings).filter(([key, value]) => authKeys.includes(key) && typeof value === "string"));
  const variables = typeof settings.env === "object" && settings.env !== null ? Object.entries(settings.env) : [];
  const envKept = Object.fromEntries(variables.filter(([key, value]) => !loadingVariables.test(key) && typeof value === "string"));
  return { ...kept, ...Object.keys(envKept).length > 0 ? { env: envKept } : {} };
}

import { spawn as spawn3 } from "node:child_process";
var sessionVariables = /^(CLAUDECODE|CLAUDE_CODE_SESSION_ID|CLAUDE_CODE_ENTRYPOINT|CLAUDE_PID|CODEX_THREAD_ID)$/;
function cliRun(command, args, prompt, options) {
  const env = Object.fromEntries(Object.entries(options.env).filter(([key]) => !sessionVariables.test(key)));
  return new Promise((resolve2, reject) => {
    const child = spawn3(command, args, { cwd: options.cwd, env, stdio: ["pipe", "pipe", "ignore"], detached: true });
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
      resolve2({ stdout: Buffer.concat(chunks).toString("utf8"), code: bytes > runOutputBytesMax ? null : code });
    });
    child.stdin.on("error", () => void 0);
    child.stdin.end(prompt);
  });
}

import { writeFile as writeFile7 } from "node:fs/promises";
import { join as join19 } from "node:path";
async function guardFilesWrite(runFolder, entries, env) {
  await writeFile7(join19(runFolder, guardEntriesFile), JSON.stringify(entries), { mode: 384 });
  await writeFile7(join19(runFolder, guardSeedingFile), JSON.stringify(seedingFolderOf(env)), { mode: 384 });
}

function answerFailed(isError, text2) {
  return isError || /"isError"\s*:\s*true|"error"\s*:\s*\{/.test(text2.replaceAll('\\"', '"'));
}

function entryIdOf(answer) {
  return /"entry"\s*:\s*\{[^{}]*"id"\s*:\s*"([^"]+)"/.exec(answer.replaceAll('\\"', '"'))?.[1];
}

function entryOwned(answer, account) {
  let parsed = answer;
  try {
    parsed = JSON.parse(answer);
  } catch {
  }
  const { created, entry } = toolAnswerJson(parsed) ?? {};
  if (created !== false) return true;
  return typeof entry === "object" && entry !== null && "createdBy" in entry && entry.createdBy === account.userId;
}

function entryVersionOf(answer) {
  let parsed = answer;
  try {
    parsed = JSON.parse(answer);
  } catch {
  }
  const { entry } = toolAnswerJson(parsed) ?? {};
  const version = typeof entry === "object" && entry !== null && "version" in entry ? entry.version : void 0;
  return typeof version === "number" && Number.isInteger(version) && version >= 1 ? version : void 0;
}

var transientPattern = /unauthenticated|unauthori[sz]ed|rate.?limit|too many requests|\b(?:429|50[0234])\b|unavailable|timed? ?out|internal|connection|network|overloaded/i;
var codePattern = /"code"\s*:\s*"(\w+)"/;
var staleCodes = /* @__PURE__ */ new Set(["version_conflict", "conflict", "not_found", "forbidden"]);
function filingOutcomeOf({ agentSessionId, libraryId, libraryCheck, link, update }, isError, text2) {
  const plain3 = text2.replaceAll('\\"', '"');
  if (!answerFailed(isError, text2)) {
    if (link !== void 0) return "linked";
    if (libraryCheck === true) return libraryOutcome(text2);
    return entryIdOf(plain3) === void 0 ? "waiting" : "filed";
  }
  const code = codePattern.exec(plain3)?.[1];
  if (code === termsRefusalCode) return "terms";
  if (update !== void 0 && staleCodes.has(code ?? "")) return "stale";
  if (link === void 0 && code === "version_conflict") return "taken";
  if (link === void 0 && code === "conflict") return libraryId === void 0 ? "taken" : "conflict";
  if (link === void 0 && libraryId !== void 0 && (code === "forbidden" || code === "not_found")) return "unreachable";
  if (agentSessionId !== void 0 && code === "input_invalid" && plain3.includes("agentSessionId")) return "sessionUnknown";
  return transientPattern.test(plain3) ? "waiting" : "refused";
}
function answerObjectOf(text2) {
  let parsed = text2;
  try {
    parsed = JSON.parse(text2);
  } catch {
  }
  return toolAnswerJson(parsed);
}
function libraryOutcome(text2) {
  const { found, library } = answerObjectOf(text2) ?? {};
  if (found === false) return "unreachable";
  const status = typeof library === "object" && library !== null && "status" in library ? library.status : void 0;
  if (typeof status !== "string") return "waiting";
  return status === "archived" ? "unreachable" : "taken";
}

function filingCallOutcome(entries, tool, args, isError, answer) {
  const exact = [...entries.values()].find((entry2) => filingCallExact(entry2, tool, args));
  const named = typeof args.name === "string" ? entries.get(args.name) : void 0;
  const updated = tool === filingTools.update ? [...entries.values()].find(({ update }) => update !== void 0 && update.id === args.id) : void 0;
  const entry = exact ?? named ?? updated ?? (tool === filingTools.link ? linkAsked([...entries.values()], args) : void 0);
  if (entry === void 0) return void 0;
  if (exact === void 0 && !answerFailed(isError, answer)) return [entry.name, "mismatch"];
  return [entry.name, filingOutcomeOf(entry, isError, answer)];
}
function linkAsked(entries, { fromEntryId, toEntryId }) {
  const linking = entries.filter(({ link }) => link !== void 0);
  return linking.find(({ link }) => [link?.fromEntryId, link?.toEntryId].some((id) => id === fromEntryId || id === toEntryId)) ?? linking[0];
}

var unsettled = /* @__PURE__ */ new Set(["waiting", "held", "refused", "terms"]);
function filingRunOutcomes(entries, calls, record, skippedCounts) {
  const { decisions, runAccount, latest, heldBack = [] } = record;
  const byName = new Map(entries.map((entry) => [entry.name, entry]));
  const outcomes = new Map(entries.map((entry) => [entry.name, "waiting"]));
  const ids = /* @__PURE__ */ new Map();
  const versions = /* @__PURE__ */ new Map();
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
    if (called.has(name) && settled !== void 0 && !unsettled.has(settled)) continue;
    called.add(name);
    if (!answerFailed(call.isError, call.answer)) {
      const account2 = decision?.allowed === true ? decision.account : void 0;
      const letThrough = account2 !== void 0 && accountSame(expected(entry) ?? account2, account2);
      outcomes.set(name, letThrough ? result : "mismatch");
      const id = entryIdOf(call.answer);
      if (letThrough && result === "filed" && id !== void 0 && entryOwned(call.answer, account2)) {
        ids.set(name, id);
        const version = entryVersionOf(call.answer);
        if (version !== void 0) versions.set(name, version);
      }
    } else if (decision?.allowed === true) outcomes.set(name, result);
    else outcomes.set(name, decision?.stopped === true || otherAccount(entry, decision?.account) ? "held" : "waiting");
  }
  for (const entry of entries) {
    if (called.has(entry.name)) continue;
    if (heldBack.includes(entry.name) || otherAccount(entry, latest)) outcomes.set(entry.name, "held");
    else if (latest === void 0) continue;
    else if (entry.link !== void 0) outcomes.set(entry.name, "skipped");
    else if (skippedCounts) outcomes.set(entry.name, "refused");
  }
  const account = runAccount ?? latest;
  return { outcomes, ids, versions, ...account === void 0 ? {} : { account }, ...latest === void 0 ? {} : { latest } };
}

import { readFile as readFile10 } from "node:fs/promises";
import { join as join20 } from "node:path";
async function guardRecordRead(runFolder) {
  const decisions = jsonLines(await readFile10(join20(runFolder, guardDecisionsFile), "utf8").catch(() => ""));
  const runAccount = await readFile10(join20(runFolder, guardRunAccountFile), "utf8").then((text2) => JSON.parse(text2)).catch(() => void 0);
  const trailing = filingIdentityOf(jsonLines(await readFile10(join20(runFolder, guardReadsFile), "utf8").catch(() => "")));
  const latest = trailing ?? decisions.findLast((decision) => decision.account !== void 0)?.account;
  const held = jsonLines(await readFile10(join20(runFolder, guardHeldFile), "utf8").catch(() => ""));
  const heldBack = [...new Set(held.flatMap((line) => Array.isArray(line.heldBack) ? line.heldBack.filter((name) => typeof name === "string") : []))];
  return { decisions, ...runAccount === void 0 ? {} : { runAccount }, ...latest === void 0 ? {} : { latest }, ...heldBack.length === 0 ? {} : { heldBack } };
}

import { mkdtemp, rm as rm5 } from "node:fs/promises";
import { tmpdir as tmpdir2 } from "node:os";
import { join as join21 } from "node:path";
async function runFolderWith(work) {
  const folder = await mkdtemp(join21(tmpdir2(), runFolderPrefix));
  try {
    return await work(folder);
  } finally {
    await rm5(folder, { recursive: true, force: true });
  }
}

var filingToolNames2 = Object.values(filingTools).map((tool) => `${claudeToolPrefix}${tool}`);
var shellWord = (word) => `'${word.replaceAll("'", "'\\''")}'`;
var teamlibServer = "plugin:teamlib:teamlib";
var filingSettingsFile = "settings.json";
var filingSettings = async (script, runFolder, env) => {
  const guard = [{ matcher: "*", hooks: [{ type: "command", command: `${shellWord(process.execPath)} ${shellWord(script)} guard ${shellWord(runFolder)} claude || exit 2`, timeout: 10 }] }];
  const settings = { ...await claudeAuthSettings(env), disableAllHooks: false, permissions: { defaultMode: "dontAsk" }, hooks: { PreToolUse: guard, PostToolUse: guard } };
  const path = join22(runFolder, filingSettingsFile);
  await writeFile8(path, JSON.stringify(settings), { mode: 384 });
  return path;
};
var connectionWait = { MCP_CONNECTION_NONBLOCKING: "0" };
var pluginVariables = /^(CLAUDE_CODE_PLUGIN_DIRS|CLAUDE_CODE_USE_COWORK_PLUGINS)$/;
function claudeRuns(cli, env, script = process.argv[1] ?? "") {
  const common = ["-p", "--no-session-persistence", "--tools", ""];
  const runEnv = { ...Object.fromEntries(Object.entries(env).filter(([key]) => !pluginVariables.test(key))), ENABLE_CLAUDEAI_MCP_SERVERS: "false", [workerMarker]: "1" };
  const pluginRoot = dirname9(dirname9(script));
  const filingRun = (entries, prompt, extraEnv = {}) => runFolderWith(async (cwd) => {
    await guardFilesWrite(cwd, entries, env);
    const settings = await filingSettings(script, cwd, env);
    const isolation = ["--setting-sources", "", "--plugin-dir", pluginRoot, "--disable-slash-commands"];
    const args = [...common, ...isolation, "--settings", settings, "--output-format", "stream-json", "--verbose", "--model", claudeModels.filing];
    const { stdout } = await cliRun(cli, args, prompt, { cwd, env: { ...runEnv, ...extraEnv }, timeoutMs: filingTimeoutMs });
    return { ...outcomesOf(stdout, entries, await guardRecordRead(cwd)), usage: usageOf(resultOf(stdout)), ...signedOutIn(stdout) ? { signedOut: true } : {} };
  });
  return {
    processing: (prompt, schema2) => runFolderWith(async (cwd) => {
      const args = [...common, "--safe-mode", "--strict-mcp-config", "--disable-slash-commands", "--json-schema", JSON.stringify(schema2), "--output-format", "json", "--model", claudeModels.processing];
      const { stdout, code } = await cliRun(cli, args, prompt, { cwd, env: runEnv, timeoutMs: processingTimeoutMs });
      const event = resultOf(stdout);
      if (event === void 0 || event.is_error === true || code !== 0) throw new CatalogingError(`claude_processing_${code ?? "killed"}`, true);
      try {
        return { answer: event.structured_output ?? JSON.parse(event.result ?? ""), usage: usageOf(event) };
      } catch {
        throw new CatalogingError("claude_processing_answer", false);
      }
    }),
    filing: (entries) => filingRun(entries, filingPrompt(entries), connectionWait),
    account: () => filingRun([], accountPrompt, connectionWait)
  };
}
var resultOf = (stdout) => jsonLines(stdout).findLast((event) => event.type === "result");
var signedOutIn = (stdout) => jsonLines(stdout).some(({ type, mcp_servers: servers }) => type === "system" && servers?.some(({ name, status }) => name === teamlibServer && status === "needs-auth") === true);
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

import { writeFile as writeFile9 } from "node:fs/promises";
import { join as join24 } from "node:path";

import { spawn as spawn4 } from "node:child_process";
import { createInterface } from "node:readline";
var answerTimeoutMs = 3e4;
function codexAppServerAsk(cli, cwd, env, flags, request, code) {
  return new Promise((resolve2, reject) => {
    const child = spawn4(cli, ["app-server", ...flags], { cwd, env, stdio: ["pipe", "pipe", "ignore"], detached: true });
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
      resolve2(message.result);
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

async function codexModelRefusedAt(file, now = Date.now()) {
  const kept = await jsonRead(file, {});
  const { model, refusedAt } = typeof kept === "object" && kept !== null ? kept : {};
  if (model !== codexModel.name || typeof refusedAt !== "string") return void 0;
  const age = now - Date.parse(refusedAt);
  return age >= 0 && age < codexModelRetryMs ? refusedAt : void 0;
}

import { appendFile as appendFile3, mkdir as mkdir6, rename as rename7, stat as stat6 } from "node:fs/promises";
import { dirname as dirname10 } from "node:path";
async function logWrite(path, event) {
  await mkdir6(dirname10(path), { recursive: true, mode: 448 });
  const size = await stat6(path).then((info) => info.size).catch(() => 0);
  if (size > logBytesMax) await rename7(path, `${path}.1`).catch(() => void 0);
  await appendFile3(path, `${JSON.stringify({ at: (/* @__PURE__ */ new Date()).toISOString(), ...event })}
`, { mode: 384 });
}

function failureOf(error) {
  if (error instanceof CatalogingError) return { code: error.code, transient: error.transient };
  const system = error?.code;
  if (typeof system === "string" && /^E[A-Z]+$/.test(system)) return { code: `system_${system}`, transient: true };
  return { code: "unexpected", transient: false };
}

var missing = /not supported|does(?: not|n['’]t) exist|not found|not have access|not a valid model|invalid model|model identifier is invalid|requires a newer version/i;
var settingRefused = /\b(?:parameter|value|argument)\b/i;
function codexModelRefused(stdout) {
  const message = jsonLines(stdout).findLast(({ type }) => type === "turn.failed")?.error?.message;
  return typeof message === "string" && message.includes(codexModel.name) && missing.test(message) && !settingRefused.test(message);
}

var modelArgs = ["-m", codexModel.name, "-c", `model_reasoning_effort="${codexModel.effort}"`];
async function codexModelRun(paths, run) {
  if (await codexModelRefusedAt(paths.codexModel) !== void 0) throw new CatalogingError("codex_model_refused", true);
  const result = await run(modelArgs);
  if (result.code === 0 || !codexModelRefused(result.stdout)) return result;
  await logWrite(paths.log, { event: "model_refused", host: "codex", code: "codex_model_refused" }).catch(() => void 0);
  const refused = { model: codexModel.name, refusedAt: (/* @__PURE__ */ new Date()).toISOString() };
  await jsonWrite(paths.codexModel, refused).catch((error) => logWrite(paths.log, { event: "model_keep_failed", host: "codex", code: failureOf(error).code }).catch(() => void 0));
  throw new CatalogingError("codex_model_refused", true);
}

async function codexSignedOut(cli, { cwd, env, url }) {
  const args = ["--disable", "plugins", "--disable", "apps", "-c", `mcp_servers.teamlib={url=${JSON.stringify(url)}}`, "mcp", "list", "--json"];
  try {
    const { stdout } = await cliRun(cli, args, "", { cwd, env, timeoutMs: 3e4 });
    const servers = JSON.parse(stdout);
    return Array.isArray(servers) && servers.some((server) => server?.name === "teamlib" && server.auth_status === "not_logged_in");
  } catch {
    return false;
  }
}

import { readFile as readFile11 } from "node:fs/promises";
import { dirname as dirname11, join as join23 } from "node:path";
async function codexTeamlibUrl(env, script) {
  const root = env.PLUGIN_ROOT || env.CLAUDE_PLUGIN_ROOT || dirname11(dirname11(script));
  const config = JSON.parse(await readFile11(join23(root, ".mcp.json"), "utf8"));
  const url = config?.mcpServers?.teamlib?.url;
  if (typeof url !== "string" || !/^https?:\/\//.test(url)) throw new CatalogingError("codex_teamlib_url_missing", true);
  return url;
}

function serversOffArgs(names, kept = []) {
  return names.filter((name) => !kept.includes(name)).flatMap((name) => ["-c", `mcp_servers.${name}.enabled=false`]);
}

var teamlibServer2 = "teamlib";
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
var filingServerTools = (entries) => [.../* @__PURE__ */ new Set([filingTools.create, identityTools.libraries, identityTools.members, ...entries.map((entry) => filingCallOf(entry).tool)])];
var filingApprovals = (tools) => `default_tools_approval_mode="prompt",tools={${tools.map((tool) => `${tool}={approval_mode="prompt"}`).join(",")}}`;
var filingToolNames3 = Object.values(filingTools);
var shellWord2 = (word) => `'${word.replaceAll("'", "'\\''")}'`;
var guardEvents = ["PreToolUse", "PermissionRequest", "PostToolUse"];
var guardHooks = (script, runFolder) => {
  const command = JSON.stringify(`${shellWord2(process.execPath)} ${shellWord2(script)} guard ${shellWord2(runFolder)} codex`);
  const guard = `[{matcher="*",hooks=[{type="command",command=${command},timeout=10}]}]`;
  return guardEvents.map((event) => `${event}=${guard}`).join(",");
};
function codexRuns({ cli, env, paths, script = process.argv[1] ?? "" }) {
  const runArgs = async (cwd, off) => [...baseArgs(off), ...serversOffArgs(await serversOff(cli, cwd, env))];
  const modelWaits = async () => {
    if (await codexModelRefusedAt(paths.codexModel) !== void 0) throw new CatalogingError("codex_model_refused", true);
  };
  const signedOutAsked = async (run) => {
    const signedOut = run.account === void 0 && run.latest === void 0 && await runFolderWith(async (cwd) => codexSignedOut(cli, { cwd, env, url: await codexTeamlibUrl(env, script) }));
    return { ...run, ...signedOut ? { signedOut } : {} };
  };
  const filingRun = async (entries, prompt) => {
    await modelWaits();
    return runFolderWith(async (cwd) => {
      const url = await codexTeamlibUrl(env, script);
      await guardFilesWrite(cwd, entries, env);
      const tools = filingServerTools(entries);
      const server = `mcp_servers.${teamlibServer2}={url=${JSON.stringify(url)},enabled_tools=${JSON.stringify(tools)},${filingApprovals(tools)}}`;
      const off = featuresOff.filter((feature) => feature !== "hooks");
      const offServers = serversOffArgs(await serversOff(cli, cwd, env), [teamlibServer2]);
      const guard = guardHooks(script, cwd);
      const trust = await codexHooksTrust(cli, cwd, env, [...featureFlags(off), ...offServers, "-c", `hooks={${guard}}`, "-c", server], guardEvents.length);
      const args = [...baseArgs(off), ...offServers, "-c", `hooks={${guard},${trust}}`, "-c", server];
      const { stdout } = await codexModelRun(paths, (model) => cliRun(cli, [...args, ...model, "-"], prompt, { cwd, env, timeoutMs: filingTimeoutMs }));
      return { ...outcomesOf2(stdout, entries, await guardRecordRead(cwd)), usage: usageOf2(stdout) };
    });
  };
  return {
    processing: async (prompt, schema2) => {
      await modelWaits();
      return runFolderWith(async (cwd) => {
        const schemaPath = join24(cwd, "schema.json");
        await writeFile9(schemaPath, JSON.stringify(schema2));
        const args = [...await runArgs(cwd, featuresOff), "--output-schema", schemaPath];
        const { stdout, code } = await codexModelRun(paths, (model) => cliRun(cli, [...args, ...model, "-"], prompt, { cwd, env, timeoutMs: processingTimeoutMs }));
        const text2 = code === 0 ? jsonLines(stdout).findLast((event) => event.type === "item.completed" && event.item?.type === "agent_message")?.item?.text : void 0;
        if (text2 === void 0) throw new CatalogingError(`codex_processing_${code ?? "killed"}`, true);
        try {
          return { answer: JSON.parse(text2), usage: usageOf2(stdout) };
        } catch {
          throw new CatalogingError("codex_processing_answer", false);
        }
      });
    },
    filing: async (entries) => signedOutAsked(await filingRun(entries, filingPrompt(entries))),
    account: async () => signedOutAsked(await filingRun([], accountPrompt))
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
    if (event.type !== "item.completed" || item?.type !== "mcp_tool_call" || item.server !== void 0 && item.server !== teamlibServer2) continue;
    const tool = item.tool ?? "";
    const args = argsOf(item.arguments);
    const failed = item.status === "failed" || item.error !== void 0 && item.error !== null;
    if (filingToolNames3.includes(tool)) calls.push({ tool, args, isError: failed, answer: JSON.stringify(item.result ?? item.error ?? "") });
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
  return host === "claude" ? claudeRuns(cli, env) : codexRuns({ cli, env, paths });
}

import { readdir as readdir12, stat as stat10, utimes, writeFile as writeFile13 } from "node:fs/promises";
import { tmpdir as tmpdir3 } from "node:os";
import { dirname as dirname15, join as join40 } from "node:path";

import { readdir as readdir5, rm as rm6, writeFile as writeFile10 } from "node:fs/promises";
import { basename as basename6, dirname as dirname12, join as join25 } from "node:path";

var running = ["trusted", "managed"];
function codexHooksRunning(hooks) {
  return catalogingHooks.filter(({ required }) => required).every(({ name }) => hooks.some(({ command, trustStatus }) => typeof command === "string" && command.includes(` hook ${name} codex`) && running.includes(String(trustStatus))));
}

async function codexPluginHooksSwitch(paths, env, recoverOnly = false) {
  const cli = (await jsonRead(paths.hosts, {})).codex;
  const data = dirname12(paths.root);
  const [plugin = "", ...rest] = basename6(data).split("-");
  const marketplace = rest.join("-");
  const cache = join25(dirname12(dirname12(dirname12(data))), "plugins", "cache", marketplace, plugin);
  const versions = (await readdir5(cache).catch(() => [])).filter((name) => !name.startsWith("."));
  if (cli === void 0 || versions.length === 0) return;
  const listed = await codexHooksList(cli, paths.root, env, []);
  const command = (hook) => typeof hook.command === "string" ? hook.command : "";
  const copy = join25(data, "cataloging", "runtime", runtimeCurrent);
  const own = listed.filter((hook) => hook.source === "user" && hook.enabled !== false && command(hook).includes(copy));
  const pluginHooks = listed.filter((hook) => hook.pluginId === `${plugin}@${marketplace}` && typeof hook.key === "string");
  const mark = join25(paths.root, codexPluginHooksOffMark);
  const switchedOff = await jsonRead(mark, void 0);
  if (recoverOnly && switchedOff === void 0) return;
  const switchTo = (enabled, hooks) => hooks.length === 0 ? Promise.resolve() : codexAppServerAsk(cli, paths.root, env, [], {
    method: "config/batchWrite",
    params: { edits: [{ keyPath: "hooks.state", value: Object.fromEntries(hooks.map((hook) => [hook.key, { enabled }])), mergeStrategy: "upsert" }], filePath: null, expectedVersion: null, reloadUserConfig: true }
  }, "codex_hooks_switch");
  if (codexHooksRunning(own)) {
    if (recoverOnly) return;
    const turnOff = pluginHooks.filter((hook) => hook.enabled !== false);
    await writeFile10(mark, JSON.stringify([.../* @__PURE__ */ new Set([...switchedOff ?? [], ...turnOff.map((hook) => String(hook.key))])]), { mode: 384 });
    await switchTo(false, turnOff);
    if (pluginHooks.length > 0 && pluginHooks.every((hook) => running.includes(String(hook.trustStatus)))) {
      const newest = versions.reduce((best, version) => versionOlder(best, version) ? version : best);
      await runtimeInstall(paths, join25(cache, newest, "cataloging", "cataloging.mjs"));
    }
    return;
  }
  if (switchedOff !== void 0) {
    await switchTo(true, pluginHooks.filter((hook) => hook.enabled === false && switchedOff.includes(String(hook.key))));
    await rm6(mark, { force: true });
  }
}

import { readdir as readdir6, rm as rm7, stat as stat7 } from "node:fs/promises";
import { join as join26 } from "node:path";
async function runFoldersSweep(tmp) {
  for (const name of await readdir6(tmp).catch(() => [])) {
    if (!name.startsWith(runFolderPrefix)) continue;
    const dir = join26(tmp, name);
    const changed = await stat7(dir).then((info) => info.mtimeMs, () => Date.now());
    if (Date.now() - changed > lockStaleMs) await rm7(dir, { recursive: true, force: true }).catch(() => void 0);
  }
}

import { readdir as readdir8 } from "node:fs/promises";

import { readdir as readdir7 } from "node:fs/promises";
import { join as join27 } from "node:path";
async function outboxRead(outbox) {
  const files = (await readdir7(outbox).catch(() => [])).filter((file) => file.endsWith(".json")).toSorted();
  const waiting2 = [];
  for (const file of files) {
    const entry = await jsonRead(join27(outbox, file), null);
    if (entryWhole(entry)) waiting2.push({ file, entry });
  }
  return waiting2;
}
var entryWhole = (entry) => [entry?.name, entry?.content, entry?.host].every((field) => typeof field === "string");

import { createHash as createHash2 } from "node:crypto";
import { join as join28 } from "node:path";
function savedFileOf(paths, host, account) {
  const hash = createHash2("sha256").update(`${account.userId} ${account.orgId}`).digest("hex").slice(0, 16);
  return join28(paths.saved, `${hostNames[host]}-${hash}.json`);
}

async function savedRead(paths, host, account) {
  const list = await jsonRead(savedFileOf(paths, host, account), null);
  return list?.version === 1 && Array.isArray(list.entries) ? list.entries.filter(entryValid) : [];
}
function entryValid(entry) {
  return [entry?.title, entry?.content, entry?.name, entry?.status, entry?.project, entry?.projectKey, entry?.sessionId, entry?.talkedAt].every((field) => typeof field === "string");
}

function savedReader(paths, env) {
  const accounts = /* @__PURE__ */ new Map();
  return async (host, { ask = false, since = 0 } = {}) => {
    const waiting2 = (await outboxRead(paths.outbox)).map(({ entry }) => entry).filter((entry) => entry.host === host && entry.topic !== void 0);
    const listed = (await readdir8(paths.saved).catch(() => [])).some((file) => file.startsWith(`${hostNames[host]}-`));
    const asks = ask || listed || waiting2.some((entry) => entry.account !== void 0);
    if (asks && (accounts.get(host)?.askedAt ?? -1) < since) {
      const askedAt = Date.now();
      accounts.set(host, { askedAt, account: await accountNow(paths, env, host) });
    }
    const account = accounts.get(host)?.account;
    if (asks && account === void 0) return { entries: [] };
    const own = waiting2.flatMap(({ topic, name, content, improves, account: bound }) => topic !== void 0 && (bound === void 0 || accountSame(bound, account)) ? [{ ...topic, name, content, ...improves === void 0 ? {} : { id: improves.id } }] : []);
    const improving = new Set(own.flatMap(({ id }) => id === void 0 ? [] : [id]));
    const replacing = new Set(waiting2.flatMap(({ replaces }) => replaces === void 0 ? [] : [replaces]));
    const list = account === void 0 ? [] : await savedRead(paths, host, account);
    const kept = list.filter(({ id }) => id === void 0 || !improving.has(id)).map((entry) => entry.id !== void 0 && replacing.has(entry.id) ? unversioned(entry) : entry);
    return { ...account === void 0 ? {} : { account }, entries: [...kept, ...own] };
  };
}
function unversioned(entry) {
  const rest = { ...entry };
  delete rest.version;
  return rest;
}
async function accountNow(paths, env, host) {
  const started = Date.now();
  let run;
  let code;
  try {
    run = await (await hostRunsFor(host, paths, env)).account();
  } catch (error) {
    code = failureOf(error).code;
  }
  await logWrite(paths.log, { event: "account", host, account: run?.latest !== void 0, ...code === void 0 ? {} : { code }, inputTokens: run?.usage.inputTokens, outputTokens: run?.usage.outputTokens, costUsd: run?.usage.costUsd, ms: Date.now() - started });
  return run?.latest;
}

import { rm as rm8 } from "node:fs/promises";
import { join as join29 } from "node:path";

var hostsAll = ["claude", "codex"];
async function signedOutHosts(paths) {
  const all = await jsonRead(paths.signedOut, {});
  return hostsAll.filter((host) => all[host]?.since !== void 0);
}

async function keptNote(seeding, dataFolders) {
  const counts = {};
  const add = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  for (const paths of [...new Set(dataFolders)].flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? [])) {
    const { toldAt } = await jsonRead(paths.keptTold, {});
    const untold = (at) => at !== void 0 && at > (toldAt ?? 0);
    for (const { entry } of await outboxRead(paths.setAside)) if (untold(entry.setAsideAt)) add(`${entry.host}-set-aside`);
    const terms = (await outboxRead(paths.outbox)).filter(({ entry }) => entry.termsAt !== void 0);
    for (const host of new Set(terms.filter(({ entry }) => untold(entry.termsAt)).map(({ entry }) => entry.host))) {
      for (const { entry } of terms) if (entry.host === host) add(`${host}-terms`);
    }
    for (const host of await signedOutHosts(paths)) counts[`${host}-signed-out`] = 1;
  }
  const file = join29(seeding, "kept.json");
  await (Object.keys(counts).length === 0 ? rm8(file, { force: true }) : jsonWrite(file, counts));
}

import { readdir as readdir9 } from "node:fs/promises";
import { join as join31 } from "node:path";

import { join as join30 } from "node:path";
function seedingFilesOf({ seeding }, userId) {
  return { overview: join30(seeding, "overview.json"), choice: join30(seeding, "choices", `${userId}.json`), links: join30(seeding, "links", `${userId}.json`) };
}

function linksRead(userId, places) {
  return jsonRead(seedingFilesOf(places, userId).links, {});
}

async function librariesPlace({ paths, seeding, saved }) {
  const links = /* @__PURE__ */ new Map();
  for (const file of await readdir9(join31(seeding, "links")).catch(() => [])) {
    if (file.endsWith(".json")) links.set(file.slice(0, -".json".length), await linksRead(file.slice(0, -".json".length), { seeding }));
  }
  if (links.size === 0) return;
  const seen = await jsonRead(paths.account, {});
  for (const { file, entry } of await outboxRead(paths.outbox)) {
    const { projectKey, filedId } = entry;
    if (projectKey === void 0 || filedId !== void 0 || ![...links.values()].some((each) => projectKey in each)) continue;
    if (entry.account === void 0 && (entry.retryAt ?? 0) > Date.now()) continue;
    const made = entry.account ?? (await saved(entry.host, { ask: true, since: entry.madeAt ?? 0 })).account;
    const link = made === void 0 ? void 0 : links.get(made.userId)?.[projectKey];
    const account = entry.account === void 0 || link === void 0 ? made : entryAccountOf(entry.account, link, seen[entry.host]);
    const placed = account === void 0 ? { ...entry, retryAt: Date.now() + libraryPlaceRetryMs } : placedOf(entry, account, link);
    if (placed !== entry) await jsonWrite(join31(paths.outbox, file), placed);
  }
}
function entryAccountOf(made, { libraryId, organization }, last) {
  if (last?.userId !== made.userId || libraryId === void 0 && last.orgId !== organization.id) return made;
  return { userId: last.userId, orgId: last.orgId };
}
function placedOf(entry, account, link) {
  const { libraryId, retryAt, triedAt, ...kept } = entry;
  const rest = { ...kept };
  delete rest.libraryCheck;
  if (link === void 0) return libraryId === void 0 && retryAt !== void 0 ? rest : entry;
  const again = triedAt !== void 0 && Date.parse(link.chosenAt) > triedAt;
  if (link.libraryId === libraryId && !again && (libraryId !== void 0 || retryAt === void 0)) return libraryId === void 0 || accountSame(entry.account, account) ? entry : { ...entry, account };
  if (link.libraryId === void 0 && link.organization.id !== account.orgId) return entry;
  return { ...rest, account, ...link.libraryId === void 0 ? {} : { libraryId: link.libraryId } };
}

import { rm as rm9 } from "node:fs/promises";
import { join as join32 } from "node:path";

async function accountsLast(dataFolders) {
  const all = await Promise.all([...new Set(dataFolders)].flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []).map(({ account }) => jsonRead(account, {})));
  return all.flatMap((seen) => Object.entries(seen)).toSorted(([, a], [, b]) => b.seenAt.localeCompare(a.seenAt)).map(([host, { userId, orgId }]) => ({ host, userId, orgId }));
}

async function librariesWaiting(dataFolders, userId) {
  const paths = [...new Set(dataFolders)].flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? []);
  const waiting2 = (await Promise.all(paths.map(({ outbox }) => outboxRead(outbox)))).flat();
  return waiting2.map(({ entry }) => entry).filter(({ account, libraryId, retryAt, termsAt }) => account?.userId === userId && libraryId !== void 0 && retryAt !== void 0 && termsAt === void 0);
}
var noteFileOf = (seeding) => join32(seeding, "waiting.json");
async function librariesWaitingNote(seeding, dataFolders) {
  const accounts = await accountsLast(dataFolders);
  const counts = {};
  for (const host of new Set(accounts.map((account) => account.host))) {
    const person = accounts.find((account) => account.host === host);
    const waiting2 = person ? (await librariesWaiting(dataFolders, person.userId)).length : 0;
    if (waiting2 > 0) counts[host] = waiting2;
  }
  const file = noteFileOf(seeding);
  await (Object.keys(counts).length === 0 ? rm9(file, { force: true }) : jsonWrite(file, counts));
}

import { mkdir as mkdir7, readFile as readFile12, rename as rename8, rm as rm10, stat as stat8, writeFile as writeFile11 } from "node:fs/promises";
import { join as join33 } from "node:path";
async function lockTake(lock, staleMs = lockStaleMs) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await mkdir7(lock, { mode: 448 });
      await writeFile11(join33(lock, "pid"), String(process.pid));
      return async () => {
        if (await pidOf(lock) === String(process.pid)) await rm10(lock, { recursive: true, force: true });
      };
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const holder = await pidOf(lock);
      if (!await lockDead({ lock, holder, staleMs })) return void 0;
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
      await rm10(away, { recursive: true, force: true });
    }
  }
  return void 0;
}
var pidOf = (lock) => readFile12(join33(lock, "pid"), "utf8").catch(() => "");
async function lockDead({ lock, holder, staleMs }) {
  const age = Date.now() - await stat8(lock).then((info) => info.mtimeMs).catch(() => Date.now());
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

var keyOf = ({ libraryId = "", name }) => `${libraryId} ${name}`;
async function savedAdd(paths, host, account, added) {
  if (added.length === 0) return;
  const byName = new Map((await savedRead(paths, host, account)).map((entry) => [keyOf(entry), entry]));
  for (const entry of added) byName.set(keyOf(entry), { ...byName.get(keyOf(entry)), ...entry });
  const entries = [...byName.values()].toSorted((a, b) => a.talkedAt.localeCompare(b.talkedAt)).slice(-savedKept.entries);
  const { userId, orgId } = account;
  await jsonWrite(savedFileOf(paths, host, account), { version: 1, host: hostNames[host], account: { userId, orgId }, entries });
}

async function savedImprove(paths, { host, account, id, content, talkedAt, version }) {
  const listed = await savedRead(paths, host, account);
  if (!listed.some((entry) => entry.id === id)) return;
  const improved = (entry) => {
    const rest = { ...entry };
    delete rest.version;
    const later = talkedAt > entry.talkedAt ? talkedAt : entry.talkedAt;
    return { ...rest, content, talkedAt: later, savedAt: (/* @__PURE__ */ new Date()).toISOString(), ...version === void 0 ? {} : { version } };
  };
  const entries = listed.map((entry) => entry.id === id ? improved(entry) : entry).toSorted((a, b) => a.talkedAt.localeCompare(b.talkedAt));
  const { userId, orgId } = account;
  await jsonWrite(savedFileOf(paths, host, account), { version: 1, host: hostNames[host], account: { userId, orgId }, entries });
}

async function savedReplace(paths, { host, account, id, by }) {
  const replaced = (await savedRead(paths, host, account)).filter((entry) => entry.id === id);
  await savedAdd(paths, host, account, replaced.map((entry) => ({ ...entry, replacedBy: by })));
}

async function statsUpdate(paths, change) {
  const stats = await jsonRead(paths.stats, structuredClone(statsEmpty));
  change(stats);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  stats.filedByDay = Object.fromEntries(Object.entries(stats.filedByDay).filter(([day]) => day >= weekAgo));
  await jsonWrite(paths.stats, stats);
}

import { join as join34 } from "node:path";
async function outboxBind(paths, host, account, latest, before) {
  const seen = await jsonRead(paths.account, {});
  seen[host] = { userId: latest.userId, orgId: latest.orgId, seenAt: (/* @__PURE__ */ new Date()).toISOString() };
  await jsonWrite(paths.account, seen);
  for (const { file, entry } of await outboxRead(paths.outbox)) {
    if (entry.host !== host || entry.account !== void 0 || (entry.madeAt ?? 0) > before) continue;
    await jsonWrite(join34(paths.outbox, file), { ...entry, account: { userId: account.userId, orgId: account.orgId } });
  }
}

import { rm as rm11 } from "node:fs/promises";
import { join as join36 } from "node:path";

import { readdir as readdir10 } from "node:fs/promises";
import { join as join35 } from "node:path";
async function entryRefusedKeep(paths, file, { source, topic, libraryId, account }, reason) {
  if (!source.endsWith(`/${pastSourceMark}`) || topic === void 0 || libraryId === void 0 || account === void 0) return;
  await jsonWrite(join35(paths.notSaved, file), { topic, libraryId, userId: account.userId, reason });
}
async function entriesRefused({ notSaved }) {
  const files = (await readdir10(notSaved).catch(() => [])).filter((file) => file.endsWith(".json"));
  const entries = await Promise.all(files.map((file) => jsonRead(join35(notSaved, file), void 0)));
  return entries.filter((entry) => entry !== void 0);
}

function dayTimeOf(at) {
  const date = new Date(at);
  const two = (value) => String(value).padStart(2, "0");
  return { day: `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`, time: `${two(date.getHours())}:${two(date.getMinutes())}` };
}

function entryRename(entry) {
  const from = entry.renamed?.from ?? entry.name;
  const times = (entry.renamed?.times ?? 0) + 1;
  return { ...entry, name: `${from}, ${suffixOf(times, entry.topic?.talkedAt)}`, renamed: { from, times } };
}
function suffixOf(times, at) {
  if (at === void 0) return String(times + 1);
  const { day, time } = dayTimeOf(at);
  if (times === 1) return day;
  return times === 2 ? `${day} ${time}` : `${day} ${time}, ${times - 1}`;
}

async function outboxSettle(paths, { file, entry }, outcome, id) {
  const path = join36(paths.outbox, file);
  const write = async (changed) => {
    const { retryAt, triedAt } = await jsonRead(path, null) ?? {};
    await jsonWrite(path, { ...changed, ...retryAt === void 0 ? {} : { retryAt }, ...triedAt === void 0 ? {} : { triedAt } });
  };
  const next = async (changed) => {
    await write(changed);
    return "again";
  };
  const leave = async (settled) => {
    await rm11(path, { force: true });
    if (outcome === "filed" || outcome === "linked") await rm11(join36(paths.setAside, file), { force: true });
    return settled;
  };
  const setAside = (attempts2) => jsonWrite(join36(paths.setAside, file), { ...without(entry, "termsAt"), attempts: attempts2, setAsideAt: Date.now() });
  if (outcome === "waiting" || outcome === "held") return "waits";
  if (outcome === "terms") {
    await write({ ...entry, termsAt: entry.termsAt ?? Date.now() });
    await termsWait(paths, entry.host);
    return "waits";
  }
  if (outcome === "filed") await termsWaitEnd(paths, entry.host);
  const answered = without(entry, "termsAt");
  if (outcome === "filed" && answered.replaces !== void 0 && id !== void 0) return next({ ...answered, filedId: id });
  if (outcome === "conflict") return next({ ...answered, libraryCheck: true });
  if (outcome === "taken" && (answered.renamed?.times ?? 0) < filingNamesMax) return next(entryRename(without(answered, "libraryCheck")));
  if (outcome === "unreachable") {
    await libraryWait(paths, answered);
    return "waits";
  }
  if (outcome === "sessionUnknown") return next(without(answered, "agentSessionId"));
  if (outcome === "stale" && answered.improves !== void 0) return next(createdInstead(answered, answered.improves));
  if (outcome === "mismatch" && answered.filedId === void 0) {
    await entryRefusedKeep(paths, file, answered, "unconfirmed");
    await setAside(answered.attempts);
  }
  const counted = outcome === "skipped" || (outcome === "refused" || outcome === "taken") && answered.filedId === void 0;
  const unlinked = answered.replaces !== void 0 && (outcome === "filed" || outcome === "refused");
  if (!counted) return leave(unlinked ? "unlinked" : "done");
  const attempts = answered.attempts + 1;
  if (attempts >= filingAttemptsMax) {
    if (answered.filedId !== void 0) return leave("unlinked");
    if (answered.improves !== void 0) return next({ ...createdInstead(answered, answered.improves), attempts: 0 });
    await entryRefusedKeep(paths, file, answered, "refused");
    await setAside(attempts);
    return leave("givenUp");
  }
  await write({ ...answered, attempts });
  return "waits";
}
function createdInstead(entry, improves) {
  return { ...without(entry, "improves"), replaces: improves.id };
}
function without(entry, field) {
  const rest = { ...entry };
  delete rest[field];
  return rest;
}
async function libraryWait(paths, { host, libraryId }) {
  for (const { file, entry } of await outboxRead(paths.outbox)) {
    if (entry.host !== host || entry.libraryId !== libraryId) continue;
    await jsonWrite(join36(paths.outbox, file), { ...without(without(entry, "libraryCheck"), "termsAt"), retryAt: Date.now() + libraryRetryMs, triedAt: Date.now() });
  }
}
async function termsWait(paths, host) {
  const now = Date.now();
  for (const { file, entry } of await outboxRead(paths.outbox)) {
    if (entry.host !== host || (entry.retryAt ?? 0) > now + libraryPlaceRetryMs) continue;
    await jsonWrite(join36(paths.outbox, file), { ...entry, termsAt: entry.termsAt ?? now, retryAt: now + libraryPlaceRetryMs });
  }
}
async function termsWaitEnd(paths, host) {
  for (const { file, entry } of await outboxRead(paths.outbox)) {
    if (entry.host !== host || entry.termsAt === void 0) continue;
    await jsonWrite(join36(paths.outbox, file), without(without(entry, "termsAt"), "retryAt"));
  }
}

async function signedOutNote(paths, host, signedIn, now = Date.now()) {
  const all = await jsonRead(paths.signedOut, {});
  const { since, ended = [] } = all[host] ?? {};
  if (signedIn === (since === void 0)) return;
  all[host] = signedIn ? { ended: [...ended, { from: since ?? now, to: now }].filter(({ to }) => now - to < 2 * partKeepMs) } : { since: now, ended };
  await jsonWrite(paths.signedOut, all);
  await logWrite(paths.log, { event: signedIn ? "signed_in" : "signed_out", host });
}

async function outboxChunkFile(paths, env, host, chunk) {
  const started = Date.now();
  let run = { outcomes: /* @__PURE__ */ new Map(), usage: {} };
  let code;
  try {
    const runs = await hostRunsFor(host, paths, env);
    run = await runs.filing(chunk.map(({ entry }) => guardEntryOf(entry)));
  } catch (error) {
    code = failureOf(error).code;
  }
  const listed = await savedList(paths, host, chunk, run).then(
    () => true,
    async (error) => {
      await logWrite(paths.log, { event: "list_failed", host, code: failureOf(error).code });
      return false;
    }
  );
  const counts = { filed: 0, linked: 0, taken: 0, conflict: 0, unreachable: 0, sessionUnknown: 0, mismatch: 0, refused: 0, stale: 0, skipped: 0, waiting: 0, held: 0, terms: 0, givenUp: 0, unlinked: 0, unlisted: 0, versionless: 0 };
  const again = [];
  for (const each of chunk) {
    const outcome = run.outcomes.get(each.entry.name) ?? "waiting";
    const unlisted = !listed && outcome === "filed" && each.entry.improves !== void 0;
    counts[unlisted ? "unlisted" : outcome] += 1;
    const owned = run.ids?.has(each.entry.name) === true;
    if (!unlisted && owned && outcome === "filed" && each.entry.topic !== void 0 && run.versions?.get(each.entry.name) === void 0) counts.versionless += 1;
    const settled = await outboxSettle(paths, each, unlisted ? "waiting" : outcome, run.ids?.get(each.entry.name));
    if (settled !== "waits") again.push(each.file);
    if (settled === "givenUp" || settled === "unlinked") counts[settled] += 1;
  }
  if (run.account !== void 0) await outboxBind(paths, host, run.account, run.latest ?? run.account, started);
  const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const failure = code ?? failureIn(counts, run.account !== void 0);
  if (run.account !== void 0 || run.signedOut === true) await signedOutNote(paths, host, run.account !== void 0);
  await statsUpdate(paths, (stats) => {
    stats.filedByDay[day] = (stats.filedByDay[day] ?? 0) + counts.filed;
    stats.givenUp += counts.givenUp + counts.mismatch;
    stats.lastRunAt = (/* @__PURE__ */ new Date()).toISOString();
    if (failure !== void 0) stats.lastFailure = { at: (/* @__PURE__ */ new Date()).toISOString(), step: "file", code: failure };
  });
  await logWrite(paths.log, { event: "file", host, ...counts, account: run.account !== void 0, ...code === void 0 ? {} : { code }, inputTokens: run.usage.inputTokens, outputTokens: run.usage.outputTokens, costUsd: run.usage.costUsd, ms: Date.now() - started });
  return { ...run.account === void 0 ? {} : { account: run.account }, again };
}
function guardEntryOf({ name, content, source, agentSessionId, libraryId, libraryCheck, account, filedId, replaces, improves, projectKey }) {
  return {
    name,
    content,
    source,
    ...agentSessionId === void 0 ? {} : { agentSessionId },
    ...libraryId === void 0 ? {} : { libraryId },
    ...libraryCheck === void 0 ? {} : { libraryCheck },
    ...filedId === void 0 || replaces === void 0 ? {} : { link: { fromEntryId: filedId, toEntryId: replaces } },
    ...improves === void 0 ? {} : { update: { id: improves.id, expectedVersion: improves.version } },
    ...account === void 0 ? {} : { account },
    ...projectKey === void 0 ? {} : { projectKey }
  };
}
function failureIn(counts, accountRead) {
  if (counts.mismatch > 0) return "mismatch";
  if (counts.terms > 0) return termsRefusalCode;
  if (counts.refused > 0) return "refused";
  if (counts.unreachable > 0) return "library_unreachable";
  if (counts.waiting > 0 || counts.skipped > 0) return accountRead ? "not_reached" : "account_unknown";
  return counts.versionless > 0 ? "versionless" : void 0;
}
async function savedList(paths, host, chunk, run) {
  const filed = chunk.filter(({ entry: { name, topic, account = run.account } }) => topic !== void 0 && account !== void 0 && run.outcomes.get(name) === "filed");
  for (const { entry: { name, content, topic, improves, account = run.account } } of filed) {
    const version = run.versions?.get(name);
    if (improves !== void 0 && topic !== void 0 && account !== void 0) await savedImprove(paths, { host, account, id: improves.id, content: content.slice(0, madeKept.contentChars), talkedAt: topic.talkedAt, ...version === void 0 ? {} : { version } });
  }
  const listed = filed.flatMap(({ entry: { name, content, topic, libraryId, improves, account = run.account } }) => {
    if (topic === void 0 || account === void 0 || improves !== void 0) return [];
    const id = run.ids?.get(name);
    const version = run.versions?.get(name);
    const library = libraryId === void 0 ? {} : { libraryId };
    return [{ account, saved: { ...id === void 0 ? {} : { id }, ...version === void 0 ? {} : { version }, ...topic, ...library, name, content: content.slice(0, madeKept.contentChars), savedAt: (/* @__PURE__ */ new Date()).toISOString() } }];
  });
  const accounts = listed.map(({ account }) => account);
  for (const account of accounts.filter((each, index) => accounts.findIndex((other) => accountSame(each, other)) === index)) {
    await savedAdd(paths, host, account, listed.filter((each) => accountSame(each.account, account)).map(({ saved }) => saved));
  }
  for (const { entry: { name, filedId, replaces, account = run.account } } of chunk) {
    if (run.outcomes.get(name) === "linked" && account !== void 0 && filedId !== void 0 && replaces !== void 0) await savedReplace(paths, { host, account, id: replaces, by: filedId });
  }
}

async function outboxFile(paths, env, tried, deadline) {
  for (const host of ["claude", "codex"]) {
    if ((await signedOutHosts(paths)).includes(host) && !await signInCheck(paths, env, host, tried)) continue;
    let seen = false;
    let probed = false;
    while (Date.now() < deadline) {
      const all = await outboxRead(paths.outbox);
      if (all.some(({ entry }) => entry.host === host && entry.termsAt !== void 0 && (entry.retryAt ?? 0) > Date.now())) break;
      const heldBack = await pastHeldBack({ seeding: seedingFolderOf(env) }, all.map(({ entry }) => entry));
      const waiting2 = all.filter(({ file, entry }) => entry.host === host && !tried.has(file) && (entry.retryAt ?? 0) <= Date.now() && !heldBack(entry));
      const last = (await jsonRead(paths.account, {}))[host];
      const ready = waiting2.filter(({ entry }) => entry.account === void 0 || accountSame(entry.account, last));
      const held = waiting2.filter(({ entry }) => entry.account !== void 0 && !accountSame(entry.account, last));
      const chunk = chunkOf(ready.length > 0 ? ready : seen || probed ? [] : heldOldest(held));
      if (chunk.length === 0) break;
      probed ||= ready.length === 0;
      for (const { file } of chunk) tried.add(file);
      const { account, again } = await outboxChunkFile(paths, env, host, chunk);
      for (const file of again) tried.delete(file);
      seen ||= account !== void 0;
      if ((await signedOutHosts(paths)).includes(host)) break;
    }
  }
}
async function signInCheck(paths, env, host, tried) {
  const all = await jsonRead(paths.signedOut, {});
  const { since = 0, checkedAt = since } = all[host] ?? {};
  const started = Date.now();
  if (tried.has(`sign-in ${host}`) || started - checkedAt < catchUpIntervalMs) return false;
  tried.add(`sign-in ${host}`);
  await jsonWrite(paths.signedOut, { ...all, [host]: { ...all[host], checkedAt: started } });
  let run;
  let code;
  try {
    run = await (await hostRunsFor(host, paths, env)).account();
  } catch (error) {
    code = failureOf(error).code;
  }
  const account = run?.account ?? run?.latest;
  await logWrite(paths.log, { event: "sign_in_check", host, account: account !== void 0, ...code === void 0 ? {} : { code }, inputTokens: run?.usage.inputTokens, outputTokens: run?.usage.outputTokens, costUsd: run?.usage.costUsd, ms: Date.now() - started });
  if (account === void 0) return false;
  await signedOutNote(paths, host, true);
  return true;
}
function chunkOf(waiting2) {
  const taken = /* @__PURE__ */ new Set();
  const chosen = waiting2.filter(({ entry }) => {
    const keys = [`name ${entry.name}`, ...entry.libraryCheck === true ? [`library ${entry.libraryId}`] : []];
    if (keys.some((key) => taken.has(key))) return false;
    for (const key of keys) taken.add(key);
    return true;
  });
  return chosen.slice(0, filingRunEntriesMax);
}
function heldOldest(held) {
  const byAge = held.toSorted((a, b) => (a.entry.madeAt ?? 0) - (b.entry.madeAt ?? 0));
  const account = byAge[0]?.entry.account;
  return byAge.filter(({ entry }) => accountSame(entry.account, account));
}

import { readdir as readdir11, readFile as readFile15, rm as rm12, rmdir, stat as stat9, writeFile as writeFile12 } from "node:fs/promises";
import { dirname as dirname14, join as join39 } from "node:path";

import { readFile as readFile13 } from "node:fs/promises";
import { dirname as dirname13, join as join37 } from "node:path";
async function codexUserHooksListed(paths) {
  const data = dirname13(paths.root);
  const text2 = await readFile13(join37(dirname13(dirname13(dirname13(data))), "hooks.json"), "utf8").catch(() => "");
  return text2.includes(JSON.stringify(join37(data, "cataloging", "runtime", runtimeCurrent)).slice(1, -1));
}

var fillers = new Set(
  "a an the and or but so to of in on at by for from with through via into as is are was were be been being it its this that these those them they their there here we our us you your he she his her i me my rule decision fix fact preference how-to howto also now from then than which who what when where why do does did done has have had use uses used using".split(" ")
);
function factWords(text2) {
  const words = [];
  for (const sentence of text2.split(/(?<=[.;:!?])\s+/)) {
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

var coverMin = 0.8;
function standingOf({ status, title }) {
  if (status === "open" || status === void 0 && title.startsWith(`${openLabel}: `)) return "open";
  return status === "dropped" || status === void 0 && title.startsWith(`${droppedLabel}: `) ? "dropped" : "settled";
}
var factsOf = ({ title, content }) => `${title}. ${content.replace(sourceLine, "")}`;
var namedOrder = (words, keep) => [...new Set(words.filter((each) => each.named && keep.has(each.word)).map((each) => each.word))];
function entryRepeated(entry, earlier) {
  const words = factWords(factsOf(entry));
  const own = new Set(words.map((each) => each.word));
  if (own.size === 0) return false;
  return earlier.some((made) => {
    if (standingOf(made) !== standingOf(entry)) return false;
    const madeWords = factWords(factsOf(made));
    const known = new Set(madeWords.map((each) => each.word));
    if (![...own].every((word) => known.has(word)) || own.size < coverMin * known.size) return false;
    return namedOrder(words, known).join("\0") === namedOrder(madeWords, own).join("\0");
  });
}

function projectKeyFor({ projectKey, project }) {
  return projectKey ?? project;
}

var wordsOf = (text2) => new Set(text2.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu));
function savedClosest(saved) {
  const indexed = saved.map((entry) => ({ entry, words: wordsOf(`${entry.title} ${entry.content}`) }));
  const holding = /* @__PURE__ */ new Map();
  for (const { words } of indexed) for (const word of words) holding.set(word, (holding.get(word) ?? 0) + 1);
  return (text2, count) => {
    const asked = [...wordsOf(text2)].filter((word) => holding.has(word));
    return indexed.map(({ entry, words }) => ({ entry, score: asked.reduce((sum, word) => sum + (words.has(word) ? Math.log(1 + saved.length / (holding.get(word) ?? 1)) : 0), 0) / Math.sqrt(words.size + 1) })).filter(({ score }) => score > 0).toSorted((a, b) => b.score - a.score).slice(0, count).map(({ entry }) => entry);
  };
}

function topicSaved(saved, state, talkedAt) {
  const project = saved.filter((entry) => entry.projectKey === projectKeyFor(state));
  const near = savedClosest(saved.filter((entry) => entry.projectKey === projectKeyFor(state) && (entry.replacedBy === void 0 || entry.talkedAt >= talkedAt)));
  return ({ title, content }) => {
    const closest = near(`${title} ${content}`, savedKept.shown);
    const same = title.trim().toLowerCase();
    if (project.some((entry) => entry.answers?.trim().toLowerCase() === same && entry.status !== "open" && entry.talkedAt > talkedAt)) return true;
    return closest.some((entry) => entry.title.trim().toLowerCase() === same && (entry.status === "open" || entry.talkedAt > talkedAt)) || entryRepeated({ title, content, status: "open" }, closest);
  };
}

var plain = (text2) => ` ${text2.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
function entryNameOf({ label, title, project, everywhere = false }) {
  const named = everywhere || project === projectUnnamed || plain(title).includes(plain(project));
  return `${label}: ${title}${named ? "" : ` (${project})`}`;
}

var aaakRulesVersion = "aaak-static-3";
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
  "no worries",
  "oh"
];
var stancePhrases = [
  "yes",
  "yeah",
  "yep",
  "yup",
  "sure",
  "ok",
  "okay",
  "agreed",
  "approved",
  "confirmed",
  "correct",
  "exactly",
  "go ahead",
  "sounds good",
  "looks good",
  "all good",
  "works for me",
  "fine by me",
  "got it",
  "great",
  "perfect",
  "awesome",
  "cool",
  "nice",
  "hmm",
  "maybe"
];
var noiseProtected = ["thanks to", "thank-you page", "what kind of", "just in time", "well-known", "so that", "so far"];
var negationPattern = new RegExp(
  `\\b(?:no\\s+(?:more|less|fewer|later|earlier|longer|sooner|greater|higher|lower)\\s+than|${negationWords.join("|")}|(?:ca|wo|do|does|did|is|are|was|were|should|would|could|must|have|has|had|ai)n['’]t)\\b`,
  "gi"
);

var idPattern = /^[A-Za-z0-9._:-]{1,200}$/;
function agentSessionIdOf(sessionId) {
  return idPattern.test(sessionId) ? sessionId : void 0;
}

function entryOriginOf(state) {
  const agentSessionId = agentSessionIdOf(state.sessionId);
  return {
    source: `${sourcePrefix}/${hostNames[state.host]}/${state.project}/${aaakRulesVersion}`,
    host: state.host,
    projectKey: projectKeyFor(state),
    attempts: 0,
    ...agentSessionId === void 0 ? {} : { agentSessionId },
    ...state.libraryId === void 0 ? {} : { libraryId: state.libraryId }
  };
}

import { createHash as createHash3 } from "node:crypto";
import { access as access3 } from "node:fs/promises";
import { join as join38 } from "node:path";
async function outboxAdd(outbox, entry) {
  const file = createHash3("sha256").update(`${entry.name}\0${entry.content}`).digest("hex").slice(0, 32);
  const path = join38(outbox, `${file}.json`);
  if (await access3(path).then(() => true).catch(() => false)) return;
  await jsonWrite(path, { ...entry, madeAt: entry.madeAt ?? Date.now() });
}

function partAgeOf(cutAt, now, signedOut) {
  const { since, ended = [] } = signedOut ?? {};
  const spans = since === void 0 ? ended : [...ended, { from: since, to: now }];
  const paused = spans.reduce((sum, { from, to }) => sum + Math.max(0, Math.min(to, now) - Math.max(from, cutAt)), 0);
  return now - cutAt - Math.min(paused, partKeepMs);
}

import { readFile as readFile14 } from "node:fs/promises";

var byNewest = (a, b) => b.talkedAt.localeCompare(a.talkedAt);
function savedKnown(saved, state, { batch, talkedAt }) {
  const projectKey = projectKeyFor(state);
  const { made: own = [], project } = state;
  const isOwn = (made2, entry) => entry.sessionId === state.sessionId && entry.title === made2.title && entry.content === made2.content;
  const made = own.map((each) => ({ each, entry: saved.find((entry) => isOwn(each, entry)) })).filter(({ entry }) => entry?.replacedBy === void 0);
  const others = saved.filter((entry) => (entry.replacedBy === void 0 || entry.talkedAt >= talkedAt) && !own.some((each) => isOwn(each, entry)));
  const closest = savedClosest(others.filter((entry) => entry.projectKey === projectKey || entry.project !== project));
  const closestOwn = savedClosest(others.filter((entry) => entry.projectKey === projectKey));
  const near = closest(batch, savedKept.shown);
  const newest = others.filter((entry) => entry.projectKey === projectKey && !near.includes(entry)).toSorted(byNewest);
  const open3 = others.filter((entry) => entry.projectKey === projectKey && entry.status === "open").toSorted(byNewest);
  const picked = /* @__PURE__ */ new Set([...[...near, ...newest].slice(0, savedKept.shown), ...open3.slice(0, savedKept.open)]);
  const earlierOf = (entry) => entry.id !== void 0 && entry.projectKey === projectKey && entry.talkedAt < talkedAt ? { ...entry, id: entry.id } : void 0;
  const replaceable = /* @__PURE__ */ new Map();
  const improvable = /* @__PURE__ */ new Map();
  const shownOf = ({ title, status, content }, about, entry) => {
    const older = entry === void 0 ? void 0 : earlierOf(entry);
    if (older !== void 0) replaceable.set(older.id, older);
    const version = older?.version;
    const whole = older !== void 0 && version !== void 0 && older.content.length < madeKept.contentChars;
    if (whole) improvable.set(older.id, { ...older, version });
    return { title, ...status === void 0 ? {} : { status }, project: about, content: whole ? content : content.slice(0, savedKept.shownChars), ...older === void 0 ? {} : { id: older.id } };
  };
  return {
    made: made.map(({ each }) => each),
    shown: [...made.map(({ each, entry }) => shownOf(each, project, entry)), ...[...picked].map((entry) => shownOf(entry, entry.project, entry))],
    replaceable,
    improvable,
    openOf: ({ title, content }) => {
      const standing = saved.filter((entry) => entry.status === "open" && entry.replacedBy === void 0).flatMap((entry) => earlierOf(entry) ?? []);
      return standing.find((entry) => entry.title.trim().toLowerCase() === title.trim().toLowerCase()) ?? standing.find((entry) => entryRepeated({ title, content, status: "open" }, [entry]));
    },
    near: ({ title, content }) => closestOwn(`${title} ${content}`, savedKept.shown)
  };
}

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

var patternEscape = (text2) => text2.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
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

function aaakLinesSplit(text2) {
  const lines = [];
  let start = 0;
  for (; ; ) {
    const lineBreak2 = text2.indexOf("\n", start);
    if (lineBreak2 === -1) break;
    lines.push({ start, end: lineBreak2 });
    start = lineBreak2 + 1;
  }
  lines.push({ start, end: text2.length });
  return lines;
}

function aaakParagraphsFind(text2) {
  const paragraphs = [];
  let current = null;
  for (const line of aaakLinesSplit(text2)) {
    if (text2.slice(line.start, line.end).trim() === "") {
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
function aaakCodeRangesFind(text2) {
  const fences = fencesFind(text2);
  const ranges = [...fences];
  let fenceIndex = 0;
  const inFence = (position) => {
    while ((fences[fenceIndex]?.end ?? Infinity) <= position) fenceIndex += 1;
    return (fences[fenceIndex]?.start ?? Infinity) <= position;
  };
  for (const paragraph of aaakParagraphsFind(text2)) {
    const runs = [...text2.slice(paragraph.start, paragraph.end).matchAll(/`+/g)].map((run) => ({ start: paragraph.start + run.index, length: run[0].length })).filter((run) => !inFence(run.start));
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
        const lineEnd = text2.indexOf("\n", open3.start);
        ranges.push({ start: open3.start, end: lineEnd === -1 ? text2.length : lineEnd, verbatim: true });
        index += 1;
      }
    }
  }
  return ranges;
}
function fencesFind(text2) {
  const fences = [];
  let open3 = null;
  for (const line of aaakLinesSplit(text2)) {
    const content = text2.slice(line.start, line.end);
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
  if (open3 !== null) fences.push({ start: open3.start, end: text2.length, verbatim: true });
  return fences;
}

var strictDirective = /\b(?:MUST|NEVER|DO NOT|DON'T|DON’T|FORBIDDEN)\b|⚠/;
var layoutLine = /^\s*[#|>]/;
var indentedCode = /^(?: {4}|\t)(?!\s*(?:[-*+]|\d+[.)])\s)\S/;
var pureLink = /^\s*[-*]?\s*(?:`?https?:\/\/\S+`?|`?\/[\w./-]+`?)\s*$/;
function aaakLineRangesFind(text2, hidden) {
  const prose = hiddenBlank(text2, hidden);
  const ranges = [];
  for (const line of aaakLinesSplit(text2)) {
    const content = text2.slice(line.start, line.end);
    const frozen = layoutLine.test(content) || indentedCode.test(content) || pureLink.test(content);
    if (frozen || strictDirective.test(prose.slice(line.start, line.end))) {
      ranges.push({ start: line.start, end: line.end, verbatim: true });
    }
  }
  return ranges;
}
function hiddenBlank(text2, hidden) {
  let blanked = "";
  let cursor = 0;
  for (const range of hidden.toSorted((a, b) => a.start - b.start)) {
    if (range.end <= cursor) continue;
    const start = Math.max(cursor, range.start);
    blanked += text2.slice(cursor, start) + text2.slice(start, range.end).replace(/[^\n]/g, " ");
    cursor = range.end;
  }
  return blanked + text2.slice(cursor);
}

var closers = { '"': '"', "“": "”", "'": "'", "‘": "’" };
var beforeOpening = /[\s([{<"“—–-]/;
var afterClosing = /[\s.,;:!?)\]}>"”—–-]/;
function aaakQuoteRangesFind(text2, code) {
  const sortedCode = code.toSorted((a, b) => a.start - b.start);
  const ranges = [];
  let codeIndex = 0;
  for (const paragraph of aaakParagraphsFind(text2)) {
    let open3 = null;
    for (let index = paragraph.start; index < paragraph.end; index += 1) {
      while ((sortedCode[codeIndex]?.end ?? Infinity) <= index) codeIndex += 1;
      const inCode = sortedCode[codeIndex];
      if (inCode !== void 0 && inCode.start <= index) {
        index = inCode.end - 1;
        continue;
      }
      const mark = text2[index] ?? "";
      const before = index === paragraph.start ? " " : text2[index - 1] ?? " ";
      const after = index + 1 >= paragraph.end ? " " : text2[index + 1] ?? " ";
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
function aaakTokenRangesFind(text2) {
  const ranges = [];
  const add = (start, token) => {
    const trimmed = token.replace(/[,;:!?]+$|(?<=[^.])\.$/, "");
    if (trimmed !== "") ranges.push({ start, end: start + trimmed.length, verbatim: false });
  };
  for (const pattern of tokenPatterns) for (const match of text2.matchAll(pattern)) add(match.index, match[0]);
  for (const match of text2.matchAll(digitToken)) if (/\d/.test(match[0])) add(match.index, match[0]);
  for (const match of text2.matchAll(capitalized)) {
    const word = match[0];
    const plain3 = /^[A-Z][a-z]*$/.test(word) && (stopWords.has(word.toLowerCase()) || noiseStarts.has(word.toLowerCase()));
    if (!plain3 || !sentenceStartIs(text2, match.index)) add(match.index, word);
  }
  return ranges;
}
function sentenceStartIs(text2, index) {
  const window = text2.slice(Math.max(0, index - 12), index);
  const lineBreak2 = window.lastIndexOf("\n");
  if (lineBreak2 !== -1) return lineStart.test(window.slice(lineBreak2 + 1)) || afterSentence.test(window);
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
function aaakSpansMask(text2) {
  if (placeholderCharacter.test(text2)) return null;
  const code = aaakCodeRangesFind(text2);
  const quotes = aaakQuoteRangesFind(text2, code);
  const lines = aaakLineRangesFind(text2, [...code, ...quotes]);
  const spans = [];
  const verbatim = [];
  let masked = "";
  let cursor = 0;
  for (const range of rangesMerge([...code, ...quotes, ...lines, ...aaakTokenRangesFind(text2)])) {
    masked += text2.slice(cursor, range.start) + open2 + indexEncode(spans.length) + close;
    spans.push(text2.slice(range.start, range.end));
    verbatim.push(range.verbatim);
    cursor = range.end;
  }
  masked += text2.slice(cursor);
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

function aaakTokensCount(text2) {
  const words = text2.split(/\s+/).filter((word) => word.length > 0);
  return words.length === 0 ? 0 : Math.max(1, Math.floor(words.length * 1.3));
}

var importance = new RegExp(`\\b(?:${importanceSignals.join("|")})\\b`, "i");
var technicalRelation = /\b(?:redis|tls|ssl|http|https|tcp|udp|port|host|endpoint|socket|bind|listen|connect)\b/i;
var placeholdersOnly = /^\s*(?:[-]+\s*)+$/;
function aaakCompact(text2) {
  const tokensBefore = aaakTokensCount(text2);
  const unchanged = { text: text2, rulesVersion: aaakRulesVersion, tokensBefore, tokensAfter: tokensBefore };
  if (text2.split(/\s+/).filter(Boolean).length < aaakMinWords) return unchanged;
  const mask = aaakSpansMask(text2);
  if (mask === null) return unchanged;
  const collapsed = aaakBulletsCollapse(proseLinesRewrite(mask.masked.split("\n"), mask.reveal));
  const marked = collapsed.lines.map((line, index) => collapsed.marked[index] === true ? importanceMarkAdd(line) : line);
  const codes = aaakCodesDiscover(marked, collapsed.frozen, text2);
  const { lines, legend } = aaakCodesApply(marked, collapsed.frozen, codes);
  const body = lines.join("\n").trim();
  const compact = mask.restore(legend === "" ? body : `CODES: ${legend}
${body}`);
  if (compact === null || compact.length >= text2.length) return unchanged;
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

var articles = /* @__PURE__ */ new Set(["a", "an", "the"]);
var quoteWordsMax = 200;
var plainNo = /^(?:nope|nah|.+n't)$/;
var hedges = new Set("maybe perhaps possibly probably hmm unsure only if unless until except without but however though although almost might could wait".split(" "));
var takenBack = /^\W*(?:no|nope|nah|not|never|wait|hold on|actually|hmm|maybe|perhaps|but|only|unless|except|however)\b/i;
var takenBackWords = /\b(?:never ?mind|scratch that|strike that|second thoughts?|forget (?:it|that)|take (?:it|that) back|instead)\b/i;
function memberQuoted(messages) {
  const said = messages.map(spokenOf);
  return (quote) => {
    const { words } = spokenOf(quote);
    if (words.length > quoteWordsMax || words.every(({ word }) => articles.has(word))) return false;
    return said.some((message) => message.words.some((_, start) => quoteSaid(words, message, start)));
  };
}
var wordsOf2 = (text2) => text2.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}\p{N}']+/gu) ?? [];
function spokenOf(text2) {
  const sentences = text2.split(/(?<=[.!;…])\s+|\n/).filter((sentence) => wordsOf2(sentence).length > 0);
  return { sentences, words: sentences.flatMap((sentence, index) => wordsOf2(sentence).map((word) => ({ word, sentence: index }))) };
}
var weighs = (word) => hedges.has(word) || plainNo.test(word) || word.match(negationPattern) !== null;
function quoteSaid(quote, { sentences, words }, start) {
  const first = words[start]?.sentence ?? 0;
  if (!quote.every(({ word, sentence }, index) => words[start + index]?.word === word && words[start + index]?.sentence === first + sentence)) return false;
  const last = first + (quote.at(-1)?.sentence ?? 0);
  const next = sentences[last + 1] ?? "";
  if (takenBack.test(next) || takenBackWords.test(next)) return false;
  return !words.some(({ word, sentence }, at) => sentence >= first && sentence <= last && weighs(word) && (at < start || at >= start + quote.length));
}

var passageWordsMin = 16;
var wordsOf3 = (text2) => text2.toLowerCase().split(/\s+/u).map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter((word) => word !== "");
function passageCheck(sources) {
  const runs = /* @__PURE__ */ new Set();
  for (const source of sources) {
    const words = wordsOf3(source);
    for (let start = 0; start + passageWordsMin <= words.length; start += 1) runs.add(words.slice(start, start + passageWordsMin).join(" "));
  }
  return (text2) => {
    const words = wordsOf3(text2);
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
  const original = plain2(originalText);
  const rewrite = plain2(rewriteText);
  const rewriteLower = rewrite.toLowerCase();
  if (keepersOf(original).some((keeper) => !tokenIn(rewrite, keeper))) return "lost";
  if (namesOpening(original).some((name) => !rewriteLower.includes(name.toLowerCase()))) return "lost";
  const originalLower = original.toLowerCase();
  if (keepersOf(rewrite).some((keeper) => !tokenIn(originalLower, keeper.toLowerCase()))) return "added";
  if (namesOpening(rewrite).some((name) => !originalLower.includes(name.toLowerCase()))) return "added";
  if (stancesOf(rewrite).some((stance) => !tokenIn(originalLower, stance))) return "added";
  if (negationsOf(rewrite) !== negationsOf(original)) return "negation";
  if (stancesOf(original).some((stance) => !tokenIn(rewriteLower, stance))) return "stance";
  if (rewrite.trim() === "" && aaakNoiseRemove(original).trim() !== "") return "length";
  if (rewrite.length > original.length * lengthRatioMax + 20) return "length";
  if (original.trim().length > 40 && rewrite.trim().length < original.trim().length * lengthRatioMin) return "length";
  return void 0;
}
var plain2 = (text2) => text2.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
function keepersOf(text2) {
  const found = /* @__PURE__ */ new Set();
  for (const pattern of keeperPatterns) for (const match of text2.matchAll(pattern)) found.add(match[0]);
  return [...found];
}
function namesOpening(text2) {
  return [...text2.matchAll(sentenceStartPattern)].map((match) => match[1] ?? "").filter((word) => word !== "" && !stopWords.has(word.toLowerCase()) && !openers.has(word.toLowerCase()) && word.length > 1);
}
function tokenIn(text2, keeper) {
  const escaped = keeper.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const before = /^\w/.test(keeper) ? "(?<!\\w)" : "";
  const after = /\w$/.test(keeper) ? "(?!\\w)" : "";
  return new RegExp(`${before}${escaped}${after}`).test(text2);
}
var stancePattern = new RegExp(`(?:^|[.!?\\n])\\s*(${stancePhrases.toSorted((a, b) => b.length - a.length).join("|")})(?=\\s*(?:[,.!;:…\\n]|[—–-]\\s|$))`, "gi");
var stancesOf = (text2) => [...new Set([...text2.matchAll(stancePattern)].map((match) => (match[1] ?? "").toLowerCase()))];
function negationsOf(text2) {
  return text2.match(negationPattern)?.length ?? 0;
}

async function batchText(spooled, before, runs) {
  const lines = spooled.map((line) => line.text.length > lineCharsMax ? { ...line, text: `${line.text.slice(0, lineCharsMax)} [cut]` } : line);
  const { rewritten, checkFlags, usage } = await messagesRewrite(lines, runs);
  const spoken = lines.map((line, ordinal) => rewritten.get(ordinal) ?? line.text);
  let tokensBefore = 0;
  let tokensAfter = 0;
  const labelled = lines.map((line, ordinal) => {
    if (line.kind === "machine") return "";
    const compact = aaakCompact(spoken[ordinal] ?? "");
    tokensBefore += compact.tokensBefore;
    tokensAfter += compact.tokensAfter;
    return compact.text.trim() === "" ? "" : `${speakers[line.kind]}: ${compact.text.replace(lineBreak, "\n  ")}`;
  });
  const batch = labelled.filter((line) => line !== "").join("\n");
  const written = lines.map((line) => line.text);
  const memberWords = lines.filter((line) => line.kind === "member").map((line) => line.text);
  const compacted = `${before}
${batch}`.split("\n").map((line) => line.replace(/^(?:Member|Agent|Unsure): /, ""));
  return {
    batch,
    memberWords,
    last: exchangeLast(lines, labelled),
    talkedAt: lines.findLast((line) => line.at !== void 0)?.at ?? (/* @__PURE__ */ new Date()).toISOString(),
    copied: passageCheck([...written, ...spoken, ...compacted, written.join("\n"), spoken.join("\n"), compacted.join("\n"), batch]),
    quoted: memberQuoted(memberWords),
    counts: { checkFlags, tokensBefore, tokensAfter, usage }
  };
}
async function messagesRewrite(lines, runs) {
  const usage = [];
  const rewritten = /* @__PURE__ */ new Map();
  let pending = lines.flatMap((line, ordinal) => line.kind === "member" ? [{ ordinal, text: line.text }] : []);
  for (let round = 0; round < 2 && pending.length > 0; round += 1) {
    const answer = await runs.processing(rewritePrompt(pending), rewriteSchema);
    usage.push(answer.usage);
    const texts = new Map((answer.answer.messages ?? []).map((item) => [item.ordinal, String(item.text)]));
    pending = pending.filter(({ ordinal, text: text2 }) => {
      const rewrite = texts.get(ordinal);
      if (rewrite === void 0 || rewriteCheck(text2, rewrite) !== void 0) return true;
      rewritten.set(ordinal, rewrite);
      return false;
    });
  }
  return { rewritten, checkFlags: pending.length, usage };
}
var speakers = { member: "Member", answer: "Agent", unsure: "Unsure", machine: "" };
var lineBreak = /\r\n|[\n\r\u0085\u2028\u2029]/g;
function exchangeLast(lines, labelled) {
  const member = lines.findLastIndex((line) => line.kind === "member");
  const answer = lines.findLastIndex((line) => line.kind === "answer");
  const between = lines.some((line, index) => line.kind !== "answer" && index > member && index < answer);
  return labelled.filter((line, index) => line !== "" && (index === answer || index === member && !between)).map((line) => line.length > beforeCharsMax ? `${/^\w+: /.exec(line)?.[0] ?? ""}[cut] ${line.slice(-beforeCharsMax)}` : line).join("\n");
}

var scopes = new Set(scopeWords);
var wordsOf4 = (text2) => text2.toLowerCase().match(new RegExp("\\p{L}+", "gu")) ?? [];
var negationsOf2 = (text2) => text2.match(negationPattern)?.length ?? 0;
function meaningKept(old, now) {
  const before = `${old.title}. ${old.content}`;
  const after = `${now.title}. ${now.content}`;
  if (negationsOf2(before) !== negationsOf2(after)) return false;
  const scopeOf = (text2) => [...new Set(wordsOf4(text2).filter((word) => scopes.has(word)))].toSorted().join(" ");
  if (scopeOf(before) !== scopeOf(after)) return false;
  const beforeWords = new Set(factWords(before).map(({ word }) => word));
  if (factWords(after).some(({ word, named }) => named && !beforeWords.has(word))) return false;
  const left = factWords(after).map(({ word }) => word);
  return factWords(before).filter(({ named }) => named).every(({ word }) => {
    const at = left.indexOf(word);
    if (at === -1) return false;
    left.splice(at, 1);
    return true;
  });
}
function answeredOf(answer) {
  const entries = answer?.entries;
  if (!Array.isArray(entries)) return [];
  return entries.flatMap((item) => {
    const { ordinal, title, content } = item ?? {};
    return typeof ordinal === "number" && typeof title === "string" && typeof content === "string" ? [{ ordinal, title, content }] : [];
  });
}
async function copiesReword(items, copied, processing) {
  const copy = ({ title, content }) => copied(title) || copied(content);
  const copies = items.flatMap((item, ordinal) => copy(item) ? [{ ordinal, title: item.title, content: item.content }] : []);
  if (copies.length === 0) return { kept: items, usage: [], dropped: 0, failed: false };
  const run = await processing(rewordPrompt(copies), rewordSchema).catch((error) => {
    if (error instanceof CatalogingError && !error.transient) return void 0;
    throw error;
  });
  const answered = answeredOf(run?.answer);
  const reworded = (item, ordinal) => {
    const now = answered.find((each) => each.ordinal === ordinal);
    return now === void 0 || now.title.trim() === "" || now.content.trim() === "" || copy(now) || !meaningKept(item, now) ? void 0 : { ...item, title: now.title, content: now.content };
  };
  const kept = items.map((item, ordinal) => copies.some((each) => each.ordinal === ordinal) ? reworded(item, ordinal) : item);
  return { kept, usage: run === void 0 ? [] : [run.usage], dropped: kept.filter((item) => item === void 0).length, failed: run === void 0 };
}

var titleOf = ({ title }) => secretsMask(title, "workKept").slice(0, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function exceptionsKeep(known, { entries, unconfirmed, openTopics, carried, exceptions }) {
  const titles = new Set(exceptions.map(titleOf));
  const all = [...known.filter((topic) => !titles.has(titleOf(topic))), ...exceptions];
  const allTitles = new Set(all.map(titleOf));
  const free = (topic) => !allTitles.has(titleOf(topic));
  const kept = {
    entries: entries.filter((entry) => entry.status === "dropped" || free(entry)),
    unconfirmed: unconfirmed.filter(free),
    openTopics: openTopics.filter(free),
    carried: carried.filter(free)
  };
  const before = entries.length + unconfirmed.length + openTopics.length + carried.length;
  const after = kept.entries.length + kept.unconfirmed.length + kept.openTopics.length + kept.carried.length;
  return { ...kept, exceptions: all, excepted: before - after };
}

var bases = ["member", "done", "seen", "proposed"];
var statuses = ["decided", "dropped", "fact"];
function extractionOf(answer) {
  const { sessionNote, entries, openTopics, closedTopics, exceptions } = fieldsOf(answer);
  if (typeof sessionNote !== "string" || !Array.isArray(entries)) throw new CatalogingError("extract_answer", false);
  const topics = listOf(openTopics);
  const read = { entries: entries.flatMap(entryRead), openTopics: topics.flatMap(topicRead) };
  return {
    sessionNote,
    ...read,
    closedTopics: listOf(closedTopics).filter((id) => typeof id === "string"),
    // An answer without exceptions, as older prompts and scripted models give it, made none.
    exceptions: listOf(exceptions).flatMap(textsRead),
    incomplete: entries.length + topics.length - read.entries.length - read.openTopics.length
  };
}
function entryRead(entry) {
  const { status, kind, quote, basis, settles, everywhere, replaces, improves } = fieldsOf(entry);
  const standing = statuses.find((each) => each === status) ?? "decided";
  const established = bases.find((each) => each === basis);
  return textsRead(entry).map((texts) => ({
    ...texts,
    status: standing,
    kind: entryKinds.find((each) => each === kind) ?? (standing === "fact" ? "fact" : "decision"),
    quote: typeof quote === "string" ? quote : "",
    ...established === void 0 ? {} : { basis: established },
    ...typeof settles === "string" ? { settles } : {},
    ...typeof everywhere === "boolean" ? { everywhere } : {},
    ...typeof replaces === "string" ? { replaces } : {},
    ...typeof improves === "string" && improves !== "" ? { improves } : {}
  }));
}
function topicRead(topic) {
  const { id } = fieldsOf(topic);
  return textsRead(topic).map((texts) => ({ ...texts, ...typeof id === "string" ? { id } : {} }));
}
function textsRead(topic) {
  const { title, content } = fieldsOf(topic);
  return typeof title === "string" && title.trim() !== "" && typeof content === "string" && content.trim() !== "" ? [{ title, content }] : [];
}
var listOf = (value) => Array.isArray(value) ? value : [];

var withoutSource = (text2) => text2.replace(sourceLine, "");
var namedOrder2 = (words, keep) => [...new Set(words.filter((each) => each.named && keep.has(each.word)).map((each) => each.word))];
function factsKept(saved, improved) {
  const older = factWords(withoutSource(saved.content));
  const newer = factWords(withoutSource(improved.content));
  const olderSet = new Set(older.map((each) => each.word));
  const newerSet = new Set(newer.map((each) => each.word));
  if (olderSet.size === 0 || ![...olderSet].every((word) => newerSet.has(word))) return false;
  if (![...newerSet].some((word) => !olderSet.has(word))) return false;
  return namedOrder2(older, newerSet).join("\0") === namedOrder2(newer, olderSet).join("\0");
}

async function improvementsFind(made, known, runs) {
  const targets = /* @__PURE__ */ new Set();
  const again = /* @__PURE__ */ new Map();
  const claims = made.flatMap(({ entry, kept, content }, index) => {
    const older = entry === void 0 || entry.status === "dropped" ? void 0 : known.improvable.get(entry.improves ?? "");
    if (older === void 0 || content !== kept.content || older.status !== kept.status || !factsKept(older, kept)) return [];
    if (targets.has(older.id)) {
      again.set(index, older.id);
      return [];
    }
    targets.add(older.id);
    return [{ index, older, newer: kept }];
  });
  const { confirmed, usage } = await improvementsConfirm(claims, runs);
  const improved = new Map(claims.filter((_, claim) => confirmed.has(claim)).map(({ index, older }) => [index, older]));
  const taken = new Set([...improved.values()].map(({ id }) => id));
  const claimsLeft = made.map((each, index) => claimLeft(each, { improved: improved.has(index), beside: taken.has(again.get(index) ?? "") }));
  return { improved, claimsLeft, usage };
}
function claimLeft(each, { improved, beside }) {
  const { entry } = each;
  if (improved) return { kept: each.kept, content: each.content };
  if (entry?.improves === void 0) return each;
  if (beside) {
    const unclaimed = { ...entry };
    delete unclaimed.improves;
    return { ...each, entry: unclaimed };
  }
  return (entry.replaces ?? "") !== "" ? each : { ...each, entry: { ...entry, replaces: entry.improves } };
}
async function improvementsConfirm(claims, runs) {
  if (claims.length === 0) return { confirmed: /* @__PURE__ */ new Set(), usage: [] };
  const plain3 = ({ title, content }) => ({ title, content });
  try {
    const { answer, usage } = await runs.processing(improvePrompt(claims.map(({ older, newer }, pair) => ({ pair, older: plain3(older), newer: plain3(newer) }))), improveSchema);
    const pairs = answer?.pairs;
    const said = Array.isArray(pairs) ? pairs : [];
    const adds = (index) => said.some((each) => each?.pair === index) && said.every((each) => each?.pair !== index || each.adds === true);
    return { confirmed: new Set(claims.map((_, index) => index).filter(adds)), usage: [usage] };
  } catch {
    return { confirmed: /* @__PURE__ */ new Set(), usage: [] };
  }
}

var titleWordsKept = 10;
var withheldContent = "Discussed in the session; no answer yet.";
function topicWithheld(topic, copied) {
  const { title, content } = topic;
  if (!copied(title) && !copied(content)) return topic;
  return { ...topic, title: copied(title) ? title.trim().split(/\s+/).slice(0, titleWordsKept).join(" ") : title, content: withheldContent };
}

var titleKey = (title) => (title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");
function related(topic, asked) {
  const words = new Set(factWords(`${topic.title}. ${topic.content}`).map(({ word }) => word));
  return [topic, asked].some(({ content }) => content === withheldContent) || factWords(`${asked.title}. ${asked.content}`).some(({ word }) => words.has(word));
}
var topicMeant = (known, asked) => known.find((topic) => topic.id === asked.id && related(topic, asked)) ?? known.find((topic) => titleKey(topic.title) === titleKey(asked.title));
var labelOld = /^(?:Open, not decided|Dropped|Decision|Rule|Fix|Preference|How-to|Fact): /;
var unlabelled = ({ title, content }) => ({ title: title.replace(labelOld, ""), content });
function openTopicsMerge({ known, listed, unconfirmed, answers, closed, proposed, told }) {
  const idOf = (asked) => topicMeant(known, asked)?.id;
  const answered = new Set(answers.map(idOf));
  const titles = new Set(answers.map(({ title }) => titleKey(title)));
  const ended = /* @__PURE__ */ new Set([...answered, ...closed.filter((id) => !proposed.includes(id))]);
  const said = told.map(unlabelled);
  const open3 = /* @__PURE__ */ new Map();
  for (const { id = "", title, content } of known) if (!ended.has(id)) open3.set(id, { title, content });
  const news = [...listed, ...unconfirmed.filter((topic) => !open3.has(idOf(topic) ?? ""))];
  for (const topic of news) {
    const id = idOf(topic);
    if (id !== void 0 && answered.has(id) || titles.has(titleKey(topic.title)) || entryRepeated(topic, said)) continue;
    if (topic.content === withheldContent && id !== void 0 && open3.has(id)) continue;
    open3.set(id ?? `new ${titleKey(topic.title)}`, { title: topic.title, content: topic.content });
  }
  const topics = [...open3.values()];
  return { open: topics.slice(-openKept.topics), cut: topics.slice(0, -openKept.topics) };
}

async function replacementsConfirm(claims, runs) {
  if (claims.length === 0) return { confirmed: /* @__PURE__ */ new Set(), usage: [] };
  const plain3 = ({ title, content }) => ({ title, content });
  try {
    const { answer, usage } = await runs.processing(replacePrompt(claims.map(({ older, newer }, pair) => ({ pair, older: { ...plain3(older), ...older.status === "open" ? { title: `${openLabel}: ${older.title}` } : {} }, newer: plain3(newer) }))), replaceSchema);
    const pairs = answer?.pairs;
    const said = Array.isArray(pairs) ? pairs : [];
    const same = (index) => said.some((each) => each?.pair === index) && said.every((each) => each?.pair !== index || each.same === true);
    return { confirmed: new Set(claims.map((_, index) => index).filter(same)), usage: [usage] };
  } catch {
    return { confirmed: /* @__PURE__ */ new Set(), usage: [] };
  }
}

async function replacementsFind({ made, topics, known, quoted }, runs) {
  const claims = made.flatMap(({ entry, kept }, index) => {
    if (entry === void 0 || entry.status === "fact" || !quoted(entry.quote)) return [];
    const topic = topics.find(({ id }) => id === entry.settles);
    const older = known.replaceable.get(entry.replaces ?? "") ?? (topic === void 0 ? void 0 : known.openOf(topic)) ?? known.openOf(kept);
    return older === void 0 ? [] : [{ index, newer: kept, older }];
  });
  const { confirmed, usage } = await replacementsConfirm(claims, runs);
  return { replaced: new Map(claims.filter((_, claim) => confirmed.has(claim)).map(({ index, older }) => [index, older.id])), usage };
}

function topicOf(state, { title, status, talkedAt }) {
  return { title, status, project: state.project, projectKey: projectKeyFor(state), sessionId: state.sessionId, talkedAt };
}

var establishedKinds = /* @__PURE__ */ new Set(["fix", "howto", "fact", "profile"]);
var establishedBases = /* @__PURE__ */ new Set(["done", "seen"]);
var decisionClaim = /\b(?:decided|agreed|approved|chose|chosen|settled|signed off)\b|\b(?:team|member|user|customer|owner|we|they|he|she|everyone)\s+(?:(?:has|have)\s+)?(?:confirmed|wants?|prefers?)\b/i;
var proposalClaim = /\b(?:we|it|they)\s+(?:could|might)\b|\b(?:propos|suggest|recommend)\w*/i;
function topicsSettle(entries, quoted) {
  const established = ({ status, kind, basis, title, content }) => {
    const text2 = `${title}. ${content}`;
    return status === "fact" && establishedKinds.has(kind) && establishedBases.has(basis) && !decisionClaim.test(text2) && !proposalClaim.test(text2);
  };
  const confirmed = entries.filter((entry) => established(entry) || quoted(entry.quote));
  return { confirmed, unconfirmed: entries.filter((entry) => !confirmed.includes(entry)) };
}

async function batchProcess(spooled, state, runs, saved = []) {
  const { note = "", before = "", openTopics = [], exceptions: excepted = [] } = state;
  const { batch, memberWords, last, talkedAt, copied, quoted, counts } = await batchText(spooled, before, runs);
  if (batch === "") return { entries: [], note, before, openTopics, exceptions: excepted, talkedAt, made: [], ...counts };
  const known = savedKnown(saved, state, { batch, talkedAt });
  const topics = openTopics.map((topic, index) => ({ id: `t${index + 1}`, ...topic }));
  const extracted = await runs.processing(extractPrompt({ project: state.project, batch, memberWords, before, note, openTopics: topics, exceptions: excepted, earlier: known.shown }), extractSchema);
  counts.usage.push(extracted.usage);
  const extraction = extractionOf(extracted.answer);
  const settled = topicsSettle(extraction.entries, quoted);
  const allowed = exceptionsKeep(excepted, { entries: settled.confirmed, unconfirmed: settled.unconfirmed, openTopics: extraction.openTopics, carried: topics, exceptions: extraction.exceptions.map(topicKept) });
  const { entries: confirmed, unconfirmed, exceptions } = allowed;
  const isCopy = ({ title, content }) => copied(title) || copied(content);
  const reworded = await copiesReword(confirmed, copied, runs.processing);
  counts.usage.push(...reworded.usage);
  const own = reworded.kept.flatMap((entry) => entry === void 0 ? [] : [sourceNamed(entry, talkedAt)]);
  const listed = allowed.openTopics.map((topic) => topicKept(topicWithheld(topic, copied)));
  const doubted = unconfirmed.map((entry) => answerOf2(topicWithheld(entry, copied)));
  const noteCopied = copied(extraction.sessionNote);
  const made = entriesNew(own, known);
  const { improved, claimsLeft, usage: checked } = await improvementsFind(made, known, runs);
  const { replaced, usage } = await replacementsFind({ made: claimsLeft, topics, known, quoted }, runs);
  counts.usage.push(...checked, ...usage);
  const proposed = extraction.entries.map(({ settles = "" }) => settles);
  const merged = openTopicsMerge({ known: allowed.carried, listed, unconfirmed: doubted, answers: own.map(answerOf2), closed: extraction.closedTopics ?? [], proposed, told: [...known.made, ...made.map(({ kept }) => kept)] });
  const inList = topicSaved(saved, state, talkedAt);
  const cut = merged.cut.filter((topic) => !inList(topic)).map((topic) => ({ kept: { ...topic, status: "open" }, content: topic.content }));
  const entries = [...made, ...cut];
  return {
    entries: entries.map((each, index) => outboxEntryOf(each, { state, talkedAt, replaces: replaced.get(index), improves: improved.get(index), answers: each.entry && topicMeant(topics, answerOf2(each.entry))?.title })),
    note: noteCopied ? note : secretsMask(extraction.sessionNote, "workKept"),
    before: last,
    openTopics: merged.open,
    exceptions,
    talkedAt,
    copied: [...extraction.entries, ...extraction.openTopics].filter(isCopy).length + (noteCopied ? 1 : 0),
    repeated: own.length - made.length,
    reworded: confirmed.filter((entry, index) => isCopy(entry) && reworded.kept[index] !== void 0).length,
    rewordDropped: reworded.dropped,
    rewordFailed: reworded.failed ? 1 : 0,
    openCut: cut.length,
    unlinked: claimsLeft.filter(({ entry }, index) => (entry?.replaces ?? "") !== "" && !replaced.has(index)).length,
    improving: improved.size,
    unconfirmed: unconfirmed.length,
    excepted: allowed.excepted,
    incomplete: extraction.incomplete,
    made: entries.map(({ kept }) => kept),
    ...counts
  };
}
function entriesNew(own, known) {
  const made = [];
  for (const entry of own) {
    const content = secretsMask(entry.content, "workKept");
    const kept = { title: secretsMask(entry.title, "workKept").slice(0, 120), content: content.slice(0, madeKept.contentChars), status: entry.status };
    if (!entryRepeated(kept, [...known.made, ...made.map((each) => each.kept), ...known.near(kept)])) made.push({ entry, kept, content });
  }
  return made;
}
function outboxEntryOf({ entry, kept, content }, { state, talkedAt, replaces, improves, answers }) {
  const name = entryNameOf({ label: entry === void 0 ? openLabel : standingLabel(entry), title: kept.title, project: state.project, everywhere: entry?.everywhere === true });
  const improving = improves === void 0 ? {} : { improves: { id: improves.id, version: improves.version } };
  return { name, content, ...entryOriginOf(state), ...replaces === void 0 ? {} : { replaces }, ...improving, topic: { ...topicOf(state, { ...kept, talkedAt }), ...answers === void 0 || answers === kept.title ? {} : { answers } } };
}
var decidedKinds = /* @__PURE__ */ new Set(["decision", "rule", "preference"]);
function sourceNamed(entry, talkedAt) {
  if (entry.kind !== "profile" || sourceLine.test(entry.content)) return entry;
  return { ...entry, content: `${entry.content} Source: a conversation on ${talkedAt.slice(0, 10)}.` };
}
var topicKept = ({ id, title, content }) => ({ ...id === void 0 ? {} : { id }, title: secretsMask(title, "workKept").slice(0, 120), content: secretsMask(content, "workKept").slice(0, openKept.contentChars) });
var answerOf2 = ({ settles, title, content }) => topicKept({ ...settles === void 0 ? {} : { id: settles }, title, content });
function standingLabel({ status, kind }) {
  if (status === "dropped") return droppedLabel;
  return kindLabels[status === "fact" && decidedKinds.has(kind) ? "fact" : kind];
}

async function partWork({ paths, env, saved }, partPath, state) {
  const resultPath = `${partPath}.result`;
  const lines = linesOf(await readFile14(partPath, "utf8"));
  let result = await jsonRead(resultPath, void 0);
  if (result === void 0) {
    const { account, entries: known } = await saved(state.host);
    result = await batchProcess(lines, state, await hostRunsFor(state.host, paths, env), known);
    result.entries = result.entries.map((entry) => entry.replaces === void 0 && entry.improves === void 0 || account === void 0 ? entry : { ...entry, account });
    await jsonWrite(resultPath, result);
  } else result = { ...result, openTopics: result.openTopics ?? state.openTopics ?? [] };
  for (const entry of result.entries) await outboxAdd(paths.outbox, entry);
  return { ...result, lines: lines.length };
}
function linesOf(text2) {
  return text2.split("\n").flatMap((line) => {
    try {
      const parsed = JSON.parse(line);
      return (parsed.kind === "member" || parsed.kind === "answer" || parsed.kind === "unsure" || parsed.kind === "machine") && typeof parsed.text === "string" ? [{ kind: parsed.kind, text: parsed.text, ...typeof parsed.at === "string" ? { at: parsed.at } : {} }] : [];
    } catch {
      return [];
    }
  });
}

function stateAdvanced(state, result) {
  const made = [...state.made ?? [], ...result.made ?? []].slice(-madeKept.entries);
  Object.assign(state, { note: result.note, before: result.before, openTopics: result.openTopics, exceptions: result.exceptions ?? state.exceptions ?? [], talkedAt: result.talkedAt, batches: state.batches + 1, made });
}

async function sessionsWork(work, attempted, deadline) {
  const { paths } = work;
  const ids = await readdir11(paths.sessions).catch(() => []);
  const version = await pluginVersionOf(dirname14(dirname14(process.argv[1] ?? "")));
  const userHooksOn = await codexUserHooksListed(paths);
  const signedOut = await jsonRead(paths.signedOut, {});
  const waitsForSignIn = await signedOutHosts(paths);
  let processed = 0;
  for (const id of ids.toSorted()) {
    const dir = join39(paths.sessions, id);
    const state = await jsonRead(join39(dir, "state.json"), void 0);
    if (state === void 0) continue;
    const reading = !waitsForSignIn.includes(state.host);
    const endedMark = join39(dir, "ended");
    let ended = await stat9(endedMark).then(() => true).catch(() => false);
    if (!ended && await sessionGone(dir, state, version, userHooksOn)) {
      await writeFile12(endedMark, "");
      ended = await sessionGone(dir, state, version, userHooksOn);
      if (!ended) await rm12(endedMark, { force: true });
    }
    if (ended) await spoolCut(dir);
    processed += await partsWork({ work, dir, state, attempted, deadline }, signedOut[state.host], reading);
    if (reading && ended && !await partsPending(dir)) await sessionClose(work, dir, state);
  }
  return processed;
}
async function partsPending(dir) {
  return (await readdir11(join39(dir, "parts")).catch(() => [])).some((part) => part.endsWith(".jsonl"));
}
async function sessionClose({ paths, saved }, dir, state) {
  const { openTopics = [], talkedAt = (/* @__PURE__ */ new Date()).toISOString() } = state;
  const inList = topicSaved(openTopics.length === 0 ? [] : (await saved(state.host)).entries, state, talkedAt);
  const open3 = openTopics.filter((topic) => !inList(topic));
  const stillEnded = await stat9(join39(dir, "ended")).then(() => true).catch(() => false);
  const spooling = await stat9(join39(dir, "spool.jsonl")).then((info) => info.size > 0).catch(() => false);
  if (!stillEnded || spooling || await partsPending(dir)) return;
  const origin = entryOriginOf(state);
  if ((state.note ?? "") !== "") {
    const { day, time } = dayTimeOf(talkedAt);
    await outboxAdd(paths.outbox, { ...origin, name: `${noteLabel}: ${state.project} ${day} ${time}`, content: state.note ?? "" });
  }
  for (const { title, content } of open3) {
    const name = entryNameOf({ label: openLabel, title, project: state.project });
    await outboxAdd(paths.outbox, { ...origin, name, content, topic: topicOf(state, { title, status: "open", talkedAt }) });
  }
  await rm12(join39(dir, "state.json"), { force: true });
  await rm12(join39(dir, "ended"), { force: true });
  await rm12(join39(dir, "host.pid"), { force: true });
  await rm12(join39(dir, "version"), { force: true });
  await rm12(join39(dir, "turns"), { recursive: true, force: true });
  await rm12(join39(dir, "user-hooks"), { force: true });
  await rm12(join39(dir, "last-prompt"), { force: true });
  for (const left of await readdir11(join39(dir, "parts")).catch(() => [])) if (!left.endsWith(".jsonl")) await rm12(join39(dir, "parts", left), { force: true });
  await rmdir(join39(dir, "parts")).catch(() => void 0);
  await rmdir(dir).catch(() => void 0);
}
async function partsWork(session, signedOut, reading) {
  const { work, dir, state, attempted, deadline } = session;
  const { paths } = work;
  const partsDir = join39(dir, "parts");
  const parts = (await readdir11(partsDir).catch(() => [])).filter((part) => part.endsWith(".jsonl")).toSorted();
  let processed = 0;
  for (const part of parts) {
    const partPath = join39(partsDir, part);
    if (attempted.has(partPath) || Date.now() >= deadline) break;
    if (partAgeOf(Number(part.split("-")[0]), Date.now(), signedOut) > partKeepMs) {
      attempted.add(partPath);
      await partFailed(paths, dir, state, partPath, { code: "part_expired", transient: false }, true);
      continue;
    }
    if (!reading) continue;
    attempted.add(partPath);
    const started = Date.now();
    let result;
    try {
      result = await partWork(work, partPath, state);
      stateAdvanced(state, result);
      state.failures = 0;
      await jsonWrite(join39(dir, "state.json"), state);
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
    session: state.sessionId,
    lines: result.lines,
    entries: result.entries.length,
    checkFlags: result.checkFlags,
    copied: result.copied,
    repeated: result.repeated,
    reworded: result.reworded,
    rewordDropped: result.rewordDropped,
    rewordFailed: result.rewordFailed,
    excepted: result.excepted,
    unconfirmed: result.unconfirmed,
    incomplete: result.incomplete,
    openCut: result.openCut,
    unlinked: result.unlinked,
    improving: result.improving,
    openTopics: result.openTopics.length,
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
    delete state.before;
  }
  await jsonWrite(join39(dir, "state.json"), state);
  await statsUpdate(paths, (stats) => {
    stats.lastFailure = { at: (/* @__PURE__ */ new Date()).toISOString(), step: "batch", code: failure.code };
    if (givenUp) stats.givenUp += 1;
  });
  await logWrite(paths.log, { event: givenUp ? "batch_given_up" : "batch_failed", host: state.host, session: state.sessionId, code: failure.code, transient: failure.transient });
}
async function partRemove(partPath) {
  await rm12(partPath, { force: true });
  await rm12(`${partPath}.result`, { force: true });
}
var userHooksSlackMs = 6e4;
async function sessionGone(dir, state, version, userHooksOn) {
  const sessionVersion = await readFile15(join39(dir, "version"), "utf8").catch(() => "0.0.0") || version;
  const mtimeOf = (file) => stat9(join39(dir, file)).then((info) => info.mtimeMs, () => 0);
  const userMark = await mtimeOf("user-hooks");
  const viaUser = userHooksOn && userMark > 0 && userMark >= await mtimeOf("version") - userHooksSlackMs;
  if (state.host === "codex" && !viaUser && versionOlder(sessionVersion, version)) return true;
  const hostPid = Number(await readFile15(join39(dir, "host.pid"), "utf8").catch(() => ""));
  if (Number.isInteger(hostPid) && hostPid > 0) {
    try {
      process.kill(hostPid, 0);
    } catch (error) {
      if (error.code === "ESRCH") return true;
    }
  }
  const newestPart = (await readdir11(join39(dir, "parts")).catch(() => [])).filter((part) => part.endsWith(".jsonl")).toSorted().at(-1);
  const cutAt = newestPart === void 0 ? void 0 : Number(newestPart.split("-")[0]);
  const touched = await stat9(join39(dir, "spool.jsonl")).then((info) => info.mtimeMs).catch(async () => cutAt !== void 0 && Number.isFinite(cutAt) ? cutAt : await stat9(join39(dir, "state.json")).then((info) => info.mtimeMs).catch(() => 0));
  return Date.now() - touched > sessionIdleMs;
}

var roundsMax = 20;
async function workerRun(paths, env, deadline = Date.now() + workerDeadlineMs) {
  const attempted = /* @__PURE__ */ new Set();
  const tried = /* @__PURE__ */ new Set();
  const seeding = seedingFolderOf(env);
  for (let pass = 0; pass < 2; pass += 1) {
    const release = await lockTake(paths.lock);
    if (release === void 0) {
      const due = new Date(Date.now() - catchUpIntervalMs + catchUpBusyMs);
      await utimes(paths.kick, due, due).catch(() => void 0);
      await writeFile13(paths.refused, "", { mode: 384 }).catch(() => void 0);
      return;
    }
    try {
      await runFoldersSweep(tmpdir3());
      for (let round = 0; round < roundsMax && Date.now() < deadline; round += 1) {
        const saved = savedReader(paths, env);
        const processed = await sessionsWork({ paths, env, saved }, attempted, deadline);
        await librariesPlace({ paths, seeding, saved });
        await outboxFile(paths, env, tried, deadline);
        if (processed === 0) break;
      }
      await librariesWaitingNote(seeding, [dirname15(paths.root), ...dataFoldersFind(env)]).catch((error) => logWrite(paths.log, { event: "waiting_note_failed", code: failureOf(error).code }));
      await keptNote(seeding, [dirname15(paths.root), ...dataFoldersFind(env)]).catch((error) => logWrite(paths.log, { event: "kept_note_failed", code: failureOf(error).code }));
      if (pass === 0) await codexPluginHooksSwitch(paths, env).catch((error) => logWrite(paths.log, { event: "hooks_switch_failed", code: failureOf(error).code }));
    } finally {
      await release();
    }
    if (Date.now() >= deadline || !await workWaiting(paths, attempted)) return;
  }
}
async function workWaiting(paths, attempted) {
  const signedOut = await signedOutHosts(paths);
  for (const id of await readdir12(paths.sessions).catch(() => [])) {
    const host = (await jsonRead(join40(paths.sessions, id, "state.json"), {})).host;
    if (host !== void 0 && signedOut.includes(host)) continue;
    const partsDir = join40(paths.sessions, id, "parts");
    const parts = await readdir12(partsDir).catch(() => []);
    if (parts.some((part) => part.endsWith(".jsonl") && !attempted.has(join40(partsDir, part)))) return true;
    const ended = await stat10(join40(paths.sessions, id, "ended")).then(() => true).catch(() => false);
    if (ended && !parts.some((part) => part.endsWith(".jsonl"))) return true;
  }
  return false;
}

import { rm as rm14 } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

import { join as join41 } from "node:path";
async function runUpdate({ places, run, change }) {
  const kept = await runRead(places, run.userId);
  if (kept?.runId !== run.runId || kept.state === "stopped" || kept.state === "done") return void 0;
  if (!change) return kept;
  change(kept);
  await jsonWrite(join41(seedFilesOf(places).runs, `${run.userId}.json`), kept);
  return kept;
}

async function accountCheck(work) {
  const { host, unreachableMs, run: { userId } } = work;
  const { latest: account, signedOut } = await work.runsFor(host).then((runs) => runs.account()).catch(() => ({}));
  let same = false;
  await runUpdate({ ...work, change: (run) => {
    same = account?.userId === userId;
    const { through = host } = run;
    if (same) {
      run.state = "running";
      run.through = through;
      delete run.reason;
      delete run.unreachable?.[host];
    } else if (account && run.through === host) {
      Object.assign(run, { state: "stopped", reason: "account_changed" });
    } else {
      const unanswered = !account && signedOut !== true;
      const looks = run.unreachable?.[host] ?? 0;
      const pauseMs = unanswered ? unreachableMs[Math.min(looks, unreachableMs.length - 1)] ?? seedPauseMs : seedPauseMs;
      if (unanswered) run.unreachable = { ...run.unreachable, [host]: looks + 1 };
      run.waitUntil[host] = new Date(Date.now() + pauseMs).toISOString();
      if (through === host) Object.assign(run, { state: "paused", reason: account ? "account_changed" : unanswered ? "teamlib_unreachable" : "not_signed_in" });
    }
  } });
  return same ? account : void 0;
}

import { rm as rm13 } from "node:fs/promises";
import { join as join42 } from "node:path";

import { createHash as createHash4 } from "node:crypto";
function sessionNameOf({ tool, id }) {
  return `${tool}-${createHash4("sha256").update(id).digest("hex").slice(0, 32)}`;
}

function progressFiles(places, { userId }) {
  const folder = join42(seedFilesOf(places).progress, userId);
  const fileOf2 = (session) => join42(folder, `${sessionNameOf(session)}.json`);
  return {
    read: (session) => jsonRead(fileOf2(session), void 0),
    write: (session, progress) => jsonWrite(fileOf2(session), progress),
    remove: (session) => rm13(fileOf2(session), { force: true }),
    clear: () => rm13(folder, { recursive: true, force: true })
  };
}

import { readdir as readdir13 } from "node:fs/promises";
import { join as join43 } from "node:path";
async function savedOfPerson(userId, dataFolders, { boundOnly = false } = {}) {
  const entries = [];
  for (const folder of dataFolders) {
    const paths = catalogingPaths({ CLAUDE_PLUGIN_DATA: folder });
    if (!paths) continue;
    for (const name of await readdir13(paths.saved).catch(() => [])) {
      if (!name.endsWith(".json")) continue;
      const list = await jsonRead(join43(paths.saved, name), {});
      if (list.account?.userId === userId) entries.push(...list.entries ?? []);
    }
    for (const { entry } of await outboxRead(paths.outbox)) {
      const { topic, name, content, account, libraryId } = entry;
      if (topic && (account === void 0 ? !boundOnly : account.userId === userId)) entries.push({ ...topic, name, content, ...libraryId === void 0 ? {} : { libraryId } });
    }
  }
  return entries;
}

var titleOf2 = (title) => title.trim().toLowerCase();
function topicSame(a, b) {
  return a.sessionId === b.sessionId && a.talkedAt === b.talkedAt && a.status === b.status && titleOf2(a.title) === titleOf2(b.title);
}

async function entriesHandOver({ work: { paths, host }, run, account, entries, saved }) {
  const libraryOf = new Map(run.projects.map(({ projectKey, library }) => [projectKey, library.id]));
  const refused = await entriesRefused(paths);
  for (const entry of entries) {
    const libraryId = libraryOf.get(entry.topic.projectKey);
    if (libraryId === void 0 || saved.some((each) => each.savedAt !== void 0 && topicSame(each, entry.topic)) || refused.some(({ topic }) => topicSame(topic, entry.topic))) continue;
    await outboxAdd(paths.outbox, { ...entry, host, account, libraryId });
  }
}

function topicsNewest(entries, saved) {
  const others = [...saved.map((topic) => ({ topic, saved: true })), ...entries.map(({ topic }) => ({ topic, saved: false }))];
  return entries.filter(({ topic }, at) => !others.some((other, index) => {
    const itself = other.saved ? topicSame(other.topic, topic) : index - saved.length === at;
    if (itself || other.topic.projectKey !== topic.projectKey || titleOf2(other.topic.title) !== titleOf2(topic.title)) return false;
    const later = other.topic.talkedAt > topic.talkedAt;
    const after = later || other.topic.talkedAt === topic.talkedAt && !other.saved && index - saved.length > at;
    if (other.topic.status !== "open") return after;
    return topic.status === "open" && (after || other.saved);
  }));
}

var failures = ["app_missing", "answer_unusable"];
async function sessionsSettle({ work, account, sessions, saved }) {
  const { places } = work;
  const run = await runUpdate(work);
  if (!run) return false;
  const entries = topicsNewest(sessions.flatMap(({ progress }) => progress?.entries ?? []), saved);
  if (account) await entriesHandOver({ work, run, account, entries, saved });
  const settled = new Map(sessions.map(({ session, progress }) => [session.file, { problem: progress?.problem, messages: progress?.messages ?? 0, entries: entries.filter(({ topic }) => topic.sessionId === session.id).length }]));
  const marked = await runUpdate({ ...work, change: (kept) => {
    for (const session of kept.sessions) {
      const result = settled.get(session.file);
      if (result) Object.assign(session, { ...result, state: stateOf(result.problem) });
    }
  } });
  if (!marked) return false;
  for (const { session } of sessions) await progressFiles(places, run).remove(session);
  return true;
}
function stateOf(problem) {
  if (problem === void 0) return "read";
  return failures.includes(problem) ? "failed" : "skipped";
}

var schema = { type: "object", additionalProperties: false, required: ["ok"], properties: { ok: { type: "boolean" } } };
function appReached(runs) {
  return runs.processing('Answer with the JSON object {"ok": true} only.', schema).then(() => true, () => false);
}

var dateLines = { decided: "Settled on", dropped: "Turned down on", open: "Still open on", fact: "From a conversation on" };
function pastEntryOf(entry, topic) {
  const { day } = dayTimeOf(topic.talkedAt);
  return { ...entry, content: `${entry.content}

${dateLines[topic.status]} ${day}.`, source: `${entry.source}/${pastSourceMark}`, topic };
}

var pastRules = `
- This part is from a past conversation. An entry in "earlier" with "later": true was settled after it, so it counts:
  leave its topic out, also when the answer here is another one or the question is still open here; name an earlier
  open topic it settled in "closedTopics". One with "later": false is older: if this part changes
  it, save the new version under the same title, word for word. One that is open settles nothing.`;
var inputStart = "\n\n```json\n";
function pastRunsOf(runs, { saved, talkedAt }) {
  return {
    ...runs,
    processing: (prompt, schema2) => {
      const at = prompt.lastIndexOf(inputStart);
      if (!prompt.startsWith(`${stepMarker} extract`) || at === -1) return runs.processing(prompt, schema2);
      const input = JSON.parse(prompt.slice(at + inputStart.length, prompt.lastIndexOf("\n```")));
      const earlier = input.earlier.map((shown) => {
        const entry = saved.find(({ title, content }) => title === shown.title && content.startsWith(shown.content));
        return entry ? { ...shown, later: entry.talkedAt > talkedAt } : shown;
      });
      return runs.processing(`${prompt.slice(0, at)}${pastRules}${inputStart}${JSON.stringify({ ...input, earlier })}
\`\`\``, schema2);
    }
  };
}

import { access as access4 } from "node:fs/promises";
import { basename as basename9 } from "node:path";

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

function claudeDialogReader() {
  const asked = /* @__PURE__ */ new Set();
  let program = false;
  let lastPrompt;
  return (row, message) => {
    if (row.isSidechain === true) return void 0;
    const prompt = claudePromptOf(row);
    if (prompt !== void 0 && (prompt.message || prompt.sender === "program" || prompt.sender === "other") && message !== void 0 && message.from !== "agent") {
      program = prompt.sender === "program";
      lastPrompt = message.from;
    }
    const content = row.message?.content;
    const blocks = Array.isArray(content) ? content.filter((block) => typeof block === "object" && block !== null) : [];
    if (row.type === "assistant") {
      for (const { type, id, name } of blocks) if (type === "tool_use" && typeof id === "string" && dialogTools.includes(String(name))) asked.add(id);
      return void 0;
    }
    const answered = blocks.some(({ type, tool_use_id: id }) => type === "tool_result" && typeof id === "string" && asked.has(id));
    if (row.type !== "user" || !answered) return void 0;
    if (program) return [];
    const at = typeof row.timestamp === "string" ? { at: row.timestamp } : {};
    const from = clickedBy(lastPrompt);
    return dialogAnswersOf(void 0, row.toolUseResult).flatMap(({ question, answer }) => [
      { type: "message", from: "agent", text: question, ...at },
      { type: "message", from, text: answer, ...at }
    ]);
  };
}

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

async function* claudeItemsRead(file) {
  const dialogOf = claudeDialogReader();
  for await (const { number, row } of claudeRowsRead(file)) {
    if (row === void 0) {
      yield { type: "unreadable", problem: "line", line: number };
      continue;
    }
    const item = claudeMessageOf(row);
    yield* dialogOf(row, item) ?? (item ? [item] : []);
  }
}

function jsonOf(text2) {
  if (typeof text2 !== "string") return void 0;
  try {
    return JSON.parse(text2);
  } catch {
    return void 0;
  }
}
function codexDialogReader() {
  const asked = /* @__PURE__ */ new Map();
  let lastPrompt;
  return (row, message) => {
    const payload = row.payload;
    const at = typeof row.timestamp === "string" ? { at: row.timestamp } : {};
    const messagesOf = (answers, from) => answers.flatMap(({ question, answer }) => [
      { type: "message", from: "agent", text: question, ...at },
      { type: "message", from, text: answer, ...at }
    ]);
    if (row.type === "response_item" && payload?.type === "function_call" && dialogTools.includes(String(payload.name)) && typeof payload.call_id === "string") {
      asked.set(payload.call_id, jsonOf(payload.arguments));
      return [];
    }
    if (row.type === "response_item" && payload?.type === "function_call_output" && typeof payload.call_id === "string" && asked.has(payload.call_id)) {
      return messagesOf(dialogAnswersOf(asked.get(payload.call_id), payload.output), clickedBy(lastPrompt));
    }
    if (row.type !== "event_msg" || payload?.type !== "item_completed" || payload.item?.type !== "UserMessage") return void 0;
    const reply = dialogReplyOf(textOf(payload.item.content));
    if (reply !== void 0) {
      lastPrompt = "member";
      return messagesOf(reply, "member");
    }
    if (message !== void 0 && message.from !== "agent") lastPrompt = message.from;
    return void 0;
  };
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

import { basename as basename7 } from "node:path";
function codexMetaOf(row, file) {
  const payload = row.payload;
  if (row.type !== "session_meta" || typeof payload?.id !== "string") return void 0;
  return basename7(file).replace(/\.jsonl(\.zst)?$/, "").endsWith(payload.id) ? { ...payload, id: payload.id } : void 0;
}

async function* codexItemsRead(file) {
  let kind;
  const dialogOf = codexDialogReader();
  for await (const { number, row } of fileLinesRead(file)) {
    if (!row) {
      yield { type: "unreadable", problem: "line", line: number };
      continue;
    }
    const meta = kind === void 0 ? codexMetaOf(row, file) : void 0;
    if (meta) kind = codexKindOf(meta);
    const message = codexMessageOf(row);
    for (const said of dialogOf(row, message) ?? (message ? [message] : [])) {
      if (kind === "automated" && said.from !== "agent") continue;
      yield said.from === "member" && kind !== "interactive" ? { ...said, from: "unsure" } : said;
    }
  }
}

function fileProblemOf(error) {
  return error instanceof HistoryFileError ? error.problem : "unreadable";
}

async function* sessionRead({ tool, file }) {
  try {
    yield* tool === "claude" ? claudeItemsRead(file) : codexItemsRead(file);
  } catch (error) {
    yield { type: "unreadable", problem: fileProblemOf(error) };
  }
}

import { readdir as readdir14 } from "node:fs/promises";
import { basename as basename8, join as join44 } from "node:path";
async function sessionFilesFind(tool, folders) {
  const found = { files: [], unread: [] };
  if (tool === "claude") {
    await filesAdd({ tool, folder: join44(folders.claude, "projects"), depth: 1, found });
    return found;
  }
  await filesAdd({ tool, folder: join44(folders.codex, "sessions"), depth: 3, found });
  await filesAdd({ tool, folder: join44(folders.codex, "archived_sessions"), depth: 3, found });
  const plain3 = new Set(found.files.map((file) => basename8(file)));
  return { ...found, files: found.files.filter((file) => !file.endsWith(compressedEnding) || !plain3.has(basename8(file, compressedEnding))) };
}
async function filesAdd({ tool, folder, depth, found }) {
  let entries;
  try {
    entries = await readdir14(folder, { withFileTypes: true });
  } catch (error) {
    if (error.code !== "ENOENT") found.unread.push({ tool, file: folder, problem: "unreadable" });
    return;
  }
  for (const entry of entries) {
    const path = join44(folder, entry.name);
    if (entry.isDirectory() && depth > 0) await filesAdd({ tool, folder: path, depth: depth - 1, found });
    if (entry.isFile() && /\.jsonl(\.zst)?$/.test(entry.name)) found.files.push(path);
  }
}

var dayMs = 24 * 60 * 6e4;

async function sessionPartRead({ session, messages, history }) {
  const file = await fileOf(session, history);
  if (file === void 0) return { lines: [], messages, ended: true, problem: "gone" };
  const lines = [];
  const end = Date.parse(session.lastActivityAt);
  let at = 0;
  let lastAt = NaN;
  for await (const item of sessionRead({ ...session, file })) {
    if (item.type === "unreadable") {
      if (item.problem === "line") continue;
      return { lines, messages: at, ended: true, problem: item.problem };
    }
    const saidAt = Date.parse(item.at ?? session.lastActivityAt);
    if (saidAt > end) break;
    at += 1;
    if (at <= messages) continue;
    const rested = saidAt - lastAt > sessionIdleMs;
    const prompt = item.from !== "agent";
    const full = lines.length === partMessagesMax || prompt && (lines.length >= partMessagesFull || rested);
    if (full && lines.length > 0) return { lines, messages: at - 1, ended: false };
    lastAt = saidAt;
    lines.push({ kind: item.from === "agent" ? "answer" : item.from, text: messageMasked(item.text), at: item.at ?? session.lastActivityAt });
  }
  return { lines, messages: Math.max(at, messages), ended: true, ...at === 0 ? { problem: "unrecognised" } : {} };
}
async function fileOf({ tool, id, file }, history) {
  if (await access4(file).then(() => true, (error) => error.code !== "ENOENT")) return file;
  const { files } = await sessionFilesFind(tool, history);
  return files.find((each) => basename9(each).includes(id));
}

function sessionStart({ tool, id }, { projectKey, name }) {
  return {
    session: { sessionId: id, host: tool, project: name, projectKey, batches: 0, failures: 0 },
    messages: 0,
    ended: false,
    failures: 0,
    entries: []
  };
}

async function sessionStep({ work, next: { session, progress: kept }, project, saved }) {
  const progress = kept ?? sessionStart(session, project);
  const files = progressFiles(work.places, work.run);
  const part = await sessionPartRead({ session, messages: progress.messages, history: work.places.history });
  if (part.lines.length > 0) {
    const runs = await work.runsFor(session.tool);
    try {
      const talkedAt = part.lines.at(-1)?.at ?? session.lastActivityAt;
      if (part.lines.some(({ kind }) => kind === "member" || kind === "unsure")) partAdd(progress, await batchProcess(part.lines, progress.session, pastRunsOf(runs, { saved, talkedAt }), saved));
      else await partPass(progress, part.lines, runs);
    } catch (error) {
      const { code, transient } = failureOf(error);
      if (code === "codex_model_refused") return "model_refused";
      const missing2 = code === "system_ENOENT";
      if (transient && !missing2 && !await appReached(runs)) return "unreachable";
      progress.failures += 1;
      if (!missing2 && progress.failures < seedFailuresMax) {
        await files.write(session, progress);
        return "done";
      }
      sessionEnd(progress, { ...part, problem: missing2 ? "app_missing" : "answer_unusable" });
      await files.write(session, progress);
      return "done";
    }
  }
  Object.assign(progress, { messages: part.messages, failures: 0 });
  if (part.ended) sessionEnd(progress, part);
  await files.write(session, progress);
  return "done";
}
async function partPass({ session }, lines, runs) {
  const { last } = await batchText(lines, session.before ?? "", runs);
  if (last !== "") session.before = last;
}
function partAdd(progress, result) {
  const { session, entries } = progress;
  for (const entry of result.entries) if (entry.topic && entry.topic.status !== "open") entries.push(pastEntryOf(entry, entry.topic));
  stateAdvanced(session, result);
}
function sessionEnd(progress, { problem }) {
  const { session, entries } = progress;
  if (seedingNotes && session.note) {
    const talkedAt = session.talkedAt ?? "";
    const { day, time } = dayTimeOf(talkedAt);
    const title = `${noteLabel}: ${session.project} ${day} ${time}`;
    entries.push(pastEntryOf({ ...entryOriginOf(session), name: title, content: session.note }, topicOf(session, { title, status: "fact", talkedAt })));
  }
  progress.ended = true;
  if (problem) progress.problem = problem;
}

function sessionsTogether(session, all) {
  const together = /* @__PURE__ */ new Set([session]);
  const own = all.filter(({ projectKey }) => projectKey === session.projectKey);
  for (const { firstActivityAt, lastActivityAt } of together) {
    for (const other of own) if (other.firstActivityAt <= lastActivityAt && other.lastActivityAt >= firstActivityAt) together.add(other);
  }
  return [...together];
}

async function stepNext(run, { places }, now = Date.now()) {
  const files = progressFiles(places, run);
  const waiting2 = run.sessions.filter(({ state }) => state === "waiting");
  const all = await Promise.all(waiting2.map(async (session) => ({ session, progress: await files.read(session) })));
  const held = all.flatMap(({ progress }) => progress ?? []);
  const modelWaits = (at) => !at.progress?.ended && Date.parse(run.modelWaits?.[at.session.tool] ?? "") > now;
  const open3 = all.filter((at) => !modelWaits(at));
  for (const { session, progress } of open3) {
    if (!progress?.ended) continue;
    const together = new Set(sessionsTogether(session, open3.map((at) => at.session)));
    const sessions = open3.filter((each) => together.has(each.session));
    if (sessions.every((each) => each.progress?.ended)) return { step: "settle", sessions, held };
  }
  const next = open3.find(({ progress }) => !progress?.ended);
  if (next) return { step: "read", next, held };
  return open3.length < all.length ? { step: "wait", held } : { step: "done" };
}

import { access as access5 } from "node:fs/promises";
async function summaryOpen(places) {
  const { summary, runs } = seedFilesOf(places);
  if (!await access5(runs).then(() => true, () => false)) return;
  const run = await runRead(places);
  if (run?.state !== "done" || (await jsonRead(summary, {})).runId === run.runId) return;
  await jsonWrite(summary, { runId: run.runId, told: false });
}

async function seedingRun({ live, deadline = Date.now() + workerDeadlineMs, unreachableMs = seedUnreachableMs, ...given }) {
  const { places, host } = given;
  await summaryOpen(places);
  let worked;
  for (; ; ) {
    const due = await runDue(places, host);
    if (!due || due.runId === worked) return false;
    const end = await runWork({ work: { ...given, unreachableMs, run: due }, live, deadline });
    if (end !== "over") return end === "deadline";
    worked = due.runId;
  }
}
async function runWork({ work, live, deadline }) {
  const { places, paths } = work;
  const release = await lockTake(seedFilesOf(places).lock);
  if (!release) return "busy";
  try {
    while (!await accountCheck(work)) if (!await waitedHere(work)) return "over";
    for (; ; ) {
      if (Date.now() >= deadline) return "deadline";
      const liveDone = await lockTake(paths.lock);
      if (!liveDone) {
        await wait(seedLockLookMs);
        continue;
      }
      let more;
      try {
        more = await stepDo(work);
      } finally {
        await liveDone();
      }
      if (await rm14(paths.refused).then(() => true, () => false)) await live();
      if (more || await waitedHere(work)) continue;
      const after = await runRead(places);
      if (after?.state !== "paused" || after.reason === "model_refused") await live();
      return "over";
    }
  } catch (error) {
    await runPause(work, "failed").catch(() => void 0);
    throw error;
  } finally {
    await release();
    await summaryOpen(places);
  }
}
async function stepDo(work) {
  const run = await runUpdate(work);
  if (!run) return false;
  const next = await stepNext(run, work);
  if (next.step === "done") {
    await runUpdate({ ...work, change: (kept) => void (kept.state = "done") });
    await progressFiles(work.places, run).clear();
    return false;
  }
  if (next.step === "wait") {
    await runPause(work, "model_refused");
    return false;
  }
  const saved = await savedNow(work, next);
  if (next.step === "settle") {
    const entries = next.sessions.some(({ progress }) => (progress?.entries.length ?? 0) > 0);
    const account = entries ? await accountCheck(work) : void 0;
    if (entries && !account) return false;
    return sessionsSettle({ work, ...account ? { account } : {}, sessions: next.sessions, saved });
  }
  const project = run.projects.find(({ projectKey }) => projectKey === next.next.session.projectKey);
  if (!project) throw new Error("A session of a run has no project");
  const step = await sessionStep({ work, next: next.next, project, saved });
  if (step === "done") return true;
  if (step === "model_refused") {
    const until = new Date(Date.now() + seedPauseMs).toISOString();
    await runUpdate({ ...work, change: (kept) => void (kept.modelWaits = { ...kept.modelWaits, [next.next.session.tool]: until }) });
    return true;
  }
  await runPause(work, "ai_unreachable");
  return false;
}
async function waitedHere({ places, host, run: { runId } }) {
  const run = await runRead(places);
  if (run?.runId !== runId || run.state !== "paused" || run.reason !== "teamlib_unreachable") return false;
  const ms = Date.parse(run.waitUntil[host] ?? "") - Date.now();
  if (Number.isNaN(ms) || ms > seedWaitHereMs) return false;
  await wait(Math.max(ms, 0));
  return true;
}
async function runPause(work, reason) {
  const until = new Date(Date.now() + seedPauseMs).toISOString();
  await runUpdate({ ...work, change: (run) => void Object.assign(run, { state: "paused", reason, waitUntil: { claude: until, codex: until } }) });
}
async function savedNow({ places, run: { userId } }, { held }) {
  const entryOf = ({ topic, name, content }) => ({ ...topic, name, content });
  return [...await savedOfPerson(userId, places.catalogingData), ...held.flatMap(({ entries }) => entries).map(entryOf)];
}

async function workerSeed(paths, env, deadline) {
  const host = "codex" in await jsonRead(paths.hosts, {}) ? "codex" : "claude";
  const places = overviewPlacesOf(env, host);
  const more = await seedingRun({
    places,
    paths,
    deadline,
    host,
    runsFor: (tool) => runsOfHost(tool, { paths, env, dataFolders: places.catalogingData }),
    live: () => workerRun(paths, env, deadline)
  });
  if (more) await workerSpawn(paths, join45(paths.runtime, runtimeCurrent, "cataloging", "cataloging.mjs"), env);
}
async function runsOfHost(host, { paths, env, dataFolders }) {
  const all = [paths, ...dataFolders.flatMap((folder) => catalogingPaths({ CLAUDE_PLUGIN_DATA: folder }) ?? [])];
  for (const each of all) if (host in await jsonRead(each.hosts, {})) return hostRunsFor(host, each, env);
  return hostRunsFor(host, paths, env);
}

import { dirname as dirname16 } from "node:path";

async function keptTold(paths, at = Date.now()) {
  await jsonWrite(paths.keptTold, { toldAt: at });
}

var waiting = ["untrusted", "modified"];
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
  const pluginCataloging = plugin.filter((hook) => command(hook).includes("cataloging.mjs"));
  const held = [...plugin, ...own].filter((hook) => waiting.includes(String(hook.trustStatus))).length;
  return { held, paused: installed && !codexHooksRunning(own) && !codexHooksRunning(pluginCataloging) };
}

import { readdir as readdir15 } from "node:fs/promises";
import { join as join46 } from "node:path";
async function statusRead(paths) {
  const stats = await jsonRead(paths.stats, statsEmpty);
  const seen = await jsonRead(paths.account, {});
  const files = (await readdir15(paths.outbox).catch(() => [])).filter((file) => file.endsWith(".json"));
  let held = 0;
  let waitingForTerms = 0;
  for (const file of files) {
    const entry = await jsonRead(join46(paths.outbox, file), void 0);
    if (entry?.account !== void 0 && !accountSame(entry.account, seen[entry.host])) held += 1;
    else if (entry?.termsAt !== void 0) waitingForTerms += 1;
  }
  const setAside = (await readdir15(paths.setAside).catch(() => [])).filter((file) => file.endsWith(".json")).length;
  const sessions = await readdir15(paths.sessions).catch(() => []);
  let parts = 0;
  for (const id of sessions) parts += (await readdir15(join46(paths.sessions, id, "parts")).catch(() => [])).filter((file) => file.endsWith(".jsonl")).length;
  return {
    entriesFiledToday: stats.filedByDay[(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)] ?? 0,
    batchesWaiting: files.length - held - waitingForTerms + parts,
    held,
    sessionsOpen: sessions.length,
    checkFlags: stats.checkFlags,
    givenUp: stats.givenUp,
    setAside,
    waitingForTerms,
    entriesWaiting: files.length - held,
    lastRunAt: stats.lastRunAt ?? null,
    lastFailure: stats.lastFailure ?? null,
    codexHooksToReview: 0,
    codexPaused: false,
    codexModelRefusedAt: await codexModelRefusedAt(paths.codexModel) ?? null,
    signedOut: await signedOutHosts(paths)
  };
}

var statusNone = { entriesFiledToday: 0, batchesWaiting: 0, held: 0, sessionsOpen: 0, checkFlags: 0, givenUp: 0, setAside: 0, waitingForTerms: 0, lastRunAt: null, lastFailure: null, codexHooksToReview: 0, codexPaused: false, codexModelRefusedAt: null, signedOut: [], entriesWaiting: 0 };
async function statusOfMachine(paths, shown) {
  const all = paths === void 0 ? dataFoldersFind(process.env).flatMap((data) => catalogingPaths({ CLAUDE_PLUGIN_DATA: data }) ?? []) : [paths];
  const readAt = Date.now();
  const statuses2 = await Promise.all(all.map((each) => statusRead(each)));
  if (shown) await keptShown(all, readAt);
  if (paths === void 0) {
    const clis = await Promise.all(all.map(async (each) => (await jsonRead(each.hosts, {})).codex));
    const cli = clis.find((each) => each !== void 0) ?? cliFind("codex", process.env);
    await Promise.all(all.map((each) => codexPluginHooksSwitch(each, process.env, true).catch(() => void 0)));
    const review = await codexHooksReview(cli, process.cwd(), process.env);
    if (review !== void 0 && (review.held > 0 || review.paused)) statuses2.unshift({ ...statusNone, codexHooksToReview: review.held, codexPaused: review.paused });
  }
  return statuses2.reduce((sum, status) => {
    if (sum === void 0) return status;
    const later = (a, b) => a === null ? b : b === null ? a : a > b ? a : b;
    return {
      entriesFiledToday: sum.entriesFiledToday + status.entriesFiledToday,
      batchesWaiting: sum.batchesWaiting + status.batchesWaiting,
      held: sum.held + status.held,
      sessionsOpen: sum.sessionsOpen + status.sessionsOpen,
      checkFlags: sum.checkFlags + status.checkFlags,
      givenUp: sum.givenUp + status.givenUp,
      setAside: sum.setAside + status.setAside,
      waitingForTerms: sum.waitingForTerms + status.waitingForTerms,
      entriesWaiting: sum.entriesWaiting + status.entriesWaiting,
      lastRunAt: later(sum.lastRunAt, status.lastRunAt),
      lastFailure: (status.lastFailure?.at ?? "") > (sum.lastFailure?.at ?? "") ? status.lastFailure : sum.lastFailure,
      codexHooksToReview: sum.codexHooksToReview + status.codexHooksToReview,
      codexPaused: sum.codexPaused || status.codexPaused,
      codexModelRefusedAt: later(sum.codexModelRefusedAt, status.codexModelRefusedAt),
      signedOut: [.../* @__PURE__ */ new Set([...sum.signedOut, ...status.signedOut])]
    };
  }, void 0);
}
async function keptShown(all, at) {
  try {
    await Promise.all(all.map((each) => keptTold(each, at)));
    await keptNote(seedingFolderOf(process.env), [...all.map(({ root }) => dirname16(root)), ...dataFoldersFind(process.env)]);
  } catch (error) {
    await Promise.all(all.map((each) => logWrite(each.log, { event: "kept_note_failed", code: failureOf(error).code }).catch(() => void 0)));
  }
}

var toolNames = { claude: "Claude Code", codex: "Codex" };
var signedOutLine = (host) => `Teamlib is signed out in ${toolNames[host]}: nothing new is saved, and Cataloging waits with your sessions kept, then catches up. Sign in: ${signInSteps[host]}.`;
var notReachedCodes = /* @__PURE__ */ new Set(["not_reached", "account_unknown", "library_unreachable", "teamlib_unreachable", "ai_unreachable", "start_busy"]);
function sendLine(status) {
  const failure = status.lastFailure ?? void 0;
  const notReached = failure !== void 0 && failure.step === "file" && (notReachedCodes.has(failure.code) || failure.code.startsWith("system_")) && failure.at >= (status.lastRunAt ?? "");
  const reason = status.signedOut.length > 0 ? `you need to sign in again (${status.signedOut.map((host) => `${toolNames[host]}: ${signInSteps[host]}`).join("; ")})` : status.waitingForTerms > 0 ? `you need to agree to Teamlib's Terms at ${dashboardUrl}` : notReached ? "Teamlib or your AI could not be reached or was busy; Cataloging tries again by itself" : void 0;
  if (status.entriesWaiting === 0 || reason === void 0) return [];
  return [`${status.entriesWaiting} ${status.entriesWaiting === 1 ? "entry is" : "entries are"} waiting to be sent: ${reason}.`];
}
function codexWaitLine(refusedAt) {
  const retry = new Date(Date.parse(refusedAt) + codexModelRetryMs).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" });
  const days = Math.round(partKeepMs / (24 * 60 * 6e4));
  const model = modelNames[codexModel.name];
  return `Cataloging in Codex is paused: your Codex plan or version doesn't offer ${model}, the model Teamlib reads your sessions with. Update Codex; if it still waits after that, your plan doesn't include ${model}. Your sessions wait, each for up to ${days} days. Teamlib tries again at ${retry}.`;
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
    ...status.signedOut.map(signedOutLine),
    ...sendLine(status),
    ...review,
    ...status.codexModelRefusedAt === null ? [] : [codexWaitLine(status.codexModelRefusedAt)],
    `Entries filed today: ${status.entriesFiledToday}`,
    `Waiting to be cataloged or filed: ${status.batchesWaiting}`,
    `Held for another Teamlib account (filed once it is signed in again): ${status.held}`,
    ...status.waitingForTerms === 0 ? [] : [`Waiting until you agree to Teamlib's Terms at ${dashboardUrl} (saved after that): ${status.waitingForTerms}`],
    `Sessions being cataloged: ${status.sessionsOpen}`,
    `Messages kept in the member's own words (check flags): ${status.checkFlags}`,
    `Given up after repeated failures (the entries set aside below included): ${status.givenUp}`,
    ...status.setAside === 0 ? [] : [`Not saved, kept on this computer (not deleted; it cannot be sent again yet): ${status.setAside}`],
    `Last filing: ${status.lastRunAt ?? "none yet"}`,
    `Last failure: ${failure}`
  ].join("\n") + "\n";
}

var hookEvents = ["start", "prompt", "question", "stop", "end"];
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
    if (paths !== void 0) {
      const deadline = Date.now() + workerDeadlineMs;
      await workerRun(paths, process.env, deadline).catch((error) => failureRecord(paths, "worker", error));
      await workerSeed(paths, process.env, deadline).catch((error) => failureRecord(paths, "past_sessions", error));
    }
    return;
  }
  if (command === "guard") {
    process.stdout.write(await guardRun(first ?? "", second === "codex" ? "codex" : "claude", await stdinRead()));
    return;
  }
  if (command === "status") {
    process.stdout.write(statusText(await statusOfMachine(paths, first !== "--json"), first === "--json"));
    return;
  }
  process.stdout.write("Usage: cataloging.mjs hook <start|prompt|question|stop|end> <claude|codex> | run | status [--json] | guard <run folder> <claude|codex>\n");
}
await main(process.argv.slice(2));
