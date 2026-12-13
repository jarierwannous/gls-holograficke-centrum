// Architectural details, upgraded laboratory furniture, recognizable scientific equipment,
// and subtle continuous environmental animations for Holografické centrum 2.0.

import { createConsoleScreenTexture } from './lab-materials.js';

export const FLOOR_Y = -3.08;
export const BENCH_TOP_Y = -1.42;

/**
 * Helper to create a mesh with explicit shadow flags.
 */
function makeMesh(THREE, geo, mat, x, y, z, parent, { cast = false, receive = false } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

/**
 * Builds the upgraded room architecture: oak floor, textured light-gray walls,
 * acoustic ribbed ceiling with recessed LED luminaires, baseboards, wall bays,
 * back-wall scientific display board, and upgraded walnut-and-glass double doors.
 */
export function buildLaboratoryArchitecture(THREE, scene, mats) {
  const room = new THREE.Group();
  room.name = 'LabArchitecture';
  scene.add(room);

  // 1. Single seamless oak plank floor (no overlapping boxes or Z-fighting)
  const floorGeo = new THREE.BoxGeometry(52, 0.4, 45);
  makeMesh(THREE, floorGeo, mats.woodFloor, 0, FLOOR_Y - 0.2, -2, room, { cast: false, receive: true });

  // 2. Light-gray textured walls (receive shadows cleanly, no exterior wall shadow artifact)
  makeMesh(THREE, new THREE.BoxGeometry(52, 17.6, 0.46), mats.wall, 0, 5.5, -23, room, { cast: false, receive: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.42, 17.6, 45), mats.wall, -26, 5.5, -2, room, { cast: false, receive: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.42, 17.6, 45), mats.wall, 26, 5.5, -2, room, { cast: false, receive: true });

  // 3. Ceiling slab + architectural acoustic ribs + recessed linear LED luminaires
  makeMesh(THREE, new THREE.BoxGeometry(52, 0.3, 45), mats.ceiling, 0, 14.3, -2, room, { cast: false, receive: false });

  const ribGeo = new THREE.BoxGeometry(51.2, 0.22, 0.56);
  const housingGeo = new THREE.BoxGeometry(17.5, 0.09, 0.46);
  const diffuserGeo = new THREE.BoxGeometry(17.1, 0.04, 0.32);

  for (let z = -20; z <= 20; z += 4.5) {
    makeMesh(THREE, ribGeo, mats.ceilingRib, 0, 14.04, z, room, { cast: false, receive: false });
    // Paired linear LED recessed troffers between acoustic ribs
    if (z < 18) {
      const lz = z + 2.25;
      for (const lx of [-11.5, 11.5]) {
        makeMesh(THREE, housingGeo, mats.brushedAluminum, lx, 14.11, lz, room, { cast: false, receive: false });
        makeMesh(THREE, diffuserGeo, mats.ceilingLed, lx, 14.06, lz, room, { cast: false, receive: false });
      }
    }
  }

  // Subtle recessed architectural downlights along back wall wash
  const spotRingGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.05, 16);
  const spotGlowGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16);
  for (let x = -18; x <= 18; x += 9) {
    makeMesh(THREE, spotRingGeo, mats.brushedAluminum, x, 14.12, -20.5, room);
    makeMesh(THREE, spotGlowGeo, mats.ceilingLed, x, 14.09, -20.5, room);
  }

  // 4. Vertical architectural wall pilasters (clean brushed aluminum accents)
  const pilasterGeo = new THREE.BoxGeometry(0.16, 17.2, 0.22);
  const stripGeo = new THREE.BoxGeometry(0.05, 10.5, 0.05);
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xb7e9f8, transparent: true, opacity: 0.42, toneMapped: false });
  for (let x = -23; x <= 23; x += 4.6) {
    makeMesh(THREE, pilasterGeo, mats.brushedAluminum, x, 5.5, -22.7, room, { cast: false, receive: true });
    if (Math.abs(x) > 10) {
      makeMesh(THREE, stripGeo, stripMat, x, 6.2, -22.57, room);
    }
  }

  // 5. Perimeter aluminum baseboards & wall crown molding
  makeMesh(THREE, new THREE.BoxGeometry(51.6, 0.26, 0.14), mats.baseboard, 0, FLOOR_Y + 0.13, -22.72, room);
  makeMesh(THREE, new THREE.BoxGeometry(51.6, 0.26, 0.14), mats.baseboard, 0, FLOOR_Y + 0.13, 20.3, room);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 0.26, 44.6), mats.baseboard, -25.72, FLOOR_Y + 0.13, -2, room);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 0.26, 44.6), mats.baseboard, 25.72, FLOOR_Y + 0.13, -2, room);

  // Subtle metallic floor guide rings inlaid flush around central holocube
  for (const [r, op, col] of [[6.5, 0.16, '#84d4ea'], [9.5, 0.12, '#9ecbe0'], [13.2, 0.08, '#b9d4e2'], [17.8, 0.06, '#c5dae5']]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.022, 6, 120),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, toneMapped: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = FLOOR_Y + 0.012;
    room.add(ring);
  }

  // 6. Upgraded Back Wall Info Board (at exact existing position 0, 4.9, -22.45)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 4.9, -22.55);
  room.add(boardGroup);
  // Outer brushed aluminum frame
  makeMesh(THREE, new THREE.BoxGeometry(16.8, 5.2, 0.22), mats.brushedAluminum, 0, 0, 0, boardGroup, { cast: true, receive: true });
  // Dark bevel inner frame
  makeMesh(THREE, new THREE.BoxGeometry(16.1, 4.65, 0.16), mats.darkSteel, 0, 0, 0.07, boardGroup);
  // Crisp Slovak scientific display graphic
  makeMesh(THREE, new THREE.PlaneGeometry(15.7, 4.35), mats.wallBoard, 0, 0, 0.16, boardGroup);
  // Top thin cyan architectural accent rail
  makeMesh(THREE, new THREE.BoxGeometry(16.4, 0.04, 0.06), new THREE.MeshBasicMaterial({ color: 0x76e6f5, toneMapped: false }), 0, 2.62, 0.1, boardGroup);

  // 7. Upgraded Back-Wall Architectural Display Alcoves (replacing flat panels at x=-17 and x=+17)
  buildBackWallDisplayBay(THREE, room, mats, -17, 5.3, -22.52, 'chem');
  buildBackWallDisplayBay(THREE, room, mats, 17, 5.3, -22.52, 'math');

  // 8. Upgraded Walnut Double Glass Doors on Left Wall (exact existing position -25.5, 0.1, -7.5)
  buildLeftWallDoor(THREE, room, mats, 0.1, -7.5);

  // 9. Upgraded Floating Walnut Wall Shelves (exact existing positions, now populated!)
  buildSideWallShelves(THREE, room, mats, 'left', 9.8, [4.35, 2.65, 0.95], 4.4, 1);
  buildSideWallShelves(THREE, room, mats, 'left', 16.2, [4.6, 3.0, 1.4], 3.6, 2);
  buildSideWallShelves(THREE, room, mats, 'right', 9.8, [4.35, 2.65, 0.95], 4.4, 3);
  buildSideWallShelves(THREE, room, mats, 'right', 1.8, [4.8, 3.15], 3.7, 4);
  buildSideWallShelves(THREE, room, mats, 'right', -10.6, [4.1, 2.4, 0.9], 4.1, 5);

  return room;
}

/**
 * Recessed backlit architectural shelving bay on the back wall (x = ±17).
 */
