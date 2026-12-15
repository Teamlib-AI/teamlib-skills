# Teamlib for Codex

The `teamlib` Codex plugin: Teamlib's connector, the `teamlib:librarian` and `teamlib:working-with-entries` skills,
the commands `$teamlib:setup`, `$teamlib:search`, `$teamlib:status` and `$teamlib:help`, a note at session start and
local Cataloging: every 15 messages and at session end, the conversation becomes entries on your machine, with your
own Codex, and only the entries go to Teamlib (it needs Node). The hooks write only on your machine; they run once
you trust them ("Trust all and continue" when Codex next
starts, or `/hooks`). The first session adds Cataloging's hooks to your own Codex hooks file (`~/.codex/hooks.json`,
Teamlib's entries only); trust those once too, and Cataloging keeps running across plugin updates, which make Codex ask
again about the plugin's own hooks.
The plugin's connector lets the agent search, read and add entries without asking; every tool that changes or removes
something still asks. Teamlib receives only the agent's own tool calls, never your conversation. Install: [INSTALL.md](../../INSTALL.md#codex). Remove: `codex plugin remove teamlib@teamlib`.

## Permission prompts

The plugin's MCP config sets `approval_mode = "approve"` only for Teamlib's tools that only read and for
`create_entry`, which only adds a new entry: `search`, `read_entry`, `read_entries`, `list_entries`,
`list_libraries`, `read_library`, `list_organizations`, `read_organization`, `list_members`, `list_entry_links`,
`list_facts`, `list_entry_versions`, `read_entry_version` and `create_entry`. Every other Teamlib tool keeps Codex's
usual approval. To be asked anyway, set the tool's approval in your own Codex config (`~/.codex/config.toml`), for
example:

```toml
[plugins."teamlib@teamlib".mcp_servers.teamlib.tools.create_entry]
approval_mode = "prompt"
```

How Teamlib handles your data: [Privacy policy](https://teamlib.ai/privacy). Terms:
[Terms of service](https://teamlib.ai/terms). Documentation and support: [teamlib.ai/docs](https://teamlib.ai/docs).
