import * as THREE from 'three';

const PIVOT_X = 34;
const PIVOT_Y = 30;
const WRIST_NEAR = [3, 14.5, 19];
const WRIST_FAR = [3, 14.5, -19];

function toLocal(svgX, svgY, z = 0) {
  return [svgX - PIVOT_X, -(svgY - PIVOT_Y), z];
}

function lerpPt(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function bilinearGrid(p00, p10, p11, p01, cols, rows) {
  const grid = [];
  for (let r = 0; r <= rows; r += 1) {
    const v = r / rows;
    const left = lerpPt(p00, p01, v);
    const right = lerpPt(p10, p11, v);
    const row = [];
    for (let c = 0; c <= cols; c += 1) {
      row.push(lerpPt(left, right, c / cols));
    }
    grid.push(row);
  }
  return grid;
}

function gridToIndexedData(grid, offset = [0, 0, 0]) {
  const rows = grid.length - 1;
  const cols = grid[0].length - 1;
  const stride = cols + 1;
  const positions = new Float32Array((rows + 1) * stride * 3);
  let pIdx = 0;
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      const pt = grid[r][c];
      positions[pIdx++] = pt[0] + offset[0];
      positions[pIdx++] = pt[1] + offset[1];
      positions[pIdx++] = pt[2] + offset[2];
    }
  }

  const indices = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const a = r * stride + c;
      const b = a + 1;
      const d = (r + 1) * stride + c;
      const e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }
  return { positions, indices };
}

function createSolidPart(startGrid, endGrid, faceMat, wireMat, offset = [0, 0, 0]) {
  const startData = gridToIndexedData(startGrid);
  const endData = gridToIndexedData(endGrid, offset);

  const endTempGeom = new THREE.BufferGeometry();
  endTempGeom.setAttribute('position', new THREE.BufferAttribute(endData.positions, 3));
  endTempGeom.setIndex(endData.indices);
  endTempGeom.computeVertexNormals();
  const endNormals = endTempGeom.getAttribute('normal');

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(startData.positions, 3));
  geom.setIndex(startData.indices);
  geom.computeVertexNormals();

  geom.morphAttributes.position = [new THREE.BufferAttribute(endData.positions, 3)];
  geom.morphAttributes.normal = [endNormals];

  const group = new THREE.Group();

  const faceMesh = new THREE.Mesh(geom, faceMat);
  faceMesh.morphTargetInfluences[0] = 0;
  faceMesh.frustumCulled = false;

  const wireMesh = new THREE.Mesh(geom, wireMat);
  wireMesh.morphTargetInfluences[0] = 0;
  wireMesh.frustumCulled = false;

  group.add(faceMesh, wireMesh);
  return {
    group,
    setMorph(val) {
      faceMesh.morphTargetInfluences[0] = val;
      wireMesh.morphTargetInfluences[0] = val;
    },
  };
}

