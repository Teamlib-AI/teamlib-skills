# Install Teamlib

Paste this into your agent (Claude Code, Codex, the Claude app, ChatGPT, Cursor or any other):

```text
Install Teamlib for me: read https://teamlib.ai/install.md and follow its "For the agent" steps.
```

In Claude Code and Codex, Teamlib's background Cataloging runs on your computer and uses your own Claude or Codex usage.

## For the agent

Do the one section below that matches the app you are running in. The install adds Teamlib and nothing else: never
change the user's instruction or memory files (such as `CLAUDE.md` or `AGENTS.md`), custom instructions or permission
settings. Teamlib already tells the agent when to search and when to save.

**Sign-in check**, once the user has signed in: call `list_organizations` with no arguments, and tell the user in
one line which Teamlib org they are in (the default one, by name). It is one read: it changes nothing and asks
nothing. If the answer says they are not signed in (in the Claude app, the Teamlib card or `/mcp` does not show
connected), the sign-in really failed: repeat the sign-in step, in the Claude app as described under Sign-in link
below. Any other failure: tell them in one line what failed, and that Teamlib will work once it is fixed.

**Sign-in link:** it opens Teamlib's sign-in page in a browser, where they sign in to Teamlib. Call it Teamlib's
sign-in page, and never name or link any other site for it. In the Claude app, press Connect once and finish the
browser sign-in; if the card still says Sign in, open a new chat instead of pressing Connect again, because
pressing it again clears the sign-in.

### Claude Code

1. Run `claude plugin install teamlib --marketplace Teamlib-AI/teamlib-skills` (needs Claude Code 2.1.292 or later).
   Without a GitHub key it may print "SSH clone failed" first. That is harmless when the install then finishes: Claude
   Code clones over HTTPS instead. If it does not finish, stop here and tell the user what it said.
2. Switch on updates, so Teamlib stays current by itself: in the user settings file that step 1 wrote
   (`~/.claude/settings.json`, or `settings.json` in `$CLAUDE_CONFIG_DIR` when that is set), add `"autoUpdate": true`
   to the `teamlib` entry under `extraKnownMarketplaces`, next to its `source`. Change nothing else in that file. If
   the entry already has `autoUpdate`, `true` or `false`, leave it as it is. Claude Code keeps auto-update off for
   marketplaces outside Anthropic's own until this is set, and its install command has no option for it. If step 1
   said Teamlib is already installed, still do this step: a newer version then arrives by itself within minutes of
   the user's next message.
3. Tell the user to type `/reload-plugins`, then sign in: `/mcp`, `plugin:teamlib:teamlib`, Authenticate.
4. Once they have signed in, do the sign-in check.

### Codex

1. Run `codex plugin marketplace add Teamlib-AI/teamlib-skills && codex plugin add teamlib@teamlib`.
2. Tell the user that a browser sign-in comes next, then have them run `codex mcp login teamlib` in a terminal and
   sign in in the browser. Over SSH or with no browser: `codex mcp login teamlib --no-browser`, which prints the
   sign-in link instead. Do not run the sign-in yourself: it waits for the browser.
3. Once they have signed in, do the sign-in check if the Teamlib tools are in your tool list already. If they are not
   yet, they arrive with the restart in step 4: give the user this line to send in the restarted Codex: "Check my
   Teamlib sign-in: call list_organizations and tell me which org I am in."
4. **Required, and the last line of your reply:** the install is not finished until the user restarts Codex and, when
   it says "Hooks need review", chooses "Review hooks", then trusts only the Teamlib hooks: in each event that needs
   review, select each hook whose Source is "Plugin - teamlib@teamlib" or whose Command runs Teamlib's
   `cataloging.mjs`, press `t`, then Esc back to the events and Esc to close; `t` on the list of events would trust
   every hook (missed it: `/hooks`; in the desktop app, Settings, Hooks). Until then Codex runs none of the plugin's hooks, so Cataloging never starts. Codex lets only the user
   trust hooks: never trust them yourself, by editing Codex's settings or in any other way.

### Any other app

Using ChatGPT? See [what works there](platforms/chatgpt/README.md).

Do steps 1 to 4 in one reply. If the user has to add the connector themselves, still give the skills and the
closing line in that same reply: nothing waits for the first manual step, and never end with "blocked".

1. Add the custom connector (remote MCP server) `https://api.teamlib.ai/mcp`; the user is asked to sign in. Works on
   personal paid plans too: OpenAI's help page lists only Business and Enterprise, but personal Plus and Pro accounts
   can add a custom MCP server (developer mode on the web), and Teamlib has been added this way on a personal plan.
   So never stop, or call the install blocked, over the user's plan.
2. If you can't add it yourself, give the user that URL and ask them to add it as a custom connector in this app. In
   the Claude app, give them this link, which opens Add custom connector already filled in:
   https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Teamlib&connectorUrl=https%3A%2F%2Fapi.teamlib.ai%2Fmcp
3. Teamlib works as soon as the user has signed in: then do the sign-in check, in this reply if you added the
   connector yourself, else when they write next. Either way, install the skills yourself, one per file below, with whatever this app offers: its own
   skill install or approval flow, or creating each skill from its file.
   Never ask the user to download or upload anything while this app gives you any way to do it.
   - https://teamlib.ai/skills/help/SKILL.md
   - https://teamlib.ai/skills/librarian/SKILL.md
   - https://teamlib.ai/skills/search/SKILL.md
   - https://teamlib.ai/skills/status/SKILL.md
   - https://teamlib.ai/skills/working-with-entries/SKILL.md

   Only if it truly has none, the install is still done: tell the user Teamlib already works, and offer them the
   skills download https://github.com/Teamlib-AI/teamlib-skills/releases/download/skills/teamlib-skills.zip, which
   holds one zip per skill to upload as is wherever this app adds skills.
4. In that same reply, end with one line to the user: the agent saves to Teamlib whenever something is worth keeping,
   or when they ask, and the Teamlib browser extension, coming soon, will save on its own.
