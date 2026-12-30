# Changelog: Teamlib for Claude

Claude versions only, in the words members see. A date marks a published version; merging a change publishes nothing.
`(untagged)` after 0.7.9 marks a version that was never published on its own: what it changed reaches members with the
next version that has a date. Up to 0.7.9, members got every version as soon as it was merged. A `claude-vX.Y.Z` tag adds
GitHub release notes: that version's entry, which sums up what is new since the previous published version.

## 0.8.18 (untagged)

- Teamlib's new tool `setup`, which only reads, runs without a permission prompt.

## 0.8.17 (2026-12-25)

New since 0.8.15, the version published before this one:

- Your agent can list an organization's teams and see who is in one, without a permission prompt.
- If your Codex plan or version does not offer GPT-6 Luna, past Codex sessions you let Teamlib learn from wait without
  a limit, and Teamlib deletes nothing of them.
- Corrected below, in 0.8.15: new Codex sessions, which only Teamlib's Codex plugin saves from, then wait up to 7 days,
  not until your plan offers it; after that, what was not saved is deleted from your computer.

## 0.8.16 (untagged)

- Your agent can list an organization's teams and see who is in one, without a permission prompt.
- Corrected below, in 0.8.15: without GPT-6 Luna, new Codex sessions wait up to 7 days, not until your plan offers it.

## 0.8.15 (2026-12-24)

New since 0.7.9, the version published before this one:

- Teamlib can learn from your past Claude Code and Codex sessions. The question comes at each new session until you
  start it or say no, if there were past sessions when Teamlib first looked; otherwise you can ask for it. It shows
  your projects with the library each would go to and who can see it, and creates nothing before you confirm. It then
  reads them on your computer, with your own subscription, and you can stop it at any time. The library you choose for
  a project is kept for its later sessions, and only you can move a project to another one.
- Cataloging saves as a decision only what you agreed to, also with a click on a question's option. What you turned
  down may be saved as dropped, and what you never answered as "Open, not decided". An agent's suggestion is not taken
  for your decision. It also keeps workflows, principles and short answers about a project, customer or company.
- It no longer saves the same topic twice on this computer, adds later details to the entry it saved instead of saving
  a near-copy, and links a changed decision to the one it replaces. An entry you edited yourself is never overwritten.
- Entry titles are plain words, and each entry keeps the ID of the conversation it came from. A project is named by its
  git repository, so its worktrees count as one project.
- To be clear, session notes (short summaries of a session) are not new: they go to the project's library, or your
  default organization's if you chose none. In a team's organization, the team can read them.
- It keeps customer details, and by default also the prices and discounts agreed with a customer, project budgets and
  customer contacts' work email addresses. It leaves out private matters, card and bank numbers, employee matters and
  the company's non-public money figures, and removes the card numbers, IBANs and US social security numbers it
  recognizes. Leaving things out is mostly a rule for the AI, so it catches most cases, not all.
- When Teamlib is signed out or asks you to agree to its Terms, what waits stays on your computer and the session start
  says so. Signed out, sessions wait up to 14 days; after that, what was not saved is deleted from your computer. An
  entry Teamlib refuses again and again also stays on your computer, shows in status, and is not sent again yet.
- For a task about one customer, project or company, the agent's search shows that customer's entries first.
- Codex sessions are read by GPT-6 Luna. If your Codex plan or version does not offer it, new sessions wait up to 7 days;
  after that, what was not saved is deleted from your computer.
- Searching, reading and adding entries runs without a permission prompt through a claude.ai connector named "Teamlib"
  too.

## 0.8.14 (untagged)

- Cataloging and your agent keep customer details your team works with (names, contacts and their roles, needs,
  preferences, what was agreed, who owns what), and leave out card and bank numbers, sensitive personal data, the
  company's non-public money figures such as revenue, forecasts and projections, employee matters such as pay and
  reviews, and anything said to be private. Links and file names that carry such details are left out too, and
  Cataloging removes the card numbers, IBANs and US social security numbers it recognizes from what it saves.
- Also kept by default, with the amounts: the prices and discounts agreed with a customer, project budgets, and the
  work email addresses of a customer's contacts. Private email addresses (Gmail, Outlook.com, Yahoo, internet
  providers' mail and address relays) are still removed; other addresses pass that check, and the AI is told to keep
  only a customer contact's work address.

## 0.8.13 (untagged)

