# Changelog: Teamlib for Claude

Claude versions only, in the words members see. Members get a version once it is on `main`, which the marketplace
installs from (`(untagged)` below). A `claude-vX.Y.Z` tag adds GitHub release notes: that version's entry, which also
holds the untagged versions since the previous tag.

## 0.7.9 (untagged)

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
