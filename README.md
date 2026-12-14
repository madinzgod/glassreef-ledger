# glassreef-ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/madinzgod/glassreef-ledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/madinzgod/glassreef-ledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Glassreef — the clearwater catch ledger. A bright lagoon fishing game you
can see straight through: volcano island, lighthouse and sailboat above
the surface, the whole water column open below it, so the fish, the line
and the fight are always in frame. Pick a spot — Jetty Shallows, Coral
Reef or the Deep Drop — charge a cast, watch the bobber through the
nibbles, and set the hook on the real bite: react fast for a PERFECT hook
grade and a tired fish. The fight is read, not mashed: hold to reel while
the tension sits in the green, let go when the fish telegraphs its surge,
and dip the rod when a heavy fish LEAPS clean out of the water or it
shakes the hook mid-air. Fourteen species bite by spot, time of day,
bait and weather, from dawn Sun Koi in the shallows to the leaping Glass
Marlin and the Moon Ray over the Deep Drop. Weather rolls over the
lagoon — a squall stirs the legends up, golden light after rain pays
half again — and landed fish build a streak that multiplies every price.
Every catch is weighed, priced and written into the catch ledger with a
fourteen-species journal; coins buy squid, glow lures and better rods at
the dockside shop, and each day carries a market order to fill by dark.
Three rival anglers — Mina, Otto and Sari — race you for the day's
heaviest ledger: every fish you land is a cast for each of them, and the
dock-race table in the ledger shows exactly who you have to beat.

Controls: 1/2/3 pick a spot, mouse aims, hold and release Space (or the
mouse) to cast, Space on the bite to hook, hold Space to reel and release
on the surge and the leap. B opens the shop, T waits an hour, M mutes.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in (copies `game/` and `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
