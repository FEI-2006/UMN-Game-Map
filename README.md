# UMN Game Map

Walk through the University of Minnesota Twin Cities in a browser-based voxel game. Start at Northrop Plaza, cross the Mississippi on the Washington Avenue Bridge, or jump to a greenhouse on the St. Paul campus.

The map has **600 fast-travel destinations**, including **397 campus sites**. Its 12,242 building footprints include surrounding neighborhoods and individual parts of larger buildings.

## Play locally

[Download the ZIP](https://github.com/FEI-2006/UMN-Game-Map/archive/refs/heads/main.zip) and extract it, or clone the repository.

```sh
git clone https://github.com/FEI-2006/UMN-Game-Map.git
cd UMN-Game-Map
```

From the project folder, start a local server with Python 3.7 or newer.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the game](http://127.0.0.1:8000/) in a WebGL-capable browser. All game scripts, fonts and local images are included. No package installation or API key is required.

## Your first walk

Press **M** and search by name, address or building ID. Try [Station 19](http://127.0.0.1:8000/?building=01-234) on the East Bank, [Plant Growth Facilities-West 369](http://127.0.0.1:8000/?building=02-369) in St. Paul or [Commonwealth Terrace Student Housing](http://127.0.0.1:8000/?building=10-056). These links open your local copy while the server is running.

| Action | Control |
| --- | --- |
| Walk and look around | WASD or arrow keys, drag to look |
| Run or jump | Hold Shift or press Space |
| Switch camera | C |
| Toggle aerial view | V |
| Open campus map | G |
| Search and fast travel | M |
| Compare a reference view | B |
| Return to Northrop Mall | R |
| Toggle fullscreen | F |

## How close is the model?

The game combines building footprints, elevation measurements, mapped entrances, trees and transit stops. Roofs, walls, street details and camera heights vary in accuracy. The model is a snapshot and should not be used for wayfinding or accessibility decisions.

The comparison viewer has 12 online Google Street View positions and three locally stored photographs with voxel reliefs. Google serves its own panoramas. Network access is optional for exploring the map.

## Develop and test

The [game source](dist/README.md) runs directly from `dist/index.html`. Edit the scripts in `dist/` and reload your browser. The following optional commands use Node.js 18 or newer and its built-in modules.

```sh
node smoke.cjs
node bundle.cjs
```

The smoke test checks geometry, arrival points, building labels and walkable crossings without a GPU. The bundler writes a standalone `UMN-Game-Map.html` that opens offline. It will not overwrite an existing file. Use `node bundle.cjs my-map.html` to choose another name.

For a map correction, please include the building ID, where you were standing, what looked wrong and a source that shows the correct detail.

## License and credits

Original game code is available under the [MIT License](LICENSE). Map data, photographs, the font and Three.js have separate terms. See [third-party notices](THIRD_PARTY_NOTICES.md) for credits, licenses and reuse limits, including © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

This independent project is unaffiliated with the University of Minnesota.
