# Teamlib skills: agent plugins and marketplace

Teamlib is your team's shared memory. One install on the agent tool a member uses gives them Teamlib there: the
connector to `https://api.teamlib.ai/mcp`, the librarian's rules for when to search and when to save an entry, the
commands and, where the tool runs hooks, a session-start note and local Cataloging, which turns the conversation
into entries on the member's machine. Teamlib receives only the agent's own tool calls, never the conversation. This repo holds that package for
every tool.

**Install: [INSTALL.md](INSTALL.md).** It is the only place with install steps.

This repo is public and MIT-licensed ([LICENSE](LICENSE)). It holds no secrets ([SECURITY.md](SECURITY.md)).

## What is in it

| Package | Tool | Status |
| --- | --- | --- |
| [`teamlib`](platforms/claude/README.md) | Claude Code, Cowork, claude.ai chat | released from this repo's Claude marketplace: connector, skills, commands, session-start note, local Cataloging |
| [`teamlib`](platforms/codex/README.md) | Codex | released from this repo's Codex marketplace: the same |
| [`teamlib`, directory variant](platforms/codex/README.md) | Codex plugin directory | built, not yet submitted: connector and skills, no hooks |
| [Skills](platforms/generic/README.md) | any other app: the Claude app, ChatGPT, Cursor and the rest | built: the skills with plain tool names, next to the connector the app adds |
| Cursor, ChatGPT, Gemini packages | | not built |

**Hooks, disclosed.** `teamlib` runs a note at session start and after compaction, and local Cataloging: its hooks keep
the conversation in the plugin's data folder on the machine, and every 15 of your messages and at session end Cataloging
turns it into entries there, with your own Claude Code or Codex, and sends only those entries. Cataloging also saves a
short summary of a session as an entry whose name starts with "Session note", in the library you chose for the
project, if any, otherwise in your default organization's library: if that library's organization is a team's, the
team can read it. Your messages and the agent's answers are not sent. Before filing, it strips passwords, keys,
private email addresses and other sensitive details it detects, to reduce risk, not as a guarantee. It needs Node;
details: [Teamlib for Claude](platforms/claude/README.md).
