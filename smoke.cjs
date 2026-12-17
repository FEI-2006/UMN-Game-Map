'use strict';

// Run "node smoke.cjs" from the repository root using Node.js 18+.
// This exercises the game logic without opening a window or fetching any data.
// Real GPU rendering and the optional online panorama viewer need a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.resolve('dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const files = Array.from(
  html.matchAll(/<script\b[^>]*?\bsrc=["']([^"'?#]+)[^"']*["']/gi),
  match => match[1]
);
const THREE = require(path.join(dist, 'three.min.js'));
const noop = () => {};
THREE.WebGLRenderer = class {
  shadowMap = {};
  setSize() {}
  setPixelRatio() {}
  render() {}
};

function element() {
  return {
    dataset: {}, style: {}, children: [], attrs: {}, textContent: '', hidden: false,
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren(...children) { this.children = children; },
    setAttribute(key, value) { this.attrs[key] = String(value); },
    getAttribute(key) { return this.attrs[key]; },
    showModal() { this.open = true; },
    close() { this.open = false; },
    addEventListener: noop,
    getContext() { return new Proxy({}, { get: () => noop }); }
  };
}

const elements = new Map();
const document = {
  createElement: element,
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  }
};
const context = vm.createContext({
  assert, console, document, THREE, atob, URLSearchParams, location: { search: '' },
  Path2D: class { moveTo() {} lineTo() {} closePath() {} },
  innerWidth: 1280, innerHeight: 810, devicePixelRatio: 1,
  requestAnimationFrame: noop, addEventListener: noop, clearTimeout: noop, setTimeout: noop
});

// Read scripts in the same order as the browser, excluding the WebGL driver
// loaded above. Syntax-check optional browser-only viewers without starting them.
const last = files.indexOf('directory.js');
assert.ok(last >= 0, 'Missing directory script');
for (const [index, file] of files.entries()) {
  if (file === 'three.min.js') continue;
  const script = new vm.Script(fs.readFileSync(path.join(dist, file), 'utf8'), { filename: file });
  if (index <= last) script.runInContext(context);
}

function checkCampus() {
  allSites7();
  const ids = () => destinationList.children.map(button => button.dataset.building);
  assert.equal(seenSites.size, 397, 'Unexpected site count');
  assert.equal(ids().length, seenSites.size);
  assert.equal(new Set(ids()).size, seenSites.size, 'Repeated directory ID');

  function search(query) {
    searchBox.value = query;
    searchDirectory();
    return ids();
  }
  assert.equal(search('Commonwealth Terrace Student Housing').length, 57);
  assert.equal(search('10-056').join(), '10-056');
  assert.equal(search('01-126G').join(), '01-126G');
  assert.ok(search('1445 Gortner').includes('02-411'));

  let built = 0;
  for (const tile of tiles.values()) {
    if (!tile.buildings.length) continue;
    const group = new THREE.Group();
    masonry(tile, group);
    raisedFacades(tile, group);
    renderFacilities7(tile, group);
    group.traverse(object => {
      if (!object.geometry) return;
      const vertices = object.geometry.attributes.position.array;
      assert.ok(vertices.every(Number.isFinite), 'Invalid vertex in tile ' + tile.key);
      if (object.isInstancedMesh) {
        assert.ok(object.instanceMatrix.array.every(Number.isFinite), 'Invalid transform in tile ' + tile.key);
      }
    });
    built += tile.buildings.length;
  }
  assert.equal(built, survey.buildings.length, 'A building was omitted from the tile index');

  // Mesh generation was exercised above. Keep collision checks local here.
  updateTiles = () => {};
  for (const record of directory) {
    const destination = arrival(record);
    assert.ok(destination, 'No approach to ' + record.name);
    teleport(destination);
    update(0.015, 2);
    assert.ok(canWalk(player.x, player.z), 'Blocked arrival at ' + record.name);
    if (record.kind !== 'building') continue;
    assert.ok(student.model.visible, 'Missing avatar at ' + record.ref);
    assert.equal($('location').textContent, record.name, 'Incorrect title at ' + record.ref);
    assert.ok($('address7').textContent.includes(record.ref), 'Incorrect ID at ' + record.ref);
  }

  const routes = [...riverCrossings, ...mallSpans];
  for (const route of routes) {
    for (const [index, segment] of route.segments.entries()) {
      const length = segment.length ?? segment.span;
      const steps = Math.ceil(length / 0.12);
      for (let j = 0; j <= steps; j++) {
        const t = length * j / steps;
        const x = segment.x + segment.dx * t;
        const z = segment.z + segment.dz * t;
        if (index === 0 && j === 0) Object.assign(player, { x, z, y: floorHeight(x, z) });
        assert.ok(canWalk(x, z), 'Blocked crossing on ' + (route.id || route.kind));
        Object.assign(player, { x, z, y: floorHeight(x, z) });
      }
    }
  }
  console.log('PASS:', seenSites.size, 'sites,', built, 'footprints,', directory.length,
    'destinations,', routes.length, 'crossing and stair routes.');
}

vm.runInContext('(' + checkCampus.toString() + ')()', context, { filename: 'checkCampus' });
