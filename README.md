# Treehouse survival

A 2D bird's-eye survival game for one or more players. You start in a forest with a sword and a tree house.

- Hunt animals for meat, chop trees, and earn better swords by collecting materials
- Pick berries, break big rocks, and use wood, rocks and food to upgrade the tree house (up to a castle with fire towers) and your health
- Build fences, walls, campfires, lamps, berry patches, fire towers and a boat (`BUILD`)
- Explore: the map starts dark, villagers swap maps and keys for food, wood or rocks (`VILL`), and treasure chests need a key
- Swim or sail under the bridges while others walk on top (`below`, `me.under`). Trolls come for you only if they saw you go there (`spies`); otherwise you are hidden. You can't swing or cast under there
- Travel a realm with snow, desert, jungle and ash lands (`BIO`), two volcanoes that throw rocks (`VOLC`), four dark caves (`CAVES`) and two lost cities (`CITIES`), each with its own monsters
- Find four relics, each with its own power (`RELICS`)
- A mother dragon lands near the tree house every night and lays two eggs; six kinds of dragon hatch from them, each with its own gift
- An egg map leads you to a dragon egg; put it down with one button to hatch it, or tame a dragon with cooked meat; it fights with you, guards the house or catches food, and curls up on the rug when you go to bed
- Ride a dragon once it is 60% grown (press C, `rideGo`): fly over everything, breathe on monsters with a different power for each of the six kinds (`dragonBreath`), and race through golden rings (`RACES`). It gets tired, and a storm guards the wizard's mountain
- Carry as many eggs as you find and hatch them all, even two of a kind (`takeEgg`, `own`). Dragons that aren't with you sleep behind the tree house
- The Dragon menu shows every dragon you own on a card (`picker`). Tap one and it is at your side, then ride or feed it from there. If the one at your side is too small, *Ride dragon* picks your biggest one that can carry you (`mount`)
- Sky fights: while you fly, enemy dragon riders come after you (`skyWatch`, `skyFight`, kind `j`). A red cone shows where their breath will go. Fly out of it and breathe back to win gold and diamonds. They leave you alone on the ground
- Eight dragons at most (`DRAGONS`). When one more joins, the weakest of the others (`power`) flies back to the wild; the one at your side always stays. *Set it free* in the Dragon menu lets you choose one to go (`freePet`)
- Dragon call: a switch in the Dragon menu (or K) that brings every dragon you own to follow and protect you (`callAll`, `fleet`). Each extra dragon adds a little less strength than the one before. Friends get two letters per dragon (`flockWord`) and work out the flying themselves
- Every fifth night a blood moon brings four waves of monsters to the camp (`siege`, `raid`). They break fences, walls and towers, never the tree house. Mend with E, build strong walls, spike traps and catapults, or ring an alarm bell to start it early. Beating it leaves a chest by the fire that gets better each time
- Find magic stones that teach spells (`RUNES`). Each time the wizard is beaten, a tougher one takes over the mountain (`WZ`)
- Press J for the journal. Eight chapters told by the villagers say who the wizard is and what the mother dragon fears (`STORY`)
- One adventure a day, picked by the calendar so everyone gets the same one (`QUESTS`). Missing a day loses nothing
- A collection with a picture of every creature, dragon, relic, spell and place (`SHELF`). Silhouettes give a hint, and a full page pays gold
- Six ranks from Explorer to Dragon Rider, each with its own cloak (`RANKS`, `trim`). Friends see your rank above your name
- Four giants wait in the far lands: an ice wyrm, a sand colossus, a jungle hydra and a lava titan (`GIANTS`, `zones`, `giant`). Each fight has three stages and its own trick, and beating one gives you 10 more health for good.
- Weather that changes how you play (`skyOf`): snowstorms, sandstorms, rain that puts out campfires, and lightning you can see coming
- Surprises: a fallen star, a ghost ship and a travelling merchant (`wonders`)
- Six swords with powers of their own (`BLADES`, `bladePower`). Make the flame sword from 24 diamonds and 3 wood, or the lightning sword from 29 diamonds, with T or the button (`need` in `BLADES` sets the prices). Each giant leaves one of the others. Swap them under More. They hit a fifth harder than your everyday sword, so they get stronger along with it
- Help a fallen friend up (`DOWN`, `upAgain`): with friends in the forest you have 15 seconds, and being helped means you lose nothing. Alone, it works as before
- Point at things with Y, and wave, cheer or dance from the Friends page (L). Only a number and a place are sent, never words, so it is safe in the open forest (`SHOUTS`, `teamNews`)
- Things to do together: three stone doors that need two people (`DOORS`), a daily treasure hunt where each player gets a different clue (`huntAt`, `clue`), and sky races that show who is ahead (`rival`)
- Decorations to build: flower beds, banners, dragon statues and fountains. Nothing attacks them, and monsters walk straight through them, so they cannot be used as a wall
- Press O for a photo without the buttons (`snapNow`)
- Maps from a secret word (`layout`): a word becomes a number, and the number mirrors, bends and swaps the hand-made realm into a new one with its own woods. The same word always gives the same map. The link carries it (`&map=word`), and each map has its own save. The home forest never changes, and `tests/map-check.cjs` proves it
- Fight armed trolls near the bridges, and spiders and slimes at night
- Take the sleeping dragons' treasure, and spend your gold at the shop
- Real recorded sounds for swords, chopping, footsteps, weather, animals and monsters, packed inside the page (see `SOUNDS.md`). Press V to turn them off
- Climb the mountain and beat the evil wizard to win fire, lightning and magic potato spells

