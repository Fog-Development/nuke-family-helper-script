# Manual test checklist

Run through this before bumping the version and committing a release build.
Load the script via `dev.user.js` (with `npm run watch` running) or install
the built `nuke-family-helper.user.js` directly.

Run `npm test` first (see `test/README.md`): it covers the shitlist profile
section, the faction-controls buttons and hospital row colouring in light and
dark mode against captured pages, and smoke-tests every captured page. The items below are the
real-site pass; do each UI check in both Torn light and dark mode.

## Setup / token flow

- [ ] With no `apiToken` stored (`GM_setValue("apiToken", "")` +
      `GM_setValue("apiTokenFirstTime", false)` from the userscript manager
      console, or a fresh browser profile): loading a Torn page shows the
      first-run confirm. OK navigates **the same tab** to
      https://nuke.family/auth/token-generation (no popup-blocker warning);
      Cancel stays put, and the next page load falls back to the manual prompt.
- [ ] On the token-generation page, **no** first-run alert/confirm appears.
- [ ] Generating a token shows a single "token saved" alert, stores it (check
      `GM_getValue("apiToken")`), and returns you to the Torn page you started
      from.
- [ ] Visiting the token-generation page directly (not via the first-run flow)
      and generating a token saves it and says "You can now close this tab"
      without redirecting.

## Profile pages (`torn.com/profiles.php?XID=...`)

- [ ] One full-width "Nuke Family" panel appears under the user information
      and actions (above them with the "Where it goes" setting), at 976, 784
      and 386px, in both themes; two blocks sit side by side, one column on a
      phone.
- [ ] A family member's profile starts with the green "Nuke Family member"
      message (faction, position, days in faction); no friendly shitlist
      styling anywhere.
- [ ] A player with shitlist entries shows the red message and a Shitlist
      block (reason, category, updated time); with none, "Shitlist: Not
      listed" sits in the fact row with the Add button.
- [ ] The cog opens the settings; unchecking a category hides its entries and
      says how many are hidden; faction-ban categories are locked on; the
      Shitlist switch leaves only faction bans.
- [ ] "Add to shitlist" shows the warning dialogue, then the form; submitting
      with a category + reason succeeds (check the entry appears on
      nuke.family, with the correct reporter name/ID).
- [ ] Submitting with no category or empty reason shows the validation error.
- [ ] A player covered by a revive contract shows the teal message and the
      Revive contract block; Compact keeps the teal message.
- [ ] Reputation shows in the fact row (when enabled in settings); turning it
      off in settings removes it.
