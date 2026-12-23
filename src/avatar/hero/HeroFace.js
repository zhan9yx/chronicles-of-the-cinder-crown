import { lerpColorHex, shadeColorHex } from '../../core/VoxelCraftKernel.js';
import { paint } from '../../core/VoxelV3SurfaceCraft.js';
import {
  computeBrowColumnOffsetsV,
  createDefaultHumanoidExpressionSpec,
  resolveExpressionState,
} from '../../content/packs/shared/FacialExpressionContract.js';

const HUMAN = Object.freeze({
  base: 0xd9a77f, light: 0xe9bf95, warm: 0xcf916f, shadow: 0xac7258,
  cheek: 0xd68770, lip: 0xc78a73, lipLine: 0x915c54,
  hair: 0x3f2b24, hairLight: 0x96654a, brow: 0x50352a,
  iris: 0x406e89, irisLight: 0x79aabb, pupil: 0x17242b, pupilShape: 'Round',
});

const FELINE = Object.freeze({
  base: 0xcf9974, light: 0xe7b38a, warm: 0xc88665, shadow: 0x9e634e,
  cheek: 0xce7d68, lip: 0xb77a66, lipLine: 0x895950,
  hair: 0x52332a, hairLight: 0xa2694c, brow: 0x60402f,
  iris: 0x9b712f, irisLight: 0xd5ac61, pupil: 0x261d18, pupilShape: 'VerticalSlit',
});

export function heroPigments(ears) {
  return ears === 'feline' ? FELINE : HUMAN;
}

const CELL_M = 0.01;
const EYE_BOTTOM = 167;
const EYE_TOP = 168;
const ORBIT_FRONT = 9;
const CORNEA = ORBIT_FRONT - 1;
const EYES = [['L', -6], ['R', 2]];
const BROW_Y = 171;

// Rev C3 skull section measurements. The front exponent keeps a rounded jaw
// and broad cheeks, while 2.05 at the rear preserves an oval cranial profile.
// [y cell, center Z, half X width, front depth, rear depth]
const HEAD_RINGS = [
  [156, 5.8, 2.55, 1.74, 1.74],
  [157, 2.35, 4.15, 5.75, 4.6],
  [158, 0.0, 5.05, 9.1, 5.75],
  [160, -0.7, 6.12, 10.48, 7.60],
  [162, -1.2, 6.87, 11.1, 8.85],
  [165, -1.2, 7.35, 11.05, 9.0],
  [169, -1.15, 7.52, 11.2, 9.65],
  [172, -1.35, 7.67, 11.6, 9.55],
  [175, -1.65, 7.24, 10.5, 9.0],
  [177, -1.90, 5.6, 8.4, 7.0],
  [178, -2.05, 3.65, 5.0, 4.15],
];

const MOUTH_PLATES = Object.freeze({
  neutral:      ['......', 'c----c', '.llll.'],
  smile_warm:   ['-....-', '.----.', '..ll..'],
  smirk_side:   ['.....c', 'c---l.', '.lll..'],
  frown_stern:  ['..--..', 'c-ll-c', '......'],
  grimace_tense:['.cttc.', 'ttoott', 'cllllc'],
  open_talk_small: ['......', 'cooooc', '..ll..'],
  open_talk_wide:  ['.tttt.', 'cooooc', '.luul.'],
  gasp_o:       ['..ll..', '.cooc.', '..uu..'],
  calm_rest:    ['......', '.c--c.', '..ll..'],
});

function voxelKey(x, y, z) {
  return `${x},${y},${z}`;
}

function set(cells, x, y, z, color, material = 'skin_living', bone = 'head', details) {
  cells.set(voxelKey(x, y, z), { x, y, z, color, material, bone, region: 'HEAD', ...details });
}

function frontCell(cells, x, y) {
  for (let z = 13; z >= -9; z--) {
    if (cells.has(voxelKey(x, y, z))) return z;
  }
  return null;
}

function hex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

function localPoint(origin, x, y, z) {
  return [x, y, z].map((value, axis) => Number((value * CELL_M - origin[axis]).toFixed(6)));
}