function buildBackWallDisplayBay(THREE, parent, mats, x, y, z, theme) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  // Outer surround frame
  makeMesh(THREE, new THREE.BoxGeometry(6.4, 7.6, 0.18), mats.wallBay, 0, 0, -0.04, g, { receive: true });
  makeMesh(THREE, new THREE.BoxGeometry(6.5, 0.14, 0.36), mats.bayFrame, 0, 3.8, 0.06, g);
  makeMesh(THREE, new THREE.BoxGeometry(6.5, 0.14, 0.36), mats.bayFrame, 0, -3.8, 0.06, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 7.6, 0.36), mats.bayFrame, -3.2, 0, 0.06, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 7.6, 0.36), mats.bayFrame, 3.2, 0, 0.06, g);

  const shelfYs = [-2.2, -0.1, 2.0];
  for (const sy of shelfYs) {
    makeMesh(THREE, new THREE.BoxGeometry(6.1, 0.14, 0.72), mats.walnut, 0, sy, 0.34, g, { cast: true, receive: true });
    makeMesh(THREE, new THREE.BoxGeometry(6.14, 0.06, 0.06), mats.walnutDark, 0, sy - 0.01, 0.70, g);
    // Warm recessed under-shelf LED light bar
    makeMesh(THREE, new THREE.BoxGeometry(5.6, 0.025, 0.04), mats.shelfLed, 0, sy - 0.08, 0.16, g);
  }

  // Populate shelves cleanly without clutter
  if (theme === 'chem') {
    // Bottom shelf: neat reference books & amber reagent bottles
    addBookRow(THREE, g, mats, -2.1, -2.13, 0.36, 7);
    addErlenmeyerFlask(THREE, g, mats, 0.4, -2.13, 0.38, 0.48, 0x38bdf8);
    addErlenmeyerFlask(THREE, g, mats, 1.35, -2.13, 0.34, 0.42, 0x34d399);
    addReagentBottle(THREE, g, mats, 2.25, -2.13, 0.38, 0xd97706);

    // Middle shelf: beaker trio + small molecular display
    addBeaker(THREE, g, mats, -2.1, -0.03, 0.38, 0.44, 0x818cf8);
    addBeaker(THREE, g, mats, -1.35, -0.03, 0.36, 0.34, 0x22d3ee);
    const miniMol = buildCompactMolecule(THREE, mats, 0.72);
    miniMol.position.set(0.3, -0.03, 0.36);
    g.add(miniMol);
    addReagentBottle(THREE, g, mats, 1.9, -0.03, 0.36, 0x0ea5e9);
    addReagentBottle(THREE, g, mats, 2.45, -0.03, 0.36, 0x10b981);

    // Top shelf: specimen jars & prism solids
    addSpecimenJar(THREE, g, mats, -1.8, 2.07, 0.38, 0x5eead4);
    addSpecimenJar(THREE, g, mats, -0.7, 2.07, 0.38, 0xa78bfa);
    addBookRow(THREE, g, mats, 1.2, 2.07, 0.36, 6);
  } else {
    // Math / Physics shelf bay
    // Bottom shelf: reference books & polyhedra
    addBookRow(THREE, g, mats, -2.0, -2.13, 0.36, 8);
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 0), mats.matteWhite);
    ico.position.set(0.65, -1.68, 0.38);
    g.add(ico);
    const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.brass);
    oct.position.set(1.9, -1.7, 0.38);
    g.add(oct);

    // Middle shelf: geometric solids + optical globe
    const dod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mats.brushedAluminum);
    dod.position.set(-1.95, 0.38, 0.38);
    g.add(dod);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 24), mats.matteSlate);
    cone.position.set(-0.75, 0.36, 0.38);
    g.add(cone);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 14, 28), mats.brass);
    torus.position.set(0.6, 0.42, 0.38);
    torus.rotation.y = 0.4;
    g.add(torus);
    addBookRow(THREE, g, mats, 1.9, -0.03, 0.36, 5);

    // Top shelf: flasks & crystal cube
    addSpecimenJar(THREE, g, mats, -1.7, 2.07, 0.38, 0xfbbf24);
    addErlenmeyerFlask(THREE, g, mats, 0.0, 2.07, 0.38, 0.46, 0x38bdf8);
    addSpecimenJar(THREE, g, mats, 1.7, 2.07, 0.38, 0x34d399);
  }
}

/**
 * Upgraded walnut-and-glass double doors on the left wall (preserving exact location & size).
 */
function buildLeftWallDoor(THREE, parent, mats, y, z) {
  const g = new THREE.Group();
  parent.add(g);

  // Outer casing & architectural transom frame
  makeMesh(THREE, new THREE.BoxGeometry(0.28, 9.6, 5.42), mats.walnutDark, -25.68, y + 0.55, z, g, { receive: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 9.75, 0.26), mats.walnutTrim, -25.44, y + 0.55, z - 2.6, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 9.75, 0.26), mats.walnutTrim, -25.44, y + 0.55, z + 2.6, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 0.26, 5.46), mats.walnutTrim, -25.44, y + 5.34, z, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.14, 0.24, 5.46), mats.walnutTrim, -25.44, y + 4.08, z, g);

  // Upper glass transom window above doors
  makeMesh(THREE, new THREE.BoxGeometry(0.05, 1.0, 4.9), mats.doorGlass, -25.48, y + 4.71, z, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.06, 1.02, 0.08), mats.walnutTrim, -25.46, y + 4.71, z, g);

  // Double walnut door leaves
  for (const dz of [-1.23, 1.23]) {
    makeMesh(THREE, new THREE.BoxGeometry(0.12, 7.86, 2.42), mats.walnut, -25.52, y + 0.02, z + dz, g, { cast: true, receive: true });
    // Clearcoat reflective glass vision panel
    makeMesh(THREE, new THREE.BoxGeometry(0.04, 5.6, 1.56), mats.doorGlass, -25.43, y + 0.35, z + dz, g);
    // Frosted safety glass horizontal accent bars
    makeMesh(THREE, new THREE.BoxGeometry(0.045, 0.14, 1.54), mats.matteWhite, -25.41, y + 0.25, z + dz, g);
    makeMesh(THREE, new THREE.BoxGeometry(0.045, 0.05, 1.54), mats.matteWhite, -25.41, y + 0.45, z + dz, g);

    // Molded timber window trim
    makeMesh(THREE, new THREE.BoxGeometry(0.06, 5.82, 0.10), mats.walnutTrim, -25.44, y + 0.35, z + dz - 0.80, g);
    makeMesh(THREE, new THREE.BoxGeometry(0.06, 5.82, 0.10), mats.walnutTrim, -25.44, y + 0.35, z + dz + 0.80, g);
    makeMesh(THREE, new THREE.BoxGeometry(0.06, 0.10, 1.70), mats.walnutTrim, -25.44, y + 3.22, z + dz, g);
    makeMesh(THREE, new THREE.BoxGeometry(0.06, 0.10, 1.70), mats.walnutTrim, -25.44, y - 2.52, z + dz, g);

    // Brushed stainless kickplate at bottom of each door leaf
    makeMesh(THREE, new THREE.BoxGeometry(0.03, 0.56, 2.26), mats.brushedAluminum, -25.44, y - 3.58, z + dz, g);
  }

  // Center astragal seam & stainless push-pull bar handles
  makeMesh(THREE, new THREE.BoxGeometry(0.04, 7.86, 0.08), mats.walnutDark, -25.43, y + 0.02, z, g);
  for (const hz of [-0.22, 0.22]) {
    makeMesh(THREE, new THREE.CylinderGeometry(0.032, 0.032, 1.15, 12), mats.chrome, -25.30, y - 0.12, z + hz, g);
    makeMesh(THREE, new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), mats.chrome, -25.38, y + 0.32, z + hz, g).rotation.z = Math.PI / 2;
    makeMesh(THREE, new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), mats.chrome, -25.38, y - 0.56, z + hz, g).rotation.z = Math.PI / 2;
  }
}

/**
 * Upgraded floating walnut shelves with steel brackets, warm LED underlight, and organized lab items.
 */
function buildSideWallShelves(THREE, parent, mats, side, zCenter, ys, width, variant) {
  const dir = side === 'left' ? 1 : -1;
  const x = side === 'left' ? -25.42 : 25.42;

  ys.forEach((y, idx) => {
    // Rich walnut shelf plank
    makeMesh(THREE, new THREE.BoxGeometry(0.76, 0.14, width), mats.walnut, x + dir * 0.22, y, zCenter, parent, { cast: true, receive: true });
    // Darker beveled front lip
    makeMesh(THREE, new THREE.BoxGeometry(0.07, 0.09, width + 0.04), mats.walnutDark, x + dir * 0.59, y - 0.01, zCenter, parent);
    // Warm recessed under-shelf LED strip
    makeMesh(THREE, new THREE.BoxGeometry(0.04, 0.025, width - 0.4), mats.shelfLed, x + dir * 0.12, y - 0.08, zCenter, parent);

    // Sculpted brushed-steel L-brackets
    for (const bz of [zCenter - width * 0.34, zCenter, zCenter + width * 0.34]) {
      makeMesh(THREE, new THREE.BoxGeometry(0.08, 0.42, 0.10), mats.darkSteel, x - dir * 0.08, y - 0.26, bz, parent);
      makeMesh(THREE, new THREE.BoxGeometry(0.56, 0.07, 0.10), mats.darkSteel, x + dir * 0.20, y - 0.10, bz, parent);
    }

    // Curated scientific props resting flush on top of shelf (y + 0.07)
    const sy = y + 0.07;
    const sx = x + dir * 0.24;
    if ((variant + idx) % 3 === 0) {
      addErlenmeyerFlask(THREE, parent, mats, sx, sy, zCenter - width * 0.28, 0.44, 0x38bdf8);
      addBeaker(THREE, parent, mats, sx, sy, zCenter - width * 0.04, 0.38, 0xa78bfa);
      addReagentBottle(THREE, parent, mats, sx, sy, zCenter + width * 0.22, 0x10b981);
    } else if ((variant + idx) % 3 === 1) {
      const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.30, 0), mats.matteWhite);
      ico.position.set(sx, sy + 0.30, zCenter - width * 0.24);
      parent.add(ico);
      const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.brass);
      oct.position.set(sx, sy + 0.28, zCenter + width * 0.04);
      parent.add(oct);
      addSpecimenJar(THREE, parent, mats, sx, sy, zCenter + width * 0.28, 0x38bdf8);
    } else {
      addSpecimenJar(THREE, parent, mats, sx, sy, zCenter - width * 0.25, 0xfbbf24);
      addErlenmeyerFlask(THREE, parent, mats, sx, sy, zCenter + width * 0.05, 0.40, 0x34d399);
      addReagentBottle(THREE, parent, mats, sx, sy, zCenter + width * 0.28, 0xf472b6);
    }
  });
}

