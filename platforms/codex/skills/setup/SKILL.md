---
name: setup
description: Set up Teamlib, or check that it still works. Use when the member asks how to connect, sign in to or set up Teamlib, or which organizations they can reach; when Teamlib's tools are missing or keep asking for sign-in; or when a Teamlib call fails with 401, "not connected" or a timeout.
---

# Set up Teamlib

Teamlib keeps your team's decisions, rules, preferences and how-tos as entries in shared libraries, so every member's agent can find them and file new ones. This skill signs the member in, checks the sign-in, names the organization new entries
go to, and sets up updates. Teamlib itself is a remote MCP server at `https://api.teamlib.ai/mcp`. It never changes the
member's instruction files or permission settings: the agent already learns when to search and when to save from
the teamlib:librarian skill and the plugin's session-start note.

**Safe to run again.** Every step first looks at what is already there and changes only what is missing. Never
reinstall, reconfigure or ask again about something that already works or was already answered.

Every Teamlib tool named here is in your tool list under its own name: call it directly, as any other tool. If one is missing while other Teamlib tools are there, this Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Teamlib receives only what is sent to it: the tool calls the agent makes, such as the entry being filed or the search being run. The conversation itself is not sent. Sign-in is OAuth through the server; nothing on the machine holds a Teamlib token or key.

## 1. Look before changing anything

- Check whether the Teamlib tools are available, such as `search` and `create_entry`.
  In Codex their full names are `mcp__teamlib__search` and so on; tool search finds them.
- Tools can be deferred until they are needed. Search for them by name before deciding they are missing.
- If they are there, go to step 3.

## 2. Connect and sign in

**Codex.** The plugin already declares the server, so there is nothing to add by hand. Sign in right after the
install, in a terminal:

1. Run `codex mcp login teamlib` and sign in to Teamlib in the browser (the first sign-in creates the member's
   account). Over SSH or with no browser, `codex mcp login teamlib --no-browser` prints the sign-in link instead.
2. Codex keeps the sign-in; the plugin holds no token. `codex mcp list` shows `teamlib` as signed in.

The sign-in link opens Teamlib's sign-in page in a browser, where the member signs in to Teamlib. Call it Teamlib's
sign-in page, and never name or link any other site for it.

Never add an `Authorization` header, a token or a key to any MCP configuration, and never ask the member to paste
one into the chat. Teamlib signs members in with OAuth through the server; a header would switch that off.

## 3. Check the sign-in with a real read

A working connection is an answer from Teamlib, not an installed plugin.

1. Call `list_organizations`: the member's organizations, their role in each and which one is their default.
2. For one of them, call `list_members` with its `orgId`; the member is the one with `isSelf` true, which gives their
   name.
3. Tell the member in one line: "Signed in to Teamlib as <name>, member of <organizations>."

If either call fails, go to step 7.

## 4. Where entries go

From step 3's `list_organizations`, name the default organization (`defaultOrgId`) with its kind (private or team):
"New entries go to <default organization>, your default organization." With more than one organization, say that the
agent cannot change the default, and that the member can ask for an entry to go to a library of another organization
(`list_libraries` shows them). If `defaultOrgId` is null, say there is no default organization and that each save
names a library. Never say when any of this will change.

## 5. What Teamlib receives

Teamlib receives only the tool calls the agent makes, such as the entry being filed or the search being run: tell the
member so in one line. Nothing else from the conversation is sent.

