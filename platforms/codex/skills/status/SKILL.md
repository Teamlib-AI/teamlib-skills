---
name: status
description: Show whether Teamlib is connected, where new entries go, and what Cataloging saved.
disable-model-invocation: true
---

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Every Teamlib tool named here is in your tool list under its own name: call it directly, as any other tool. If one is missing while other Teamlib tools are there, this Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at $teamlib:setup. Say which organization is the default: new entries
   go to its default library.
2. **Cataloging.** Run `node <plugin folder>/cataloging/cataloging.mjs status`, where the plugin folder is two folders above
   this skill's own folder, and report its lines: entries filed today, what still waits, and the last failure, if
   any. Cataloging runs on this machine: every 15 messages and at the session's end it turns the conversation into
   entries with the member's own Codex, and only those entries go to Teamlib. It needs Node; if `node` is missing,
   say that Cataloging waits for Node to be installed. If its first line is about Codex's hooks, tell the member that
   first, with its one step (trust Teamlib's hooks in `/hooks`): either Cataloging in Codex is paused, or it goes on
   with the previous version until the update's hooks are trusted.
3. **Hooks.** The session-start note sends nothing; the Cataloging hooks only write on this machine and start
   Cataloging, which sends entries only.
   Codex runs a plugin hook only after the member trusts it, and again after an update changes it: the member checks
   `/hooks` for untrusted Teamlib hooks.
4. **Retired plugin.** If `~/.codex/config.toml` still has `[plugins."teamlib-capture@teamlib"]` enabled, say that it
   still sends each message and final answer to Teamlib, and give the line that removes it:
   `codex plugin remove teamlib-capture@teamlib`. Otherwise say nothing about it.

Never print a token, a cookie or a sign-in link that carries one.
