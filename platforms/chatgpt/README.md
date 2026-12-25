# Teamlib in ChatGPT

Teamlib works in ChatGPT on the web as a custom connector. Codex gets a little more, because its plugin can use hooks.
Here is the difference:

```text
            ChatGPT (web)          Codex (local)
            custom connector       plugin
FEATURES
MCP connector        [✓]                [✓]
Search & recall      [✓]                [✓]
Decision saving      [✓]*               [✓]
Session capture      [✗]                [✓]**

INTEGRATION
Skills               [✓]                [✓]
Hooks                [✗]                [✓]***

*   the model decides when, and saves whatever you ask it to
**  local Cataloging: on your machine, and only the entries it makes reach Teamlib
*** a note at session start, and local Cataloging; the hooks themselves send nothing to Teamlib
```

## What each item means

### Features

**MCP connector.** This is the link between your AI app and Teamlib's server. It uses MCP, the open standard AI apps
use to talk to tools. Signing in ties the connection to your account, so the app reaches your team's memory and nobody
else's.

**Search & recall.** Teamlib finds stored facts and decisions by meaning, not only by exact keywords, so "how do we
ship releases" can find a note that says "deploy process". Facts can also be linked to related facts, and your agent
can follow those links to see the wider picture. (Today the agent follows links when it reads a fact; search itself
ranks by meaning and keywords.)

**Decision saving.** As you talk with your agent, each decision or specific fact is stored in your team's memory. It
keeps a reference to where it came from, so it is quick to find later, and it can be linked to related information.

**Session capture.** In Codex and Claude Code, local Cataloging reads your sessions on your own machine, with your own
agent, and sends Teamlib only entries made from them (decisions, facts, open questions and a short summary of the
session, an entry whose name starts with "Session note", which goes to the library you chose for the project, if any,
otherwise to your default organization's library, and which a team can read when that library's organization is the
team's), never the conversation itself (an entry can quote a short passage, such as a line of code). Text that looks
like a key, a password, a card number, IBAN or US social security number it recognizes, or a private email address
(one on a free provider such as Gmail) is masked before anything is filed; other addresses pass the mask, and the AI is
told to keep only a customer contact's work address. This can miss some, so it is a safety net, not a guarantee.
ChatGPT on the web has no way to run it. No app sends your conversation to Teamlib: only the entries and searches your
agent makes reach it.

### Integration

**Skills.** Instruction packs that teach the agent how to use Teamlib well, such as what is worth saving and how to
search.

**Hooks.** Code the app runs automatically at every step of a session. Only Codex and Claude Code have them. Teamlib's
hooks give the agent a note at session start and run local Cataloging, which turns the conversation into entries on
the member's machine and sends only the entries.

## Add Teamlib in ChatGPT

Once Teamlib is listed in ChatGPT's plugin directory, install it from there; until then, add it as a custom connector:

1. In ChatGPT, add a custom connector (developer mode on the web) with the URL `https://api.teamlib.ai/mcp`.
2. Sign in when asked. Teamlib now works.

## Saving

ChatGPT decides on its own when to save to Teamlib. To keep something it missed, ask it, such as "save this to
Teamlib".

## Skills (optional)

Skills are extras that teach ChatGPT how to use Teamlib well. Download them from
[teamlib-skills.zip](https://github.com/Teamlib-AI/teamlib-skills/releases/download/skills/teamlib-skills.zip), which
holds one zip per skill, and upload each as is where ChatGPT adds skills.

## Coming soon

A browser extension that saves your chats in ChatGPT and other chat apps automatically.
