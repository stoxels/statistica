# The World of Statistica

A walkable pixel-art world for the puzzle game STOXELS. Work in progress: terrain and layout come first.

- `index.html`: start page
- `statistica-pixel-world/`: the world. Built by `node build.mjs` from `src/`, do not edit the pages by hand
- `world-map/`: map of all worlds for marking feedback. Pictures are taken by `node build-map.mjs <world>`. The maps inside the game use the same pictures, so take them again after changing a world
- `pixel-art-showcase/`: the heroes, needed by the build

Fast travel: every world has an Entangler (`src/relay.js`, table `RELAY9` holds the places). Stepping onto it links it, E on it opens the choice.