- When Cataloging rewrites a passage it would otherwise copy word for word, more of those entries are now kept,
  because the rewrite keeps every "not", "only", "always" and the like. When entries were saved without the version
  Cataloging needs to improve them later, status's "Last failure" line now names it ("versionless").

## 0.8.12 (untagged)

- With both this plugin and the claude.ai Teamlib connector installed, Claude Code keeps only one of the two and can
  keep the connector, for example in `claude -p`. Searching, reading and adding entries through the
  connector's tools now runs without a permission prompt too, as it does through the plugin's, and the session start
  names both, so the agent uses whichever is there. Changing or archiving entries still asks you, as before.

## 0.8.11 (untagged)

- When your Teamlib sign-in stops working on this computer, each session start now says briefly that Teamlib is signed
  out, with how to sign in again (/mcp, then plugin:teamlib:teamlib, then Authenticate), until you do, instead of saying it is connected. Status says it first, in
  plain words. Cataloging's saves wait for Teamlib's connection first, so a sign-out is noticed and not taken for a
  server that is still connecting.
- While signed out, Cataloging no longer reads your live sessions with AI or tries to save: it only checks your sign-in,
  with one short run every 10 minutes at most. Your sessions stay on your computer, and their 7 days stand still for up
  to 7 more days, so none waits longer than 14 days. They are read and saved by themselves soon after you sign in.
  Learning from past sessions waits by its own sign-in check, as before.

## 0.8.10 (untagged)

- An entry Teamlib refuses again and again is no longer deleted from your computer after the seventh try, and neither
  is one whose save went through other than asked. It is kept there, and the session start tells you it couldn't be
  saved until you have seen it in status, which counts them. Such an entry cannot be sent again yet: it stays on your
  computer until a later version can.
- When Teamlib asks you to agree to its Terms first, entries from your sessions wait on your computer, without
  counting as failed tries, and are saved once you agree. Until then Teamlib tries once every ten minutes at most,
  not once for each entry. The session start says how many wait and where to agree, and no longer also counts them
  as entries whose library is out of reach.

## 0.8.9 (untagged)

- Entries and session notes made from your sessions after this update leave out private matters, such as your health,
  family or money, and other people's personal details, such as their phone number or an HR matter. Work facts stay
  in: who decided something, who does a task, what a customer asked for. This is a rule for the AI that writes them,
  so it catches most cases, not all. What was already made and waits to be saved is saved as it was.

## 0.8.8 (untagged)

- The texts now match what Teamlib does: Cataloging also saves a short summary of a session as an entry whose name
  starts with "Session note", in the library you chose for the project, if any, otherwise in your default
  organization's library, so a team can read it when that library's organization is the team's. Setup no longer sends you to the web app to change your default organization. It says the agent cannot
  change it, and that you can ask for an entry to go to a library of another organization.
- If the old `teamlib-capture` plugin is still on, Teamlib says it still sends your messages, but Teamlib refuses
  them and keeps none of them.
- Setup's sign-in and team-invite tips now say what to check: sign in with the same email address or sign-in provider
  as before, and an invitation to a team's organization comes from an owner or admin of it.

## 0.8.7 (untagged)

- Stopping learning from past sessions now stops the saves already under way: every entry not yet being saved waits
  until the next start, and at most the one whose save had already gone out lands.
- After a stop and a new start, the run goes on with the sessions it read before: the start says how many it reads now
  and how many it read before, the summary counts both, and no library that got your entries from this computer is called empty.

## 0.8.6 (untagged)

- Before you confirm learning from past sessions, Teamlib says which model reads the sessions of each app, on your own plan.
  Codex sessions are read by GPT-6 Luna; if your Codex plan or version doesn't offer it, they wait until it does (update Codex),
  while your Claude Code sessions are read.
- Only you can move a project to another library, not a program.

## 0.8.5 (untagged)

- When a later conversation adds to something Cataloging saved for you (a step, a link, a reason, an answer), the saved
  entry is improved in place instead of a near-copy being saved beside it; its earlier version stays in its history. A
  decision you change still gets a new entry that replaces the old one, and an entry you edited yourself is never
  overwritten.

## 0.8.4 (untagged)

- Cataloging now also keeps how your team works: workflows you explain once, principles you give (also as a pushback,
  such as where tests go), and short profile answers about a project, customer or company with their source. What you
  allow "just this time" is never saved as the rule, and a decision written in your own words is kept, reworded,
  instead of being lost.

## 0.8.3 (untagged)