function faceContract(cage, skin, ears) {
  const origin = cage.bones.find((bone) => bone.id === 'head').position;
  const at = (x, y, z) => localPoint(origin, x, y, z);
  const box = (x0, y0, z0, x1, y1, z1) => ({ min: at(x0, y0, z0), max: at(x1, y1, z1) });
  const eyeSockets = EYES.map(([side, x0]) => ({
    side,
    bone: 'head',
    bounds: box(x0, EYE_BOTTOM, CORNEA - 1, x0 + 4, EYE_TOP + 1, CORNEA + 1),
    center: at(x0 + 2, EYE_BOTTOM + 1, CORNEA),
    facing: [0, 0, 1],
    voxelSize: CELL_M,
    pupilShape: skin.pupilShape,
    irisHex: hex(skin.iris),
    eyelidHex: hex(skin.base),
    nocturnal: ears === 'feline',
  }));
  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: CELL_M,
    channels: {
      eyelids: { lashHex: hex(skin.brow), eyelidHex: hex(skin.base) },
      brows: {
        restOffset: { raiseV: 0, tiltDeg: ears === 'feline' ? 9 : 12 },
        parts: EYES.map(([side, x0]) => {
          const first = side === 'L' ? x0 - 1 : x0;
          return {
            id: `brow_${side}`, side, bone: `brow.${side}`,
            anchor: at(first + 2.5, BROW_Y + 0.5, 9.5),
            bounds: box(first, BROW_Y - 2, 6, first + 5, BROW_Y + 3, 11),
            widthV: 5, thicknessV: 1, reliefZ: 0, hex: hex(skin.brow),
          };
        }),
      },
      mouth: {
        bone: 'jaw', anchor: at(0, 161.5, 9.5), bounds: box(-3, 160, 7, 3, 163, 10),
        lipHex: hex(skin.lip), lipCornerHex: hex(skin.lipLine),
      },
      overlays: {
        cheekFlushHex: hex(skin.cheek),
        cheekBounds: { L: box(-7, 162, 6, -2, 166, 10), R: box(2, 162, 6, 7, 166, 10) },
        eyeGlowHex: hex(skin.irisLight),
      },
    },
  });
  return { expressionSpec, eyeSockets };
}

function faceSkin(skin, grain, x, y, z, cheekFlush01) {
  const ax = Math.abs(x + 0.5);
  const warmCheek = Math.exp(-((ax - 4.9) ** 2 / 5.9 + (y - 164.2) ** 2 / 4.9));
  const isFace = z >= 4;
  const spice = isFace ? warmCheek * (0.38 + cheekFlush01 * 0.28) : 0;
  const undertone = (1 - Math.min(1, (y - 156) / 16)) * (isFace ? 0.18 : 0.29);
  const warm = lerpColorHex(skin.base, skin.cheek, spice);
  const shaded = lerpColorHex(warm, skin.shadow, undertone);
  const crest = isFace ? 0.22 * Math.exp(-((ax - 3.7) ** 2 / 22 + (y - 171.8) ** 2 / 13)) : 0;
  const envelope = lerpColorHex(shaded, skin.light, crest + (z < 2 && y > 173 ? 0.10 : 0));
  return lerpColorHex(grain(x, y, z), envelope, 0.91);
}

function sculptHead(cells, skin, frame) {
  const grain = paint('plaster', skin.base, { variance: 0.055 });
  let index = 0;
  for (let y = 156; y <= 178; y++) {
    while (y > HEAD_RINGS[index + 1][0]) index++;
    const a = HEAD_RINGS[index];
    const b = HEAD_RINGS[index + 1];
    const segmentT = (y - a[0]) / (b[0] - a[0]);
    const [cz, rx, rzFront, rzBack] = a.slice(1).map((value, i) => value + (b[i + 1] - value) * segmentT);
    const headT = (y + 0.5 - 156.5) / 22.5;
    const exponent = headT < 0.16 ? 2.6 + headT * 5 : headT < 0.6 ? 3.6 : 3.6 - 3.75 * (headT - 0.6);
    for (let x = -8; x < 8; x++) {
      for (let z = -12; z < 12; z++) {
        const depth = z + 0.5 - cz;
        const p = depth >= 0 ? exponent : 2.05;
        const rz = depth >= 0 ? rzFront : rzBack;
        const nx = Math.abs(x + 0.5) / rx;
        if (nx ** p + (Math.abs(depth) / rz) ** p > 1) continue;
        const color = faceSkin(skin, grain, x, y, z, frame.overlays.cheekFlush01);
        set(cells, x, y, z, color, 'skin_living', y < 160 && z > 3 ? 'jaw' : 'head', y === 156 ? { dy: 0.5 } : undefined);
      }
    }
  }
}

