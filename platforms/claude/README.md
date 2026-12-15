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
| Commands | `/teamlib:setup`, `/teamlib:search`, `/teamlib:status`, `/teamlib:help`. |
| Hook at session start | After start, resume, `/clear` and compaction: tells the agent where Teamlib's rules are, that it searches Teamlib before answering about past work and saves what gets settled as a new entry with `create_entry`, and tells you the conversation is cataloged on your machine and only entries go to Teamlib. |
| Hook before Teamlib tools | Lets the agent search, read and add entries without a permission prompt; every tool that changes or removes something still asks. Your own deny and ask rules still win. See [Permission prompts](#permission-prompts). |
| Cataloging hooks | When you send a message, at the end of each turn, at session start and at session end: keep the conversation in the plugin's data folder on your machine and start Cataloging. |
| Cataloging | `cataloging/cataloging.mjs`, run with Node: every 15 of your messages and at session end it turns the conversation into entries on your machine, with your own Claude Code (a run that can reach no tool), checks that names, numbers and code were kept, removes pasted keys, and files only the entries with a separate run that can only create entries. |

The session-start hook is a short POSIX shell script in `hooks/`, run with `sh`; it reads only your plugin settings.
The Cataloging hooks only write to the plugin's data folder and start Cataloging. No hook calls the network, and
the conversation never reaches Teamlib: Cataloging's runs send it only to your own model provider, as your session
already does, and only entries reach Teamlib.

## Options

None: the install asks nothing, and Cataloging has no switch. It needs Node on the machine; without Node it does
nothing. To stop it, remove the plugin.

## Permission prompts

The plugin writes no settings file, but a `PreToolUse` hook auto-approves 14 of Teamlib's own tools, so they run
without a permission prompt: the tools that only read, and `create_entry`, which only adds a new entry and never
replaces one: `search`, `read_entry`,
`read_entries`, `list_entries`, `list_libraries`, `read_library`, `list_organizations`, `read_organization`,
`list_members`, `list_entry_links`, `list_facts`, `list_entry_versions`, `read_entry_version` and `create_entry`. It
matches no other tool, so `update_entry`, `rename_library`, `unlink_entries`, `write_facts`, `restore_entry_version`,
`archive_entry`, `create_library` and `link_entries` ask you as usual, and so does every tool of other plugins and
servers. The hook stays silent inside Cataloging's own filing runs, whose separate check decides there.

Claude Code still applies your deny and ask rules over the hook's answer. To be asked before every save, for example,
add `"mcp__plugin_teamlib_teamlib__create_entry"` to `permissions.ask` in your settings; to be asked for every Teamlib
tool, add `"mcp__plugin_teamlib_teamlib"`.

## What it sends where

Only the agent's own Teamlib tool calls reach Teamlib at `api.teamlib.ai`, through your sign-in: the entry being
saved, the search being run, the library or entry being asked for. Your messages and the agent's answers are not
sent to Teamlib. Local Cataloging reads them on your machine, with your own Claude Code, and files only the entries it
makes, which can quote short passages, such as a line of code. Text that looks like a key, a password or an email
address is masked before anything is filed; this can miss some, so it is a safety net, not a guarantee.

How Teamlib handles your data: [Privacy policy](https://teamlib.ai/privacy). Terms:
[Terms of service](https://teamlib.ai/terms). Documentation and support: [teamlib.ai/docs](https://teamlib.ai/docs).

If you still have the retired `teamlib-capture` plugin, it still sends each message and final answer: the
session-start note gives the line that removes it.