- [ ] With the `recruiting.predict` permission: Recruiting score ("Check
      score" draws the bars), Recruiting attempts and Staff notes blocks.
- [ ] Compact (title bar button, or the "Open the panel as" setting) shows only
      tags, no buttons or fields; Expand brings the full panel back. A
      collapsed section stays collapsed on the next profile.

## Hospital (`torn.com/hospitalview.php`)

- [ ] Rows are highlighted: teal (active contract), green (a family faction,
      unless "Tint family members" is off), red (shitlisted player/faction).
- [ ] Highlighting persists as the hospital list refreshes/paginates.

## Chain watch (`factions.php?step=your`, main tab)

The automated tests stub the nuke.family API, so every item here needs a real
(or nuke.test) chain watch for your faction.

- [ ] A watch set to 0 xanax/hr (the faction pays its own way) never mentions
      xanax or pay: the bar says "this hour needs N more watchers", slots read
      "1/2 filled", and signups past the cap are "(extra)".
- [ ] With no chain watch for the faction: a single slim "Chain Watch · No
      chain watch scheduled" line sits under the war/chain boxes and cannot be
      expanded. Reloading within 10 minutes makes no `/chain-watch` request.
- [ ] With an active or upcoming watch: the line shows its title and what
      applies to you (start time, your next slot, people checked in).
      Expanding shows the roster (now / up next / then), who is checked in,
      and the hourly slots. The expanded state survives a reload.
- [ ] Pick an hour, "Sign up", then "Leave this slot": both show up on the
      nuke.family board and the Discord board. (Leaving is sent as a POST with
      `_method=DELETE`; confirm the site accepts it.)
- [ ] "Check in" / "Check out" from the collapsed line work, and the
      attendance page on nuke.family records them.
- [ ] Stay checked in past the end of a slot you signed up for: the line turns
      amber and asks "Still watching?"; "Stay on" clears it.
- [ ] As a helper or above: the search box finds a faction member by name or
      ID and checks them in/out; scheduled-but-absent members of the running
      hour have a "check in" shortcut. As a plain member none of that shows.
- [ ] "Test DM" delivers a Discord DM (and is throttled to one a minute).
- [ ] Chain timer alert: with it set to "Any active chain" (the default), the page
      flashes (and beeps, if enabled, after you have clicked the page once)
      while an active chain's timer is below the threshold, and stops when the
      chain is hit. A chain under 25 hits never alerts. With "Only chains with a chain watch" it stays quiet unless the faction
      has a watch on nuke.family; with "Only while I'm checked in" it also needs you checked
      in. The "Test" button previews it. Flashing never blocks clicks.
- [ ] With a chain watch running, an active chain and the alert armed, but not
      checked in: the line shows a small "Not checked in" note with a "Check
      in" button, and it goes away once checked in.
- [ ] Someone who used the old "Chain watcher" script gets their alert time,
      colour, beep and wall-marking settings carried over, and a note in the
      alert settings while the old script is still installed.
- [ ] "Mark wall targets" on a territory war wall strikes through your own
      members and highlights enemies.
- [ ] Switch to another faction tab and back: the line reappears once, and it
      does not appear on other factions' pages.

## Organized crimes (`factions.php` → crimes tab, own faction)

- [ ] Recruiting: every slot of a known crime shows a "Min CPR" line under
      its header: green when your CPR meets it, red when it does not, grey on
      filled slots. Role names are not truncated any more than Torn does itself.
- [ ] Recruiting, not in a crime: one slot is tagged "Best for you" (up to two
      more "Good for you") and the bar above the list names the same slot. "Show
      me" scrolls to it.
- [ ] Join the suggested slot: straight away (and after a reload) the bar says
      "You are in <crime> as <role>, so no other slot is suggested", no slot is
      tagged and there is no crime request button, even though Torn still shows
      live Join buttons. Leave the crime: the suggestions come back at once.
- [ ] Recruiting, already in a crime: the bar says Torn is not letting you
      join and no slot is tagged. (This relies on Torn disabling every Join
      button while you are in a crime; check that is still what happens.)
- [ ] Scroll down so Torn loads more crimes: the new ones get their lines and
      the suggestion updates if one of them is better. Nothing flickers.
- [ ] Join or leave a slot, or watch someone else take the suggested one: the
      tags move without a reload.
- [ ] A crime with no role weights yet (a newly released one) still gets
      "Min CPR" lines and can be tagged; when it is the best slot the bar says
      it goes on CPR and level alone.
- [ ] First visit to Recruiting sends one `POST /oc/cpr` a few seconds in
      (network tab); reloading without your CPRs changing sends none.
- [ ] With a better slot in a crime further down than Torn has loaded, the
      bar names it and offers "Scroll down"; once it loads it is tagged, or
      the suggestion moves on if the slot was taken meanwhile.
- [ ] Planning (not staff): lines on every slot, no tags, and a bar holding only
      "OC Assistant" and "Settings". Completed: nothing odd.
- [ ] Staff (Helper and above), Recruiting and Planning: filled slots with a
      problem show a flag under the Min CPR line: red "CPR 61 < 72", amber
      "Idle 27h", blue "Level 8 member". The bar counts them.
- [ ] "Settings" (staff): under "Staff flags", unticking a kind hides it; a number in "Not productive
      after" or "Under-levelled from" changes which slots are flagged for you
      only; blank goes back to the faction's. Survives a reload.
- [ ] A normal member never sees flags; their "Settings" holds only "Show role
      weights".
- [ ] "Show role weights" starts as the faction has it (off unless changed on
      nuke.family) and says "Your faction hides/shows them by default". Ticking
      it against the faction turns "Min CPR 63" into "Min CPR 63 · 13.5%", says
      "You changed this", and survives a reload; "Use your faction's choice"
      goes back. With the faction's weights on, unticking it hides them. After
      joining another faction, that faction's setting applies again.
- [ ] At or above the faction's request level, free to join, with nothing
      decent open at your level: the bar offers "Ask staff for a level N crime".
      Clicking it posts in the faction's Discord channel and the button gives
      way to a confirmation; asking again within 30 minutes is refused with
      the site's reason. With crime requests switched off on nuke.family the
      button never appears.
- [ ] At a level productive days count from (7 and up by default), with the
      best open slot one level below you: it is tagged "Best available" with a
      blue "Below your level" line, the bar says so in red, nothing else is
      tagged, and the request button is offered.
- [ ] As a level 9 or 10 member with no level 9-10 crime that starts in time:
      a level 8 slot is "Best for you" with no "Below your level" line and no
      request button; with one that does, no level 8 is tagged. With nothing
      suitable at 8 either, the button reads "Ask staff for a level 7-8 crime".
      Staff see no under-levelled flag on a level 9/10 member in a level 8.
- [ ] With only crimes two or more levels below you open (the "too low level"
      gap on nuke.family) and crime requests available to you: no slot is
      tagged, and the bar says the open slots are below your level and offers
      the request button. With crime requests off (or you under their minimum
      level): the best of them is tagged "Best available", never "Good for you".
- [ ] With nothing open that would start you within the productive threshold:
      the best slot is tagged "Best available" (others "Also available") with
      an amber "Nh wait" line under the tag, and the bar says the start is
      later than the hours that count as productive.
- [ ] In a slot staff would flag, with over 24 hours left on the crime:
      Recruiting shows a red "You are in ... but ..." line and tags better
      slots. With under 24 hours left, or in a fine slot, it does not.
- [ ] Change a minimum on nuke.family (Organized Crimes → OC Assistant): within
      about five minutes and a page reload the line shows the new number.
- [ ] On nuke.family (Organized Crimes → OC Assistant → "What members see in
      the script"), within a few minutes of saving:
  - "Use the OC Assistant" off: no tags, no crime request button, and a bar
        with only "Settings"; roles show nothing unless weights are on (then a
        grey "Weight N%" line). Staff still get their flags and settings.
  - "Suggest slots to join" off: no "Best for you" tags and no "Best slot
        for you" line; minimums stay, and the crime request button is still
        offered when nothing decent is open.
  - "Warn members when their slot is a poor fit" off: in a slot staff would
        flag, the bar only says Torn is not letting you join.
  - Suggestions and warnings both off, then "Show the minimum CPR on each
        role" off: no "Min CPR" lines, and "Weight N%" lines only with weights
        on. The site does not let that switch go off while either of the other
        two is on.
  - "Show each role's weight" on: members who never changed their own
        setting see "Min CPR 63 · 13.5%"; members who did keep their choice.
- [ ] "Productive days count from level" set to 7: in a crime below level 7
      nobody gets the "Idle Nh" staff flag, your own slot is not called
      unproductive, and a suggested slot there says nothing about when
      planning would start (it points at the crime closest to full). Level 7
      and above behave as before. Set to "Never": the same at every level.
- [ ] Another faction's crimes tab is untouched.

## Ranked war board (`factions.php?step=your#/war/rank`, during a ranked war; also other factions' war pages)

Needs a ranked war on (or matched to start within a day) and nuke.family
having synced it (every 15 minutes). The automated tests build the member lists
from a capture of a real war, but only this pass sees Torn redraw them live.
Switch off "Torn War Stuff Enhanced" first: it sorts the same lists and the
two would keep undoing each other.

- [ ] A "War board" bar appears above the war list, reading "Live" within a
      few seconds; it appears on no other faction tab and on no other war type.
- [ ] Members in hospital show a countdown in place of "Hospital"; it ticks
      every second and matches their profile. Travellers show where they are
      ("MX") or which way they are flying ("► JP", "◄ SA").
- [ ] With "Hospital" selected both lists read: okay first, then hospital by
      time left, then travellers. A stay under five minutes is tinted green.
- [ ] With "Hospital" selected, the "then" select reorders the okay members:
      lowest or highest stats, highest or lowest score (the Score column), or
      latest out of hospital. Hospital rows stay in order of time left. The
      choice survives a reload, and the select is absent for the other sorts.
- [ ] Hospitalise or revive someone: their row moves within a second or two,
      and a revived member is tinted orange at the top for ten seconds.
- [ ] With BSP or FF Scouter installed: "Stats ▲" / "Stats ▼" sort by the
      estimates that script shows, no extra badge is drawn over them, and a few
      seconds after the list fills in one `POST /war/estimates` per script goes
      out (Network tab). Reload: nothing is sent again.
- [ ] With both installed, "Estimates" in the bar chooses which one sorts.
- [ ] In a browser with neither installed, after the step above: opponents show
      a small estimate badge beside their name, the stat sorts work, and "Show
      stats" hides the badges. Before anyone has passed estimates on, the stat
      controls are absent.
- [ ] While FF Scouter's own filter or sort is active on a list, ours leaves
      that list's order alone.
- [ ] "Torn's order" stops the sorting (Torn's column headers work again) and
      keeps the countdowns. The choice survives a reload.
- [ ] The stat estimate does not cover the name or the attack link, on desktop
      and in TornPDA.
- [ ] Leave the war view (another tab, or back to the war list): the bar and
      every label go. Network tab: `/war/board` is asked about every five
      seconds while the view is open and visible, never otherwise.
- [ ] With no war on, the bar says so and `/war/board` is asked once.
- [ ] Another faction's war page (`factions.php?step=profile&ID=…#/war/rank`,
      a faction in a ranked war that is not yours): the same bar, countdowns
      and sorting within a few seconds, and `/war/board?faction_id=…` in the
      Network tab. On the page of a faction with no ranked war the bar says so.
      Going from one faction's war to another's shows the new war's statuses,
      never the old one's.

## Faction controls (`factions.php` → controls tab)

- [ ] "Change Nuke Family Key", "Check NFH Updates" and "NFH Debug Info"
      buttons appear.
- [ ] "NFH Debug Info" opens a box with a report (script version, whether the
      key is accepted, role, permissions, what the site answers for the OC
      config and board, what is cached). "Copy report" puts it on the
      clipboard. The key itself is nowhere in it.
- [ ] "Send to developer" answers with a six character reference and a "Copy
      reference" button; the report then shows on nuke.family under Admin →
      Helper Script Debug Reports. Try it with a wrong key set too (and in
      TornPDA): it must still send.
- [ ] **Tab navigation:** browse to a different faction section (e.g. armoury)
      and back to controls — the buttons reappear **without a full page
      reload**, and are not duplicated. Repeat a few times.
- [ ] "Change Nuke Family Key" prompts and stores a new key; a too-short key is
      rejected. Cancelling makes no changes and shows no alert.
- [ ] "Check NFH Updates" refetches every cache (watch the network tab for
      `/shit-lists`, `/shit-list-categories`, `/contracts/get_contracts`,
      `/user/get-own-roles`, `/user/get-own-permissions`), then reports either
      "no updates" or the update prompt. The button is disabled and reads
      "Refreshing…" while it works.
- [ ] After a force refresh, a shitlist change made on nuke.family shows up on
      a profile page without waiting for the normal cache interval.

### Members (kick risk)

- [ ] A member who hasn't been online for 3+ days has a "Nd off" chip next to
      their kick risk badge (amber from 7 days). Clicking it opens the panel.
- [ ] The panel shows "Leave risk N%" (with "↑/↓ N since last week" when
      there was a run before), "Last online …" (hover for the time in TCT) and
      the model's reasons: "Kick risk raised by: …", "Leave risk raised by: …".

## Recruiting scores (needs `recruiting.predict`, Helper and up)

- [ ] Controls → Applications: each applicant gets a badge "72 KS84 A71 R45
      C20" (composite, then kick safety highlighted, then the other
      sub-scores) in one `POST /candidate-score/applicants`. Clicking it opens
      the reasons (▲/▼ per sub-score); ✕ closes it.
- [ ] An application nuke.family hasn't scored shows "Score"; one it hasn't
      picked up yet (just applied) shows "Check score". Each click logs one
      check (Admin → Recruiting checks) and turns into a badge.
- [ ] The Hall of Fame (`page.php?sid=hof`, a player list), the player search
      results, another faction's profile and people abroad show a "Recruiting
      scores" bar above the list with "Score this page (N)". **Nothing is
      requested before you press it.** Badges (composite and kick safety) then
      appear a few at a time; the bar counts "Scoring N of M…" and ends
      "Scored M players". Recruit Citizens has no bar.
- [ ] Turn to the next page of the list: the bar offers "Score N more"; players
      already scored keep their badge.
- [ ] Switch to another tab while it scores: polling stops (no
      `/candidate-score/bulk/…` requests) and picks up again when you come back.
- [ ] Hall of Fame faction lists (Faction rank/respect/chains) should show no
      bar (they list no players); note it if one appears.
- [ ] Another faction's profile: only the member table gets badges (not the
      leaders or links in its description).