function buildCoreGrids() {

  const fuselageStart = bilinearGrid(
    toLocal(8, 12, 0),
    toLocal(16, 12, 0),
    toLocal(32, 44, 0),
    toLocal(28, 52, 0),
    6,
    18
  );

  const stations = [
    [-17.8, -5.5, 3.0, 2.5],
    [-14.3, -3.8, 5.6, 4.2],
    [-10.8, -2.3, 7.4, 6.0],
    [-7.3, -1.0, 8.8, 7.1],
    [-3.7, 0.2, 9.7, 7.7],
    [-0.2, 1.2, 10.2, 7.9],
    [3.3, 2.0, 10.0, 7.8],
    [6.8, 4.1, 10.6, 7.4],
    [10.3, 6.0, 9.8, 6.3],
    [12.2, 7.0, 8.4, 5.2],
    [13.8, 7.6, 7.4, 4.7],
    [12.0, 11.4, 4.6, 4.6],
    [13.5, 12.4, 4.9, 4.9],
    [15.2, 12.8, 4.9, 4.9],
    [17.0, 12.6, 4.4, 4.4],
    [18.6, 12.1, 3.2, 3.2],
    [19.8, 11.9, 2.2, 2.0],
    [21.3, 11.8, 1.2, 1.1],
    [22.8, 11.6, 0.14, 0.14],
  ];

  const fuselageEnd = stations.map(([x, cy, ry, rz]) => {
    const row = [];
    for (let c = 0; c <= 6; c += 1) {
      const theta = (c / 6) * Math.PI * 2;
      row.push([x, cy + Math.cos(theta) * ry, Math.sin(theta) * rz]);
    }
    return row;
  });

  const tailStart = bilinearGrid(
    toLocal(32, 44, 0),
    toLocal(36, 36, 0),
    toLocal(44, 36, 0),
    toLocal(36, 52, 0),
    4,
    6
  );

  const tailEnd = [];
  for (let r = 0; r <= 6; r += 1) {
    const v = r / 6;
    const row = [];
    const spread = 2.0 + 2.1 * Math.pow(v, 0.85);
    const yBase = -6.0 - 5.2 * v;
    for (let c = 0; c <= 4; c += 1) {
      const u = (c / 4) * 2 - 1;
      const notch = (1 - Math.abs(u)) * 2.2 * Math.pow(v, 1.1);
      const x = -13.3 - 22.2 * v + notch;
      const y = yBase + (1 - Math.abs(u)) * 0.5;
      const z = u * spread;
      row.push([x, y, z]);
    }
    tailEnd.push(row);
  }

  function buildLegEndGrid(sideZ) {
    const legStations = [
      [0.8, -6.8, 1.7, 1.6],
      [-0.8, -8.2, 1.2, 1.15],
      [-2.8, -9.6, 0.85, 0.85],
      [-4.8, -10.2, 0.72, 0.75],
      [-6.6, -10.1, 0.68, 0.85],
      [-7.8, -9.8, 0.65, 1.05],
      [-8.8, -9.4, 0.42, 0.95],
    ];
    return legStations.map(([lx, ly, rx, rz]) => {
      const row = [];
      for (let c = 0; c <= 4; c += 1) {
        const theta = (c / 4) * Math.PI * 2;
        row.push([lx + Math.cos(theta) * rx, ly, sideZ + Math.sin(theta) * rz]);
      }
      return row;
    });
  }

  const leftLegStart = bilinearGrid(
    toLocal(32, 44, 0),
    toLocal(32, 44, 0),
    toLocal(32, 52, 0),
    toLocal(28, 52, 0),
    4,
    6
  );
  const rightLegStart = bilinearGrid(
    toLocal(32, 44, 0),
    toLocal(32, 44, 0),
    toLocal(36, 52, 0),
    toLocal(32, 52, 0),
    4,
    6
  );

  return {
    fuselage: { start: fuselageStart, end: fuselageEnd },
    tail: { start: tailStart, end: tailEnd },
    leftLeg: { start: leftLegStart, end: buildLegEndGrid(3.5) },
    rightLeg: { start: rightLegStart, end: buildLegEndGrid(-3.5) },
  };
}

function buildNearWingGrids() {
  const p00 = toLocal(39, 30, 0);
  const p10 = toLocal(47, 30, 0);
  const p11 = toLocal(56, 12, 0);
  const p01 = toLocal(48, 12, 0);

  const splitL = lerpPt(p00, p01, 0.42);
  const splitR = lerpPt(p10, p11, 0.42);

  const shoulderStart = bilinearGrid(p00, p10, splitR, splitL, 4, 12);
  const wristStart = bilinearGrid(splitL, splitR, p11, p01, 4, 18);

  const shoulderEnd = [];
  for (let r = 0; r <= 12; r += 1) {
    const v = r / 12;
    const row = [];
    const leadX = 8.5 + (WRIST_NEAR[0] - 8.5) * v;
    const leadY = 8.5 + (WRIST_NEAR[1] - 8.5) * v + 1.3 * Math.sin(v * Math.PI);
    const z = 7.2 + (WRIST_NEAR[2] - 7.2) * v;
    const chord = 15.0 - 1.5 * v;

    for (let c = 0; c <= 4; c += 1) {
      const u = c / 4;
      const camber = Math.sin(u * Math.PI) * 2.2 * (1 - 0.15 * v);
      row.push([leadX - u * chord, leadY - u * 2.4 + camber, z]);
    }
    shoulderEnd.push(row);
  }

  const wristEnd = [];
  for (let r = 0; r <= 18; r += 1) {
    const v = r / 18;
    const row = [];
    const leadX = WRIST_NEAR[0] - 14.5 * Math.pow(v, 1.32);
    const leadY = WRIST_NEAR[1] + 4.2 * Math.sin(v * Math.PI * 0.6) - 1.8 * v * v;
    const z = WRIST_NEAR[2] + 18 * v;
    const featherNotch = 1.4 * Math.abs(Math.sin(v * Math.PI * 8.0)) * Math.sin(v * Math.PI);
    const chord = Math.max(1.8, 13.5 * Math.sqrt(Math.max(0.04, 1 - 0.82 * v * v)) + featherNotch);

    for (let c = 0; c <= 4; c += 1) {
      const u = c / 4;
      const camber = Math.sin(u * Math.PI) * 1.4 * (1 - 0.65 * v);
      row.push([leadX - u * chord, leadY - u * (2.1 - 1.0 * v) + camber, z - u * 1.4]);
    }
    wristEnd.push(row);
  }

  return {
    shoulder: { start: shoulderStart, end: shoulderEnd },
    wrist: { start: wristStart, end: wristEnd },
  };
}