The plugin's hooks give the agent a note at session start and run local Cataloging: on this machine, with the member's
own agent, the conversation becomes entries every 15 messages and at the session's end, and only those entries go to
Teamlib (Cataloging needs Node). Cataloging also saves a short summary of a session as an entry whose name starts with
"Session note". It goes where the session's other entries go: the library the member chose for the project, if any,
otherwise the default organization's library. If that library's organization is a team's, the team can read it. Codex
runs the hooks once the member trusts them: when Codex next starts and says "Hooks need review", "Review
hooks" (or `/hooks`), then only the Teamlib hooks, each selected and trusted with `t` (Source "Plugin -
teamlib@teamlib", or a Command that runs Teamlib's `cataloging.mjs`), never `t` on the list of events, which trusts
every hook (desktop app: Settings, Hooks). The first session also adds Cataloging's hooks
to the member's own Codex hooks file (`~/.codex/hooks.json`; only Teamlib's entries); Codex asks once more for those,
and once trusted they keep Cataloging running across plugin updates, and Teamlib then switches the plugin's own hooks
off (as `/hooks` does), so an update never leaves a hook that fails on every turn. `codex exec` asks nothing and runs
only hooks trusted that way, or every hook with `--dangerously-bypass-hook-trust` for that one run. If
`~/.codex/config.toml` still has `[plugins."teamlib-capture@teamlib"]`, that retired plugin still sends each message and
final answer to Teamlib, which refuses it and keeps none of it: remove it with `codex plugin remove teamlib-capture@teamlib`.

Then do step 1 of the `teamlib:past-sessions` skill: unless they answered before, it asks the member whether to learn from past sessions.

## 6. Updates

Codex updates Teamlib by itself: each time it starts its background app server (for example after Codex updates
itself or the computer restarts), it fetches the `teamlib` marketplace again and installs the newer version. Nothing
to turn on, so there is nothing to ask. To update right away, the member runs in a terminal:

`codex plugin marketplace upgrade teamlib`

After an update, Codex may ask to trust Teamlib's hooks again at the next start ("Review hooks", or `/hooks`,
then `t` on each Teamlib hook only). Cataloging keeps running meanwhile, with the previous version, through the Teamlib hooks in the member's
own Codex hooks file, which keep their trust; the plugin's own hooks are switched off once those run, so none fails
("Hook failed"). Trusting them lets Cataloging move to the new version.

## 7. Fix common failures

- **Sign-in again and again, or 401 after signing in:** the sign-in has expired or was refused. Sign in again as in
  step 2. If it keeps failing, the member checks that they sign in with the same account (email address or sign-in
  provider) they used for Teamlib before.
- **Timeouts or "not connected":** the machine cannot reach `api.teamlib.ai`. A proxy, VPN, firewall or sandbox
  network allowlist must let it through. Retry once the network is fixed; never switch to another address.
- **Unknown tool for an older tool name:** the agent is also connected to Teamlib's old address. Keep only this
  connection and remove the old one.
- **No organizations in the answer:** the member's first Teamlib call creates their own organization; call
  `list_organizations` again. To join a team's organization, the member needs an invitation from an owner or admin of
  it; the agent cannot send or accept one.
- **A call refused as invalid:** Teamlib refuses fields a tool does not list and ids that are not UUIDs. Use only
  the fields in the tool's schema, with ids Teamlib returned.
- **Two memories:** another memory tool next to Teamlib gives the agent two places to look. The member decides
  which one keeps the team's entries.

In Codex:

- **Tools missing after install:** check `codex plugin list`, then start a new session.
- **Sign-in again and again:** run `codex mcp logout teamlib`, then `codex mcp login teamlib`.
- **Hooks that never run:** Codex runs a plugin hook only after the member trusts it ("Review hooks" when
  Codex starts, or `/hooks`, then `t` on each Teamlib hook only; Settings, Hooks in the desktop app). The plugin's first session adds Cataloging's
  hooks to the member's own Codex hooks file (`~/.codex/hooks.json`), and Codex asks once more for those; trusted,
  they keep running across plugin updates, and Teamlib switches the plugin's own hooks off, so none fails after an
  update (removing them from that file, then running `$teamlib:status`, switches the plugin's hooks back on). Codex may ask again after an update for the plugin's own hooks (it checks the whole plugin folder); until
  they are trusted, Cataloging goes on with the previous version. `codex exec` never
  asks: trust the hooks in the Codex app or CLI first. `$teamlib:status` says when Codex holds them back.

## 8. Report

Tell the member in a few lines: signed in as whom, where new entries go, whether auto-update is on, and anything
still to fix. Never print a token, a cookie or a sign-in link that
carries one.