- [ ] Bulk lookups never show in Admin → Recruiting checks (they're kept apart
      so the weekly snapshots don't sample them).
- [ ] TornPDA / phone width: badges show only the composite and kick safety;
      on Applications the badge is a line under each applicant's row.

## General

- [ ] No errors in the browser console on profiles, hospital, and faction
      pages (warnings from Torn's own code excluded).
- [ ] Light and dark Torn themes both render the sections legibly.
- [ ] (If available) TornPDA: script loads and the profile shitlist section
      renders.

## TornPDA storage

Needs a TornPDA version with `PDA_storage` (script storage). Cannot be checked
outside the app.

- [ ] Existing install, already connected: after updating, everything still
      works with no prompt. "NFH Debug Info" shows `storage.backend:
      "pda_storage"`, `apiToken` under `storage.migrated` the first time only,
      and `script.torn_pda: true`. The script shows a storage badge in
      TornPDA's script list.
- [ ] Change a setting (a ranked war sort, a hidden shitlist category), reload:
      it is kept.
- [ ] Clear the browser cache in TornPDA, reload Torn: no key prompt, features
      still load, and the report lists `apiToken` under `storage.restored`.
- [ ] Fresh install through the nuke.family token page: on returning to Torn
      the key is there (this only works if the app gives the script the same
      store on nuke.family as on Torn, which is not known).
- [ ] Rename-proofing: note what the store is keyed on (name, URL?) before
      ever renaming the script.

## Connecting to nuke.family

Do each of these in a desktop browser and in TornPDA. To start from scratch,
delete the script's stored `apiToken` (userscript manager storage; in TornPDA,
the script's storage in DevTools).

- [ ] Already connected (the normal case after updating): no bar, no dialog,
      everything loads as before.
- [ ] No key: no dialog on page load. A bar at the top says the script is not
      connected, and the OC, chain watch, war and profile areas each carry a
      one-line note.
- [ ] Connect, logged in to nuke.family: a tab opens on the connect page naming
      you; Approve; back on Torn the bar says connected and the page reloads
      with everything working. Nothing was copied or pasted.
- [ ] Connect, logged out, with a Torn API key only: the page takes the key,
      says connected, and Torn picks it up. On nuke.family there is now an
      account with no email (visible in the roles admin as "script only").
- [ ] That script-only member registers on nuke.family with an email and
      password: same account, the script stays connected, and they can log in.
- [ ] TornPDA: "Open nuke.family" works whether the app opens it in a new tab
      or in the same view; coming back to Torn (even to a reloaded page)
      finishes the connection.
- [ ] A popup blocker set to strict: the bar still shows "Open nuke.family".
- [ ] Delete the key's token on nuke.family (user settings), reload Torn: the
      bar says the script was disconnected and offers Reconnect.
- [ ] "Enter a key instead" with a Torn key: refused with an explanation. With
      a made-up 50 character key: refused. With a real nuke.family key: saved.
- [ ] Offline (or nuke.family blocked): the bar says it cannot reach
      nuke.family and does not offer Connect.
