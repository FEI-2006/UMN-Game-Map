'use strict';

function createStudent(palette = {}) {
  const model = new THREE.Group();
  model.name = 'Campus student';
  const body = new THREE.Group();
  model.add(body);

  const unit = new THREE.BoxGeometry();
  const material = new THREE.MeshLambertMaterial({vertexColors: true});
  const color = new THREE.Color();
  const {wine=0x971536, oxblood=0x64152a, gold=0xffc332, ivory=0xfff0ce} = palette;
  const denim = 0x273452, cuffs = 0x42516c, sole = 0x242536;
  const {skin=0xe9a371, blush=0xd67f5d, hair=0x382325, dark=0x241b23} = palette;

  // Merge each moving part once. Its origin is the joint, not the box center.
  function part(name, x, y, z, build) {
    const positions = [], normals = [], colors = [], indices = [];
    function block(cx, cy, cz, width, height, depth, shade) {
      const start = positions.length / 3;
      const point = unit.attributes.position;
      color.set(shade);
      for (let i = 0; i < point.count; i++) {
        positions.push(cx + point.getX(i) * width,
          cy + point.getY(i) * height, cz + point.getZ(i) * depth);
        colors.push(color.r, color.g, color.b);
      }
      normals.push(...unit.attributes.normal.array);
      for (const index of unit.index.array) indices.push(start + index);
    }
    build(block);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    body.add(mesh);
    return mesh;
  }

  part('Varsity jacket', 0, .7, 0, block => {
    block(0, .348, 0, .702, .654, .414, wine);
    block(0, .045, 0, .71, .09, .43, oxblood);
    block(0, .051, 0, .714, .032, .435, gold);
    block(0, .653, .01, .646, .084, .454, oxblood);
    block(0, .642, .017, .652, .03, .46, gold);
    block(0, .61, -.226, .206, .143, .031, ivory);
    block(0, .33, -.212, .039, .498, .023, oxblood);
    for (let i = 0; i < 4; i++) block(0, .131 + .117 * i, -.231, .035, .035, .02, gold);
    for (const side of [-1, 1]) {
      block(.216 * side, .2, -.214, .143, .038, .025, oxblood);
      block(.216 * side, .221, -.221, .143, .018, .024, gold);
      block(.31 * side, .341, .206, .032, .498, .019, oxblood);
    }
    block(-.186, .458, -.216, .126, .112, .025, ivory);
    block(-.186, .458, -.232, .075, .067, .016, wine);

    // A gold chenille letter with a dark stitched edge on the back.
    const rows = ['11100000111','11110001111','01111011110','01101110110',
      '01100100110','01100000110','01100000110','11110001111'];
    for (const [row, pixels] of rows.entries()) {
      for (const run of pixels.matchAll(/1+/g)) {
        const width = run[0].length;
        const x = (run.index + width / 2 - 5.5) * .048;
        const y = .539 - row * .05;
        block(x, y - .01, .218, width * .048 + .026, .084, .025, oxblood);
        block(x, y, .236, width * .048 + .001, .051, .018, gold);
      }
    }
  });

  const head = part('Head and headphones', 0, 1.4, 0, block => {
    block(0, .335, -.018, .788, .663, .726, skin);
    block(0, .414, .234, .844, .552, .396, hair);
    block(0, .579, 0, .879, .276, .828, hair);
    block(0, .717, .015, .717, .103, .693, 0x462928);
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * .103;
      const back = [.107,.07,.098,.116,.087,.061,.109,.094][i];
      const fringe = [.343,.433,.483,.494,.465,.409,.382,.304][i];
      block(x, back + .127, .393, .104, .254, .092, i % 3 === 1 ? 0x462829 : hair);
      block(x, fringe + .084, -.399, .104, .168, .069, i % 3 === 0 ? 0x482928 : hair);
    }
    block(-.166, .675, -.352, .421, .157, .17, 0x51302a);
    block(-.264, .739, -.268, .195, .111, .164, 0x59342b);
    block(.205, .657, -.373, .258, .105, .118, 0x442724);
    block(0, .771, .081, .808, .082, .137, gold);
    for (const s of [-1, 1]) {
      block(s * .402, .678, .081, .105, .191, .137, gold);
      block(s * .442, .469, .081, .042, .289, .119, 0xd98c22);
      block(s * .418, .306, .029, .069, .259, .248, dark);
      block(s * .457, .309, .024, .045, .216, .213, gold);
      block(s * .481, .308, .024, .017, .115, .122, wine);
      block(s * .193, .289, -.385, .13, .124, .023, 0xfff5e3);
      block(s * .175, .287, -.401, .077, .124, .021, dark);
      block(s * .175 - .018, .324, -.416, .028, .029, .015, 0xffffff);
      block(s * .19, .391, -.39, .15, .037, .023, hair);
      block(s * .273, .195, -.384, .098, .043, .014, blush);
      block(s * .074, .132, -.39, .035, .036, .025, 0x7f402f);
    }
    block(0, .115, -.391, .121, .033, .022, 0x7f402f);
    block(0, .212, -.391, .061, .049, .049, 0xe69563);
  });

  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    arms.push(part('Sleeve', side * .472, 1.309, 0, block => {
      block(0, -.194, 0, .239, .507, .349, ivory);
      block(0, -.076, 0, .244, .079, .354, wine);
      block(0, -.14, 0, .244, .034, .354, gold);
      block(0, -.452, 0, .224, .111, .322, wine);
      block(0, -.456, 0, .229, .036, .328, gold);
      block(0, -.574, -.01, .195, .147, .247, skin);
    }));
    legs.push(part('Leg and sneaker', side * .178, .718, 0, block => {
      block(0, -.273, 0, .308, .562, .331, denim);
      block(0, -.499, 0, .315, .074, .346, cuffs);
      block(0, -.581, -.01, .303, .098, .337, ivory);
      block(0, -.614, -.055, .317, .117, .45, wine);
      block(0, -.605, .172, .322, .04, .029, gold);
      block(0, -.625, -.238, .319, .089, .139, ivory);
      block(0, -.674, -.06, .331, .059, .497, ivory);
      block(0, -.705, -.06, .33, .026, .495, sole);
    }));
  }
  unit.dispose();

  // A contact shadow stays with the feet even when the scenery uses a baked map.
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.53, 8),
    new THREE.MeshBasicMaterial({color: 0x241930, transparent: true, opacity: .27, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.y = .72;
  shadow.position.y = .059;
  model.add(shadow);

  let lastTime, phase = 0, stride = 0, lift = 0;
  function animate(timeSeconds, moveSpeed, airborne) {
    const dt = lastTime === undefined ? 1 / 60 : Math.max(0, Math.min(timeSeconds - lastTime, .1));
    lastTime = timeSeconds;
    const blend = 1 - Math.exp(-dt * 17);
    stride += (Math.min(1, Math.abs(moveSpeed) / 6.5) - stride) * blend;
    lift += (Number(airborne) - lift) * blend;
    phase += dt * (5.5 + Math.min(11, Math.abs(moveSpeed)) * .86) * (1 - lift);
    const swing = Math.sin(phase) * stride * (1 - lift);
    const idle = Math.sin(timeSeconds * 2.3) * (1 - stride) * (1 - lift);
    shadow.visible = !airborne;
    body.position.y = .04 * Math.abs(swing);
    head.rotation.y = .068 * Math.sin(timeSeconds * 1.34) * (1 - stride);
    head.rotation.x = .024 * idle + .07 * lift;
    head.position.y = 1.4 + .008 * idle;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      legs[i].rotation.x = side * .68 * swing + (i === 0 ? .64 : -.46) * lift;
      const angle = legs[i].rotation.x;
      const shoeEdge = angle > 0 ? .1875 : -.3075;
      const lowPoint = .718 * (1 - Math.cos(angle)) - shoeEdge * Math.sin(angle);
      body.position.y = Math.max(body.position.y, -lowPoint);
      arms[i].rotation.x = -side * .62 * swing + .055 * idle + (i === 0 ? -.33 : .68) * lift;
      arms[i].rotation.z = side * (.038 + .026 * idle + .44 * lift);
    }
  }
  return {model, animate};
}
