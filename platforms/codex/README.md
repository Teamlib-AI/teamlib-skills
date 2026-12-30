# Teamlib for Codex

The `teamlib` Codex plugin: Teamlib's connector, the `teamlib:librarian`, `teamlib:working-with-entries` and
`teamlib:past-sessions` skills (the last asks you whether to learn from your past sessions, at each new session until
you start it or say no, if there were past sessions when Teamlib first looked; otherwise you can ask for it), the
commands `$teamlib:setup`, `$teamlib:search`, `$teamlib:status` and `$teamlib:help`, a note at session start and local
Cataloging: every 15 messages and at session end, the conversation becomes entries on your machine, with your own
Codex, and only the entries go to Teamlib (it needs Node). Cataloging also saves a short summary of a session as an
entry whose name starts with "Session note", in the library you chose for the project, if any, otherwise in your
default organization's library: if that library's organization is a team's, the team can read it. The hooks write only
on your machine; they run once you trust them: when Codex next starts and says "Hooks need review", choose "Review
hooks" (or `/hooks`) and trust only Teamlib's, each with `t` (their Source is "Plugin - teamlib@teamlib", or their
Command runs Teamlib's `cataloging.mjs`). The first session adds Cataloging's hooks to your own Codex hooks file
(`~/.codex/hooks.json`, Teamlib's entries only); trust those once too, and Cataloging keeps running across plugin
updates, which make Codex ask again about the plugin's own hooks. The plugin's connector lets the agent search, read
and add entries without asking; every tool that changes or removes something still asks. Teamlib receives only the
agent's own tool calls, never your conversation. Install: [INSTALL.md](../../INSTALL.md#codex). Remove:
`codex plugin remove teamlib@teamlib`.

## Permission prompts

The plugin's MCP config sets `approval_mode = "approve"` only for Teamlib's tools that only read and for
`create_entry`, which only adds a new entry: `search`, `read_entry`, `read_entries`, `list_entries`,
`list_libraries`, `read_library`, `list_organizations`, `read_organization`, `list_members`, `list_teams`,
`read_team`, `list_entry_links`, `list_facts`, `list_entry_versions`, `read_entry_version`, `setup` and `create_entry`. Every other Teamlib tool keeps Codex's
usual approval. To be asked anyway, set the tool's approval in your own Codex config (`~/.codex/config.toml`), for
example:

```toml
[plugins."teamlib@teamlib".mcp_servers.teamlib.tools.create_entry]
approval_mode = "prompt"
```

How Teamlib handles your data: [Privacy policy](https://teamlib.ai/privacy). Terms:
[Terms of service](https://teamlib.ai/terms). Documentation and support: [teamlib.ai/docs](https://teamlib.ai/docs).