function sculptNose(cells, skin) {
  // Use the skin's actual front column as the reference for the one-cell ridge.
  for (let y = 164; y <= 170; y++) {
    const x0 = y <= 165 ? -2 : -1;
    for (let x = x0; x < -x0; x++) {
      const front = frontCell(cells, x, y);
      const core = Math.abs(x + 0.5) < 1;
      const color = lerpColorHex(skin.base, y === 164 ? skin.warm : skin.light, core ? 0.58 : 0.29);
      set(cells, x, y, front + (core && y <= 167 ? 1 : 0), color);
    }
  }
  for (let x = -2; x < 2; x++) {
    const z = frontCell(cells, x, 163);
    set(cells, x, 163, z, lerpColorHex(skin.base, skin.warm, Math.abs(x + 0.5) < 1 ? 0.39 : 0.16));
  }
}

function shutterBucket(amount) {
  if (amount >= 0.75) return 'open';
  return amount >= 0.25 ? 'half' : 'closed';
}

function withOpenOverride(frame, open01) {
  if (!Number.isFinite(open01)) return frame;
  const l = frame.eyelids;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const base = clamp(open01) * frame.blinkMultiplier;
  const left = clamp(base + l.L - l.open01);
  const right = clamp(base + l.R - l.open01);
  return {
    ...frame,
    eyelids: {
      ...l,
      open01: base,
      L: left,
      R: right,
      lashStyle: base < 0.25 && l.lashStyle === 'straight_wing' ? 'closed_flat' : l.lashStyle,
      shutterState: shutterBucket(base),
      shutterStateL: shutterBucket(left),
      shutterStateR: shutterBucket(right),
    },
  };
}

function eyePigment(column, row, skin, frame) {
  const [dx, dy] = frame.eyelids.gazeOffsetV;
  const toward = column - dx;
  const pupilTopRow = dy < 0 ? EYE_BOTTOM : EYE_TOP;
  if (toward < 1 || toward > 2) return row === EYE_TOP ? 0xc6beb0 : 0xe2dace;
  if (toward === 1 && (row === pupilTopRow || skin.pupilShape === 'VerticalSlit')) return skin.pupil;
  if (row === pupilTopRow) {
    const shine = 0.39 + 0.16 * frame.overlays.eyeGlow01;
    return lerpColorHex(skin.irisLight, 0xcad7d9, shine);
  }
  return toward === 1 ? shadeColorHex(skin.iris, 0.74) : lerpColorHex(skin.iris, skin.irisLight, 0.53);
}

function lashPigment(skin, style, column) {
  const depth = { sleepy_soft: 0.42, droop_soft: 0.51, closed_flat: 0.75, glare_slant: 0.79 }[style] ?? 0.60;
  const center = style !== 'wince_chevron' || column === 1 || column === 2;
  return lerpColorHex(skin.base, skin.brow, center ? depth : depth * 0.65);
}

