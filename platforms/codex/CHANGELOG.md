# Changelog: Teamlib for Codex

Codex versions only, in the words members see. Members get a version once it is on `main`, which the marketplace
installs from (`(untagged)` below). A `codex-vX.Y.Z` tag adds GitHub release notes: that version's entry, which also
holds the untagged versions since the previous tag.

## 0.4.9 (untagged)

- The plugin's listing gets a subtitle, a longer description, starter prompts, capabilities, and links to Teamlib's
  website, support, privacy policy and terms of service.
- The plugin shows the Teamlib icon in its listing and in the composer.
- The README lists exactly which Teamlib tools run without asking and how to be asked for them anyway.

## 0.4.8 (untagged)

- After an update, no Teamlib hook shows "Hook failed": once Cataloging's hooks in your own Codex hooks file run, Teamlib switches the plugin's own hooks off, and your hooks give the session-start note.
- Cataloging no longer files the same decision or rule again from a later part of a session, said in other words; a changed decision is still saved.
- A key or password pasted into the conversation is masked before Cataloging writes the message to your machine, and a part of a conversation that could not be processed for a week is deleted.

## 0.4.7 (untagged)

- The agent now sees every Teamlib tool by its own name and calls it directly. Before, it reached most of them
  through helper tools. Teamlib is dropping those helpers, and from then on you need this version or a later one.
- The `teamlib:working-with-entries` skill is now a short guide to which tool does which job, and how changes,
  facts, links, history and archive fit together, instead of a copy of every tool's arguments: it costs less to load.
- When the agent saves a new entry, it sends the facts the entry states (who owns what, what was decided, since
  when) in the same step; after it changes an entry, it sends that entry's facts again.
- Codex runs every Teamlib tool that only reads, and adding a new entry, without a permission prompt. Changing,
  renaming, restoring, archiving, unlinking, writing facts, and creating a library or a link still ask you first.
- Cataloging still checks which Teamlib account is signed in before it files entries; it now calls Teamlib's tools
  directly for that too.

## 0.4.6 (untagged)

- Setup calls the sign-in link Teamlib's sign-in page: a browser opens so you can sign in to Teamlib, and no other site is named for it.

## 0.4.5 (untagged)

- Setup now says how updates arrive: Codex fetches the `teamlib` marketplace again and installs the newer version
  each time its background app server starts, with nothing to turn on. To update right away, run
  `codex plugin marketplace upgrade teamlib`; it reinstalls the plugin too, so `codex plugin add` is no longer needed.

## 0.4.4 (untagged)