/**
 * Upgraded precision machined brushed-aluminum central plinth at (0, -2.67, 0).
 */
export function buildCentralPlinth(THREE, scene, mats) {
  const g = new THREE.Group();
  g.name = 'CentralPlinth';
  scene.add(g);

  // Lower beveled steel base
  makeMesh(THREE, new THREE.CylinderGeometry(3.95, 4.35, 0.34, 64), mats.darkSteel, 0, FLOOR_Y + 0.17, 0, g, { cast: true, receive: true });
  // Main brushed aluminum tier
  makeMesh(THREE, new THREE.CylinderGeometry(3.62, 3.85, 0.42, 64), mats.brushedAluminum, 0, FLOOR_Y + 0.54, 0, g, { cast: true, receive: true });
  // Satin white composite top deck
  makeMesh(THREE, new THREE.CylinderGeometry(3.38, 3.52, 0.14, 64), mats.ceramicTop, 0, FLOOR_Y + 0.82, 0, g, { cast: true, receive: true });
  // Recessed dark optical projection well in center
  makeMesh(THREE, new THREE.CylinderGeometry(2.15, 2.25, 0.06, 48), mats.matteSlate, 0, FLOOR_Y + 0.89, 0, g);

  // Subtle glowing holographic emitter rings on plinth & inlaid floor
  const emitterRingMat = new THREE.MeshBasicMaterial({ color: 0x76f3ff, transparent: true, opacity: 0.78, toneMapped: false });
  const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.038, 10, 96), emitterRingMat);
  emitterRing.rotation.x = -Math.PI / 2;
  emitterRing.position.y = FLOOR_Y + 0.91;
  g.add(emitterRing);

  const outerRingMat = new THREE.MeshBasicMaterial({ color: 0x76e8f7, transparent: true, opacity: 0.45, toneMapped: false });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.68, 0.025, 8, 96), outerRingMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = FLOOR_Y + 0.75;
  g.add(outerRing);

  // Floor rings around plinth matching original proportions
  for (const [i, r] of [4.55, 5.8, 8.65].entries()) {
    const fr = new THREE.Mesh(
      new THREE.TorusGeometry(r, i === 0 ? 0.032 : 0.02, 7, 120),
      new THREE.MeshBasicMaterial({ color: i === 0 ? '#73f2ff' : '#95cde2', transparent: true, opacity: i === 0 ? 0.42 : 0.18, toneMapped: false })
    );
    fr.rotation.x = -Math.PI / 2;
    fr.position.y = FLOOR_Y + 0.02;
    g.add(fr);
  }

  return { group: g, emitterRingMat, outerRingMat };
}

/**
 * Builds an upgraded laboratory console bench at exact existing (x, z) coordinates,
 * with cabinet seams, drawers, brushed aluminum pulls, recessed toe-kick, ceramic overhang top,
 * and an articulated slim data monitor with procedural telemetry display.
 */
function buildLabWorkbench(THREE, parent, mats, x, z, accentHex, facingZ = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (facingZ < 0) g.rotation.y = Math.PI;
  parent.add(g);

  // Recessed dark steel toe-kick resting flush on FLOOR_Y
  makeMesh(THREE, new THREE.BoxGeometry(4.06, 0.20, 1.92), mats.darkSteel, 0, FLOOR_Y + 0.10, 0, g, { cast: true, receive: true });
  // Main satin-steel cabinet body
  makeMesh(THREE, new THREE.BoxGeometry(4.24, 1.32, 2.12), mats.benchBody, 0, FLOOR_Y + 0.86, 0, g, { cast: true, receive: true });

  // Three organized cabinet drawer bays on front face (z = +1.07)
  for (const dx of [-1.36, 0, 1.36]) {
    for (const [dy, dh] of [[FLOOR_Y + 1.18, 0.42], [FLOOR_Y + 0.62, 0.56]]) {
      makeMesh(THREE, new THREE.BoxGeometry(1.24, dh, 0.05), mats.benchDrawer, dx, dy, 1.07, g, { receive: true });
      // Brushed aluminum bar pull handle
      makeMesh(THREE, new THREE.BoxGeometry(0.42, 0.035, 0.06), mats.brushedAluminum, dx, dy + dh * 0.22, 1.11, g);
    }
  }

  // Side vertical corner trims
  for (const sx of [-2.12, 2.12]) {
    makeMesh(THREE, new THREE.BoxGeometry(0.06, 1.32, 2.16), mats.brushedAluminum, sx, FLOOR_Y + 0.86, 0, g);
  }

  // Ceramic / Corian beveled lab countertop (top precisely at BENCH_TOP_Y = -1.42)
  makeMesh(THREE, new THREE.BoxGeometry(4.62, 0.14, 2.48), mats.ceramicTop, 0, BENCH_TOP_Y - 0.07, 0, g, { cast: true, receive: true });
  // Thin anodized aluminum edge band under countertop
  makeMesh(THREE, new THREE.BoxGeometry(4.56, 0.04, 2.42), mats.brushedAluminum, 0, BENCH_TOP_Y - 0.15, 0, g);

  // Subtle LED accent strip recessed below front lip
  const ledMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.72, toneMapped: false });
  makeMesh(THREE, new THREE.BoxGeometry(1.6, 0.035, 0.04), ledMat, 0, BENCH_TOP_Y - 0.16, 1.22, g);

  // Articulated rear slim telemetry display (shifted neatly to back edge so countertop stays spacious)
  const monX = -1.15;
  const monZ = -0.84;
  makeMesh(THREE, new THREE.CylinderGeometry(0.18, 0.22, 0.04, 16), mats.darkSteel, monX, BENCH_TOP_Y + 0.02, monZ, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10), mats.brushedAluminum, monX, BENCH_TOP_Y + 0.22, monZ, g);
  const monHead = new THREE.Group();
  monHead.position.set(monX, BENCH_TOP_Y + 0.54, monZ + 0.06);
  monHead.rotation.x = -0.14;
  g.add(monHead);
  makeMesh(THREE, new THREE.BoxGeometry(1.65, 0.62, 0.06), mats.darkSteel, 0, 0, 0, monHead, { cast: true });
  const screenTex = createConsoleScreenTexture(THREE, accentHex);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.1
  });
  makeMesh(THREE, new THREE.PlaneGeometry(1.55, 0.52), screenMat, 0, 0, 0.035, monHead);

  return g;
}

/**
 * Sleek modern laboratory stool tucked beside selected workstations.
 */
function buildLabStool(THREE, parent, mats, x, z) {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_Y, z);
  parent.add(g);

  // 5-star chrome base
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.42), mats.chrome);
    leg.position.set(Math.sin(a) * 0.20, 0.06, Math.cos(a) * 0.20);
    leg.rotation.y = a;
    leg.castShadow = true;
    g.add(leg);
  }
  // Pneumatic column & foot ring
  makeMesh(THREE, new THREE.CylinderGeometry(0.055, 0.065, 0.92, 14), mats.darkSteel, 0, 0.52, 0, g, { cast: true });
  const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), mats.chrome);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.34;
  g.add(footRing);
  // Cushioned ergonomic circular seat
  makeMesh(THREE, new THREE.CylinderGeometry(0.32, 0.30, 0.10, 24), mats.matteSlate, 0, 1.01, 0, g, { cast: true, receive: true });
}

/* ============================================================================
 * RECOGNIZABLE SCIENTIFIC EQUIPMENT BUILDERS
 * ==========================================================================*/

/**
 * 1. Detailed Compound Optical Microscope (binocular lab microscope with lit LED stage).
 */