- Swing three times in a row and the third swing is a spin that hits everything around you (`swingIt`). Press Q to roll: nothing can hurt you while you roll (`dodge`)
- Every monster warns you before it hits, with a red patch on the ground where the blow will land (`BITE`, `WIND`)
- New players learn one thing at a time in the first five minutes (`LESSON`)
- Music that is made up as you play, from the time of day and the danger near you (`playBeat`). Turn it off under More
- Works with a game controller (`padRead`)
- One small message at a time (`toast`), clear of the player and the buttons. The newest wins, two can wait, and old news is dropped
- On phones the side buttons live behind one Menu button, between the bars and the little map, that opens and closes them, Dragon always stays in view, climbing and upgrades are icons (`ICON`), a tap on the little map opens the big one, and the goal card folds down to its title until you tap it (`phoneHud`, `menuGo`)
- About and How to play, on the start screen and under More (`tour`). Eight short scenes tell the story and thirteen show how to play, all played live by the game itself, with a last page that numbers every button. The scenes run in a world of their own: `flip` swaps the real one out for a single frame and back again, so a scene can never touch a saved game. A new top-level `let` that a scene could change must be added to the list in `tour`
- Zoom with the two magnifier buttons, + and -, the mouse wheel or a two-finger pinch (`zoomTo`, `NEAR`). Only the forest zooms. The page itself is kept from zooming, and if a phone zooms it anyway the page is shrunk back so every button stays on screen (`refit`)

## Play

The whole game is `index.html`. Run `npm start` and open the address it prints, or host the folder on GitHub Pages.

**Playing together:** press *Invite friends* and send the link. Everyone with the same link is in the same forest.
Players' browsers connect directly to each other using [PeerJS](https://peerjs.com) and its free public server, so no account or server of your own is needed. A direct connection lets the players' browsers see each other's internet address, so share the link only with people you know.

**Playing with anyone online:** press *Play with anyone online* to join the open forest, which holds up to eight players before a new one starts. There is no chat. Everyone gets a made-up animal name, typed names are never sent, and traffic goes through PeerJS's public relay so players can't see each other's internet address.

Progress is saved in each player's own browser. To carry on somewhere else, open More, then Save code, and paste the code there. The code holds the game and the player's name, and never the owner's secret code.

## Change the game

The owner's fire sword hits for 70, a little more than any other sword: small creatures fall in one hit, a troll in three, a dragon in five. Change `d` in the `SWORDS.push` line to tune it. It is unlocked by a secret code, typed as the player name on the start screen or opened once as `#sword=code`, and that browser then remembers it. Only a SHA-256 fingerprint of the code (`OWNER` in `index.html`) is in this repository, so never commit the code itself. To change the code, replace the fingerprint with the SHA-256 of `treehouse:` followed by 14 lowercase letters and digits.

Most numbers are near the top of the script in `index.html`, under "rules you can tune": monster health, sword damage, day length and so on. Upgrade costs are in `HOUSES` and `HEARTS`. Shop prices are in `GOODS`, and the wizard's spells are in `SPELLS`.

## Test

`npm install`, `npx playwright install chromium`, then `npm test`. Each line prints PASS or FAIL.

`peerjs.min.js` is PeerJS 1.5.5 (MIT, see `peerjs.LICENSE.txt`).