- Cataloging keeps going across plugin updates. Its background worker now runs from its own copy in the plugin's
  data folder, so an update that replaces the plugin while it works no longer leaves entries waiting. A session the
  update cut off (Codex stops a session's hooks when it replaces the plugin) is cataloged, with its session note, at
  the next session's start instead of six hours later. Entries still waiting are filed by the next session, or by
  the next message after at most ten minutes.
- Cataloging no longer stops at a plugin update. Codex asks you to trust a plugin's hooks again after every update
  ("Hooks need review"), so the first session now also adds Cataloging's hooks to your own Codex hooks file
  (`~/.codex/hooks.json`, Teamlib's entries only). You trust those once, and they keep running across updates; until
  you trust the updated plugin's hooks, Cataloging goes on with the previous version. If you remove them from that
  file, they stay removed; if you remove or switch off the plugin, they do nothing. `$teamlib:status` says when Codex
  holds Teamlib's hooks back, with the one step to take.
- The session-end hook asks Codex for 3 seconds, the most Codex gives it, and returns in well under that.

## 0.4.3 (untagged)

- Setup no longer offers to add a Teamlib block to `~/.codex/AGENTS.md`: the plugin already tells the agent when to
  search and when to save, so nothing in your instruction files changes.
- New entries go in only with Teamlib's current create tool: the fallback for servers that did not have it yet is
  gone, as Teamlib no longer runs such a server.
- The 0.4.2 notes now list everything since the last release, and say more carefully what Cataloging masks and which
  account an entry is filed under.

## 0.4.2 (2026-12-14)

Everything since 0.3.1, the last release.

### 0.4.2

- Works with Teamlib's new entry tools as well as today's: new entries are only ever added, so an existing entry is
  never replaced by accident.
- An entry is changed only when you ask for it; where your Teamlib cannot change entries yet, the agent says so and
  leaves the entry as it is.

### 0.4.1

- The agent searches, reads and adds entries without asking you each time; tools that change entries keep your
  usual approval.

### 0.4.0

- Cataloging: every 15 of your messages and when a session ends, Teamlib turns the conversation into entries on your
  own machine, with your own Codex, and files only those entries: decisions, rules, fixes, preferences, how-tos and
  facts, plus one session note per session. The conversation itself is never sent to Teamlib, though an entry can
  quote short passages from it, such as a line of code or a short message: your own agent reads it with your own model
  provider, as your session already does. Entries aim to keep names, numbers, code and links as you wrote them. Text
  that looks like a key, a password or an email address is masked before anything is filed; this can miss some, so it
  is a safety net, not a guarantee. It needs Node, and runs once you trust the Teamlib hooks in `/hooks`. Nothing else
  to set up.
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

## 0.3.1

- Setup names the "Hooks need review" prompt at the next Codex start ("Trust all and continue"), says that `codex
  exec` runs only hooks trusted that way (or all of them with `--dangerously-bypass-hook-trust`), and gives `codex mcp
  login teamlib --no-browser` for sign-in over SSH or without a browser.

## 0.3.0 (untagged)

- Teamlib no longer receives your conversation. The two hooks that sent each message you type and the agent's final
  answer to Teamlib, word for word, are gone, and so is the plugin's client header. After you update (`codex plugin
  marketplace upgrade teamlib && codex plugin add teamlib@teamlib`, then trust the changed hooks in `/hooks`), only
  the agent's own Teamlib tool calls reach Teamlib: the entries it saves and the searches it runs.
- The agent saves each decision, rule, fix or fact that gets settled as an entry, without waiting to be asked; the
  session-start note and the checkpoint remind it to search Teamlib first and to save what was settled. Checkpoints no
  longer write a session note.
- Setup, status and help say what Teamlib receives instead of describing capture. Search covers entries only.
- If you still have the retired `teamlib-capture` plugin, it still sends your conversation: the session-start note,
  setup and status give the line that removes it (`codex plugin remove teamlib-capture@teamlib`).
- Coming soon: session capture as local Cataloging, which runs on your machine and sends only entries. Before sending,
  it strips passwords, keys, email addresses and other sensitive details it detects, to reduce risk, not as a
  guarantee. (It came in 0.4.0 as Cataloging.)

## 0.2.3 (untagged)

- The repository is now Teamlib-AI/teamlib-skills. The
  install line, the install guide and the help skill name it; marketplace and plugin stay `teamlib`.

## 0.2.2 (untagged)

- Plugin directory package only: its skills no longer talk about capture, checkpoints or hooks, which that package
  does not have. Setup and status say where new entries go instead.

## 0.2.1 (untagged)

- Teamlib runs a hidden tool through one of two runners: `exec_read_tool` for a tool that only reads,
  `exec_write_tool` for one that changes data. Skills and the session notes name the right one.

## 0.2.0 (untagged)

- One plugin: capture is now part of `teamlib`, on from the install once you trust its hooks in `/hooks`. The
  `teamlib-capture` plugin is retired: if you still have it, the session-start note gives the line that removes it
  (`codex plugin remove teamlib-capture@teamlib`). Until you do, both send each message, and Teamlib keeps it once.
- No pause or resume for now: `$teamlib:pause` and `$teamlib:resume` are gone. Capture stops when Teamlib is
  removed (`codex plugin remove teamlib@teamlib`).
- The `teamlib:working-with-entries` skill lists every Teamlib tool that runs through `exec_read_tool` or
  `exec_write_tool`, with its runner, what it does and its arguments, so the agent runs it straight away instead of searching for it first.
- The plugin tells Teamlib it is the plugin (header `X-Teamlib-Client: plugin`, no credential), so Teamlib offers it
  the tools that save each turn. Sign-in is unchanged.

## 0.1.1 (untagged)

- Without the plugin's sign-in, the agent uses whichever Teamlib tools you have, such as another Teamlib server in Codex, under their own
  names; with none at all, it tells you in one line how to sign the plugin in once (`codex mcp login teamlib`).

## 0.1.0 (untagged)

- Connects Codex to Teamlib at `https://api.teamlib.ai/mcp`; sign in with `codex mcp login teamlib`.
- The `teamlib:librarian` skill, the same as in Claude: search before answering about past work, file decisions,
  rules and session notes as entries.
- Commands `$teamlib:setup`, `$teamlib:search`, `$teamlib:status`, `$teamlib:help`, `$teamlib:pause` and
  `$teamlib:resume`.
- Reaches Teamlib's tools that are not in the tool list through `find_tools` and a runner; searches with `search`.
- Until Teamlib serves its runners, setup, status, pause and resume say plainly which part is not available yet;
  pause and resume still act on this machine, and capture itself is unaffected.
- A note at session start and a checkpoint every 15 of your messages, once you trust the hooks in `/hooks`.
- At a checkpoint the agent can give your session a project and labels, so you and the agent find it again by
  either; a conversation found by search is named by who said it, when and in which session.
- The agent files an entry first, then the facts it states with `write_facts`; on a Teamlib without it, the facts
  still go with the entry.