function sculptEye(cells, side, x0, skin, frame) {
  const state = frame.eyelids[`shutterState${side}`];
  const shade = lerpColorHex(skin.base, skin.warm, 0.36);
  const bone = `eyelid.${side}`;
  for (let column = 0; column < 4; column++) {
    const x = x0 + column;
    const outside = column === (side === 'L' ? 0 : 3);
    const upperLid = lerpColorHex(skin.base, skin.brow, outside ? 0.51 : 0.41);
    set(cells, x, EYE_TOP + 1, ORBIT_FRONT, upperLid, 'eyelid_skin', bone);
    set(cells, x, EYE_BOTTOM - 1, ORBIT_FRONT - Number(outside), shade, 'eyelid_skin', bone);
    for (let y = EYE_BOTTOM; y <= EYE_TOP; y++) {
      const covered = state === 'closed' || (state === 'half' && y === EYE_TOP) ||
        (state === 'open' && y === EYE_BOTTOM && frame.eyelids.lowerLidLift01 >= 0.5);
      for (let z = ORBIT_FRONT; z <= 12; z++) cells.delete(voxelKey(x, y, z));
      set(cells, x, y, CORNEA - 2, 0x332721);
      if (covered) {
        const creaseY = frame.eyelids.lashStyle === 'wince_chevron' && (column === 0 || column === 3) ? EYE_TOP : EYE_BOTTOM;
        const lashRow = (state === 'closed' && y === creaseY) || state === 'half';
        set(cells, x, y, CORNEA - 1, shade, 'eyelid_skin', bone);
        set(cells, x, y, CORNEA, shade, 'eyelid_skin', bone);
        set(cells, x, y, ORBIT_FRONT, lashRow ? lashPigment(skin, frame.eyelids.lashStyle, column) : shade, 'eyelid_skin', bone);
      } else {
        const color = eyePigment(column, y, skin, frame);
        set(cells, x, y, CORNEA - 1, shadeColorHex(color, 0.84), 'eye_cornea');
        set(cells, x, y, CORNEA, color, 'eye_cornea');
      }
    }
  }
  for (const x of [x0 - 1, x0 + 4]) {
    for (let y = EYE_BOTTOM; y <= EYE_TOP + 1; y++) {
      const outer = x === (side === 'L' ? x0 - 1 : x0 + 4);
      const front = outer ? ORBIT_FRONT - (y === EYE_TOP ? 1 : 2) : ORBIT_FRONT;
      set(cells, x, y, front - 1, shade);
      set(cells, x, y, front, outer && y === EYE_TOP ? lashPigment(skin, frame.eyelids.lashStyle, 0) : shade, 'eyelid_skin', bone);
    }
  }
}

function sculptBrow(cells, side, x0, skin, frame) {
  const { raiseV, tiltDeg } = frame.brows[side];
  const start = side === 'L' ? x0 - 1 : x0;
  const offsets = computeBrowColumnOffsetsV(5, side, tiltDeg);
  const outerIndex = side === 'L' ? 0 : 4;
  offsets[outerIndex] = Math.max(offsets[outerIndex] - 1, offsets[side === 'L' ? 1 : 3] - 1);
  for (let i = 0; i < 5; i++) {
    const x = start + i;
    const outer = i === outerIndex;
    const y = BROW_Y + raiseV + offsets[i];
    const z = frontCell(cells, x, y);
    if (z === null) continue;
    const color = lerpColorHex(skin.brow, skin.base, outer ? 0.34 : 0.04);
    set(cells, x, y, z, color, 'fur', `brow.${side}`);
  }
}

function sculptMouth(cells, skin, mouth) {
  const plate = MOUTH_PLATES[mouth];
  const upperTooth = 0xe0ceb5;
  const cavity = 0x623836;
  for (const [row, cellsOnRow] of plate.entries()) {
    const y = 162 - row;
    for (const [column, ch] of [...cellsOnRow].entries()) {
      if (ch === '.') continue;
      const x = column - 3;
      const front = frontCell(cells, x, y);
      const lip = lerpColorHex(skin.lip, skin.light, Math.abs(x + 0.5) < 1 ? 0.23 : 0.06);
      const tints = { '-': skin.lipLine, l: lip, c: lerpColorHex(skin.lip, skin.base, 0.46), t: upperTooth, o: cavity, u: 0xb0776e };
      if (ch === 't' || ch === 'o' || ch === 'u') {
        cells.delete(voxelKey(x, y, front));
        set(cells, x, y, front - 2, 0x432926, 'skin_living', 'jaw');
        set(cells, x, y, front - 1, tints[ch], 'skin_living', 'jaw');
      } else {
        set(cells, x, y, front, tints[ch], 'skin_living', 'jaw');
      }
    }
  }
  for (let x = -2; x < 2; x++) {
    const z = frontCell(cells, x, 158);
    set(cells, x, 158, z, lerpColorHex(skin.base, skin.light, 0.42), 'skin_living', 'jaw');
  }
}