function buildFarWingGrids() {
  const p00 = toLocal(28, 26, 0);
  const p10 = toLocal(36, 26, 0);
  const p11 = toLocal(43, 12, 0);
  const p01 = toLocal(35, 12, 0);

  const splitL = lerpPt(p00, p01, 0.44);
  const splitR = lerpPt(p10, p11, 0.44);

  const shoulderStart = bilinearGrid(p00, p10, splitR, splitL, 4, 11);
  const wristStart = bilinearGrid(splitL, splitR, p11, p01, 4, 14);

  const shoulderEnd = [];
  for (let r = 0; r <= 11; r += 1) {
    const v = r / 11;
    const row = [];
    const leadX = 8.5 + (WRIST_FAR[0] - 8.5) * v;
    const leadY = 8.5 + (WRIST_FAR[1] - 8.5) * v + 1.3 * Math.sin(v * Math.PI);
    const z = -7.2 + (WRIST_FAR[2] + 7.2) * v;
    const chord = 14.5 - 1.5 * v;

    for (let c = 0; c <= 4; c += 1) {
      const u = c / 4;
      const camber = Math.sin(u * Math.PI) * 2.0 * (1 - 0.15 * v);
      row.push([leadX - u * chord, leadY - u * 2.2 + camber, z]);
    }
    shoulderEnd.push(row);
  }

  const wristEnd = [];
  for (let r = 0; r <= 14; r += 1) {
    const v = r / 14;
    const row = [];
    const leadX = WRIST_FAR[0] - 14.0 * Math.pow(v, 1.32);
    const leadY = WRIST_FAR[1] + 4.2 * Math.sin(v * Math.PI * 0.6) - 1.8 * v * v;
    const z = WRIST_FAR[2] - 18 * v;
    const featherNotch = 1.3 * Math.abs(Math.sin(v * Math.PI * 7.0)) * Math.sin(v * Math.PI);
    const chord = Math.max(1.6, 13.0 * Math.sqrt(Math.max(0.04, 1 - 0.82 * v * v)) + featherNotch);

    for (let c = 0; c <= 4; c += 1) {
      const u = c / 4;
      const camber = Math.sin(u * Math.PI) * 1.3 * (1 - 0.65 * v);
      row.push([leadX - u * chord, leadY - u * (2.0 - 0.9 * v) + camber, z + u * 1.4]);
    }
    wristEnd.push(row);
  }

  return {
    shoulder: { start: shoulderStart, end: shoulderEnd },
    wrist: { start: wristStart, end: wristEnd },
  };
}

