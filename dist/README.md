# Game source

This folder is the complete static game. Serve it as the web root with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the map](http://127.0.0.1:8000/).

## Where to edit

- `index.html` loads the scripts in dependency order and defines the interface.
- `play.js`, `avatar.js`, `map.js` and `directory.js` handle movement, the player, map selection and fast travel.
- `terrain.js` projects the campus and streams nearby tiles. `survey.js` and `catalog7.js` contain the map snapshots.
- `architecture.js`, `envelope7.js`, `relief.js` and `render7.js` build the walls, roofs, openings and street fixtures.
- `match6.js`, `views6.js` and `archive6.js` manage the optional comparisons.

Keep script order intact. Run `node smoke.cjs` from the repository root after a change. See the [third-party notices](../THIRD_PARTY_NOTICES.md) before reusing map layers or photos.
