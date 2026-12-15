---
name: status
description: Show whether Teamlib is connected and where new entries go. Use when the member asks for Teamlib's status or whether it works.
---

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Every Teamlib tool named here is in your tool list under its own name: call it directly, as any other tool. If one is missing while other Teamlib tools are there, this Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at the install guide (INSTALL.md of Teamlib-AI/teamlib-skills). Say which organization is the default: new entries
   go to its default library.
2. **Saving.** This app saves to Teamlib when the agent sees something worth keeping, or when the member asks. End
   the report with one short line: the Teamlib browser extension, coming soon, will save on its own.

Never print a token, a cookie or a sign-in link that carries one.
