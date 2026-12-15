---
name: help
description: Explain what Teamlib does in this session, what it sends, and its commands and switches.
disable-model-invocation: true
---

# Teamlib help

Every Teamlib tool named here is in your tool list under its own name: call it directly, as any other tool. If one is missing while other Teamlib tools are there, this Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules, fixes and facts there as entries.
- **What it sends:** the agent's own Teamlib tool calls, such as a search, and the entries local Cataloging
  files. Cataloging turns the conversation into entries on this machine, with the member's own agent, every 15
  messages and at the session's end; the conversation itself never reaches Teamlib (only the member's own model
  provider reads it, as in the session itself).
- **Commands:**
  - /teamlib:setup: sign in and check the organization; safe to run again.
  - /teamlib:search `<words>`: search entries and answer with sources.
  - /teamlib:status: connection, and where new entries go, and what Cataloging saved.
  - /teamlib:help: this.
- **Switches:** none. Cataloging comes with the plugin; removing the plugin stops it.
- **Sign-in in Claude Code in the desktop app:** press Connect once and finish the browser steps. If the card still
  says Sign in, open a new session instead of pressing Connect again.
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-skills repository. **Remove:** claude plugin uninstall teamlib@teamlib.