function buildMicroscope(THREE, mats, scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  // Heavy contoured base
  makeMesh(THREE, new THREE.BoxGeometry(0.46, 0.08, 0.62), mats.matteWhite, 0, 0.04, 0, g, { cast: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.42, 0.05, 0.52), mats.darkSteel, 0, 0.09, -0.02, g);

  // Substage LED illuminator lens
  makeMesh(THREE, new THREE.CylinderGeometry(0.07, 0.08, 0.04, 16), mats.darkSteel, 0, 0.12, 0.12, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.048, 0.048, 0.02, 16), new THREE.MeshBasicMaterial({ color: 0xe6fbff, toneMapped: false }), 0, 0.145, 0.12, g);

  // Curved structural C-arm
  makeMesh(THREE, new THREE.BoxGeometry(0.12, 0.54, 0.14), mats.matteWhite, 0, 0.38, -0.18, g, { cast: true });
  const armTop = makeMesh(THREE, new THREE.BoxGeometry(0.12, 0.12, 0.34), mats.matteWhite, 0, 0.64, -0.04, g, { cast: true });
  armTop.rotation.x = 0.18;

  // Coaxial coarse/fine focus knobs on both sides
  for (const sx of [-0.09, 0.09]) {
    const k1 = makeMesh(THREE, new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), mats.darkSteel, sx, 0.28, -0.17, g);
    k1.rotation.z = Math.PI / 2;
    const k2 = makeMesh(THREE, new THREE.CylinderGeometry(0.042, 0.042, 0.04, 16), mats.chrome, sx + Math.sign(sx) * 0.025, 0.28, -0.17, g);
    k2.rotation.z = Math.PI / 2;
  }

  // Mechanical specimen stage + glass slide + clips
  makeMesh(THREE, new THREE.BoxGeometry(0.34, 0.03, 0.32), mats.matteSlate, 0, 0.34, 0.08, g, { cast: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.18, 0.01, 0.07), mats.labGlass, 0, 0.36, 0.10, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.03, 0.012, 0.11), mats.chrome, -0.07, 0.365, 0.08, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.03, 0.012, 0.11), mats.chrome, 0.07, 0.365, 0.08, g);

  // Revolving nosepiece turret + 3 objective lenses
  makeMesh(THREE, new THREE.CylinderGeometry(0.09, 0.10, 0.05, 18), mats.darkSteel, 0, 0.56, 0.10, g);
  const objColors = [0xef4444, 0x3b82f6, 0x22c55e];
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    const ox = Math.sin(a) * 0.045;
    const oz = 0.10 + Math.cos(a) * 0.045;
    makeMesh(THREE, new THREE.CylinderGeometry(0.022, 0.018, 0.11, 12), mats.chrome, ox, 0.49, oz, g);
    makeMesh(THREE, new THREE.CylinderGeometry(0.023, 0.023, 0.018, 12), new THREE.MeshStandardMaterial({ color: objColors[i], roughness: 0.3 }), ox, 0.51, oz, g);
  }

  // Optical head & inclined binocular eyepieces
  makeMesh(THREE, new THREE.CylinderGeometry(0.068, 0.068, 0.18, 16), mats.matteWhite, 0, 0.67, 0.08, g, { cast: true });
  for (const ex of [-0.042, 0.042]) {
    const tube = makeMesh(THREE, new THREE.CylinderGeometry(0.026, 0.030, 0.24, 14), mats.darkSteel, ex, 0.80, 0.16, g, { cast: true });
    tube.rotation.x = 0.62;
    const cup = makeMesh(THREE, new THREE.CylinderGeometry(0.032, 0.028, 0.035, 14), mats.matteSlate, ex, 0.89, 0.23, g);
    cup.rotation.x = 0.62;
  }

  return g;
}

/**
 * 2. Sleek Astronomical Refractor Telescope on Tripod (standalone floor centerpiece).
 */
function buildTelescope(THREE, mats) {
  const g = new THREE.Group();

  // Three sturdy walnut & aluminum tripod legs spreading to y = 0
  const apexY = 1.85;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.35;
    const footX = Math.sin(a) * 0.88;
    const footZ = Math.cos(a) * 0.88;
    const leg = new THREE.Group();
    leg.position.set(footX * 0.5, apexY * 0.5, footZ * 0.5);
    const dir = new THREE.Vector3(-footX, apexY, -footZ).normalize();
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const len = Math.hypot(footX, apexY, footZ);
    makeMesh(THREE, new THREE.CylinderGeometry(0.038, 0.028, len, 12), mats.walnut, 0, 0, 0, leg, { cast: true });
    makeMesh(THREE, new THREE.CylinderGeometry(0.044, 0.044, 0.14, 12), mats.brushedAluminum, 0, -len * 0.45, 0, leg);
    g.add(leg);
  }

  // Accessory spreader tray
  makeMesh(THREE, new THREE.CylinderGeometry(0.36, 0.32, 0.04, 18), mats.darkSteel, 0, 0.82, 0, g);

  // Equatorial mount head & brass counterweight shaft
  makeMesh(THREE, new THREE.CylinderGeometry(0.14, 0.17, 0.22, 20), mats.darkSteel, 0, apexY + 0.08, 0, g, { cast: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.24, 0.26, 0.24), mats.brushedAluminum, 0, apexY + 0.26, 0, g, { cast: true });

  const cwShaft = new THREE.Group();
  cwShaft.position.set(0, apexY + 0.26, 0);
  cwShaft.rotation.z = 0.58;
  g.add(cwShaft);
  makeMesh(THREE, new THREE.CylinderGeometry(0.018, 0.018, 0.72, 10), mats.chrome, 0, -0.34, 0, cwShaft);
  makeMesh(THREE, new THREE.CylinderGeometry(0.11, 0.11, 0.12, 18), mats.brass, 0, -0.56, 0, cwShaft, { cast: true });

  // Optical tube assembly (elevated gracefully at 34°)
  const ota = new THREE.Group();
  ota.position.set(0, apexY + 0.42, 0);
  ota.rotation.x = -0.58;
  g.add(ota);

  // Mounting rings & dovetail bar
  makeMesh(THREE, new THREE.BoxGeometry(0.12, 0.05, 0.58), mats.darkSteel, 0, -0.14, 0, ota);
  for (const rz of [-0.22, 0.22]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 10, 24), mats.brass);
    ring.position.z = rz;
    ota.add(ring);
  }

  // Main satin-white refractor tube
  const mainTube = makeMesh(THREE, new THREE.CylinderGeometry(0.13, 0.115, 1.95, 24), mats.matteWhite, 0, 0, 0.12, ota, { cast: true });
  mainTube.rotation.x = Math.PI / 2;

  // Front dew shield & coated objective glass lens
  const dewShield = makeMesh(THREE, new THREE.CylinderGeometry(0.155, 0.145, 0.44, 24), mats.matteSlate, 0, 0, 1.24, ota, { cast: true });
  dewShield.rotation.x = Math.PI / 2;
  const brassBand = makeMesh(THREE, new THREE.CylinderGeometry(0.152, 0.152, 0.05, 24), mats.brass, 0, 0, 1.04, ota);
  brassBand.rotation.x = Math.PI / 2;
  const lens = makeMesh(THREE, new THREE.CircleGeometry(0.135, 24), new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6, metalness: 0.25, roughness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.72
  }), 0, 0, 1.38, ota);
  lens.rotation.y = 0;

  // Focuser drawtube & 90° star diagonal eyepiece at rear
  const focuser = makeMesh(THREE, new THREE.CylinderGeometry(0.068, 0.088, 0.28, 18), mats.darkSteel, 0, 0, -0.96, ota);
  focuser.rotation.x = Math.PI / 2;
  makeMesh(THREE, new THREE.BoxGeometry(0.09, 0.09, 0.11), mats.darkSteel, 0, 0, -1.14, ota);
  makeMesh(THREE, new THREE.CylinderGeometry(0.036, 0.032, 0.18, 14), mats.chrome, 0, 0.11, -1.14, ota);

  // Parallel finder scope mounted on top
  makeMesh(THREE, new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), mats.darkSteel, 0.10, 0.16, -0.35, ota);
  const finder = makeMesh(THREE, new THREE.CylinderGeometry(0.034, 0.028, 0.48, 14), mats.darkSteel, 0.10, 0.22, -0.32, ota);
  finder.rotation.x = Math.PI / 2;

  return { group: g, ota };
}

/**
 * 3. Laboratory Glassware Helpers: Erlenmeyer Flask, Beaker, Reagent Bottle, Test Tube Rack, Retort Stand.
 */
function addErlenmeyerFlask(THREE, parent, mats, x, y, z, height = 0.48, liquidColor = 0x38bdf8) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const s = height / 0.48;
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.14 * s, 0),
    new THREE.Vector2(0.155 * s, 0.04 * s),
    new THREE.Vector2(0.055 * s, 0.30 * s),
    new THREE.Vector2(0.055 * s, 0.45 * s),
    new THREE.Vector2(0.068 * s, 0.48 * s)
  ];
  const flaskGeo = new THREE.LatheGeometry(pts, 20);
  makeMesh(THREE, flaskGeo, mats.labGlass, 0, 0, 0, g);

  // Translucent tinted liquid inside bottom cone
  const liqPts = [
    new THREE.Vector2(0.001, 0.015 * s),
    new THREE.Vector2(0.132 * s, 0.015 * s),
    new THREE.Vector2(0.14 * s, 0.045 * s),
    new THREE.Vector2(0.095 * s, 0.18 * s),
    new THREE.Vector2(0.001, 0.18 * s)
  ];
  const liqMat = mats.getLiquidMat(liquidColor);
  makeMesh(THREE, new THREE.LatheGeometry(liqPts, 16), liqMat, 0, 0, 0, g);
  return g;
}