- A choice you click when Claude asks you a question now counts like one you type: what you agree to with a click is
  saved as your decision. Only the question, the option you chose, what the agent wrote about that option and your own
  text are read, nothing else of it.

## 0.8.2 (untagged)

- For a task about one customer, project or company, the agent now tells Teamlib its name, and the search answers in
  the order that helps: what is about that customer first, then your workflows and rules, then everything else.

## 0.8.1 (untagged)

- Teamlib asks whether to learn from your past sessions after you sign in and at the start of each new session, until
  you say yes or no, instead of only once.
- Learning from past sessions uses less of your subscription: it leaves out stretches in which you wrote nothing, and
  reads more at a time. Questions that stayed open back then are not saved.
- Ask how far it is and you see it move while it reads. After a stop, starting again goes on at once.
- What waited when you stopped is not saved for projects you leave out afterwards.
- A Teamlib that answers late no longer pauses it for half an hour. Only you can confirm and start it, not a program.

## 0.8.0 (untagged)

- Teamlib can learn from your past Claude Code and Codex sessions: ask for it, or say yes when it asks once. It shows
  your projects, the library each would go to and who can see it. You change or skip any of them, and nothing is
  created before you confirm. Then it reads them in the background, the newest first, on your computer and with your
  own subscription. Ask how far it is, or stop it, at any time.
- The library you choose for a project is remembered: its later sessions save there too. If that library is archived or
  out of reach, the entries wait on your computer, each session start says how many, and you can choose another one.
  It stays the project's library when your default organization changes.

## 0.7.14 (untagged)

- Titles of saved entries are plain words now, without a code at the end. Two entries that would get the same title are
  told apart by day and time, and no longer mistaken for one another.
- When you change a decision, the new entry is linked to the one it replaces. The old entry stays as it was.
  The same goes for a topic that was saved as open and is decided later.
- Each entry keeps the ID of the conversation it came from.

## 0.7.13 (untagged)

- Teamlib now remembers what it already saved on this computer. Coming back to a topic in a resumed or another session
  no longer saves it a second time. Each signed-in account has its own list.

## 0.7.12 (untagged)

- Teamlib now asks of every topic where it stands. Only what you agreed to is saved as a decision; what you turned
  down may be saved as dropped, and what you never answered as "Open, not decided". The AI is asked to leave out status
  that is only true for a day, and entries are as long as they need to be.

## 0.7.11 (untagged)

- Teamlib now tells your own words from messages of other agents and the app, so an agent's suggestion is not taken for
  your decision. A short yes ("okay", "sounds good") and a doubt are no longer dropped, also right after a conversation
  is read in parts.

## 0.7.10 (untagged)

- Entries made from your conversations name the project by its git repository instead of the folder you work in, so a
  worktree or a differently named clone counts as the same project.

## 0.7.9 (published 2026-12-15)

- The plugin names Teamlib's privacy policy, terms of service, documentation and support pages, for its listing in
  Anthropic's plugin directory.
- The plugin carries the Teamlib icon for its directory listing.
- The README lists exactly which Teamlib tools run without a permission prompt and how to be asked for them anyway.

## 0.7.8 (untagged)

- Cataloging no longer files the same decision or rule again from a later part of a session, said in other words; a changed decision is still saved.
- A key or password pasted into the conversation is masked before Cataloging writes the message to your machine, and a part of a conversation that could not be processed for a week is deleted.
- Setup explains that the sign-in renews itself and that updates keep it.

## 0.7.7 (untagged)

- The agent now sees every Teamlib tool by its own name and calls it directly. Before, it reached most of them
  through helper tools. Teamlib is dropping those helpers, and from then on you need this version or a later one.
- The `teamlib:working-with-entries` skill is now a short guide to which tool does which job, and how changes,
  facts, links, history and archive fit together, instead of a copy of every tool's arguments: it costs less to load.
- When the agent saves a new entry, it sends the facts the entry states (who owns what, what was decided, since
  when) in the same step; after it changes an entry, it sends that entry's facts again.
- Claude Code runs every Teamlib tool that only reads, and adding a new entry, without a permission prompt. Changing,
  renaming, restoring, archiving, unlinking, writing facts, and creating a library or a link still ask you first.
- Cataloging still checks which Teamlib account is signed in before it files entries; it now calls Teamlib's tools
  directly for that too.

## 0.7.6 (untagged)

- Setup calls the sign-in link Teamlib's sign-in page: a browser opens so you can sign in to Teamlib, and no other site is named for it.

