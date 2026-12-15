# Teamlib skills for any other app

`skills/`: the librarian, working-with-entries, search, status and help skills, with plain tool names, for any agent
or chat app that adds Teamlib's MCP server (`https://api.teamlib.ai/mcp`) itself: the Claude app, ChatGPT, Cursor and
the rest. Each folder is one skill. They leave out Cataloging and hooks, which only the Claude Code and Codex plugin runs, and keep
their descriptions under 200 characters, the Claude app's limit. Install: [INSTALL.md](../../INSTALL.md#any-other-app).

Download for upload: [teamlib-skills.zip](https://github.com/Teamlib-AI/teamlib-skills/releases/download/skills/teamlib-skills.zip)
holds one zip per skill (`teamlib-<skill>.zip`, the skill's folder inside), the form the Claude app and ChatGPT
upload. It is rebuilt with every update of these skills.