function addBeaker(THREE, parent, mats, x, y, z, height = 0.38, liquidColor = 0x34d399) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const r = height * 0.32;
  makeMesh(THREE, new THREE.CylinderGeometry(r, r * 0.96, height, 16, 1, true), mats.labGlass, 0, height / 2, 0, g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 16), mats.labGlass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  g.add(rim);
  makeMesh(THREE, new THREE.CylinderGeometry(r * 0.88, r * 0.86, height * 0.56, 14), mats.getLiquidMat(liquidColor), 0, height * 0.29, 0, g);
  return g;
}

function addReagentBottle(THREE, parent, mats, x, y, z, color = 0xd97706) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const bottleMat = mats.getLiquidMat(color);
  makeMesh(THREE, new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14), bottleMat, 0, 0.17, 0, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.05, 0.10, 0.08, 14), bottleMat, 0, 0.38, 0, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.056, 0.056, 0.07, 12), mats.matteSlate, 0, 0.45, 0, g);
  // Crisp white label band
  makeMesh(THREE, new THREE.CylinderGeometry(0.113, 0.113, 0.14, 14), mats.matteWhite, 0, 0.18, 0, g);
  return g;
}

function addSpecimenJar(THREE, parent, mats, x, y, z, accentColor = 0x5eead4) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.14, 0.14, 0.44, 14), mats.labGlass, 0, 0.22, 0, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.148, 0.148, 0.06, 14), mats.brushedAluminum, 0, 0.46, 0, g);
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 1), mats.getLiquidMat(accentColor));
  inner.position.y = 0.22;
  g.add(inner);
  return g;
}

function addBookRow(THREE, parent, mats, x, y, z, count = 6) {
  let cx = x - (count * 0.13) / 2;
  for (let i = 0; i < count; i++) {
    const h = 0.50 + ((i * 19) % 14) * 0.012;
    const thick = 0.10 + (i % 2) * 0.025;
    makeMesh(THREE, new THREE.BoxGeometry(thick, h, 0.38), mats.bookMats[i % mats.bookMats.length], cx, y + h / 2, z, parent);
    cx += thick + 0.015;
  }
}

function buildTestTubeRack(THREE, mats) {
  const g = new THREE.Group();
  makeMesh(THREE, new THREE.BoxGeometry(0.68, 0.03, 0.18), mats.walnut, 0, 0.015, 0, g, { cast: true });
  makeMesh(THREE, new THREE.BoxGeometry(0.68, 0.025, 0.16), mats.walnut, 0, 0.24, 0, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.03, 0.24, 0.16), mats.walnut, -0.32, 0.12, 0, g);
  makeMesh(THREE, new THREE.BoxGeometry(0.03, 0.24, 0.16), mats.walnut, 0.32, 0.12, 0, g);

  const colors = [0x38bdf8, 0x34d399, 0xa78bfa, 0xfbbf24, 0xf472b6, 0x22d3ee];
  for (let i = 0; i < 6; i++) {
    const tx = -0.25 + i * 0.10;
    makeMesh(THREE, new THREE.CylinderGeometry(0.024, 0.024, 0.42, 10), mats.labGlass, tx, 0.23, 0, g);
    const lh = 0.16 + ((i * 7) % 10) * 0.014;
    makeMesh(THREE, new THREE.CylinderGeometry(0.019, 0.019, lh, 10), mats.getLiquidMat(colors[i]), tx, 0.03 + lh / 2, 0, g);
  }
  return g;
}

function buildRetortStand(THREE, mats) {
  const g = new THREE.Group();
  // Heavy slate base + stainless vertical rod + bosshead clamp
  makeMesh(THREE, new THREE.BoxGeometry(0.44, 0.04, 0.34), mats.darkSteel, 0, 0.02, 0, g, { cast: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.018, 0.018, 1.05, 10), mats.chrome, -0.14, 0.54, -0.06, g, { cast: true });
  // Horizontal clamp holding round-bottom flask
  makeMesh(THREE, new THREE.BoxGeometry(0.22, 0.035, 0.04), mats.brushedAluminum, -0.02, 0.62, -0.02, g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 8, 20), mats.chrome);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.08, 0.36, 0.02);
  g.add(ring);

  // Round-bottom flask suspended in clamp
  makeMesh(THREE, new THREE.SphereGeometry(0.155, 20, 16), mats.labGlass, 0.08, 0.50, 0.02, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.042, 0.045, 0.22, 14), mats.labGlass, 0.08, 0.72, 0.02, g);
  // Translucent sapphire reagent inside lower half
  const liq = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0ea5e9, emissiveIntensity: 0.3, transparent: true, opacity: 0.78, roughness: 0.15 })
  );
  liq.position.set(0.08, 0.50, 0.02);
  g.add(liq);

  // Subtle electric hotplate pad beneath flask
  makeMesh(THREE, new THREE.CylinderGeometry(0.14, 0.16, 0.06, 18), mats.matteSlate, 0.08, 0.07, 0.02, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.11, 0.11, 0.01, 18), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, toneMapped: false }), 0.08, 0.105, 0.02, g);
  return g;
}

/**
 * 4. Molecular Models: Compact CPK Ball-and-Stick Molecule + Animated Kinetic Bohr Atom Model.
 */
function buildCompactMolecule(THREE, mats, scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  // Sleek circular stand
  makeMesh(THREE, new THREE.CylinderGeometry(0.22, 0.25, 0.045, 20), mats.darkSteel, 0, 0.022, 0, g, { cast: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.016, 0.016, 0.26, 10), mats.chrome, 0, 0.15, 0, g);

  const mol = new THREE.Group();
  mol.position.set(0, 0.48, 0);
  mol.rotation.set(0.28, 0.4, 0.18);
  g.add(mol);

  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x263340, roughness: 0.25, metalness: 0.35 });
  const oxygenMat = new THREE.MeshStandardMaterial({ color: 0xe64951, roughness: 0.26, metalness: 0.18 });
  const nitrogenMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.26, metalness: 0.18 });
  const hydrogenMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.08 });

  const atomGeo = new THREE.SphereGeometry(0.072, 14, 12);
  const hGeo = new THREE.SphereGeometry(0.048, 12, 10);
  const bondGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 8);

  const addBond = (a, b) => {
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const diff = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(bondGeo, mats.chrome);
    mesh.position.copy(mid);
    mesh.scale.set(1, diff.length(), 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
    mol.add(mesh);
  };

  // Hexagonal aromatic ring + functional groups (caffeine/aspirin-inspired silhouette)
  const ringPts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const v = new THREE.Vector3(Math.cos(a) * 0.22, Math.sin(a) * 0.22, (i % 2 === 0 ? 0.02 : -0.02));
    ringPts.push(v);
    const m = new THREE.Mesh(atomGeo, i === 1 ? nitrogenMat : carbonMat);
    m.position.copy(v);
    mol.add(m);
  }
  for (let i = 0; i < 6; i++) {
    addBond(ringPts[i], ringPts[(i + 1) % 6]);
  }
  // Outer substituent atoms (O, H)
  const extras = [
    { from: 0, dir: [0.22, 0.08, 0.08], mat: oxygenMat, geo: atomGeo },
    { from: 2, dir: [-0.14, 0.20, -0.06], mat: oxygenMat, geo: atomGeo },
    { from: 3, dir: [-0.20, -0.04, 0.05], mat: hydrogenMat, geo: hGeo },
    { from: 4, dir: [-0.10, -0.18, -0.08], mat: nitrogenMat, geo: atomGeo },
    { from: 5, dir: [0.16, -0.15, 0.06], mat: hydrogenMat, geo: hGeo }
  ];
  for (const ex of extras) {
    const p = ringPts[ex.from].clone().add(new THREE.Vector3(...ex.dir));
    const m = new THREE.Mesh(ex.geo, ex.mat);
    m.position.copy(p);
    mol.add(m);
    addBond(ringPts[ex.from], p);
  }

  g.userData.rotator = mol;
  return g;
}

