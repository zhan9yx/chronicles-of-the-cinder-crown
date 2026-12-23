import cageData from '../../../data/characters/body_cage_8head_v1.json' with { type: 'json' };
import { lerpColorHex, shadeColorHex } from '../../core/VoxelCraftKernel.js';
import { paint } from '../../core/VoxelV3SurfaceCraft.js';
import { buildHeroFace, heroPigments } from './HeroFace.js';

function freezeTree(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freezeTree(child);
    Object.freeze(value);
  }
  return value;
}

export const HERO_CAGE = freezeTree(cageData);

// Authored Y cross-sections in centimetres. Each ring has independent front and
// back depth. The oblique centre lines carry the stance and sagittal curvature.
// [y, centerX, centerZ, halfWidth, frontDepth, backDepth]
const TORSO = [
  [86, 0, 0, 8.4, 5.0, 6.1],
  [89, 0, 0, 15.9, 8.4, 9.7],
  [94, 0, -0.1, 17.1, 8.9, 10.0],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
  [150, 0, -1.8, 6.05, 4.8, 5.0],
];

const NECK = [
  [144, 0, -1.5, 5.8, 4.9, 5.1],
  [148, 0, -1.9, 5.65, 5.0, 4.9],
  [153, 0, -1.7, 4.9, 4.55, 4.7],
  [157, 0, -1.3, 4.9, 4.75, 4.7],
  [160, 0, -1.1, 5.05, 4.8, 4.9],
];

const ARM = [
  [91, 30.7, 3.9, 2.4, 3.1, 2.8],
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
  [143, 18.4, -1.5, 3.35, 3.9, 3.9],
  [144.5, 16.9, -1.6, 1.55, 2.4, 2.3],
];

const LEG = [
  [5, 11.9, -2.1, 3.8, 4.2, 3.8],
  [11, 11.7, -2.0, 3.6, 3.7, 3.5],
  [19, 11.8, -2.8, 4.0, 3.9, 4.4],
  [27, 11.7, -3.2, 4.9, 4.7, 5.4],
  [34, 11.5, -2.4, 5.5, 5.1, 6.0],
  [40, 11.2, -0.6, 5.2, 5.5, 5.4],
  [45, 10.9, 0.9, 5.3, 6.1, 4.9],
  [50, 10.8, 0.3, 5.6, 6.8, 5.9],
  [61, 10.3, -0.7, 6.6, 7.9, 7.1],
  [73, 9.5, -0.2, 7.8, 8.7, 8.7],
  [82, 8.8, 0.1, 8.2, 8.7, 9.2],
  [89, 8.7, 0.1, 8.4, 8.3, 8.8],
  [93, 8.8, 0.1, 7.9, 7.2, 8.2],
];

const WRAPPED_FOOT = [
  [0, 12.1, 2.6, 5.45, 14.2, 10.0],
  [1, 12.1, 2.6, 5.65, 15.0, 10.4],
  [3, 12.1, 2.5, 5.8, 15.15, 10.45],
  [4.5, 12.1, 1.8, 5.35, 14.5, 9.6],
  [6, 12.0, 0.3, 4.85, 11.6, 8.1],
  [8, 11.82, -1.5, 4.2, 7.6, 5.9],
  [10, 11.75, -1.9, 3.9, 4.8, 4.6],
  [12, 11.7, -2.0, 3.7, 3.9, 3.7],
];

const PALM = [
  [81, 31.5, 4.7, 1.3, 2.5, 2.5],
  [83, 31.6, 4.6, 2.05, 4.15, 3.5],
  [86, 31.2, 4.3, 2.55, 4.2, 3.8],
  [89, 30.9, 4.1, 2.55, 3.75, 3.1],
  [93, 30.6, 3.7, 2.28, 3.0, 2.6],
];

// [tip Y, tip X, tip Z, knuckle Y, knuckle X, knuckle Z, knuckle radius]
const DIGITS = [
  [81.5, 28.65, 9.35, 89.0, 30.7, 6.80, 1.65],
  [76.1, 30.95, 7.08, 85.0, 31.8, 7.02, 1.18],
  [75.1, 31.35, 4.52, 84.6, 32.0, 4.65, 1.36],
  [76.4, 31.75, 1.98, 84.5, 32.1, 2.27, 1.22],
  [78.4, 32.03, -0.25, 84.8, 32.1, 0.35, 1.0],
];

function pointKey(x, y, z) {
  return `${x},${y},${z}`;
}

