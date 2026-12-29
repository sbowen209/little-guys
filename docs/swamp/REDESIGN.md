# Notes for the big redesign of the Swamp

Started 29 December 2026. **These are notes. Nothing here is to be built yet:** the owner is still adding to the list, and says when it starts.
Where they differ from `PLAN.md`, `START-HERE.md` or `MORNING.md`, these notes go first. Quotes are the owner's words. Everything under "Now" and "To ask" is mine.

## The main point

**The player has to see enough to understand what is happening, and to decide.**
"As a player, I can't see enough of what's happening and have enough information to know."
Test every screen against that. Well-designed pieces on the screen are welcome, as long as they give the player more insight. "There's too much over-designed nonsense right now."

## The map and choosing where to go

1. **Zoom out.** "Way too zoomed in or tunneled in." When you work out which zone to go to, the view goes out, and you see the rest of the map.
2. **The badges (affixes) of every zone are visible there.** "That's a key insight that the player needs to actually make their decisions."
   Now: one badge lies on each level, and you only learn where, and which, when you get to that level.
3. **Click a zone** to see its possible fights, its possible rolls and its possible rewards, "things like that".
   **Only levels 1 to 5.** What is in the chest at the temple stays hidden: "the end of map rewards should not be visible to me as the player right now".
   Now: nothing on the map can be clicked. All of it is in `data/swamp.js` and `data/finds.js` already.

## Rolls, and what they do to you

4. **Show each roll and what came of it.** The example: exploring a zone in the right column. You should understand that you are making a toxic or a poison roll, see what was rolled, and see whether you are affected.
   Now: a die or a coin falls, and lies there for half a second. Afterwards a line says what came of it, but not what was rolled, or what was needed.
5. **Show the options.** The example: Jinney is your support. You should see which potions there are, and which one you got at random.
   Now: you are only told the one you got.
14. **A hero's passive says clearly that it goes off, and what comes of it.** The example: Gil walks into a new zone and gets his 1 in 4 roll for a flower to bloom. "As a player, I couldn't really follow what was happening." The same for the other heroes, "things like that".
    Now: a die with four sides falls beside him as he arrives. Nothing says that it is his Cultivation, or what he needs. If it misses, there is no word about it at all. If it hits, "A flower opens where you stand", and a Treasure lies there without a word that it came from the flower.

## Less show

6. **The coin flip is "way too extra".** The die with four sides does not matter either. Find another way to show that a roll is going on.
7. **Fighters sway too much.** Little wobbles to show movement are fine. "Characters randomly swaying in fights" is too much.
8. **Combat is "way too fast".**
   Now: a round takes about 2 seconds at 1x, and goes on by itself. All times are in `ui/scenes.js`.

## The opening screen

9. **Only whoever is dead, or has cleared it already, is grey.** Everybody else has their normal art.
   Now: all but the one you picked are dark (`drawPick` in `ui/stage/stage.js`).

## Rules

10. **Shiva's passive that sends her home is a punishment**, because she is a strong unit. She goes home and keeps none of her stuff.
    Now: she may not go up without a fight won on that level. If no other zone is left there, she can only go home, and keeps everything.

15. **White Lightning is 1dX00, where X is the level.** "On level 1 he rolls a d100 against his enemy dice." So 1d100 on level 1, up to 1d500 on level 5, against the enemy's own roll, at the start of every fight of Tornado Werewolf.
    Now: it does nothing, and the game says "Not in the Swamp yet". This one stands on its own, and does not have to wait for the redesign.
    Mine, not confirmed: the level is that of the zone, not of the hero. If the lightning is higher, the enemy loses one Heart, as in the sheet's line for the Plains ("Defeat means suffering 1 dmg"). A tie does nothing.
    Measured against the usual enemies, that is a Heart gone before the fight 39% of the time on level 1, 61% on level 2, 70% on level 3, 75% on level 4 and 78% on level 5.

16. **Levels go on from where they were on Roll20**: Gil 9, Shiva 7, Crocagator and Tornado Werewolf 5, Marinska 4. That is what the game has.
17. **Each level costs more EXP than the one before.** The owner remembered 5 or 10 more. Roll20 and the sheet both say 5: 10, 15, 20 and so on up to 50. The table, and what is still open about it: `ROLL20-DIFFERENCES.md`, part 3.
    Now: 10 up to level 7, then 20, then 25 (`expFor` in `data/heroes.js`), so levels come too fast.
18. **A Catastrophe on level 5 costs you the haul.** "Catastrophe means no."
    Now: you are sent home and keep it (`finish: true` in `data/finds.js`).
    Mine, not confirmed: you are not knocked out by it, so that hero can climb in the next cycle.
19. **Six Bramble Bushes with 1d80 each, one after another, a Heart for each you lose**: right as it is.
20. **Where Roll20 and the sheet differ, Roll20 is right.** The friend changes the balance there. The owner goes through the list with the friend first: `ROLL20-DIFFERENCES.md`.

**Answered, and ready to be built on their own**, without the redesign: 15, 17 and 18.

## Supports (the game calls them allies)

11. **They do not go with you.** In the story they support the hero from the home base. So never "comes along" or "goes with": say "rolling for support", or something like it.
    Now: the question is "Who comes along?", with "Go alone" as the way out, and then "Jinney comes along." The ending says "but Angela was there". The support also walks behind the hero on the map, and stands behind them in the cave (`run.ally` in `ui/stage/stage.js`, `ui/stage/cave.js` and `ui/Flat.jsx`), which does not fit this either.
12. **The map shows who your support is**, as a piece of the screen of its own.
    Now: nothing says it but the small figure behind the hero.
13. **What each support does is easy to look up**: point at them, and read it. For those you can get, and for the one you have.
    Now: it is told once, when you choose. After that you cannot read it again.

## Later: do not set any of this up yet

- **One shared save for the owner and the friend**, as in the Squad Battler. Now: one on each device.
- **The friend as GM**, with some admin access to the game. They can write prompts and upload files, and with a button call Claude in the cloud to change or update the game. The owner has had something like it in another project.
  To think about when it starts: the page is public, so who may use that button has to be checked somewhere the visitor cannot reach, no key may be in the page, and a change should be seen by somebody before it goes live.

## To ask when the list is done

- **Rolling for support** (11): does a roll decide who supports you, or do you still choose one of three? The sheet says "selected".
- **Zones and chance** (1, 2): the sheet picks the next zone at random, unless something lets you choose. Should the player choose the zone from now on, or see the map and still be sent somewhere?
- **Badges** (2): the whole Swamp from the start, or only the level you are on and the next one?
- **Shiva** (10): does she also lose everything if she goes home while another zone on that level is still open, so by her own choice?