function buildAtomicModel(THREE, mats) {
  const g = new THREE.Group();
  // Illuminated base
  makeMesh(THREE, new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24), mats.darkSteel, 0, 0.04, 0, g, { cast: true });
  const baseGlow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 8, 32), new THREE.MeshBasicMaterial({ color: 0x70e8ff, toneMapped: false }));
  baseGlow.rotation.x = Math.PI / 2;
  baseGlow.position.y = 0.085;
  g.add(baseGlow);

  const atomRoot = new THREE.Group();
  atomRoot.position.set(0, 0.62, 0);
  g.add(atomRoot);

  // Clustered nucleus (protons & neutrons)
  const pMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.2 });
  const nMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x6d28d9, emissiveIntensity: 0.35, roughness: 0.25 });
  const nucGeo = new THREE.SphereGeometry(0.062, 12, 10);
  const offsets = [[0,0,0],[0.055,0.04,0.02],[-0.055,0.03,-0.03],[0.02,-0.055,0.04],[-0.03,-0.04,-0.05],[0.04,-0.02,-0.05]];
  offsets.forEach((o, i) => makeMesh(THREE, nucGeo, i % 2 === 0 ? pMat : nMat, o[0], o[1], o[2], atomRoot));

  // Three inclined metallic orbital rings with glowing electron spheres
  const orbitals = [];
  const ringGeo = new THREE.TorusGeometry(0.42, 0.011, 8, 48);
  const eGeo = new THREE.SphereGeometry(0.036, 12, 10);
  const eMat = new THREE.MeshBasicMaterial({ color: 0x8ef7ff, toneMapped: false });
  const tilts = [
    [0.55, 0.2, 0.1],
    [-0.55, 1.1, 0.4],
    [1.15, -0.5, 0.8]
  ];
  tilts.forEach((t, idx) => {
    const og = new THREE.Group();
    og.rotation.set(t[0], t[1], t[2]);
    og.add(new THREE.Mesh(ringGeo, mats.brushedAluminum));
    const e = new THREE.Mesh(eGeo, eMat);
    e.position.set(0.42, 0, 0);
    og.add(e);
    atomRoot.add(og);
    orbitals.push({ group: og, electron: e, speed: 0.85 + idx * 0.25, phase: idx * 2.1 });
  });

  return { group: g, atomRoot, orbitals };
}

/**
 * 5. Geometric Solids Showcase (animated levitating polyhedron + static Platonic solid set).
 */
function buildLevitatingPolyhedron(THREE, mats) {
  const g = new THREE.Group();
  // Precision electromagnetic circular plinth
  makeMesh(THREE, new THREE.CylinderGeometry(0.36, 0.42, 0.09, 28), mats.darkSteel, 0, 0.045, 0, g, { cast: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.30, 0.30, 0.02, 24), mats.brushedAluminum, 0, 0.095, 0, g);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffd68c, toneMapped: false }));
  coil.rotation.x = Math.PI / 2;
  coil.position.y = 0.108;
  g.add(coil);

  const floatGroup = new THREE.Group();
  floatGroup.position.set(0, 0.62, 0);
  g.add(floatGroup);

  // Inner faceted translucent cyan icosahedron
  const innerPoly = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.25, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.35,
      roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.78, clearcoat: 1.0
    })
  );
  floatGroup.add(innerPoly);

  // Outer brass dodecahedron wireframe cage
  const outerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(0.38, 0)),
    new THREE.LineBasicMaterial({ color: 0xf4c977, transparent: true, opacity: 0.92 })
  );
  floatGroup.add(outerWire);

  return { group: g, floatGroup, innerPoly, outerWire };
}

function buildGeometricSolidsTray(THREE, mats) {
  const g = new THREE.Group();
  // Sleek walnut display tray
  makeMesh(THREE, new THREE.BoxGeometry(1.55, 0.05, 0.78), mats.walnut, 0, 0.025, 0, g, { cast: true, receive: true });

  // Matte-white Tetrahedron
  const tet = new THREE.Mesh(new THREE.TetrahedronGeometry(0.26, 0), mats.matteWhite);
  tet.position.set(-0.50, 0.22, 0.04);
  tet.rotation.set(0.35, 0.6, 0.1);
  tet.castShadow = true;
  g.add(tet);

  // Brass Octahedron
  const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.brass);
  oct.position.set(-0.04, 0.28, -0.06);
  oct.castShadow = true;
  g.add(oct);

  // Brushed Aluminum Cone
  makeMesh(THREE, new THREE.ConeGeometry(0.18, 0.44, 24), mats.brushedAluminum, 0.36, 0.27, 0.08, g, { cast: true });

  // Translucent Teal Torus leaning cleanly on subtle stand
  const tor = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.055, 14, 28),
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.24, metalness: 0.25 })
  );
  tor.position.set(0.58, 0.25, -0.14);
  tor.rotation.set(0.25, -0.5, 0);
  g.add(tor);

  return g;
}

/**
 * 6. Illuminated DNA Double-Helix Sculptural Model (Biology bench centerpiece, animated).
 */
function buildDnaHelixModel(THREE, mats) {
  const g = new THREE.Group();
  // Precision circular pedestal
  makeMesh(THREE, new THREE.CylinderGeometry(0.30, 0.34, 0.08, 24), mats.darkSteel, 0, 0.04, 0, g, { cast: true });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 32), new THREE.MeshBasicMaterial({ color: 0x6ee7b7, toneMapped: false }));
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.086;
  g.add(glowRing);

  const helix = new THREE.Group();
  helix.position.set(0, 0.14, 0);
  g.add(helix);

  const strandA = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.32, roughness: 0.22, metalness: 0.2 });
  const strandB = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.32, roughness: 0.22, metalness: 0.2 });
  const basePairColors = [0xf59e0b, 0xa78bfa, 0xf472b6, 0x22d3ee];
  const nodeGeo = new THREE.SphereGeometry(0.044, 12, 10);
  const rungGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.19, 8);
  const linkGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 8);

  const steps = 13;
  const radius = 0.20;
  const stepH = 0.095;
  let prevA = null, prevB = null;

  for (let i = 0; i < steps; i++) {
    const angle = i * 0.54;
    const y = i * stepH;
    const ax = Math.cos(angle) * radius, az = Math.sin(angle) * radius;
    const bx = -ax, bz = -az;

    const pA = new THREE.Vector3(ax, y, az);
    const pB = new THREE.Vector3(bx, y, bz);

    const nA = new THREE.Mesh(nodeGeo, strandA); nA.position.copy(pA); helix.add(nA);
    const nB = new THREE.Mesh(nodeGeo, strandB); nB.position.copy(pB); helix.add(nB);

    // Dual-colored complementary base-pair rung
    const dir = new THREE.Vector3().subVectors(pB, pA).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    const r1 = new THREE.Mesh(rungGeo, new THREE.MeshStandardMaterial({ color: basePairColors[i % 4], roughness: 0.3 }));
    r1.position.copy(pA).lerp(pB, 0.25);
    r1.quaternion.copy(q);
    helix.add(r1);

    const r2 = new THREE.Mesh(rungGeo, new THREE.MeshStandardMaterial({ color: basePairColors[(i + 2) % 4], roughness: 0.3 }));
    r2.position.copy(pA).lerp(pB, 0.75);
    r2.quaternion.copy(q);
    helix.add(r2);

    // Backbone links
    if (prevA) {
      for (const [p0, p1, mat] of [[prevA, pA, strandA], [prevB, pB, strandB]]) {
        const diff = new THREE.Vector3().subVectors(p1, p0);
        const link = new THREE.Mesh(linkGeo, mat);
        link.position.copy(p0).add(p1).multiplyScalar(0.5);
        link.scale.set(1, diff.length(), 1);
        link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
        helix.add(link);
      }
    }
    prevA = pA;
    prevB = pB;
  }

  return { group: g, helix };
}

/**
 * 7. Anatomical Educational Models:
 *    (a) Museum-grade Standing Human Anatomical Torso & Ribcage/Organs Model on Pedestal
 *    (b) Benchtop Stylized Anatomical Heart/Organ Display Model
 */
