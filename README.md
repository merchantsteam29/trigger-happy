# Trigger Happy

(Formerly Gun Game 3D.) A browser-based 3D multiplayer shooter (Three.js + WebRTC) to play with friends, with bots.

**Play:** https://merchantsteam29.github.io/trigger-happy/

## How to play

On PC the tabs run along the top: **Play · Loadout · Locker Room · Shop · Missions · Leaderboard · Friends** (and the Mod
Panel for staff), with Practice 🎯, the Map editor 🛠 and Settings ⚙ as icons on the right. On phones the same tabs sit
in one slim bar along the bottom (short names: Locker, Leaders), with Practice, the Map editor and Settings as icons at its end.

**Play** opens with two big buttons, **Quick Play** and **Ranked**, the servers list under them, your level, daily
reward and challenges on the right, and Play Hour, Game Night, the featured mode, the mode of the week and your match
history along the bottom. **Locker Room** has your character in 3D on the left and your items on the right, with the
categories along the bottom. The **Shop** shows you in 3D trying on what you pick. Weapon wraps are picked in the Locker
Room (not in Loadout). **Friends** lists your friends and challenges first, then your clan, inviting friends and linking
devices.

Everything starts in the **Play** tab:

- **Join with code:** type a friend's 5-letter code (from their pause menu or invite link). Works for private servers too.
- **Find servers:** a live list of public servers (name, mode, map, players, region). Tap **Join** on any open one.
  Filter by region, mode, ping, **With friends** (servers your online friends are in, with their names) or **Not full**.
  **📶 Check ping** measures your real ping to each host (a quick connection that doesn't take a slot).
- **Create server:** pick a name, **Public** (listed in Find Servers) or **Private** (hidden, code / invite link only),
  max players (2–12), fill with bots (bots leave as real players join), bot difficulty (Auto, Easy, Normal, Hard, Expert or Nightmare), weather, a region tag, map rotation, the game mode and
  the starting map. The host can switch public/private any time from the Host panel.

The creator's browser is the host: if they leave, the server closes.

**End of match:** first the **MVP card** shows the best player of the match: kills, deaths, K/D, score, headshots and
best streak, on their banner. Then (with map rotation on) everyone **votes for the next map** out of 3 random ones.
Above the vote, **Your match** sums up your game: kills, damage dealt, accuracy (shots that hit someone) and headshot
kills, plus your top guns with kills, damage and hit rate for each.
- **Voting:** click a card, press 1 / 2 / 3, or use X / Y / B on a controller. One vote each, and it's final.
- **Counts:** they update live for everyone.
- **Winner:** most votes wins, and ties are settled at random.

With rotation off, the same map comes back.

**🎯 Practice Range** (main menu): solo and offline, on its own range map.
- **Targets:** standing targets at 4, 10, 20, 30, 50 and 75 m, plus moving ones at 15, 25 and 40 m. Stripes on the
  floor mark every 10 m.
- **Damage numbers:** they pop up on every hit, gold for headshots.
- **Weapons:** the pause menu (Esc) lists every weapon, and picking one equips it straight away.
- **Rules:** an infinite-ammo toggle, no timer and no score limit. Practice kills don't count for missions.
- **Training courses** (pause menu): each starts on the firing line after 3, 2, 1. Your best in each goes on the
  **Training** leaderboard.
  - **🎯 Gridshot:** 60 seconds of orange targets, 4 at a time. Score: hits (with your accuracy).
  - **⚡ Flick:** 30 seconds, one small target at a time, always away from your crosshair, gone after 1.6 s. Score: hits.
  - **🔴 Tracking:** 30 seconds keeping your crosshair on a weaving target (it turns green). Score: % of the time on it.
  - **⏱ Speed run:** 20 targets downrange; clear them all as fast as you can (90 s limit). Score: your time.
  - **🏃 Movement:** run, jump and slide through 10 rings in order (the gold one is next; four are up on crates). Score: your time.

The server list uses a free public relay (no account needed), so public server names are visible to anyone.
If the relay is down you can still create servers and join with codes.

## Tutorial

New players see **New here? Take the 1-minute tutorial** on the Servers screen. It runs in the Practice Range and walks
through looking, moving, sprinting, jumping, crouching, shooting, aiming down sights, reloading, switching weapons,
quick melee and grenades (with the right buttons for keyboard, controller or touch), then pays 🪙 150 and offers a
real match. Replay it any time from **Keyboard & mouse → Play the tutorial** in the menu.

## Game modes

| Mode | Rules |
|---|---|
| Free For All | First to 25 kills |
| Team Deathmatch | Red vs Blue, first team to 50 kills |
| Gun Game | Each kill moves you to the next of 13 weapons; finish with a knife kill. Melee kills demote the victim |
| King of the Hill | Stand in the zone alone to score points; it moves every minute. First to 90 |
| Infection | After 10s one player becomes a zombie; anyone killed joins them. Survive the 4 minutes |
| Hardpoint | Red vs Blue over a moving zone; your team scores while it's the only team inside. First to 150 |
| Juggernaut | First kill makes you the Juggernaut (4x health, minigun). Kill it to take over. Only Juggernaut kills and Juggernaut takedowns score. First to 15 |
| Last Man Standing | 3 lives each (the score limit), no respawns once you're out. Last player with lives wins |
| Instagib | Every hit kills, with your own loadout. First to 25 |
| Blade Party | Katana, axe, knife and throwing knives; faster movement and higher jumps. First to 20 |
| Boom Town | Rocket launcher, grenade launcher, bat and stickies. First to 25 |
| Roulette | A random loadout every time you spawn. First to 25 |
| Vampire | No health regen; damage you deal heals you and kills heal more. First to 25 |
| Kill Confirmed | Red vs Blue. Kills drop dog tags: grab enemy tags to score, your team's to deny. First team to 40 |
| One in the Chamber | Revolver with one bullet that kills in one hit, no reloading; each kill gives a bullet back. First to 20 |
| Weapon Rotation | Everyone has the same random weapon, changing every 40 seconds. First to 25 |
| Core Rush | Red vs Blue. Grab the core from the middle of the map and carry it into the enemy base to score. Drop it if you die: it goes back to the middle after 15s. First to 5 |
| Capture the Flag | Red vs Blue. Grab the enemy flag and bring it to your base while your own flag is home. Dropped flags return after 20s, or touch your own to return it. First to 3 captures |
| Bounty Hunter | The leader carries a bounty (gold). Killing them is worth 3 points, anyone else 1. First to 30 |
| Domination | Red vs Blue over three zones A, B, C. Stand in a zone with only your team to capture it; each zone you own scores a point per second. First to 200 |
| Zombie Survival | Co-op against waves of zombies that get bigger, tougher and faster; runners from wave 3 and a Brute every 5th wave. Downed players come back when the wave is cleared; the last few zombies show on the minimap. Survive as many waves as you can |
| Snowball Fight | Red vs Blue with nothing but snowballs: lob them (they drop over distance), three hits knock someone out (headshots hit harder), and you scoop a new one in under half a second. First team to 40 |
| Search & Destroy | Red vs Blue rounds with one life each; sides swap every round. One attacker carries the bomb: hold **E** for 3 s inside site **A** (the middle) or **B** (deep in the defenders' half) to plant it. Defenders then have 35 s to defuse it (hold E at the bomb for 5 s). A round ends when a team is wiped out, the bomb goes off, it's defused, or the attackers run out of time (90 s). First to 4 rounds |
| Duel | 1v1, first to 5. Every kill ends the round: after 2.5 s you both respawn far apart with the same new random loadout (primary, secondary, knife and a utility). Bot fill gives you one opponent. With more players it's everyone vs everyone with one shared loadout |
| Prop Hunt | Props hide as a crate, barrel, box, traffic cone or tires (R switches; you see yourself in third person and can't shoot). Hunters are blind for the first 25 s, then search; every shot that hits nothing costs a hunter 3 health. Found props join the hunters. Props score for every 20 s hidden and win if any survive the 5 minutes |
| Lights Out | Horror Infection: night, thick fog, rain and lightning. Survivors carry flashlights and hear a heartbeat when a zombie is close; zombies have glowing eyes, no name tags and see a little better in the dark. Survive until time runs out |

**Game Night only:** **Battle Royale** (one life, everyone starts with a pistol, loot guns, health and ammo around the
map, and stay inside the closing purple storm; last one standing wins) and the **Tournament** (knockout free-for-all
rounds, then a 1v1 final). See [Game Night](#quick-play--game-night).

**🎮 Play Hour:** the daily Game Night shows up big on the Play screen from 3 hours before, so everyone knows when to
hop on together. Your first Game Night match each day pays **🪙 200**.

**♛ GIGACHAD is playing:** when the owner presses **📣 Call everyone** in their pause menu, every player gets a pop-up and a
**Join** card on the Play screen for up to 2 hours (until the owner leaves that match). The owner also gets a message with
the join link to send to their players.

**👋 Welcome back:** away for 3 days or more? You get a gift when you come back (🪙 300, 600 after a week, 1,000 after two)
and a look at what's new since you last played.

**📌 Message of the day:** the owner can pin a message on top of the Play screen (✕ hides it until a new one).

**🎉 Events:** sometimes the owner runs an event (like a Double Token Weekend, or a featured map or mode). It shows as a
row on the Play screen with a **Play** button, and while it runs, everything you earn gives extra tokens.

**🎪 Mode of the week:** every Monday a new mix of a mode and silly rules, the same for everyone (Moon Snipers, Knife
Frenzy, Tank Rockets, Pistol Panic, One-Shot Gun Game, Chaos CTF, Headshot Hill, Moon Zombies). **Play** on the home
screen joins or starts a server playing it. Finish 3 matches of it in a week for 🪙 150.

## Emotes

Press **B** (rebindable) in a match, then **1–5** (or click) to **wave 👋**, **dance 💃**, **salute 🫡**, **laugh 😂** or **flex 💪**.
Everyone else sees your character do it, with the emoji over your head. One every 3 seconds.

## Pings (team modes)

In team modes, press **Z** (rebindable), **D-pad up** on a controller, or the **📍** button on touch to ping. Aiming at
an enemy marks them (the mark follows them for 5 s); otherwise it marks the spot you're looking at (7 s). Only your
team sees it, with the distance. One ping every 2.5 s (at most 4 in 15 s).

## Map pickups

In Free For All, Team Deathmatch, King of the Hill, Capture the Flag, Core Rush, Domination, Hardpoint, Kill Confirmed, Bounty
Hunter, Last Man Standing and Zombie Survival, every map has **health packs** (+50 health, back after 20 s), **ammo crates** (full mags
and grenades, back after 25 s) and a **power weapon** in the middle that appears 30 s into the match and 90 s after
someone takes it; everyone is told who has it. Power weapons are gold, pickup-only and far stronger than any loadout
gun: the **Gatling Cannon**, **Rail Cannon** (one shot kills), **Hellfire Launcher** (fast, big rockets) and
**Thunder Shotgun** (full-auto). They can't be reloaded or refilled: when the ammo runs out you get your own gun back,
and you lose them when you die. The host can turn pickups off in the host panel.

**Barrels and crates:** every match (not the Practice Range) has 5 red **explosive barrels** and 5 wooden **crates** on
open ground. Shoot or blast a crate and it breaks. A barrel explodes: up to 110 damage within 5 m with knockback, and it
sets off barrels and crates nearby. You get the kill, you take half damage from your own barrel, and teammates are
safe. They block shots behind them but you can walk through them.

**Breakable walls:** on maps with buildings (Desert Town, Snow Outpost, Harbor Docks, Military Compound, Castle, Shopping Mall, Arctic Base,
Neon Streets and Haunted Manor), windows have **glass** and some doorways are boarded up with wooden planks. You can see
through glass, but it stops bullets and players until one shot shatters it. Boards take about 10 rifle shots or a
grenade or rocket. Both open a new path or sight line. Bots see through glass, and barge or shoot their way through.
Every board is back at the start of the next match. The host can turn them off (Host panel → **Breakable walls**).

## Host panel

The lobby creator gets a **Host panel** button in the pause menu (Esc):

- Change mode / map and restart, toggle map rotation
- Rules: score limit, time limit, health, respawn delay, infinite ammo, headshots only, friendly fire, map pickups,
  breakable walls, spectators, one shot kills, and **weapons** (any, snipers / shotguns / rifles / pistols / melee / explosives only, or a random
  loadout every life), and **weather**: random each match (the default), clear, rain, fog or a thunderstorm. Rain
  stops under a roof; storms darken the map and flash lightning with thunder. Settings → **Weather effects** turns off
  the rain and lightning flashes on your device (the fog and darker light stay, so it's still fair), and the **day /
  night cycle**: on outdoor maps the sun sets and rises during a match (day, an orange sunset, a dark blue night and
  sunrise, about 8 minutes in all, the same for everyone). Indoor and night maps stay as they are
- **Rule presets:** Snipers only, One shot one kill, Moon knife fight, Shotgun madness, Pistol duel, Boom boom, Moon
  gravity, Speed demons, Tanks, Headhunters and Chaos. **Save current…** keeps your own, **Copy share code** gives a
  code (R-…) anyone can paste with **Use a code…**. Presets can also be picked when creating a server, and the
  server list shows them.
- Physics: game speed, move speed, jump height, gravity
- **🏆 Start a bracket tournament:** a single-elimination 1v1 bracket for everyone in the server (up to 8, bots count;
  random seeds, byes when there are fewer). Each match is a Duel, first to 3, and only the two fighters play: everyone
  else watches, with the bracket on screen. The final crowns the champion, then the server goes back to its mode.
- Bots: add, fill to 8, change difficulty (one bot, or all of them with the difficulty picker), remove. Presets go up to
  **Expert** and **Nightmare** (near-instant reactions, aims for the head). **Auto** (the default)
  gets better when players are beating the bots and eases off when the bots are winning, up to an expert level.
  Bots back off to cover when hurt, grab health, check corners, crouch in long fights and stick with their team.
  From Normal up they also lob frags where you just ducked out of sight (2 per life), go for high ground (snipers
  most of all), ride ziplines, and use a grappling hook to pull themselves up walls on the way.
- Players: kick, swap teams

## Maps

| Map | Style |
|---|---|
| Warehouse | Indoor, two mezzanines, containers and crates |
| Container Yard | Outdoor, stacked containers, central towers joined by a bridge |
| Desert Town | Adobe buildings you can enter, rooftops, market stalls |
| Neon Pit | Small night arena with a central platform and jump pads |
| Snow Outpost | Snowy base with a climbable bunker, watchtowers, huts and sandbags |
| Harbor Docks | Two quays split by a wadeable water channel, bridges, boats, brick sheds with roof access, a gantry crane |
| Colosseum | Sand arena with raised stands all round, a central dais, obelisks and broken walls |
| Military Compound | Walled base: rooms off a central yard, doorways, a catwalk, sandbags and crates |
| Rooftops | Night city: climb fire escapes and cross plank bridges between rooftops around a central tower |
| Space Station | Four-way sci-fi deck around a glowing reactor with a raised ring walkway and corner rooms |
| Canyon | Two mesas facing each other across a canyon floor, joined by a rope bridge |
| Construction Site | Three-storey concrete frame with stairs and an open atrium, containers, pipes and a tower crane |
| Castle | Walled courtyard with four gates, a central keep with a rooftop, rampart walkways and corner towers |
| Airplane Hangar | A parked plane inside a big open hangar, side catwalks, and tarmac with fuel trucks out both doors |
| Shopping Mall | Two floors of shops around an atrium with a fountain, escalators and a skylight |
| Jungle Temple | A stepped pyramid with a shrine on top and stairs on every side, a pillared plaza and mossy corner ruins |
| Oil Rig | Offshore platform: drilling derrick in the middle, two raised decks (one with a helipad), containers and pipes |
| Subway | Two platforms either side of a sunken track with parked trains, a footbridge over the tracks and steps down at the ends |
| Sky Islands | Floating grass islands joined by bridges, high corner islands, and jump pads up to a perch over the middle. Fall off and you die |
| Arctic Base | Big snowy research base: labs and barracks with roof access, a radar tower, fuel tanks and a frozen lake |
| Neon Streets | Night city blocks with shops you can walk through, alleys, parked cars and a raised highway down the middle |
| Haunted Manor | A dark manor at night: three rooms inside, outside stairs up to a roof terrace with an attic tower, graveyards with a crypt on both sides, hedges, a pumpkin patch and dead trees |
| Skyline | Sunset city: a tall tower, a brick block and apartments with stairs up the outside, a climbable kiosk in the plaza, and **ziplines** between the roofs |
| Foundry | Industrial yard: **elevators** up to two high decks (or take the stairs), and **moving bridges** that shuttle out to a tower in the middle, the only way onto its top. Stand on a platform and it carries you |
| Carrier | An aircraft carrier at sea: parked jets on the flight deck, a sniper perch on the tower, and a **hangar deck** below, reached by the deck **elevator** or two stairwells. The bow and stern have no rails: fall off and you're out |
| Farmstead | Sunny farm: a big barn with hay lofts at both ends, silos, farmhouses with boarded windows, sheds and a cornfield to sneak through |

**Ziplines** (Skyline): stand under a cable (or by its post) and press **E** to grab it. You ride the way you're facing;
jump to let go, or ride to the end.

## Loadout

**Presets** (top of Loadout and the pause menu's loadout): 6 ready-made ones (Rifleman, Rusher, Sniper, Heavy,
Shotgunner, Fun) plus 3 custom slots. **💾** saves your current weapons with each gun's attachments and wrap, **✎**
renames it, and one click switches back. **🔗 Share code** copies your loadout (with attachments and wraps) as a code
starting with `L-`; a friend pastes it with **📥 Use code**.

Pick one per slot in the menu or pause menu (applies on next spawn). Weapons are grouped by class and each shows how
many shots it takes to kill and how fast; hover (or focus with a controller) to see exact damage, headshot damage,
fire rate, reload and damage drop-off.

**Balance:** every gun is tuned around time-to-kill at 100 health. Rifles kill in about 0.38–0.48s and keep most of
their damage at range; SMGs are faster up close (~0.33s) but fall off with distance; pistols sit a little slower
(~0.45–0.5s) with short drop-off; snipers and slugs reward headshots; shotguns one-shot only up close. Melee weapons
trade swing speed for reach and movement speed, and only the Sledgehammer one-shots from the front.

### Attachments

Every gun has an **Attachments** panel on its card in Loadout (hover an option to preview its stats):

| Slot | Options |
|---|---|
| Optic | Iron sights (fastest to aim) · Red dot · Holographic (steadier) · 2.5× scope (magnified, slower to aim) · 6× sniper scope (snipers / DMR / energy weapons) |
| Muzzle | Standard · Suppressor (quiet, no muzzle flash for others, damage drops off a bit sooner) · Compensator (30% less recoil) |
| Magazine | Standard · Extended (+50% ammo, slower reload, slightly slower movement) · Fast mag (25% faster reload) |
| Underbarrel | None · Vertical grip (less recoil, steadier on the move) · Laser (tighter hip-fire) |
| Camo | (also in **Locker Room → Customize → Weapon wraps**, with a 3D preview, "apply to all guns", and premium wraps for tokens: Carbon Fiber, Zebra, Toxic, Glacier, Lava, Galaxy, Chrome, Diamond) Default · Crimson · Cobalt · Blackout · Arctic · Gold · Digital · Urban Digital · Desert · Tiger · Neon. Looks only: camos never change stats, and other players see yours. Saved per gun. |

Which options a gun takes depends on its type (pistols can't take scopes, break-action shotguns have no muzzle
slot, and so on). Attachments show on the gun model, and other players see yours too.

| Slot | Options |
|---|---|
| Primary | Assault Rifle, Carbine, Battle Rifle, Burst Rifle, SMG, PDW, Vector, LMG, Minigun, DMR, Lever-Action Rifle (2 body shots or 1 headshot), Sniper Rifle, Heavy Sniper Rifle, Railgun, Shotgun, Auto Shotgun, Slug Shotgun, Double Barrel, Grenade Launcher, Rocket Launcher, Crossbow, Harpoon Gun, Flamethrower (short-range stream of fire, no headshot bonus) |
| Secondary | Pistol, Burst Pistol, Hand Cannon, Revolver, Auto Revolver, Machine Pistol, Micro SMG, Sawed-Off, Flare Gun, Nailgun (rapid-fire nails that stick), Ricochet Disc (saw discs that bounce off walls twice) |
| Melee | Combat Knife, Katana, Baseball Bat (knockback), Fire Axe, Sledgehammer (one-shot, knockback), Frying Pan (two hits, *clang*) — backstabs one-shot |
| Utility | Frag, Sticky, Throwing Knives, Smoke, Flashbang, Vortex (pulls players in), Grappling Hook (pulls you to walls and ledges) |

## Party chat

Press **Enter** (PC) or tap **💬** (phones/tablets) to type to everyone in the lobby. The chat box is always open on
the pause screen. Messages fade after a few seconds; turn chat off in Settings → HUD & Audio.

## Aim assist (controllers, phones & tablets)

With a controller or on a touch screen, aim slows down while your crosshair is on an enemy, gently tracks them while
you shoot or aim down sights, and snaps a little toward a nearby enemy when you start aiming. Toggle it or set its
strength in Settings → Controller (or Controls on touch devices).

## Controller

Plug in or pair any standard controller (Xbox, PlayStation, Switch Pro, most Bluetooth pads) and press a button — the
game switches to controller mode (touching the mouse or keyboard switches back).

| Input (default) | Action |
|---|---|
| Left stick / right stick | Move / look |
| RT / LT | Fire / aim down sights |
| A / B | Jump / crouch (slide while sprinting) |
| X / Y | Reload / switch weapon |
| RB / LB | Grenade / quick melee |
| L3 / R3 | Sprint / push to talk (voice chat) |
| D-pad ◀ ▶ / ▲ / ▼ | Previous–next weapon / ping in team modes (melee weapon otherwise) / inspect |
| View / Menu | Scoreboard / pause |

**Change any button** in **Settings → Controller → Button layout**: pick an action, press the button you want, and two
actions swap if it was taken (Menu always pauses). When you're out or spectating, **LB / RB** switch who you watch;
any button skips the kill cam. PlayStation controllers show ✕ ○ □ △ / L1 / R1 names.

Every menu works with the controller too: D-pad or left stick moves, **A** selects, **B** goes back, **LB/RB** switch
menu sections or settings tabs, **LT/RT** switch loadout slots, the right stick scrolls, and left/right changes sliders.
Settings → Controller has look sensitivity, invert, dead zone, aim assist, crouch toggle, auto-sprint and vibration.

The Grenade Launcher one-shots on a direct hit but slows you down while it's out.

## Controls

WASD move · Mouse aim · LMB fire · RMB aim/scope · Space jump · Shift sprint · Ctrl/C crouch ·
R reload · 1–4 / wheel switch · Q last weapon · G quick grenade · F quick melee · T inspect · Z ping (team modes) ·
X spray · V push to talk · Tab scoreboard · Esc pause/loadout

**Movement:** crouch while sprinting to **slide** (a burst of speed you can jump out of). You stay on the ground
walking down stairs, can still jump for a moment after running off a ledge, a jump pressed just before landing
still counts, and you hop onto edges you only just clip when jumping.
- **Mantle:** jump at a ledge up to about 2 m high and keep moving forward to climb onto it.
- **Grappling hook** (utility): aim at a wall or ledge within 38 m and throw it (G, or slot 4 and fire) to get pulled
  there. Jump to let go early. 3 charges, one comes back every 6 s; a miss doesn't use one. Others see your rope.
- **Wall-run:** sprint-jump along a wall beside you to run on it for up to 1.2 s (your view tilts). Jump to kick off
  the wall. Land before running on the same wall again.

**Damage drop-off:** every gun loses some damage at long range (the loadout card shows where). The Sniper Rifle still
kills with a headshot and the Heavy Sniper Rifle with a body shot at any range.

**Kill cam:** when another player kills you, the last few seconds replay from their eyes, with you falling at the
moment of the kill. Any key, tap or controller button skips it; turn it off in Settings.

**Headshots:** the head hitbox follows the player model (crouching, leaning, looking up/down). Headshots get a gold
hitmarker and a "tink"; headshot kills show **HEADSHOT** (with a streak count), knock the victim's hat off, and are
marked in the kill feed and on the victim's death screen.

Switching holsters your current weapon before drawing the next (heavier weapons take longer). Quick melee (F) swings
immediately and then puts your previous weapon back in your hands. When you throw your last grenade you go back to
the weapon you had out before.

## Costumes

A **costume** changes your whole look, not just a hat: same size and the same hitbox, so it's fair. It replaces your hat,
hair, face and back items (your banner, kill effect, name tag and charm stay), and your color (your team color in team
modes) always shows on it somewhere. Pick one in **Locker Room → Costumes**, or try them on in the **Shop** (Costumes).

- **In the shop:** Skeleton (glows a little in the dark), Cyber Samurai, Astronaut Cat, Party Llama, Junk Robot, Lava
  Golem, Ice Golem, Banana, Ninja, Mummy, Deep Sea Diver, Dino, Shark, Astronaut, Chicken (flaps its wings when you
  emote), Toaster Bot (toast pops up when you emote) and Ice Cream Cone (🪙 800 to 1,200). Friends can gift these.
- **Giveaways only:** Impostor, Bug Knight, Cube Hero, Blood Machine, Hellwalker, Spartan, Freddy Bear, Bounty Hunter
  Creeper Suit, Vault Kid, Hooded Assassin, Grin Skeleton, Block Steve, Pink Puffball and Jelly Bean Racer can't be bought:
  only the owner hands them out.
- **Styles** (shop): another look for a costume: Gold Skeleton, Neon Ninja, Shadow Samurai and Dark Astronaut.
- **Ranked armor:** Contender, Veteran, Elite, Master and Legend Armor, each yours once your best rating reaches that
  division. The higher the division, the fancier it is.
- Zombies, the Juggernaut and the bounty target keep their own look, and Prop Hunt props are still props.
  **Settings → Show other players' costumes** turns them off for you.

## Gun skins

A **gun skin** changes a weapon's whole model, not just its colors. Damage, speed and accuracy never change. Pick them in
**Locker Room → Gun skins** (a turning 3D preview) or the **Shop** (Gun skins); one skin per weapon, and **Back to the
normal** takes it off. Everyone sees your skins, in first person and third person. Skins keep their own colors.

- **In the shop:** Toy Blaster and Laser Rifle (the old Laser Rifle's look) for the Assault Rifle, Pumpkin Launcher for the
  Rocket Launcher, Golden Deagle for the Hand Cannon, Fish and Energy Blade for the Combat Knife, Squirt Gun for the SMG,
  Candy Cane Sniper, Retro Ray Gun for the Pistol, Steampunk Revolver and Rubber Chicken for the knife (🪙 700 to 1,000).
- **Giveaways only:** Marksman Revolver (with a coin, goes with Blood Machine), Shield Saw Shotgun (goes with
  Hellwalker) and Portal Gun (goes with Cube Hero), handed out by the owner.

**Animated wraps** move on your gun: Gold Shine, Frost Sparkle, Drifting Galaxy, Code Rain, Rainbow Flow and Lava Flow
(🪙 500 to 700, in Locker Room → Weapon wraps and the Shop).

## Kill effects

A **kill effect** plays where your victim stood when you get a kill, and everyone in the match sees it. Buy them in the
**Shop** (Kill effects) and pick one in **Locker Room → Kill effects**: Confetti, Love Bomb, Pixel Burst, Lightning, Ember
Burst, Spirit, Jackpot, Black Hole, Sakura Burst (petals swirl), Angel Wings (a halo and wings rise), Glitch Delete,
Snowstorm and Disco Ball (🪙 200 to 500). The
gold **GIGACHAD** crown burst is the owner's alone.

## Character preview

The **Locker Room** shows your character in 3D, wearing what you have on (or are trying on) and holding your main
gun with its charm. It turns slowly; drag it to turn it yourself. The buttons under it play your **emotes** and your
**victory pose**.

## Sprays

Draw your own 16×16 pixel spray in **Locker Room → Spray** (draw, fill, erase, 15 colors). Press **X** in a match to spray it
on the wall you're looking at (within 5 m, once every 8 seconds); everyone in the match sees it. If your clan has a
spray too, pick which one X sprays. Your spray follows you to your linked devices.

## Weapon charms

A little keychain hanging off the side of every gun you hold, for you (in first person) and everyone else to see. It swings
as you move and jumps when you shoot. Lucky Die, 8-Ball, Heart, Rubber Duck, Pumpkin, Gold Star, Golden Bullet, Skull
and Diamond, 🪙 100 to 300 in the **Shop** (Weapon charms). The golden **Crown** charm is the owner's alone. Pick yours in **Locker Room → Weapon charms**.

## Name tags

Style the name above your head: Gold, Ice, Toxic, Neon, Fire (flickers), Galaxy, Royal, Rainbow (cycles through the
colors), Pixel (8-bit arcade letters), Lava (dripping), Code (green computer letters), Candy Stripe, Shadow (black with a
red glow) and Hearts, 🪙 200 to 500 in the **Shop** (Name tags). Pick yours in **Locker Room → Name tags**. In team modes everyone's name
shows their team color instead, so you can always tell friend from foe. The shimmering gold **Owner** tag with a crown is
GIGACHAD's alone (it only shows on the verified owner).

## Victory poses

When a match ends, the **MVP** steps onto a stage and does their **victory pose** while the MVP card is up, and everyone
in the match sees it. Everyone has **Cheer**; Flex, Finger Guns, Dab, Heart Hands, Take a Bow, Floss, Spin Jump and
Levitate, Push-ups (drops down and does push-ups) and Guitar Solo (shreds on a red guitar) are in the **Shop** (🪙 200 to
500). Pick yours in **Locker Room → Victory poses**. The owner sits on a golden **Throne**.

## Replay theater

Your game records every match you play or watch: every movement update, every shot (with tracers and sounds),
grenades, rockets and explosions, and the kills. **🎬 Match history & replays** on the home screen lists your **last 20
matches** (result or place, kills, deaths, K/D, score, mode and map, with your wins / kills / K/D over them at the top).
The **last 5** keep their replay (on this device): **▶ Watch** plays one back on its map, smoothly: **follow** any player (Q / E to switch, **R** for their own view;
the camera stays out of walls) or press **F** for a **free camera** (WASD, Space / C, mouse wheel for speed). The
timeline jumps anywhere, the speed goes from 0.25× to 4×, **P** pauses, **H** hides the controls, and the kill feed shows
who got whom. **⏺ Save clip** records what you're watching (up to 60 s) and downloads it as a video. Click the view to
look around; Esc frees the mouse.

## Spectating

Watch a match without playing: **👁 Watch** on a server in **Find Servers**, or type a code and press **👁** next to
**Join**. Viewers don't take a player slot (up to 30 per server). Hosts can turn it off (**Allow spectators** in Create
server or the Host panel); ranked and clan-war servers can't be watched.

- **Follow a player:** Q / E or click to switch, the mouse orbits, **R** watches through their eyes.
- **Free camera (F):** fly anywhere with WASD, Space / C up and down, Shift faster, and the **mouse wheel** sets the speed.
- **H** hides the HUD for clean shots.

After dying in a normal match you can watch other players (R and H work too), but the free camera is only for spectators
and players who are out for good (Battle Royale, Last Man Standing, a Tournament).

## Banners

Your **banner** is the card shown behind your name on the death screen of everyone you kill
("**[BOT] Razor** — KILLED YOU", with the weapon and a headshot tag). Pick one in **Locker Room → Banner**:
Standard and Carbon are free; Tiger, Woodland / Arctic Camo, Ocean, Sunset, Hazard, Bloodbath, Neon Grid, Code Rain,
Inferno, Galaxy, Dragon Scale, Rainbow, Solid Gold, Diamond, Candy Stripe, Trigger Happy, Thunderstorm, Vaporwave, Overdrive, Harvest Moon, Mega Burst, Command Center, Masquerade, Armory, Cherry Blossom (drifting petals), Deep Sea (rising bubbles), Aurora (moving lights), Pixel Arcade, Glitch and Checkered Flag cost tokens (several are animated). Some can only be
earned: season pass banners, a banner for each holiday event, ranked season banners and **Top Clan**. Bots wear random ones.

## Levels, daily rewards & challenges

- **XP and levels:** kills (100), headshots (+25), multi-kills (+50), finishing a match (250), winning (+250), the daily
  login (100) and daily challenges all give XP. Your level shows next to your name on the scoreboard and results for
  everyone. Every level pays tokens.
- **Ranks:** Bronze (level 1), Silver (10), Gold (20), Platinum (35), Diamond (50). Each new rank unlocks an earned
  wrap (Silver / Gold / Platinum / Diamond Ace) that can't be bought.
- **Daily login:** claim a reward once a day from the Servers screen or **Missions**. It grows for 7 days in a row
  (🪙 25 → 150); day 7 the first time also gives the **Ember** wrap. Miss a day and the streak starts over.
- **Daily challenges:** 3 a day (easy, medium, hard), the same for everyone on the same date, worth tokens and XP,
  plus a bonus for finishing all 3. They reset at midnight.

## Install as an app

Trigger Happy can be installed like an app, with its own icon, full screen and no browser bar. Use **Install app** on
the Play screen (or at the bottom of the menu). On iPhone / iPad: Safari → Share → **Add to Home Screen**.

## Ranked

**Ranked** (home screen) puts everyone on the busiest ranked Free For All server (whatever their skill rating, SR), or
starts one, so players meet instead of waiting alone. The Ranked tile shows how many people are playing ranked right now.
You start at 1,000 SR; after each ranked match your SR moves by where you finished among the real players (bots
don't count, and it needs at least 2 players). The first 5 matches are placements and move it faster. Divisions:
Rookie, Contender (1,100), Veteran (1,250), Elite (1,400), Master (1,550) and Legend (1,700). Ranked servers use the
standard rules, show their rating in the server list, and your division shows on your profile.

- **Weekly reward:** play 5 ranked matches in a week (that count, with 2+ real players) for 🪙 300.
- **Ranked Hour:** every day 22:00-23:00 UTC (shown in your own time, just before Game Night), every ranked match that
  counts pays 🪙 50 extra. Everyone in the menu gets a heads-up when it starts.
- **Ranked board:** Leaderboard → **♛ Ranked** lists the top 100 by SR (after placements), for everyone or one division.

**Season rewards:** ranked seasons follow the season pass (a new one every Monday). Your best division each season is remembered. When the season ends you get the **Ranked**
banner for that division and every one below it (Contender, Veteran, Elite, Master, Legend).

## Quick Play & Game Night

- **Quick Play** (top of the Servers screen) drops you into the busiest public server with room, or starts a public
  FFA server with bots if there are none.
- **Game Night** is a set time when everyone plays together. The Servers screen counts down to it (in your own time
  zone); while it's live, **Join game night** puts everyone in the same 🌙 Game Night server (a second one opens if
  it's full). Matches there give **double XP**, and finishing one earns the **Midnight** wrap. Tap **Remind me** to get
  a browser notification when it starts (while the game is open in a tab).
- **Battle Royale:** in the Game Night server, 30 and 60 minutes in (every 30 minutes on longer nights), with a warning
  15 minutes and 1 minute before. One life, pistol and knife to start, 34 loot spots (guns, rare power weapons, health,
  ammo) and a storm that closes in over about 5 minutes. The winner tops the board; then the server goes back to normal.
- **Tournament:** the last 30 minutes of Game Night (nights of an hour or more), with a warning 10 minutes before:
  "10 MINS UNTIL TOURNAMENT. LEAVE SOON IF YOU DON'T WANT TO PARTICIPATE". Everyone still in the server is in.
  Free-for-all rounds (first to 15, 5 minutes, new map each) where the top half go through, then a **1v1 final**
  (first to 7). The champion gets 🪙 750 and the Champion wrap, the runner-up 🪙 250.
- **Watch:** while a Battle Royale or Tournament is on, that server can always be watched (**👁 Watch**, see
  Spectating). Watchers (and players knocked out) see every player marked through walls, a live scoreboard, and can use
  the free camera (F).
- **Game Night voice:** pause menu → **🎤 Join Game Night voice** talks with everyone in the Game Night server (needs
  a gamertag; push to talk and volume follow your voice settings).
- The owner sets the schedule (days, start time, length, time zone) in **Mod Panel → Announce**. Until then it's every
  day at 7 PM New York time for 2 hours.

## Clans

In **Friends → Clan**, create a clan (a 2–5 letter **[TAG]**, a name and a color) or ask to join one by its tag; the
leader accepts requests, can remove members and can disband it. Members get their **[TAG]** before their name on the
scoreboard and results (only once the clan's signed member list includes them), a clan chat (which also shows in
matches), and the **Clans** tab on the weekly leaderboard ranks clans by their **clan season** points. Up to 30 members.

- **Clan seasons:** every week (Monday 00:00 UTC) clans score points from their members: 1 per kill, 10 per win and
  50 per clan war won. The clan card shows your clan's rank, points and what each member added; the Clans board shows
  last week's top 3. When the week ends, every member of the #1 clan gets 🪙 300 and the **Top Clan** banner, #2 gets
  🪙 150 and #3 🪙 75.
- **Clan wars:** a leader types another clan's tag and presses **⚔ Challenge**; their leader accepts or declines.
  Then the challenger's leader presses **Start the war**: a private Team Deathmatch with your clan in red and theirs in
  blue (nobody else can join). Both clans get a **Join the war** button. Each clan's record shows its wins and losses.
- **🏠 Clan base:** any member presses **Open the base** on the clan card to host a private match on the clan's own map:
  your **[TAG]** and name in lights over the stage, your clan spray on the walls, a plaque with your war record and clan
  season rank, towers, cover, a jump pad, pickups, and red / blue sides for practice scrims. The clan gets a message in
  clan chat, and members see a **Join … at the base** button.
- **Clan sprays:** the leader draws a 16×16 pixel spray (**🎨 Make clan spray**). Members press **X** in a match to
  spray it on a wall within 5 m, once every 8 seconds. Everyone in the match sees it.

## Player profiles and player cards

Click a gamertag (your own in **Friends**, a friend, or anyone on the **Leaderboard**) to see their **player card**: their
character in their outfit, a title, four stats they picked, favorite gun, ranked division, season badges and up to 3
achievements they picked to show, with an **Add friend** button. Players with a gamertag post their profile automatically.

Set up yours in **Locker Room → Player card**: pick a title (any achievement you've unlocked) and the four stats to show
(kills, K/D, wins, win rate, matches, headshots, headshot %, best streak, player kills or level). **⬇ Save image**
downloads the card as a picture to share.

## Achievements

**Missions → Achievements** has 36 feats you unlock once and keep: kill milestones, headshots, streaks, triple kills,
air / low-health / long-range / suppressed / melee / explosive / barrel kills, using 20 guns, wins, matches, every map
and 15 modes, Zombie Survival waves, winning a Battle Royale or a Tournament, Game Night matches, holiday banners,
ranked divisions, kills on real players, finishing 4 season passes and smashing 31 Halloween jack-o'-lanterns. Each is a badge (bronze, silver, gold or legend); tap an unlocked one to show it on your profile.

## Map editor

**🛠 Map editor** (in the menu) lets you build your own map from above on a 60 × 44 m grid:
- **Block:** drag to draw one. Pick its material (concrete, brick, wood, crates, stone, containers, snow, neon and more),
  its **height**, and where it **starts** (raise it for bridges and floating platforms).
- **Stairs** / **Ramp:** drag the way it should go up (a ramp is a smooth slope you can walk or slide up).
- **Jump pad:** drag a small square on the ground or on a block. It launches players high into the air.
- **Spawn:** click to place spawn points (up to 16, on top of blocks too). Pick a **team**: Anyone, 🔴 Red or 🔵 Blue.
  With both red and blue spawns, team modes spawn each team on its own side (and Capture the Flag puts the bases there).
- **Pickup:** click to place health, ammo or a power weapon (up to 8). Without any, the map gets the usual ones.
- **Erase** removes things, **Undo** undoes.
- **Theme:** Day, Night, Snow or Desert.

**Save** keeps up to 5 maps on your device, **Code** copies a map code (starts with `M-`) and **Load code** opens one.
**Play** hosts a private server on your map (Free For All, Team Deathmatch, Capture the Flag, Gun Game, Infection, King
of the Hill or Prop Hunt, with bots); everyone who joins gets your map.

**🌍 Community maps:** **🌍 Publish** shares your map with everyone (needs a gamertag, up to 5 maps; publishing a map
with the same name again updates it). **🌍 Community maps** lists everyone's maps, by **♥ Top** or **New**, with a
picture of each: **▶ Play** hosts a private match on it, **✎ Copy** opens your own copy in the editor, and **♥** likes it
(once each). 🗑 takes one of yours down. Staff can hide maps that break the rules.

## Update history

**Settings → 📜 Updates** lists every update so far, newest first: each one's name on a banner that fits it, with
everything that was new. Big updates are one long log with a heading for each new feature.

## Your devices

Play your account on more than one phone, PC or browser. On the device that has it, open **Friends → Your devices →
Link a device**: it shows a QR code. Scan it with the other device's camera (or open the link there), check that both
screens show the same 4-digit code, and tap **Approve**. Level, tokens, items and stats then stay in sync between them
(changes made during a match arrive when you're back in the menu). A gamertag the other device had is released and its
progress moves into your account. Only link your own devices: a linked device keeps your account for good.

## Invite friends

**Friends → Invite friends** gives you a link with your gamertag (the pause menu's **Copy invite** includes it too).
The **📤 Share** button at the top of the menu shows the same link as a QR code: a friend scans it with their phone camera.
When a new player opens it and finishes their first match, you both get 🪙 200, for up to 10 friends.

## Season pass

A free 30-tier pass every week: a new season starts every Monday 00:00 UTC (Season 1 **Ignition** ran 5 to 19 October 2026,
then Season 2 **Frostbite**, then a new named season each week). All XP you earn fills it. Each tier needs 100 XP more than the
last (1,000 for tier 1, 73,500 for all 30). Kills on bots give 30 XP, kills on real players 100. Every tier pays tokens; tiers 5, 10, 15, 20, 25 and 30 give season-only
wraps and banners that can't be bought, and tier 30 earns the season badge. See it at the top of **Missions**.

## Featured mode of the day

Every day one mode is featured (the same for everyone): it gives **1.5x XP** (stacks with Game Night) and
🪙 100 for the first match you finish in it that day. **Play it** on the Servers screen joins a public server
playing it, or starts one. Featured servers have a ⭐ in the list.

## Leaderboard

**Leaderboard** in the menu ranks everyone with a gamertag by **kills, wins and headshots**: **this week** (Monday
00:00 UTC to the next Monday), **last week** or **all time**, in every mode or just one (the mode picker). The
**Clans** board ranks clans by clan season points this week, and **Training** shows the best scores from the
Practice Range's training courses (pick a course). Last week's #1 on each board gets a 🏆 next to their name all week (on the
scoreboard and results), plus 500 tokens and the **Weekly Champion** wrap. Each player's game posts its own signed
totals, capped to what's possible in a week; staff can take a player off the board from the Mod Panel
(**Hide from leaderboard**).

## Highlights

If you turn on **Settings → Video → Record highlight clips** (off by default; computers only), the game keeps a short rolling recording of the game screen (never your camera) during matches. When you do something big
(multi-kills, streaks, longshots, headshots, first blood…) it saves that moment, and the results screen shows **your best
moment** of the match as a clip you can **Save** (WebM video) or **Share**. Browsers may show a recording icon while it's on.

## HUD

- **Minimap** (top-left; top-right on phones and tablets): rotates with you and shows the map layout, teammates (blue
  dots), objectives (hills, Domination zones, flags) and enemies for a couple of seconds after they fire an
  unsuppressed gun. Suppressors keep you off it.
- **Score strip** around the timer: your team vs. the enemy team, or you vs. the best other player in free-for-all
  modes, with progress bars toward the score limit.
- **Medals** for real kill events, queued one at a time near the top of the screen (clear of the crosshair): First
  Blood, Double / Triple / Multi Kill, Killing Spree, Rampage, Unstoppable, Legendary, Godlike, Shutdown (ending
  someone's streak), Revenge, Headshot, Melee Kill, Boom (explosives) and Longshot (40 m+).
- **Kill confirm:** a small "ELIMINATED <name>" line under the crosshair for each of your kills.
- **After dying:** the kill cam, then the camera shows your killer. With a longer respawn (or once you're out in Last
  Man Standing, Battle Royale or a Tournament), you then watch living players (teammates in team modes) until you
  respawn. Q / E or click to switch.
- **Reload ring** around the crosshair that fills as you reload.
- Scoreboard (Tab) with rank and K/D; the end screen shows a podium for the top three.

## Settings

**Key bindings:** Settings → Controls on a computer (controller buttons: Settings → Controller). Every action can have two keys, and mouse buttons 3 / 4 / 5
(middle and side buttons) work too. Picking a key that's already used moves it to the new action. Controllers and
touch controls aren't affected. The "Keyboard & mouse" help in the menu shows your current keys.

Open **Settings** from the main menu or the pause menu. Everything is saved in your browser.

| Tab | Options |
|---|---|
| Controls | Mouse sensitivity (desktop) / look sensitivity (touch), aiming sensitivity, invert look, toggle aim with right mouse |
| Controller | Look sensitivity, aiming sensitivity, invert, stick dead zone, aim assist + strength, crouch toggle, auto-sprint, vibration, rebindable buttons |
| Video | Field of view, weapon field of view, view bobbing, graphics (**Low-end** for school laptops and old phones: low resolution, no shadows or decorations, shorter view; Low; Normal; High), **auto resolution** (drops the resolution a little when frames dip, on by default), **kill cam**, **blood effects** (off shows grey sparks instead), FPS counter. If a match runs very slowly the game suggests Low-end once |
| HUD & Audio | Time zone (shows your device's; change it in your system settings), volume, **hit sound** (Classic, Ding, Click, Thud or Off) and **kill sound** (Classic, Bell, Chime, Boom or Off), each previewed when you pick it, party chat, voice chat, **streamer mode** (hides server codes and shows other players as Player 1, Player 2…), minimap on/off, HUD size, and a **crosshair editor** with a live preview: shape (cross, T, circle, dot only), color, size, line length, thickness, gap, center dot, outline, and whether it spreads while you move |
| Accessibility | **Colorblind mode** (Protanopia, Deuteranopia, Tritanopia, Grayscale: team, zombie and health bar colors), **sound captions** (footsteps, gunfire, reloads, explosions on screen with an arrow to where they came from) and caption size, kill cam, blood |
| Mobile | Edit button layout (drag any touch button anywhere, resize each one), button size, button opacity |
| Missions | 57 missions (kills, headshots, sniper / shotgun / melee / secondary / explosive kills, streaks, multi-kills, long shots, revenge, airborne, suppressed and low-health kills, matches, wins, team wins, maps and modes played, mode-specific goals, collecting cosmetics, kills on real players). Each one pays tokens 🪙 |
| Customize | 23 hats, 9 hair styles (+ colors), 12 face items, 12 back items and 17 banners. Tap anything to preview it, then spend tokens on whatever you want. Other players see what you wear |

## Shop & gifts

**🛒 Shop** in the menu has every cosmetic, banner and weapon wrap you can buy with tokens, always the same (nothing
rotates or leaves). Filter to what you don't own, sort by price or name, preview anything, then **Buy**, **Wear** or
**Gift to a friend**. The **Gifts** tab sends 10–1,000 tokens to a friend (up to 5 gifts a day) and lists what you've
received. Gifts arrive the next time your friend plays; an item they already have turns into its price in tokens.

## Holiday events

Holidays of many faiths and cultures (New Year's, Lunar New Year, Holi, Purim, Nowruz, Eid al-Fitr, Passover, Easter,
Orthodox Easter, Vaisakhi, Vesak, Eid al-Adha, Rosh Hashanah, Diwali, Guru Nanak Gurpurab, Hanukkah, Bodhi Day,
Christmas). While one is on, the home screen and matches greet you, XP is 1.25x, and your first match of it earns that
holiday's banner and 🪙 150 (once a year). Moon-based dates can be a day off depending on where you live.

**Halloween** (Oct 24–31) works the same way but without the XP boost: the sky turns a dusky purple and every
match hides 10 glowing jack-o'-lanterns near the spawns. Shoot them to smash them (each player has their own set);
smash 31 for the **Pumpkin Smasher** achievement.

## Report a bug

Pause menu → **🐞 Report a bug**: say what went wrong (the game adds its version, your device and the match for you)
and optionally attach a picture of your screen. It goes straight to the developer. Needs a gamertag; one a minute.

## Mobile

Phones and tablets get touch controls automatically (play in landscape):
floating joystick on the left, drag on the right to look, and buttons for fire (drag it to aim while shooting),
aim, jump, crouch, reload, weapon swap (toggles primary/secondary), grenade, melee, scoreboard and pause.
Tablets get **tablet mode** automatically: a fuller HUD, a tappable weapon slot bar, slightly larger buttons,
sharper graphics, and portrait play (with a wider view so the gun stays on screen).
Rearrange or resize the buttons in **Settings → Mobile → Edit layout**, and pick Auto / Phone / Tablet / Desktop
under **Settings → Mobile → Interface mode**.
Add `?mobile`, `?tablet` or `?desktop` to the URL to force a mode, and `?lowgfx` to force low graphics.

## Updates

The game checks `version.json` every minute. When a new version is out, a pop-up lists what's new and
re-downloads every file (a hard refresh) — automatically after 5 seconds in the menu, or when you choose
(**Update now** / **After this server**) while playing.

**Releasing:** `node tools/release.mjs <version> "note"` (see [CLAUDE.md](CLAUDE.md) for the full workflow).

## Gamertag, friends & party chat

On your first visit you pick a **gamertag**: it's your name in every match, it's unique (no one else can have it,
whatever capitals they use) and you only get one. In **Friends**:

- Type someone's gamertag and **Send friend request**; they accept or decline it (requests wait for them if they're
  offline). Friends show as online / in the menu / in a match, with **Join game** when they're playing.
- **Invite to party** starts a party (you lead it). The party chats together in the Friends screen, and in matches
  by starting a message with `/p`. When the leader starts or joins a match, party members in the menu **follow them in
  automatically** (turn it off in Settings → **Follow my party leader**; there's still a **Join** button). In team modes the
  host keeps a party on the **same team**.
- **⚔ Friend challenges** (Friends): dare a friend to a race this week: first to 25 / 50 / 100 kills, 10 / 25 / 50
  headshot kills, 3 / 5 / 10 wins, 5 / 10 / 20 matches, or 10 / 25 / 50 kills on real players. Once they accept you both
  count from zero and see both progress bars. The first to the goal wins 🪙 100 (for up to 3 challenges a week); up to 5
  at once, and they end with the leaderboard week.
- **Voice chat:** in the party card press **🎤 Join voice** (allow the microphone). Everyone in the party who joined voice
  can hear each other, in the menu and in matches. Mute any time; turn on **Push to talk** (hold **V**) and set the voice
  volume in Settings → HUD & Audio. In matches, the top-left shows who's talking. Voice goes straight between players
  (peer-to-peer); only party members can connect.

This runs over the same free public relays as the server list (no account or server of our own). Every request,
message and status update is signed with a key stored on your device, so nobody can send things as you. Clearing the
browser's site data loses that key (and with it your gamertag on that device). A gamertag nobody uses for 120 days
becomes free again.

## Staff: owner & moderators

**GIGACHAD** is the game's owner. Staff get a badge (♛ OWNER or 🛡 MOD) everywhere names show:
- in matches: the name tag above their head, scoreboard, kill feed, chat, death screen and end screen;
- in the menus: friends list and the **Staff** list in the Friends tab.

**Moderator looks:** moderators have their own steel-blue and silver items with a shield badge: the **Moderator**
costume, **Moderator Rifle** skin, **Moderator** wrap, **Mod Shield** charm, **Moderator** name tag, kill effect and banner,
and the **On Guard** victory pose (a riot shield). Like the owner's GIGACHAD items, they only show on a moderator the game
has verified.

- **Can't be faked:** the owner badge is tied to the GIGACHAD gamertag's key, not the name. In a match, staff prove
  who they are to the host with a signed message. Anyone else who joins using a staff name is renamed to
  "Imposter###" after a few seconds.
- **Moderators:** the owner appoints them in **Friends → Staff** by typing their gamertag. Appointments are signed with
  the owner's key, so nobody else can make moderators. Only the owner can remove them.
- **Mod Panel:** a menu section only staff see, with live stats (online now, open reports, active bans, moderators)
  and these tabs:
  - **Players:** a searchable directory of every claimed gamertag. Type any part of a name (case doesn't matter) and
    each result shows online status, last seen, and banned / muted / warning flags. **NAME** marks a gamertag that breaks
    the filter. **☆ Watch** a player to get a pop-up when they come online (saved on your device).
    **🎯 Mark suspect** puts them on the staff's shared list (with the reason box as the reason, shown in a 🎯 Suspects
    card next to the search): every staff member gets a pop-up when a suspect comes online or joins a match, with
    **👁 Spectate** (invisible) and **Look up**.
    **🚨 Ban evasion** (same card) lists gamertags made on the same device as a banned player (gamertags are claimed with
    the device's key). A player's card shows **🔗 Same device as** with their other gamertags, and for an alt of a banned
    player, **🚫 Ban as ban evasion** bans them until the original ban ends. Players who never
    claimed a gamertag can't be looked up and show as **guest** in a match's Moderation list. Open anyone to see their
    warnings, staff notes, ban / mute status and full history, then:
    - **💡 Next step:** what the **punishment ladder** suggests for their next offence (by default: warn, mute 1 day,
      ban 1 day, ban 7 days, then permanent; offences are warnings, mutes, kicks and bans on their record), with **Do it**.
      Reports get the same as a quick action. The owner changes the ladder in the **Staff** tab.
    - **Warn:** a pop-up they must acknowledge, shown next time they play if they're offline.
    - **Add note:** staff-only, not shown to the player.
    - **Mute chat** or **Ban:** 1 hour, 1 day, 7 days, 30 days or permanent. A ban kicks them out of matches and
      blocks hosting and joining until it ends.
    - **👻 Shadow mute** (same lengths): they can still chat and see their own messages, but nobody else sees them, in
      matches, party chat or clan chat. They aren't told. **Unmute** lifts it.
    - **Force a new gamertag:** their tag is released and they must pick another.
    - **Restrictions** (same lengths and reason box as bans; they need the Match tools permission): **🏆 Ranked ban** keeps
      them out of ranked only (Ranked won't start for them, and ranked servers remove them), with **Lift** to undo it.
      **🗺 Map publish ban** stops them publishing community maps (hide the ones already up with 🚫 Hide in the map
      browser). **🎁 Gift freeze** (for scams) stops them sending gifts, and gifts they sent while frozen are thrown away unopened.
    - **Unban**, **Unmute**, **Clear warnings**, or **Join their match**.
    - **🎁 Give** (owner only): up to 10,000 tokens or any item (earn-only ones too), for prizes or to make up for a
      bug. The reason box goes with it as a note, it's logged on their record, and they get it the next time they play
      ("♛ The owner sent you…"). It's signed with the owner's key, so nobody else can fake one.
    - **↶ Undo:** in their History, your own warnings, notes, bans, mutes, forced gamertag changes and restrictions can
      be taken back for **10 minutes** (the owner can undo anyone's). It's logged, and the undone line is crossed out.

    It also lists recent actions.
  - **Online:** **Live matches**: every public server plus any private match someone with a gamertag is in, with who's
    in it (suspects 🎯 and banned / muted players in red, click a name to look them up), 🚩 open reports from that match,
    **👁 Spectate** and **▶ Join**. Sort by **Most players** or **🚩 Most trouble**. Below it, everyone with a gamertag who
    has the game open and where they are, with **Join** and **Look up**.
  - **Reports:** players report each other from the pause menu (**🚩 Report a player**), choosing a reason and adding
    optional details. A small **screenshot** of the reporter's screen goes with it as evidence (click it to enlarge),
    and a **replay of the last 30 seconds**: **🎬 Watch replay** opens it in the replay theater (follow anyone, see
    through their eyes, or fly a free camera). Staff see who reported whom, in which match, and can look either player
    up, join that match or resolve the report. **✋ I've got this** claims a report so other staff see who's handling it
    (🔒 *name* has this); **Let it go** hands it back, and the **All / Not taken / Mine** switch filters the list.
    **Quick actions** on each report (**⚠ Warn**, **🔇 Mute 1 day**, **🚫 Ban 1 day**) use the report's reason and details
    as the reason and resolve the report in one click. A **🔁 Repeat offender** badge shows how many open reports, warnings,
    mutes, kicks and bans the reported player already has (**Seen before** when it's just a little). On top, **This week**
    shows how many reports came in for each reason (cheating, chat, names, griefing, spam, anti-cheat flags) with ▲ / ▼
    against the week before, and the most reported players. It counts every report your device has seen, resolved ones too. The reporter sees their reports in **Friends → 🚩 Your reports**: waiting,
    looked at by staff (with a thank-you pop-up when it happens), or not looked at within 7 days. They're never told what was done.
  - **Announce:** (owner) **🔧 Maintenance**: before pushing an update, start a 1 to 15 minute countdown with an optional
    message. Everyone gets a countdown bar on top (menus and matches, plus chat lines at 5 and 1 minutes), then a
    **please refresh** prompt with **↻ Refresh now**; **Cancel** stops it. (owner) **📌 Message of the day**: a title, a message and an optional button (Quick Play, the Shop,
    Missions, Leaderboard, Friends, Character, or an https web link), pinned on top of everyone's Play screen until it's
    changed or cleared (players can hide it with ✕ until a new one comes). (owner) **✨ Shop spotlight**: up to 8 shop items shown first in everyone's Shop (Everything) under
    a title; it only changes the order, every item stays at the same price with no timer. (owner) **🎉 Run an event**: a name, **2x or 3x tokens** on everything players earn (not gifts), and / or
    a featured **map** and **mode**, for 1 hour up to 7 days. Everyone gets a row on the Play screen with a **Play** button
    (joins or starts a server with the event's mode and map), and Quick Play's new servers use the event map. **End it now**
    stops it early. Below that, post a message, either Info or Important, for 1 hour up to "until cleared". Every player sees it at
    the top of the menu, and players in a match get it in chat when it's posted.
  - **Appeals:** banned players can send one appeal per ban from their ban screen. Staff can **Unban** or **Deny**,
    and denied players see it was denied.
  - **Chat filter:** on top, **🌐 Chat in every match**: **🔒 Lock everywhere** or **🐢 Slow mode everywhere** (one message
    per 5 s) for 15 minutes, 1 hour, 6 hours or until switched off, and **Back to normal**. Every host applies it at once
    and tells its players; staff can still chat. Below it, a built-in swear word and slur list (can be switched off) plus your own words. They're starred out
    in lobby and party chat for everyone, and spellings like "sh1t" and "fuuuck" are caught too.
  - **Log:** moderator activity (actions, warns, bans, mutes and kicks per staff member), then every staff action with
    its time, filterable by moderator. **♛ Owner overrides** lists every time the owner reversed or changed a moderator's
    action (unban, unmute, lifting a restriction, clearing their warnings, changing their ban or mute, undoing it), with the
    owner's note: the owner has to type one in the reason box first.
  - **📊 Stats** (owner only): players online now, in matches, public servers, today's peak and gamertags seen today;
    the busiest hours of the day and players per day over the last week; the most played modes and maps. The owner's
    game counts them once a minute while it's open and keeps 14 days on that device.
  - **Staff** (owner only): appoint and remove moderators, permanently or for 1, 7 or 30 days, and tick what each one
    may do: warn, mute, kick, ban / unban, force a new gamertag, announcements, and match tools (freeze, end / restart /
    change map, chat lock, the chat filter, hiding from the leaderboard or community maps). Buttons they aren't allowed
    to use are hidden, and everyone's game ignores actions they weren't allowed to take. Taking a permission away doesn't
    undo what they did before.
    - **🎓 Trial:** a tick per moderator. Their **Ban** button becomes **Ask to ban** (and unbans / appeal answers work the
      same way): the request waits under **Waiting for your approval** at the top of the Staff tab (the tab shows how
      many). **Approve** bans them for the moderator (with "asked by" in the reason) or **Deny**; staff chat is told either way.
  - **Bugs** (owner only): bug reports from players, with their game version, device, match and screenshot. Mark one
    **Done** to remove it; they disappear after 30 days.
  - **Recent:** everyone you've played with lately (on this device), with their verified gamertag when known, so you
    can find people after a match.
  - **Quick reasons:** a dropdown of common reasons (Cheating, Toxic chat, Harassment…) fills the reason box.
  - **Staff chat:** a private chat between the owner and moderators. Messages are signed and kept for 3 days, and
    new ones pop up even when the panel is closed.
  - **Kick from match:** on a player who's in a match, removes them from it even if you're not there.

  **Bans enforced by hosts:** players with a gamertag prove it to the host when they join a match. The host's game then
  removes banned players and mutes muted ones (even if their own game was modified to ignore it), and staff see each
  player's real gamertag next to their name in the Moderation list.

  **Anti-spam:** the host's game auto-mutes anyone who sends 6 messages in 8 seconds or the same message 3 times in a
  row (for that match), and files an auto-report when it can.

  **Permanent bans remove the player:** they disappear from the weekly and clan leaderboards (and can't win the
  trophy), their profile can't be opened, they're dropped from clans (a clan they lead is gone), they vanish from
  friend lists and the Mod Panel's directory and recent players (type their exact name to find them), and their gamertag
  becomes free for a new player (the ban is tied to their key, so they can't just take it back). Temporary bans don't do
  this. Unbanning undoes it.

  **Anti-cheat:** the host's game drops shots fired faster than a gun can fire, refuses hits right after a teleport or
  impossible speed, refuses melee hits from out of reach, counts gun hits that went through solid walls, and watches for
  **aim snaps** (the view jumping 40°+ in one update with a headshot right after). Repeat offenders (3 strikes, 10+ wall
  hits making up 30% of their hits, or 5+ snaps making up 40% of their headshots) are auto-reported to the Mod Panel, and the host
  panel shows a ⚠ next to them. Limits are generous so lag never gets normal players flagged.

  **Gamertag filter:** gamertags containing filtered words can't be claimed, even hidden inside a name ("xX_Sh1t_Xx").

  Auto-flags: when you host, your game reports players with impossible-looking stats against real players (85%+
  headshot kills, or 8+ kills a minute, over 25+ kills on players). Kills on bots don't count, Gun Game and one-hit modes
  are skipped, and staff and the host aren't checked. Every auto-flag carries a **replay of the last 30 seconds**: 🎬 Watch replay opens it following the flagged player.

  Moderation tools still work while spectating.

  Every action is signed by the staff member who made it, and players only accept actions from staff ranked above
  them.
- **In a match:** staff get a **Moderation** section in the pause menu to **warn**, **rename**, **freeze** (they can't
  move or shoot), **mute** or **kick** anyone in that match, even players without a gamertag. Staff can also **end**,
  **restart** or **change the map** of the match, even when someone else is hosting, and **lock chat** or turn on
  **slow mode** (one message per 5 seconds) for everyone except staff. **🎬 Clip** next to a player (or **F9** while
  spectating someone) saves the last 60 seconds of the match as **evidence** on their record: it shows as a staff note
  with **🎬 Watch**, which opens it in the replay theater. **🛡 Staff only** (a third Visibility choice in Create server,
  only staff see it) hosts a hidden test server: anyone who isn't verified staff is removed after 5 seconds, nobody can
  watch it, and it can't be switched to public. While spectating, each player has **👁 Go to** (and a **Find a
  player** box when there are several; Enter jumps to the first match) to move the camera straight to them.
  - Moderators can act on regular players.
  - The owner can also act on moderators.
  - Nobody can kick the host, whose browser runs the match.

There's no server, so bans are enforced by the game itself. Someone determined can get around one by clearing their
browser data or making a new gamertag.

## Run locally

`node serve.js` → http://localhost:8080 · `node tools/check.mjs` checks the code before a commit.
Working on the game? Start with [CLAUDE.md](CLAUDE.md).