function rasterLoft(rings, side, power, sample, twist = 0) {
  let ring = 0;
  for (let y = Math.floor(rings[0][0]); y < rings.at(-1)[0]; y++) {
    const centerY = y + 0.5;
    if (centerY < rings[0][0] || centerY > rings.at(-1)[0]) continue;
    while (centerY > rings[ring + 1][0]) ring++;
    const a = rings[ring];
    const b = rings[ring + 1];
    const t = (centerY - a[0]) / (b[0] - a[0]);
    const [cx, cz, rx, front, back] = a.slice(1).map((value, i) => value + (b[i + 1] - value) * t);
    for (let z = Math.floor(cz - back); z < cz + front; z++) {
      const dz = z + 0.5 - cz;
      const zPower = (Math.abs(dz) / (dz >= 0 ? front : back)) ** power;
      const shiftedX = (cx + twist * dz) * side;
      for (let x = Math.floor(shiftedX - rx); x < shiftedX + rx; x++) {
        const dx = (x + 0.5 - shiftedX) / rx;
        if (Math.abs(dx) ** power + zPower <= 1) sample(x, y, z, dx, dz);
      }
    }
  }
}

function makeFabric(ears) {
  const ranger = ears === 'feline';
  return {
    tunic: paint('silk', ranger ? 0x445b4b : 0x344d62, { variance: 0.12 }),
    trousers: paint('silk', ranger ? 0x434b37 : 0x323e47, { variance: 0.105 }),
    binding: paint('silk', ranger ? 0xa19b66 : 0x989778, { variance: 0.08 }),
    wrap: paint('silk', ranger ? 0x4b4439 : 0x3e4548, { variance: 0.10 }),
  };
}

function torsoColor(fabric, x, y, z, dx, dz) {
  const absX = Math.abs(x + 0.5);
  const front = dz > 0;
  const fold = Math.sin(0.61 * x + Math.cos(y * 0.15) * 0.85);
  const stripe = Math.abs(dx) > 0.86 ? 0.92 : 1;
  const raw = shadeColorHex(fabric.tunic(x, y, z), stripe * (1 + 0.055 * fold));
  const collarY = Math.abs(x + 0.5) < 4.5 ? 143 + Math.floor(absX * 0.52) : 146;
  if (front && absX < 6.5 && y >= collarY - 1) return fabric.binding(x, y, z);
  if (front && absX < 1 && y >= 105 && y < collarY) {
    if (y === 117 || y === 126 || y === 135) return 0xb09c73;
    return shadeColorHex(raw, x === -1 ? 1.18 : 0.76);
  }
  if (y === 97 || y === 98) return lerpColorHex(raw, fabric.binding(x, y, z), y === 97 ? 0.34 : 0.18);
  return raw;
}

function addTorso(cells, fabric, skin) {
  rasterLoft(TORSO, 1, 2.42, (x, y, z, dx, dz) => {
    const region = y < 99 ? 'PELVIS' : y < 116 ? 'ABDOMEN' : z < -1 ? 'BACK' : 'CHEST';
    const bone = region === 'PELVIS' ? 'pelvis' : region === 'ABDOMEN' ? 'spine' : 'chest';
    const color = torsoColor(fabric, x, y, z, dx, dz);
    cells.set(pointKey(x, y, z), { x, y, z, bone, region, color, material: 'fabric' });
  });
  rasterLoft(NECK, 1, 2.12, (x, y, z, dx, dz) => {
    const rimY = dz >= 2 && Math.abs(dx) < 0.35 ? 151 : 152;
    const lined = y <= rimY;
    const material = lined ? 'fabric' : 'skin_living';
    const base = lerpColorHex(skin.shadow, skin.base, 0.80 + 0.12 * Math.sin(Math.abs(dx) * Math.PI));
    const band = lerpColorHex(fabric.tunic(x, y, z), fabric.binding(x, y, z), y === rimY ? 0.71 : 0.27);
    const tendon = Math.exp(-((Math.abs(dx) - 0.61) ** 2) / 0.095) * 0.055;
    const color = lined ? band : shadeColorHex(base, 0.97 - 0.009 * Math.abs(dz) + tendon);
    cells.set(pointKey(x, y, z), { x, y, z, bone: 'neck', region: 'NECK', color, material });
  });
}