function buildAnatomicalTorsoPedestal(THREE, mats) {
  const g = new THREE.Group();

  // Clean architectural museum pedestal (height 1.15m)
  makeMesh(THREE, new THREE.CylinderGeometry(0.76, 0.84, 0.14, 32), mats.darkSteel, 0, 0.07, 0, g, { cast: true, receive: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.68, 0.72, 1.02, 32), mats.matteWhite, 0, 0.65, 0, g, { cast: true, receive: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.72, 0.72, 0.08, 32), mats.brushedAluminum, 0, 1.18, 0, g, { cast: true });

  // Subtle emerald biological status ring around pedestal top
  const bioRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.018, 8, 48), new THREE.MeshBasicMaterial({ color: 0x8cf2bd, toneMapped: false }));
  bioRing.rotation.x = Math.PI / 2;
  bioRing.position.y = 1.23;
  g.add(bioRing);

  // Support rod
  makeMesh(THREE, new THREE.CylinderGeometry(0.04, 0.05, 0.42, 14), mats.chrome, 0, 1.40, 0, g);

  // Anatomical bust group (y = 1.62 to ~3.25)
  const body = new THREE.Group();
  body.position.set(0, 1.62, 0);
  g.add(body);

  // Translucent sculpted anatomical torso silhouette (crisp architectural glass-teal tint)
  const torsoShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ab3d4, roughness: 0.14, metalness: 0.06, transparent: true, opacity: 0.28, clearcoat: 1.0, depthWrite: false
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 1.12, 22), torsoShellMat);
  torso.scale.set(1.05, 1.0, 0.62);
  torso.position.y = 0.56;
  body.add(torso);

  // Shoulders & neck silhouette
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.56, 8, 14), torsoShellMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(1, 1, 0.72);
  shoulders.position.y = 1.06;
  body.add(shoulders);
  makeMesh(THREE, new THREE.CylinderGeometry(0.12, 0.14, 0.24, 14), torsoShellMat, 0, 1.28, 0, body);

  // Cranium + stylized two-hemisphere anatomical brain inside
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 14), torsoShellMat);
  head.scale.set(0.88, 1.12, 0.96);
  head.position.y = 1.54;
  body.add(head);

  const brainMat = new THREE.MeshStandardMaterial({ color: 0xd97d88, roughness: 0.48, metalness: 0.04 });
  for (const bx of [-0.055, 0.055]) {
    const hemi = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), brainMat);
    hemi.scale.set(0.75, 0.88, 1.18);
    hemi.position.set(bx, 1.58, -0.01);
    body.add(hemi);
  }

  // Warm ivory ceramic spine vertebrae column
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd9ccb4, roughness: 0.44, metalness: 0.06 });
  for (let v = 0; v < 12; v++) {
    makeMesh(THREE, new THREE.CylinderGeometry(0.054, 0.058, 0.068, 10), boneMat, 0, 0.10 + v * 0.092, -0.14, body);
  }

  // Ribcage curved anatomical arcs (6 pairs) + sternum
  makeMesh(THREE, new THREE.BoxGeometry(0.095, 0.56, 0.04), boneMat, 0, 0.76, 0.17, body);
  for (let r = 0; r < 6; r++) {
    const ry = 0.48 + r * 0.105;
    const rx = 0.28 + Math.sin((r / 5) * Math.PI) * 0.07;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(rx, 0.022, 8, 22, Math.PI * 1.55), boneMat);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.78;
    rib.scale.set(1.0, 0.62, 1.0);
    rib.position.set(0, ry, 0.01);
    body.add(rib);
  }

  // Stylized anatomical lungs (rose-terracotta) and heart (medical crimson)
  const lungMat = new THREE.MeshStandardMaterial({ color: 0xc97378, roughness: 0.50, metalness: 0.05 });
  for (const lx of [-0.15, 0.15]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), lungMat);
    lung.scale.set(0.82, 1.55, 0.72);
    lung.position.set(lx, 0.76, 0.02);
    body.add(lung);
  }
  const heartMat = new THREE.MeshStandardMaterial({ color: 0xbd2c3e, emissive: 0x5c111a, emissiveIntensity: 0.25, roughness: 0.34, metalness: 0.08 });
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), heartMat);
  heart.scale.set(0.85, 1.15, 0.85);
  heart.position.set(0.04, 0.70, 0.09);
  heart.rotation.z = 0.28;
  body.add(heart);

  // Subtle aortic arch vessel
  const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 14, Math.PI), heartMat);
  aorta.position.set(0.02, 0.81, 0.07);
  body.add(aorta);

  return { group: g, body, heart };
}

/**
 * 8. Physics Newton's Cradle (animated smooth pendular motion on physics bench).
 */
function buildNewtonsCradle(THREE, mats) {
  const g = new THREE.Group();
  // Walnut base slab
  makeMesh(THREE, new THREE.BoxGeometry(0.84, 0.055, 0.44), mats.walnut, 0, 0.028, 0, g, { cast: true });

  // Dual brushed-chrome arch frames
  for (const fz of [-0.16, 0.16]) {
    makeMesh(THREE, new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), mats.chrome, -0.36, 0.32, fz, g);
    makeMesh(THREE, new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), mats.chrome, 0.36, 0.32, fz, g);
    makeMesh(THREE, new THREE.CylinderGeometry(0.015, 0.015, 0.74, 10), mats.chrome, 0, 0.60, fz, g).rotation.z = Math.PI / 2;
  }

  const pivots = [];
  const ballGeo = new THREE.SphereGeometry(0.056, 14, 12);
  const wireMat = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
  for (let i = 0; i < 5; i++) {
    const px = (i - 2) * 0.114;
    const pivot = new THREE.Group();
    pivot.position.set(px, 0.60, 0);
    g.add(pivot);

    // V-suspension threads
    const pts = [new THREE.Vector3(0, 0, -0.16), new THREE.Vector3(0, -0.40, 0), new THREE.Vector3(0, 0, 0.16)];
    pivot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));

    const ball = new THREE.Mesh(ballGeo, mats.chrome);
    ball.position.y = -0.40;
    pivot.add(ball);
    pivots.push(pivot);
  }

  return { group: g, pivots };
}

/**
 * 9. Upgraded Tall Glass Experiment Columns at existing (21, -15) and (21, 12)
 *    with brushed aluminum housings, internal glowing fluid, and animated rising bubbles.
 */
function buildExperimentColumn(THREE, parent, mats, x, z, accentHex) {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_Y, z);
  parent.add(g);

  // Base pedestal & top cap
  makeMesh(THREE, new THREE.CylinderGeometry(0.95, 1.05, 0.34, 24), mats.darkSteel, 0, 0.17, 0, g, { cast: true, receive: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.84, 0.90, 0.16, 24), mats.brushedAluminum, 0, 0.42, 0, g);
  makeMesh(THREE, new THREE.CylinderGeometry(0.88, 0.82, 0.24, 24), mats.brushedAluminum, 0, 4.92, 0, g, { cast: true });
  makeMesh(THREE, new THREE.CylinderGeometry(0.92, 0.92, 0.12, 24), mats.darkSteel, 0, 5.08, 0, g);

  // Glowing top and bottom accent rings
  const ringMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.78, toneMapped: false });
  for (const ry of [0.51, 4.78]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.025, 8, 28), ringMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = ry;
    g.add(r);
  }

  // Outer borosilicate glass chamber + 3 thin steel vertical tie-rods
  makeMesh(THREE, new THREE.CylinderGeometry(0.70, 0.70, 4.26, 22, 1, true), mats.columnGlass, 0, 2.64, 0, g);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.4;
    makeMesh(THREE, new THREE.CylinderGeometry(0.022, 0.022, 4.30, 8), mats.brushedAluminum, Math.cos(a) * 0.76, 2.64, Math.sin(a) * 0.76, g);
  }

  // Inner translucent glowing fluid core
  const fluidMat = new THREE.MeshStandardMaterial({
    color: accentHex, emissive: accentHex, emissiveIntensity: 0.28, transparent: true, opacity: 0.28, roughness: 0.15, depthWrite: false
  });
  makeMesh(THREE, new THREE.CylinderGeometry(0.48, 0.48, 3.95, 20), fluidMat, 0, 2.64, 0, g);

  // Subtle internal vertical spiral / rising bubbles
  const bubbles = [];
  const bGeo = new THREE.SphereGeometry(0.048, 8, 6);
  const bMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.65, toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(bGeo, bMat);
    const angle = i * 1.35;
    const rad = 0.12 + (i % 3) * 0.11;
    const startY = 0.75 + (i / 10) * 3.7;
    b.position.set(Math.cos(angle) * rad, startY, Math.sin(angle) * rad);
    b.scale.setScalar(0.65 + (i % 4) * 0.22);
    g.add(b);
    bubbles.push({ mesh: b, angle, rad, speed: 0.26 + (i % 4) * 0.08, y: startY });
  }

  return { group: g, bubbles };
}

/**
 * Populates the entire laboratory with upgraded workstations (at exact original 7 locations),
 * recognizable scientific equipment, standalone models, glass experiment columns, and returns
 * an animation updater `updateEnvironment(now, dt)` that respects pause & reduced motion.
 */