// Swept solid lock volumes, drawn tip to root or root to tip. Each station
// has an authored radius, including the tapered ends clear of the brows.
const LOCKS = [
  [[-6.8, 173.7, 8.1, 0.94], [-5.0, 176.7, 9.2, 2.04], [-1.6, 179.5, 8.9, 2.08], [2.8, 181.1, 5.6, 1.2]],
  [[-2.7, 173.65, 10.0, 0.72], [-0.62, 176.25, 10.5, 1.79], [2.6, 178.7, 9.7, 1.73], [5.5, 179.4, 5.2, 1.0]],
  [[3.25, 175.15, 9.72, 0.76], [5.8, 176.65, 8.5, 1.62], [7.3, 177.6, 4.9, 1.78], [5.8, 179.05, 1.02, 1.15]],
  [[-7.6, 172.6, 3.4, 0.96], [-7.75, 175.5, 0.42, 1.63], [-6.35, 178.65, -3.5, 2.01], [-3.35, 181.0, -5.5, 1.52]],
  [[-0.45, 182.1, 2.5, 1.11], [0.6, 182.25, -2.0, 1.74], [1.65, 180.35, -7.62, 1.64], [1.7, 174.2, -11.55, 1.18]],
  [[5.75, 179.7, -3.8, 1.42], [7.75, 176.4, -6.75, 1.86], [7.0, 171.3, -8.6, 1.43], [5.9, 166.9, -8.8, 0.72]],
];

function hairPigment(skin, grain, x, y, z, ridge = 0) {
  const curve = Math.sin((0.87 * x - 0.42 * y + 0.69 * z) * 1.35 + Math.cos(z * 0.48));
  const lifted = (Math.max(0, y - 171) / 13) * 0.12;
  return lerpColorHex(grain(x, y, z), skin.hairLight, ridge + lifted + Math.max(0, curve) * 0.20);
}

function hairVolume(cells, skin, grain, ears) {
  const feline = ears === 'feline';
  for (let y = 161; y < 182; y++) {
    for (let x = -11; x < 11; x++) {
      for (let z = -14; z < 12; z++) {
        const front = z >= 4;
        const hairLine = 173 + Math.max(0, Math.floor((x + 3) * 0.37)) + (feline ? 1 : 0);
        const temple = Math.abs(x + 0.5) > 6.5;
        const sides = z < 4 && z > -4;
        const nape = 162 + Math.max(0, Math.abs(x + 0.5) - 4) * 0.61;
        const minY = front ? hairLine : sides ? (temple ? 166 : 171) : nape;
        if (y < minY || cells.has(voxelKey(x, y, z))) continue;
        const dx = (x + 0.5 + 0.75) / 9.6;
        const dy = (y + 0.5 - 172.2) / (y > 172 ? 9.8 : 11.3);
        const scallop = front ? 0.45 + 0.55 * Math.cos(x * 0.72 - (y - 174) * 0.47) : 0;
        const dz = (z + 0.5 + 1.7 + scallop) / 11.2;
        if (Math.abs(dx) ** 2.38 + Math.abs(dy) ** 2.2 + Math.abs(dz) ** 2.35 > 1) continue;
        set(cells, x, y, z, hairPigment(skin, grain, x, y, z), 'fur', 'head', { hair: true });
      }
    }
  }
}