function addArm(cells, side, sign, fabric) {
  rasterLoft(ARM, sign, 2.23, (x, y, z, dx, dz) => {
    const key = pointKey(x, y, z);
    if (cells.has(key) && Math.abs(x + 0.5) < 17) return;
    const upper = y >= 112;
    const segment = upper ? 'upperArm' : 'forearm';
    const bone = `${y >= 139 && Math.abs(x + 0.5) <= 20.0 ? 'shoulder' : segment}.${side}`;
    const shadow = Math.abs(dx) > 0.83 ? 0.90 : 1.0;
    const base = shadeColorHex(fabric.tunic(x, y, z), shadow + 0.038 * Math.cos(dz * 1.3 + y * 0.17));
    const color = y <= 94 ? lerpColorHex(base, fabric.binding(x, y, z), y === 92 ? 0.65 : 0.39) : base;
    cells.set(key, { x, y, z, bone, region: `${upper ? 'UPPER_ARM' : 'FOREARM'}_${side}`, color, material: 'fabric' });
  });
}

function addHand(cells, side, sign, skin) {
  const setSkin = (x, y, z, color) => {
    cells.set(pointKey(x, y, z), { x, y, z, bone: `hand.${side}`, region: `HAND_${side}`, color, material: 'skin_living' });
  };
  rasterLoft(PALM, sign, 2.4, (x, y, z, dx, dz) => {
    const tone = (1 - Math.abs(dx)) * 0.2 + (dz > 0 ? 0.02 : 0.09);
    setSkin(x, y, z, lerpColorHex(skin.base, skin.warm, tone));
  });
  for (const [y0, x0, z0, y1, x1, z1, radius] of DIGITS) {
    const yMid = y0 + (y1 - y0) * 0.48;
    const rings = [
      [y0, x0, z0, radius * 0.65, radius * 0.75, radius * 0.75],
      [yMid, (x0 + x1) * 0.5 + 0.35, (z0 + z1) * 0.5, radius * 0.82, radius * 0.82, radius * 0.82],
      [y1, x1, z1, radius, radius, radius],
    ];
    rasterLoft(rings, sign, 2.5, (x, y, z, dx) => {
      const nail = y + 0.5 < y0 + 2 && dx * sign > 0.18;
      setSkin(x, y, z, nail ? lerpColorHex(skin.base, 0xf3c8a9, 0.38) : lerpColorHex(skin.base, skin.warm, 0.24));
    });
  }
}

function addLeg(cells, side, sign, fabric) {
  rasterLoft(LEG, sign, 2.25, (x, y, z, dx, dz) => {
    const key = pointKey(x, y, z);
    if (cells.has(key) && y >= 89) return;
    const thigh = y >= 45;
    const seam = Math.abs(dx) > 0.82 ? 0.87 : 1;
    const pleat = dz > 0 ? Math.cos(y * 0.21 + dx * 4) * 0.061 : 0;
    const color = shadeColorHex(fabric.trousers(x, y, z), seam + pleat);
    cells.set(key, { x, y, z, bone: `${thigh ? 'thigh' : 'shin'}.${side}`, region: `${thigh ? 'THIGH' : 'SHIN'}_${side}`, color, material: 'fabric' });
  });
  rasterLoft(WRAPPED_FOOT, sign, 2.45, (x, y, z, dx, dz) => {
    const raw = fabric.wrap(x, y, z);
    const crossing = ((2 * y - z + 40) % 7) <= 1 && dz > 1;
    const color = shadeColorHex(raw, y === 0 ? 0.62 : crossing ? 1.21 : 1.0);
    cells.set(pointKey(x, y, z), { x, y, z, bone: `foot.${side}`, region: `FOOT_${side}`, color, material: 'fabric' });
  }, 0.12);
}

export function buildHeroBody(options = {}) {
  const { ears = 'human' } = options;
  if (ears !== 'human' && ears !== 'feline') throw new RangeError(`Unknown hero ear profile: ${ears}`);

  const cells = new Map();
  const fabric = makeFabric(ears);
  const skin = heroPigments(ears);
  addTorso(cells, fabric, skin);
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    addArm(cells, side, sign, fabric);
    addHand(cells, side, sign, skin);
    addLeg(cells, side, sign, fabric);
  }

  const face = buildHeroFace(options, HERO_CAGE);
  for (const voxel of face.voxels) cells.set(pointKey(voxel.x, voxel.y, voxel.z), voxel);
  return {
    ...face,
    cage: HERO_CAGE,
    voxels: [...cells.values()],
    raceTraits: ears === 'feline' ? ['feline_ears'] : [],
  };
}
