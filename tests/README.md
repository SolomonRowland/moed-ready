# Checks

These scripts open the app in demo mode in a headless browser and check that every page, tab, button and form works,
that totals add up, that odd input is handled, and that nothing overlaps or scrolls sideways.

Run them all from the repository root:

    npm i playwright
    bash tests/run.sh

The last line says `ALL CHECKS PASSED` or `SOME CHECKS FAILED`. Screenshots land in `tests/out/`, which is not committed.

| Script | What it checks |
| --- | --- |
| smoke, event, flows | Main screens open, an event can be made and used, public pages load |
| nav, settings, plus | Navigation, every Settings section, every Add button, at phone and desktop width |
| crawl | Every page and sub-page at four widths: overlap, cut-off text, sideways scroll, small buttons |
| numbers | Money, task and ministry totals against an independent calculation |
| input, money-input | Script text, very long words, emoji, bad amounts |
| duplicates, types, giving, policies, access | Contacts, giving records, bylaws and access levels |
| accessibility | Contrast in light and dark, names and labels, keyboard use |
| help | Help Center guides and pictures |
| back | The Back button steps out one level, and a stale save is refused |
| restore | Restore From A Backup, and what a Team login can see |
| csp | Nothing is blocked by the security policy |
