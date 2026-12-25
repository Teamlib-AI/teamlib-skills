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
  In Claude their full names are `mcp__plugin_teamlib_teamlib__search` and so on.
- Tools can be deferred until they are needed. Search for them by name before deciding they are missing.
- If they are there, go to step 3.

## 2. Connect and sign in

**Claude Code and Cowork.** The plugin already declares the server, so there is nothing to add by hand.

1. Run `/mcp`, pick the `teamlib` server and authenticate, or make any Teamlib tool call: the server
   answers that sign-in is needed, and Claude opens the browser.
2. The member signs in in the browser. Claude keeps the sign-in; the plugin holds no token.
3. Back in the session, `/mcp` shows the server as connected.

**claude.ai chat.** Chat gets the connector and the skills from the plugin: the member opens the plugin's Connectors
tab, connects Teamlib and signs in.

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
otherwise the default organization's library. If that library's organization is a team's, the team can read it. One
check: run `claude plugin list --json`. If it still shows the retired `teamlib-capture@teamlib`,
that old plugin still sends each message and final answer to Teamlib, which refuses it and keeps none of it: remove it
with `claude plugin install teamlib@teamlib && claude plugin uninstall teamlib-capture@teamlib`.

Then do step 1 of the `teamlib:past-sessions` skill: unless they answered before, it asks the member whether to learn from past sessions.

## 6. Updates

Claude Code updates Teamlib by itself only while auto-update is on for its marketplace, `teamlib`. Claude Code keeps
it off for marketplaces outside Anthropic's own until it is set, so setup turns it on without asking.

- Read the `teamlib` entry under `extraKnownMarketplaces` in the member's user settings (`~/.claude/settings.json`,
  or `settings.json` in `$CLAUDE_CONFIG_DIR` when that is set).
  - No `autoUpdate` in it: add `"autoUpdate": true` next to its `source`, keeping every other setting as it is, and
    say that updates are on.
  - `"autoUpdate": true`: change nothing.
  - `"autoUpdate": false`: the member turned updates off. Leave it, and say once that `/plugin`, Marketplaces tab,
    `teamlib` turns them back on.
- No `teamlib` entry there (the marketplace came from a project's or an admin's settings): change nothing, and show
  the manual update for later, run in a terminal:
  `claude plugin marketplace update teamlib && claude plugin update teamlib@teamlib`.
- After an update, the new version loads in the next session, or after `/reload-plugins`.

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

In Claude:

- **Tools missing after install:** check that the plugin is enabled in `/plugin`, then run `/reload-plugins` or
  start a new session.
- **The browser did not open:** run `/mcp`, pick the `teamlib` server and open the sign-in link it
  shows.
- **Stuck on an old sign-in:** in `/mcp`, clear the authentication of the `teamlib` server and sign in
  again.
- **The connector card says Sign in (Claude Code in the desktop app):** press Connect once and finish the browser
  steps. If the card still says Sign in, open a new session instead of pressing Connect again: pressing it again
  clears the sign-in that still works.
- **Signed out after some hours:** the sign-in renews itself (for 30 days) and plugin updates keep it; it ends only
  when its authentication is cleared in `/mcp` or Connect is pressed again. Sign in once more, then leave it.

## 8. Report

Tell the member in a few lines: signed in as whom, where new entries go, whether auto-update is on, and anything
still to fix. Never print a token, a cookie or a sign-in link that
carries one.