## 0.7.5 (untagged)

- Teamlib now stays up to date by itself. The install turns on auto-update for the `teamlib` marketplace, which Claude
  Code keeps off for marketplaces outside Anthropic's own, and `/teamlib:setup` turns it on without asking where it
  is not set yet. A marketplace you switched off yourself stays off. New versions load in your next session.
- In Claude Code in the desktop app, setup and help now say to press Connect once and finish the browser steps; if
  the card still says Sign in, open a new session instead of pressing Connect again, which would clear a sign-in that
  still works.

## 0.7.4 (untagged)

- Cataloging keeps going across plugin updates. Its background worker now runs from its own copy in the plugin's
  data folder, so Claude Code removing an older plugin version while the worker files entries no longer leaves them
  waiting. Entries still waiting are filed by the next session, or by the next message after at most ten minutes.

## 0.7.3 (untagged)

- Setup no longer offers to add a Teamlib block to `~/.claude/CLAUDE.md`: the plugin already tells the agent when to
  search and when to save, so nothing in your instruction files changes.
- New entries go in only with Teamlib's current create tool: the fallback for servers that did not have it yet is
  gone, as Teamlib no longer runs such a server.
- The 0.7.2 notes now list everything since the last release, and say more carefully what Cataloging masks and which
  account an entry is filed under.

## 0.7.2 (2026-12-14)

Everything since 0.6.1, the last release.

### 0.7.2

- Works with Teamlib's new entry tools as well as today's: new entries are only ever added, so an existing entry is
  never replaced by accident.
- An entry is changed only when you ask for it; where your Teamlib cannot change entries yet, the agent says so and
  leaves the entry as it is.

### 0.7.1

- The agent searches, reads and adds entries without asking you each time; tools that change entries keep your
  usual approval.

### 0.7.0

- Cataloging: every 15 of your messages and when a session ends, Teamlib turns the conversation into entries on your
  own machine, with your own Claude Code, and files only those entries: decisions, rules, fixes, preferences, how-tos
  and facts, plus one session note per session. The conversation itself is never sent to Teamlib, though an entry can
  quote short passages from it, such as a line of code or a short message: your own agent reads it with your own model
  provider, as your session already does. Entries aim to keep names, numbers, code and links as you wrote them. Text
  that looks like a key, a password or an email address is masked before anything is filed; this can miss some, so it
  is a safety net, not a guarantee. It needs Node. Nothing to set up and nothing to switch.
- The checkpoint every 15 messages is gone: Cataloging does that work without interrupting the session.
- The status command also shows what Cataloging filed today and what still waits.
- Entries are filed under the Teamlib account they were made under: if you sign in to another account (or change
  your default organization) while entries wait, they are held, shown in status, and filed once that account is
  signed in again. An entry is tied to an account the first time Cataloging can check which one is signed in, so if
  you switch before that (say while offline or signed out), or at the very moment it is filed, it can end up under
  the new account.
- Cataloging's own runs use nothing else you have installed: no other plugin, hook, skill or MCP server of yours runs
  in them or is shown to their model, except hooks your administrator manages, which cannot be switched off; only
  Teamlib's filing tools and your Teamlib sign-in. The account is checked again right before each entry is filed, so
  switching accounts while entries are being filed holds the rest for the account they were made under.

## 0.6.1

- Nothing to configure after install: the plugin declares no options, so Claude Code no longer says "2 userConfig
  options not yet set". Checkpoints stay on, every 15 of your messages; to change them, set
  `CLAUDE_PLUGIN_OPTION_CHECKPOINT` or `CLAUDE_PLUGIN_OPTION_CHECKPOINT_INTERVAL` under `env` in
  `~/.claude/settings.json` (they were in `/config`).

## 0.6.0 (untagged)

