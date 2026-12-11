# Decisions

## 2026-12-11: Why this site exists

The owner asked for "the next viral website" (10 Dec). TCG Release Dates had just put 193 of 209 pages into Google in six
days with a small static build, so this site copies that build and adds the one thing none of our sites has: a reason to
share. A visitor rips a virtual box, every card carries its real price, and the end screen compares the total with the
cheapest real box, with buy links for the box and the chase cards. Each set page also answers "is the box worth it" for Google.
The owner picked it on a decision card and chose the domain ripthebox.com (US$11.90 on Vercel, auto-renew off).

- First sets: Riftbound Origins (Riot's own published rates) and Pokémon 30th Celebration (community estimate from 4,063
  streamed packs, labelled). Where a publisher leaves a rate out (Riftbound's foil-slot upgrades) we leave the upgrade out and
  say so, which makes the box value slightly low rather than invented.
- Static and cheap on purpose: the site cut on 9 Dec (Motor, SportsCardCompare, Figure) cost more than it earned.
- Reads: two weeks after launch (rips per visitor, shares, buy clickers per 100, cost). Kill if under A$10 earned in the first
  four weeks.

## 2026-12-11: public repository, first release by hand

Vercel blocks a deployment whose commit author is not a team member on a private repository, so the bot's daily
`data: daily prices [deploy]` commit was blocked. The owner made the repository public (card, 11 Dec), as TCG Release Dates
is, and asked for the first release now rather than at the next daily commit. A blocked deployment cannot be redeployed,
so this entry's merge carries the one `[deploy]` marker, on the owner's word. Nothing private lives here.