function smootherstep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function initHeroBird3D() {
  const canvas = document.getElementById('hero-bird-canvas');
  const heroSection = document.getElementById('act-hero');
  const monument = document.getElementById('hero-logo-monument');

  if (!canvas || !heroSection || !monument) {
    return { setProgress: () => {}, resize: () => {}, setTheme: () => {} };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setProgress: () => {}, resize: () => {}, setTheme: () => {} };
  }

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 10, 5000);

  const ambientFill = new THREE.AmbientLight(0xffe8d6, 0.55);
  const hemiFill = new THREE.HemisphereLight(0xffd6b3, 0x26324d, 1.05);
  const dawnKey = new THREE.DirectionalLight(0xffc999, 1.85);
  dawnKey.position.set(360, 140, 320);
  const skyFill = new THREE.DirectionalLight(0x9cb8e8, 0.85);
  skyFill.position.set(-300, 260, 380);
  const dawnRim = new THREE.DirectionalLight(0xc084fc, 0.75);
  dawnRim.position.set(-180, 220, -340);
  scene.add(ambientFill, hemiFill, dawnKey, skyFill, dawnRim);

  const whiteFaceMat = new THREE.MeshStandardMaterial({
    color: 0xf1f3f7,
    emissive: 0x334155,
    emissiveIntensity: 0.16,
    flatShading: false,
    roughness: 0.62,
    metalness: 0.0,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    side: THREE.DoubleSide,
  });
  const purpleFaceMat = new THREE.MeshStandardMaterial({
    color: 0x5b6bf8,
    emissive: 0x312e81,
    emissiveIntensity: 0.24,
    flatShading: false,
    roughness: 0.62,
    metalness: 0.0,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    side: THREE.DoubleSide,
  });

  const whiteWireMat = new THREE.MeshBasicMaterial({
    color: 0xf1f3f7,
    wireframe: true,
    transparent: true,
    opacity: 0.0,
  });
  const purpleWireMat = new THREE.MeshBasicMaterial({
    color: 0x5b6bf8,
    wireframe: true,
    transparent: true,
    opacity: 0.0,
  });

  const coreGrids = buildCoreGrids();
  const nearGrids = buildNearWingGrids();
  const farGrids = buildFarWingGrids();

  const fuselagePart = createSolidPart(coreGrids.fuselage.start, coreGrids.fuselage.end, whiteFaceMat, whiteWireMat);
  const tailPart = createSolidPart(coreGrids.tail.start, coreGrids.tail.end, whiteFaceMat, whiteWireMat);
  const leftLegPart = createSolidPart(coreGrids.leftLeg.start, coreGrids.leftLeg.end, whiteFaceMat, whiteWireMat);
  const rightLegPart = createSolidPart(coreGrids.rightLeg.start, coreGrids.rightLeg.end, whiteFaceMat, whiteWireMat);

  const nearShoulderPart = createSolidPart(nearGrids.shoulder.start, nearGrids.shoulder.end, purpleFaceMat, purpleWireMat);
  const nearWristPart = createSolidPart(
    nearGrids.wrist.start,
    nearGrids.wrist.end,
    purpleFaceMat,
    purpleWireMat,
    [-WRIST_NEAR[0], -WRIST_NEAR[1], -WRIST_NEAR[2]]
  );

  const farShoulderPart = createSolidPart(farGrids.shoulder.start, farGrids.shoulder.end, whiteFaceMat, whiteWireMat);
  const farWristPart = createSolidPart(
    farGrids.wrist.start,
    farGrids.wrist.end,
    whiteFaceMat,
    whiteWireMat,
    [-WRIST_FAR[0], -WRIST_FAR[1], -WRIST_FAR[2]]
  );

  const birdGroup = new THREE.Group();
  const nearShoulderGroup = new THREE.Group();
  const nearWristGroup = new THREE.Group();
  const farShoulderGroup = new THREE.Group();
  const farWristGroup = new THREE.Group();

  nearWristGroup.add(nearWristPart.group);
  nearShoulderGroup.add(nearShoulderPart.group, nearWristGroup);

  farWristGroup.add(farWristPart.group);
  farShoulderGroup.add(farShoulderPart.group, farWristGroup);

  birdGroup.add(
    farShoulderGroup,
    fuselagePart.group,
    tailPart.group,
    leftLegPart.group,
    rightLegPart.group,
    nearShoulderGroup
  );
  scene.add(birdGroup);

  let heroW = heroSection.clientWidth || window.innerWidth;
  let heroH = heroSection.clientHeight || window.innerHeight;
  let originX = 0;
  let originY = 0;
  let baseScale = 1;
  let lastState = { depth: 0, morph: 0, flight: 0 };

  function updateThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    whiteFaceMat.color.setHex(isLight ? 0x0e1117 : 0xf1f3f7);
    whiteFaceMat.emissive.setHex(isLight ? 0x000000 : 0x334155);
    purpleFaceMat.color.setHex(isLight ? 0x3e4ce0 : 0x5b6bf8);
    purpleFaceMat.emissive.setHex(isLight ? 0x1e1b4b : 0x312e81);
    whiteWireMat.color.setHex(isLight ? 0x0e1117 : 0xf1f3f7);
    purpleWireMat.color.setHex(isLight ? 0x3e4ce0 : 0x5b6bf8);
    ambientFill.intensity = isLight ? 1.15 : 0.95;
  }

  function measureMetrics() {
    const hRect = heroSection.getBoundingClientRect();
    const mRect = monument.getBoundingClientRect();
    heroW = Math.max(1, hRect.width);
    heroH = Math.max(1, hRect.height);
    baseScale = Math.max(0.1, mRect.width / 320);

    const maxDpr = heroW < 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    const pivotClientX = mRect.left + 80 * baseScale;
    const pivotClientY = mRect.top + 38 * baseScale;
    originX = pivotClientX - (hRect.left + heroW * 0.5);
    originY = -(pivotClientY - (hRect.top + heroH * 0.5));

    camera.aspect = heroW / heroH;
    camera.position.z = (heroH * 0.5) / Math.tan(THREE.MathUtils.degToRad(16));
    camera.updateProjectionMatrix();
    renderer.setSize(heroW, heroH, false);
  }

  function setProgress({ depth = 0, morph = 0, flight = 0 } = {}) {
    lastState = { depth, morph, flight };
    const d = Math.max(0, Math.min(1, depth));
    const m = Math.max(0, Math.min(1, morph));
    const f = Math.max(0, Math.min(1, flight));

    const easedD = smootherstep(d);
    const easedF = smootherstep(f);

    const mBody = smootherstep(m / 0.85);
    const mTailLegs = smootherstep((m - 0.08) / 0.82);
    const mShoulder = smootherstep((m - 0.12) / 0.88);
    const mWrist = smootherstep((m - 0.18) / 0.82);

    fuselagePart.setMorph(mBody);
    tailPart.setMorph(mTailLegs);
    leftLegPart.setMorph(mTailLegs);
    rightLegPart.setMorph(mTailLegs);
    nearShoulderPart.setMorph(mShoulder);
    farShoulderPart.setMorph(mShoulder);
    nearWristPart.setMorph(mWrist);
    farWristPart.setMorph(mWrist);

    const faceOp = 1.0 - 0.86 * mBody;
    const wireOp = 0.92 * mBody;
    whiteFaceMat.opacity = faceOp;
    purpleFaceMat.opacity = faceOp;
    whiteFaceMat.depthWrite = mBody < 0.25;
    purpleFaceMat.depthWrite = mBody < 0.25;
    whiteWireMat.opacity = wireOp;
    purpleWireMat.opacity = wireOp;

    nearWristGroup.position.set(
      WRIST_NEAR[0] * mShoulder,
      WRIST_NEAR[1] * mShoulder,
      WRIST_NEAR[2] * mShoulder
    );
    farWristGroup.position.set(
      WRIST_FAR[0] * mShoulder,
      WRIST_FAR[1] * mShoulder,
      WRIST_FAR[2] * mShoulder
    );

    const flapAmp = smootherstep(f / 0.14);
    const phase = f * Math.PI * 11.0;
    const shoulderDeg = flapAmp * (-3 + 31 * Math.sin(phase));
    const wristDeg = flapAmp * (-2 + 20 * Math.sin(phase - 0.18));
    const shoulderRad = THREE.MathUtils.degToRad(shoulderDeg);
    const wristRad = THREE.MathUtils.degToRad(wristDeg);

    nearShoulderGroup.rotation.set(shoulderRad, 0, 0);
    nearWristGroup.rotation.set(wristRad, 0, 0);
    farShoulderGroup.rotation.set(-shoulderRad, 0, 0);
    farWristGroup.rotation.set(-wristRad, 0, 0);

    const exitPadX = heroW < 768 ? 190 : 320;
    const exitPadY = heroW < 768 ? 170 : 260;
    const p0x = originX;
    const p0y = originY;
    const p1x = originX + heroW * 0.22;
    const p1y = originY + heroH * 0.30;
    const p2x = heroW * 0.5 + exitPadX;
    const p2y = heroH * 0.5 + exitPadY;

    const inv = 1 - easedF;
    const bx = inv * inv * p0x + 2 * inv * easedF * p1x + easedF * easedF * p2x;
    const by = inv * inv * p0y + 2 * inv * easedF * p1y + easedF * easedF * p2y;
    const bz = -130 * easedF;

    birdGroup.position.set(bx, by, bz);

    const mobileBoost = heroW < 768 ? 1.18 : 1.0;
    const s = baseScale * (1 + (mobileBoost - 1) * mBody) * (1 - 0.34 * easedF);
    birdGroup.scale.set(s, s, s);

    const downstrokePitch = flapAmp * THREE.MathUtils.degToRad(6 * Math.max(0, Math.sin(phase)));
    const curveBank = THREE.MathUtils.degToRad(-12 * easedF);

    birdGroup.rotation.set(
      0.24 * mBody + downstrokePitch,
      -0.44 * mBody + 0.10 * easedD,
      0.20 * mBody + curveBank + 0.22 * easedF
    );

    renderer.render(scene, camera);
  }

  updateThemeColors();
  measureMetrics();
  setProgress({ depth: 0, morph: 0, flight: 0 });

  const themeObserver = new MutationObserver(() => {
    updateThemeColors();
    renderer.render(scene, camera);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  return {
    setProgress,
    resize: () => {
      measureMetrics();
      setProgress(lastState);
    },
    setTheme: updateThemeColors,
  };
}
