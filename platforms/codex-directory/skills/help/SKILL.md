---
name: help
description: Explain what Teamlib does and its skills. Use when the member asks what Teamlib is or how to use it.
disable-model-invocation: true
---

# Teamlib help

Every Teamlib tool named here is in your tool list under its own name: call it directly, as any other tool. If one is missing while other Teamlib tools are there, this Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions and rules there as entries.
- **Commands:**
  - $teamlib:setup: sign in and check the organization; safe to run again.
  - $teamlib:search `<words>`: search entries and answer with sources.
  - $teamlib:status: connection, and where new entries go.
  - $teamlib:help: this.
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-skills repository. **Remove:** codex plugin remove teamlib@teamlib.
