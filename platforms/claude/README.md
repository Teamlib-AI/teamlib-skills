# Teamlib for Claude

The Claude plugin `teamlib`, for Claude Code, Cowork and claude.ai chat. It connects Claude to Teamlib, your team's
shared memory: the agent searches it before answering about past work and saves the decisions, rules, fixes and facts
that get settled there as entries. Teamlib receives only those tool calls, never your conversation; `/teamlib:setup`
tells you so.

Install: [INSTALL.md](../../INSTALL.md). Remove: `claude plugin uninstall teamlib@teamlib`.

## What it contains

| Part | What it does |
| --- | --- |
| MCP server `teamlib` | Remote, type http, `https://api.teamlib.ai/mcp`. Sign-in is OAuth through the server: no token, key or header in the plugin. Its tools appear as `mcp__plugin_teamlib_teamlib__<tool>`. |
| Skill `teamlib:librarian` | Used by the agent: search entries before answering about past work; save each settled decision, rule, fix or fact as an entry with its facts, without waiting to be asked; archive only when asked. |
| Skill `teamlib:working-with-entries` | Used by the agent: which Teamlib tool does which job (every tool is in the agent's tool list on its own), and how ids, versions, changes, facts, links, history and archive fit together. |
| Skill `teamlib:past-sessions` | Used by the agent: asks you, at each new session until you start it or say no (if there were past sessions when Teamlib first looked; otherwise you can ask for it), whether to learn from your past sessions, shows your projects with the library each would go to and who can see it, and creates nothing before you confirm. It runs `cataloging/pastSessions.mjs`, which reads only your machine; its answers are kept in `~/.teamlib`. |
| Commands | `/teamlib:setup`, `/teamlib:search`, `/teamlib:status`, `/teamlib:help`. |
| Hook at session start | After start, resume, `/clear` and compaction: tells the agent where Teamlib's rules are, that it searches Teamlib before answering about past work and saves what gets settled as a new entry with `create_entry`, and tells you the conversation is cataloged on your machine and only entries go to Teamlib. |
| Hook before Teamlib tools | Lets the agent search, read and add entries without a permission prompt; every tool that changes or removes something still asks. Your own deny and ask rules still win. See [Permission prompts](#permission-prompts). |
| Cataloging hooks | When you send a message, when you click an option of a question the agent asks, at the end of each turn, at session start and at session end: keep the conversation in the plugin's data folder on your machine and start Cataloging. |
| Cataloging | `cataloging/cataloging.mjs`, run with Node: every 15 of your messages and at session end it turns the conversation into entries on your machine, with your own Claude Code (a run that can reach no tool), checks that names, numbers and code were kept, removes pasted keys, and files only the entries with a separate run that can only create entries. |

The session-start hook is a short POSIX shell script in `hooks/`, run with `sh`; it reads whether the old
`teamlib-capture` plugin is on in your Claude Code settings, Teamlib's notes in `~/.teamlib` and the first line of the
session's file, and writes nothing itself. While nothing is noted yet about past sessions, it has
`cataloging/pastSessions.mjs` look through your Claude Code and Codex sessions on this computer in the background and
note in `~/.teamlib` whether there is anything to learn from.
The Cataloging hooks only write to the plugin's data folder and start Cataloging. No hook calls the network, and
the conversation never reaches Teamlib: Cataloging's runs send it only to your own model provider, as your session
already does, and only entries reach Teamlib.

## Options

None: the install asks nothing, and Cataloging has no switch. It needs Node on the machine; without Node it does
nothing. To stop it, remove the plugin.

## Permission prompts

The plugin writes no settings file, but a `PreToolUse` hook auto-approves 17 of Teamlib's own tools, so they run
without a permission prompt: the tools that only read, and `create_entry`, which only adds a new entry and never
replaces one: `search`, `read_entry`,
`read_entries`, `list_entries`, `list_libraries`, `read_library`, `list_organizations`, `read_organization`,
`list_members`, `list_teams`, `read_team`, `list_entry_links`, `list_facts`, `list_entry_versions`, `read_entry_version`, `setup` and `create_entry`. It
matches no other tool, so `update_entry`, `rename_library`, `unlink_entries`, `write_facts`, `restore_entry_version`,
`archive_entry`, `create_library` and `link_entries` ask you as usual, and so does every tool of other plugins and
servers. The hook matches these tools under the plugin's names (`mcp__plugin_teamlib_teamlib__<tool>`) and under the
claude.ai Teamlib connector's (`mcp__claude_ai_Teamlib__<tool>`): with both installed, Claude Code keeps one of the two
and may keep the connector, for example in `claude -p`. The hook knows the connector only by its name in claude.ai: it
pre-allows these tools of any connector named exactly "Teamlib", whichever server it points to, and a Teamlib connector
under another name asks you as usual. The hook stays silent inside Cataloging's own filing runs, whose separate check
decides there.

Claude Code still applies your deny and ask rules over the hook's answer. To be asked before every save, for example,
add `"mcp__plugin_teamlib_teamlib__create_entry"` to `permissions.ask` in your settings; to be asked for every Teamlib
tool, add `"mcp__plugin_teamlib_teamlib"`. With the claude.ai connector, add its names too:
`"mcp__claude_ai_Teamlib__create_entry"` for every save, `"mcp__claude_ai_Teamlib"` for every tool.

## What it sends where

Only the agent's own Teamlib tool calls reach Teamlib at `api.teamlib.ai`, through your sign-in: the entry being saved,
the search being run, the library or entry being asked for. Your messages and the agent's answers are not sent to
Teamlib. Local Cataloging reads them on your machine, with your own Claude Code, and files only the entries it makes,
which can quote short passages, such as a line of code. Cataloging also saves a short summary of a session as an entry
whose name starts with "Session note", in the library you chose for the project, if any, otherwise in your default
organization's library: if that library's organization is a team's, the team can read it. Text that looks like a key,
a password, a card number, IBAN or US social security number it recognizes, or a private email address (one on a free
provider such as Gmail) is masked before anything is filed; other addresses pass the mask, and the AI is told to keep
only a customer contact's work address. This can miss some, so it is a safety net, not a guarantee.

How Teamlib handles your data: [Privacy policy](https://teamlib.ai/privacy). Terms:
[Terms of service](https://teamlib.ai/terms). Documentation and support: [teamlib.ai/docs](https://teamlib.ai/docs).

If you still have the retired `teamlib-capture` plugin, it still sends each message and final answer
to Teamlib, which refuses it and keeps none of it. The session-start note gives the line that removes it.