function sculptHair(cells, skin, ears) {
  const grain = paint('fur', skin.hair, { variance: 0.17 });
  hairVolume(cells, skin, grain, ears);
  for (const [index, chain] of LOCKS.entries()) {
    for (let section = 0; section < chain.length - 1; section++) {
      const a = chain[section];
      const b = chain[section + 1];
      for (let sample = 0; sample <= 8; sample++) {
        const t = sample / 8;
        const [u, v, w, radius] = a.map((value, i) => value + (b[i] - value) * t);
        for (let x = Math.floor(u - radius); x <= u + radius; x++) {
          for (let y = Math.floor(v - radius); y <= v + radius; y++) {
            for (let z = Math.floor(w - radius); z <= w + radius; z++) {
              const distance = Math.hypot(x + 0.5 - u, y + 0.5 - v, z + 0.5 - w);
              if (distance > radius) continue;
              const old = cells.get(voxelKey(x, y, z));
              if (old && !old.hair) continue;
              const litRidge = 0.18 * (1 - distance / radius) + 0.10 + (index % 3) * 0.03;
              const color = hairPigment(skin, grain, x, y, z, litRidge);
              set(cells, x, y, z, color, 'fur', 'head', { hair: true });
            }
          }
        }
      }
    }
  }
}

function sculptHumanEar(cells, side, s, skin) {
  for (let x = 6; x < 10; x++) {
    for (let y = 162; y < 172; y++) {
      for (let z = -4; z < 3; z++) {
        const q = ((x + 0.5 - 7.4) / 2.28) ** 2 + ((y + 0.5 - 166.5) / 4.0) ** 2 + ((z + 0.5 + 0.84) / 2.8) ** 2;
        const a = s === 1 ? x : -x - 1;
        if (q > 1 || (z < 0 && cells.has(voxelKey(a, y, z)))) continue;
        const ridge = q > 0.63;
        const color = lerpColorHex(skin.base, ridge ? skin.light : skin.warm, ridge ? 0.44 : 0.72);
        set(cells, a, y, z, color, 'skin_living', 'head', { ear: side });
      }
    }
  }
}

function sculptFelineEar(cells, side, sign, skin) {
  for (let y = 173; y <= 188; y++) {
    const t = (y - 173) / 15;
    const center = 6.1 + 4.5 * t + 2.45 * t * t;
    const width = 4.75 * (1 - t) ** 0.67 + 0.67;
    for (let x = 1; x < 15; x++) {
      const u = (x + 0.5 - center) / width;
      if (Math.abs(u) > 1) continue;
      const halfDepth = (3.2 - t * 1.32) * Math.sqrt(1 - u * u) + 0.63;
      const baseZ = -0.75 - 1.85 * t;
      const xSigned = sign === 1 ? x : -x - 1;
      const back = Math.ceil(baseZ - halfDepth - 0.5);
      const front = Math.floor(baseZ + halfDepth - 0.5);
      const inner = t > 0.23 && t < 0.94 && Math.abs(u) < 0.62;
      for (let z = back; z <= front; z++) {
        if (inner && z === front && front - back > 2) continue;
        const outerPigment = z < baseZ ? lerpColorHex(skin.hair, 0xb27e53, 0.40 + t * 0.33) :
          lerpColorHex(0xaa6d47, 0xe6b584, 0.40 + 0.42 * t);
        const color = inner && z >= front - 1 ? lerpColorHex(0xab675c, skin.light, 0.16) : outerPigment;
        set(cells, xSigned, y, z, color, 'fur', 'head', { ear: side });
      }
    }
  }
}

export function buildHeroFace(options, cage) {
  const { ears, open01 } = options;
  const skin = heroPigments(ears);
  const { eyeSockets, expressionSpec } = faceContract(cage, skin, ears);
  const frame = withOpenOverride(resolveExpressionState(expressionSpec, options), open01);
  const cells = new Map();
  sculptHead(cells, skin, frame);
  sculptNose(cells, skin);
  for (const [side, x0] of EYES) {
    sculptEye(cells, side, x0, skin, frame);
    sculptBrow(cells, side, x0, skin, frame);
  }
  sculptMouth(cells, skin, frame.mouth);
  sculptHair(cells, skin, ears);
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    if (ears === 'feline') sculptFelineEar(cells, side, sign, skin);
    else sculptHumanEar(cells, side, sign, skin);
  }
  return { voxels: [...cells.values()], eyeSockets, expressionSpec, expressionState: frame };
}