- Teamlib no longer receives your conversation. The two hooks that sent each message you type and the agent's final
  answer to Teamlib, word for word, are gone, and so is the plugin's client header. After you update (`claude plugin
  marketplace update teamlib && claude plugin update teamlib@teamlib`), only the agent's own Teamlib tool calls reach
  Teamlib: the entries it saves and the searches it runs.
- The agent saves each decision, rule, fix or fact that gets settled as an entry, without waiting to be asked; the
  session-start note and the checkpoint remind it to search Teamlib first and to save what was settled. Checkpoints no
  longer write a session note.
- Setup, status and help say what Teamlib receives instead of describing capture. Search covers entries only.
- If you still have the retired `teamlib-capture` plugin, it still sends your conversation: the session-start note,
  setup and status give the line that removes it (`claude plugin uninstall teamlib-capture@teamlib`).
- Coming soon: session capture as local Cataloging, which runs on your machine and sends only entries. Before sending,
  it strips passwords, keys, email addresses and other sensitive details it detects, to reduce risk, not as a
  guarantee. (It came in 0.7.0 as Cataloging.)

## 0.5.2 (untagged)

- The repository is now Teamlib-AI/teamlib-skills. The
  install line, the install guide and the help skill name it; marketplace and plugin stay `teamlib`.

## 0.5.1 (untagged)

- Teamlib runs a hidden tool through one of two runners: `exec_read_tool` for a tool that only reads,
  `exec_write_tool` for one that changes data. Skills and the session notes name the right one.

## 0.5.0 (untagged)

- One plugin: capture is now part of `teamlib`, on from the install, so `claude plugin install teamlib --marketplace
  Teamlib-AI/teamlib-skills` is the whole install. The `teamlib-capture` plugin is retired: if you still have it, the
  session-start note gives the line that removes it and keeps `teamlib` (`claude plugin install teamlib@teamlib &&
  claude plugin uninstall teamlib-capture@teamlib`). Until you do, both send each message, and Teamlib keeps it once.
- No pause or resume for now: `/teamlib:pause` and `/teamlib:resume` are gone. Capture stops when Teamlib is
  removed (`claude plugin uninstall teamlib@teamlib`).
- The `teamlib:working-with-entries` skill lists every Teamlib tool that runs through `exec_read_tool` or
  `exec_write_tool`, with its runner, what it does and its arguments, so the agent runs it straight away instead of searching for it first.
- The plugin tells Teamlib it is the plugin (header `X-Teamlib-Client: plugin`, no credential), so Teamlib offers it
  the tools that save each turn. Sign-in is unchanged.

## 0.4.1 (untagged)

- Without the plugin's sign-in, the agent uses whichever Teamlib tools you have, such as a claude.ai Teamlib connector, under their own
  names; with none at all, it tells you in one line how to sign the plugin in once (`/mcp`, `plugin:teamlib:teamlib`, Authenticate).

## 0.4.0 (untagged)

- `/teamlib:setup` does the whole setup and is safe to run again: checks your sign-in by naming you and your
  organizations, names your default organization (where your sessions go) and how to change it, tells you what
  capture sends and who can read it, and offers a global instructions block and auto-update, each only on your yes.
- Reaches Teamlib's tools that are not in the tool list through `find_tools` and a runner; searches with `search`.
- Until Teamlib serves its runners, setup, status, pause and resume say plainly which part is not available yet;
  pause and resume still act on this machine, and capture itself is unaffected.
- The disclosure says that owners and admins can switch capture off for their organization; status shows when they
  have. `/teamlib:setup` no longer turns capture on: it is on from the install, and setup says what it sends, who
  can read it and how to pause or remove it.
- The session-start note names this session as Teamlib knows it (agent tool and session id), so the agent can
  read its turns and link entries to them.
- At a checkpoint the agent can give your session a project and labels, so you and the agent find it again by
  either; a conversation found by search is named by who said it, when and in which session.
- The agent files an entry first, then the facts it states with `write_facts`; on a Teamlib without it, the facts
  still go with the entry.

## 0.3.0 (untagged)

- The `teamlib:librarian` skill: the agent searches Teamlib's entries and captured conversations before answering
  about past work, people or decisions, says what it found, and files decisions, rules and a note of each session
  as entries, with their facts and links to the conversation they came from. It archives only when you ask.
- Commands: `/teamlib:search`, `/teamlib:status`, `/teamlib:help`, `/teamlib:pause` and `/teamlib:resume`.

## 0.2.0 (untagged)

- A short note at the start of every session and after compaction: the agent learns where Teamlib's rules are and
  this session's id; you see whether checkpoints are on.
- Checkpoints, on by default: every 15 of your messages the agent writes a note of the session and its decisions to
  Teamlib. Switch off or change the interval in `/config`.
- Needs Claude Code 2.1.118 or later. MIT licence.

## 0.1.0 (untagged)

- Connects Claude to Teamlib at `https://api.teamlib.ai/mcp`, with sign-in through the server.
- Adds the `teamlib:setup` skill: connect, sign in, check the connection, fix common failures.