export function buildFurnitureAndEquipment(THREE, scene, mats) {
  const root = new THREE.Group();
  root.name = 'LabFurnitureAndEquipment';
  scene.add(root);

  const anims = {
    rotators: [],
    atoms: [],
    levitators: [],
    cradles: [],
    columns: [],
    hearts: []
  };

  // --- 7 Upgraded Workbenches at exact original coordinates ---
  // 1. Left-mid (-17, -7): Chemistry Workstation (Retort stand, flasks, test tube rack, molecule)
  const bLeftMid = buildLabWorkbench(THREE, root, mats, -17, -7, '#b9a5ff', 1);
  const retort = buildRetortStand(THREE, mats);
  retort.position.set(0.42, BENCH_TOP_Y, 0.05);
  bLeftMid.add(retort);
  const rack = buildTestTubeRack(THREE, mats);
  rack.position.set(1.52, BENCH_TOP_Y, 0.34);
  rack.rotation.y = -0.22;
  bLeftMid.add(rack);
  addErlenmeyerFlask(THREE, bLeftMid, mats, -0.22, BENCH_TOP_Y, 0.42, 0.52, 0x34d399);
  addBeaker(THREE, bLeftMid, mats, -0.68, BENCH_TOP_Y, 0.48, 0.36, 0xfbbf24);
  const chemMol = buildCompactMolecule(THREE, mats, 1.05);
  chemMol.position.set(1.42, BENCH_TOP_Y, -0.52);
  bLeftMid.add(chemMol);
  anims.rotators.push({ obj: chemMol.userData.rotator, speed: 0.28 });
  buildLabStool(THREE, root, mats, -16.2, -4.8);

  // 2. Right-mid (17, -7): Biology & Microscopy Workstation (Illuminated DNA Helix, Microscope, Petri dishes)
  const bRightMid = buildLabWorkbench(THREE, root, mats, 17, -7, '#8cf2bd', 1);
  const dna = buildDnaHelixModel(THREE, mats);
  dna.group.position.set(1.38, BENCH_TOP_Y, -0.05);
  bRightMid.add(dna.group);
  anims.rotators.push({ obj: dna.helix, speed: 0.32 });

  const bioMicro = buildMicroscope(THREE, mats, 1.25);
  bioMicro.position.set(0.18, BENCH_TOP_Y, 0.16);
  bioMicro.rotation.y = -0.45;
  bRightMid.add(bioMicro);

  // Petri dishes & specimen jar on biology bench
  for (const [px, pz, col] of [[-0.58, 0.52, 0x34d399], [-0.88, 0.34, 0x38bdf8]]) {
    makeMesh(THREE, new THREE.CylinderGeometry(0.13, 0.13, 0.03, 14), mats.labGlass, px, BENCH_TOP_Y + 0.015, pz, bRightMid);
    makeMesh(THREE, new THREE.CylinderGeometry(0.105, 0.105, 0.012, 14), mats.getLiquidMat(col), px, BENCH_TOP_Y + 0.012, pz, bRightMid);
  }
  addSpecimenJar(THREE, bRightMid, mats, -1.78, BENCH_TOP_Y, 0.42, 0x8cf2bd);
  buildLabStool(THREE, root, mats, 16.4, -4.8);

  // 3. Back-left (-7, -14): Physics & Optics Workstation (Newton's Cradle, Compound Microscope, Optical Prism)
  const bBackLeft = buildLabWorkbench(THREE, root, mats, -7, -14, '#6feeff', 1);
  const cradle = buildNewtonsCradle(THREE, mats);
  cradle.group.position.set(0.38, BENCH_TOP_Y, 0.20);
  cradle.group.rotation.y = 0.16;
  bBackLeft.add(cradle.group);
  anims.cradles.push(cradle);

  const physMicro = buildMicroscope(THREE, mats, 1.15);
  physMicro.position.set(1.58, BENCH_TOP_Y, 0.02);
  physMicro.rotation.y = -0.35;
  bBackLeft.add(physMicro);

  // Triangular glass optical prism on satin stand
  const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 3), mats.labGlass);
  prism.position.set(-0.62, BENCH_TOP_Y + 0.17, 0.46);
  prism.rotation.y = 0.5;
  bBackLeft.add(prism);

  // 4. Back-right (7, -14): Atomic & Chemical Analysis Workstation (Animated Atomic Orbital Model + Glassware)
  const bBackRight = buildLabWorkbench(THREE, root, mats, 7, -14, '#ffd68c', 1);
  const atom = buildAtomicModel(THREE, mats);
  atom.group.position.set(0.45, BENCH_TOP_Y, 0.08);
  bBackRight.add(atom.group);
  anims.atoms.push(atom);
  addErlenmeyerFlask(THREE, bBackRight, mats, 1.56, BENCH_TOP_Y, 0.28, 0.54, 0x38bdf8);
  addErlenmeyerFlask(THREE, bBackRight, mats, 1.22, BENCH_TOP_Y, -0.36, 0.42, 0xa78bfa);
  addBeaker(THREE, bBackRight, mats, -0.45, BENCH_TOP_Y, 0.45, 0.40, 0x22d3ee);

  // 5. Front-right (16, 10): Mathematics & Geometry Workstation (Levitating Polyhedron + Geometric Solids Tray)
  const bFrontRight = buildLabWorkbench(THREE, root, mats, 16, 10, '#ffd68c', -1);
  const lev = buildLevitatingPolyhedron(THREE, mats);
  lev.group.position.set(0.32, BENCH_TOP_Y, 0.10);
  bFrontRight.add(lev.group);
  anims.levitators.push(lev);
  const trayR = buildGeometricSolidsTray(THREE, mats);
  trayR.position.set(1.38, BENCH_TOP_Y, 0.12);
  trayR.rotation.y = -0.18;
  bFrontRight.add(trayR);

  // 6. Front-left (-7, 15): Geometry & Molecular Display Workstation
  const bFrontLeft = buildLabWorkbench(THREE, root, mats, -7, 15, '#9ef4cf', -1);
  const trayL = buildGeometricSolidsTray(THREE, mats);
  trayL.position.set(0.48, BENCH_TOP_Y, 0.12);
  bFrontLeft.add(trayL);
  const frontMol = buildCompactMolecule(THREE, mats, 1.0);
  frontMol.position.set(1.62, BENCH_TOP_Y, -0.12);
  bFrontLeft.add(frontMol);
  anims.rotators.push({ obj: frontMol.userData.rotator, speed: 0.24 });

  // 7. Front-center-right (7, 15): Glassware & Optics Workstation
  const bFrontMidR = buildLabWorkbench(THREE, root, mats, 7, 15, '#d3c0ff', -1);
  addErlenmeyerFlask(THREE, bFrontMidR, mats, 0.25, BENCH_TOP_Y, 0.22, 0.50, 0xa78bfa);
  addBeaker(THREE, bFrontMidR, mats, 0.85, BENCH_TOP_Y, 0.30, 0.42, 0x38bdf8);
  const rack2 = buildTestTubeRack(THREE, mats);
  rack2.position.set(1.52, BENCH_TOP_Y, 0.12);
  bFrontMidR.add(rack2);

  // --- Standalone Floor Scientific Centerpieces (organized & clear of orbiting displays) ---
  // A. Refractor Telescope on Tripod in back-right observation zone
  const telescope = buildTelescope(THREE, mats);
  telescope.group.position.set(14.8, FLOOR_Y, -14.8);
  telescope.group.rotation.y = -0.62;
  telescope.group.scale.setScalar(1.18);
  root.add(telescope.group);

  // B. Anatomical Human Torso & Ribcage/Organs Model on Museum Pedestal in back-left zone
  const anatomy = buildAnatomicalTorsoPedestal(THREE, mats);
  anatomy.group.position.set(-15.2, FLOOR_Y, -15.6);
  anatomy.group.rotation.y = 0.45;
  anatomy.group.scale.setScalar(1.20);
  root.add(anatomy.group);
  anims.hearts.push(anatomy.heart);

  // --- 2 Upgraded Tall Glass Experiment Columns (exact existing coordinates) ---
  anims.columns.push(buildExperimentColumn(THREE, root, mats, 21, -15, '#8ca8ff'));
  anims.columns.push(buildExperimentColumn(THREE, root, mats, 21, 12, '#f3b77d'));

  /**
   * Subtle, continuous environmental animation tick (called inside main render loop).
   * envAnimMode: 'minimal' (Low) | 'balanced' (Medium) | 'full' (High).
   */
  function updateEnvironment(now, dt, paused, envAnimMode = 'full') {
    if (paused || envAnimMode === 'minimal') return;
    const t = now * 0.001;

    // Gentle axial rotation for DNA helix & molecular models (balanced + full)
    for (const r of anims.rotators) {
      r.obj.rotation.y += dt * r.speed;
    }

    // Atomic orbital precession & electron motion (balanced + full)
    for (const a of anims.atoms) {
      a.atomRoot.rotation.y += dt * 0.22;
      for (const orb of a.orbitals) {
        const ang = t * orb.speed + orb.phase;
        orb.electron.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, 0);
      }
    }

    // Levitating geometric polyhedra (gentle bob + counter-rotation, balanced + full)
    for (const l of anims.levitators) {
      l.floatGroup.position.y = 0.62 + Math.sin(t * 1.15) * 0.045;
      l.innerPoly.rotation.y += dt * 0.36;
      l.innerPoly.rotation.x += dt * 0.16;
      l.outerWire.rotation.y -= dt * 0.22;
      l.outerWire.rotation.z += dt * 0.12;
    }

    if (envAnimMode !== 'full') return;

    // Smooth harmonic Newton's Cradle outer-sphere swing (full)
    for (const c of anims.cradles) {
      const s = Math.sin(t * 2.1);
      const maxAngle = 0.42;
      c.pivots[0].rotation.z = s < 0 ? s * maxAngle : 0;
      c.pivots[4].rotation.z = s > 0 ? s * maxAngle : 0;
    }

    // Slowly rising translucent bubbles inside tall experiment columns (full)
    for (const col of anims.columns) {
      for (const b of col.bubbles) {
        b.y += dt * b.speed;
        if (b.y > 4.45) b.y = 0.72;
        const drift = b.angle + t * 0.35;
        b.mesh.position.set(Math.cos(drift) * b.rad, b.y, Math.sin(drift) * b.rad);
      }
    }

    // Very subtle anatomical heart pulse (full)
    for (const h of anims.hearts) {
      const pulse = 1 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 6) * 0.045;
      h.scale.set(0.85 * pulse, 1.15 * pulse, 0.85 * pulse);
    }
  }

  return { root, updateEnvironment };
}
