/**
 * @file src/content/packs/flora/fw_02_winter_rime_snow_spruce.js
 * FW-02 Seat 5 Mastercraft flora module:
 * `c5_flr_winter_rime_snow_spruce`
 * (寒冬覆雪雾凇塔松 / Winter Rime-Frosted Snow-Hooded Spruce).
 *
 * Tall conical alpine winter spruce:
 * - Grounded at y = 0 on a snow-drifted alpine granite knoll ringed with frosted
 *   lichen-encrusted boulders.
 * - Dark weathered scaly spruce trunk with five flared, snow-dusted root buttresses.
 * - Eight staggered whorls of drooping boughs woven from deep pine-green and slate-blue
 *   needles, heavily hooded on top with sculpted white and pale-ice snow pillows.
 * - Crystalline rime-frost branch tips, hanging icicles beneath lower snow hoods, and
 *   warm russet pinecones tucked beneath the lower boughs.
 * - Wind-sway and rime-frost shimmer parameters registered in `kineticMetadata`.
 */

import { finish, grid } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_winter_rime_snow_spruce';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // 0.05m (<= 0.05m V3 flora_and_landforms standard)
const DIM_X = 108; // 5.40m
const DIM_Y = 160; // 8.00m
const DIM_Z = 108; // 5.40m

const CX = 54;
const CZ = 54;

export const facadePlan = Object.freeze({
  a: 4,
  b: 103,
  c: 4,
  d: 103,
  grade: 0,
  plate: 155,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'spruce_canopy_winter_sway',
    kind: 'wind_sway_profile',
    pivot: Object.freeze([0, r4(24 * VOXEL_SIZE), 0]),
    maxTipDeflectionM: 0.14,
    frequencyHz: 0.28,
  }),
  Object.freeze({
    id: 'rime_frost_glint_field',
    kind: 'frost_shimmer_surface',
    heightRangeM: Object.freeze([r4(22 * VOXEL_SIZE), r4(155 * VOXEL_SIZE)]),
    shimmerIntensity: 0.45,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '寒冬覆雪雾凇塔松',
  nameZh: '寒冬覆雪雾凇塔松',
  nameEn: 'Winter Rime-Frosted Snow-Hooded Spruce',
  lore: '高耸于覆雪岩丘之上的寒冬高山塔松，深褐鳞裂树干与覆雪板根牢牢抓紧霜苔岩块；层叠垂枝由深松绿与冷蓝针叶织就，枝顶压满蓬松雪枕，梢头凝结晶莹雾凇与垂挂冰棱，下层枝腹藏着深褐松果。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(100 * VOXEL_SIZE),
  footprintD: r3(100 * VOXEL_SIZE),
  totalHeightM: r3(156 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'winter', 'spruce', 'snow', 'rime_frost', 'alpine']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

function buildLichenBoulder(g, cx, baseY, cz, rx, ry, rz, P) {
  for (let dy = 0; dy <= ry; dy += 1) {
    const t = dy / Math.max(1, ry);
    const scale = Math.sqrt(Math.max(0.1, 1 - t * t * 0.8));
    const ex = Math.max(2, Math.round(rx * scale));
    const ez = Math.max(2, Math.round(rz * scale));
    for (let dz = -ez; dz <= ez; dz += 1) {
      for (let dx = -ex; dx <= ex; dx += 1) {
        if ((dx * dx) / (ex * ex) + (dz * dz) / (ez * ez) <= 1.04) {
          let col;
          if (dy >= ry - 1) {
            col = P.snowBright;
          } else if (dy === ry - 2 && (dx + dz) % 2 === 0) {
            col = P.lichenFrost;
          } else if (dy >= 2 && (Math.abs(dx) + Math.abs(dz)) % 5 === 0) {
            col = P.lichenSage;
          } else {
            col = dy < 2 ? P.rockDark : (dx + dy) % 3 === 0 ? P.rockMid : P.rockLight;
          }
          g.set(cx + dx, baseY + dy, cz + dz, col, 1);
        }
      }
    }
  }
}

function buildPinecone(g, cx, topY, cz, P) {
  g.set(cx, topY, cz, P.barkDark, 1);
  clampBox(g, cx - 1, topY - 3, cz - 1, cx + 1, topY - 1, cz + 1, P.coneDark);
  g.set(cx, topY - 2, cz + 1, P.coneWarm, 1);
  g.set(cx + 1, topY - 2, cz, P.coneWarm, 1);
  g.set(cx, topY - 4, cz, P.coneWarm, 1);
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 24-color alpine winter spruce, snow pillow, rime-frost & lichen palette
  const P = {
    rockDark: 0x3b4048,
    rockMid: 0x555c66,
    rockLight: 0x737c88,
    lichenSage: 0x7b9478,
    lichenFrost: 0xa4baa8,
    barkDeep: 0x2e2119,
    barkDark: 0x423024,
    barkMid: 0x594232,
    barkWarm: 0x6e533e,
    barkFrost: 0x878e94,
    needleShadow: 0x162b26,
    needleDeep: 0x1f3d33,
    needlePine: 0x295241,
    needleSlate: 0x335a61,
    needleBlue: 0x44717a,
    rimeNeedle: 0x7ca6b3,
    snowPure: 0xf4f8fc,
    snowBright: 0xe2ecf5,
    snowShadow: 0xbcd0e3,
    rimeFrost: 0xcde9f5,
    icePale: 0x99cfe3,
    iceTip: 0xc2effc,
    coneDark: 0x5c3621,
    coneWarm: 0x875434,
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-drifted rocky knoll grounded solidly at y = 0..11
  // ---------------------------------------------------------------------------
  const R_KNOLL = 46;
  for (let z = CZ - R_KNOLL; z <= CZ + R_KNOLL; z += 1) {
    for (let x = CX - R_KNOLL; x <= CX + R_KNOLL; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const edge = R_KNOLL + Math.sin(ang * 5) * 2.5 + Math.cos(ang * 3) * 1.8;
      if (d > edge) continue;
      const t = d / edge;
      const topH = Math.max(2, Math.round((1 - t * t) * 10 + Math.sin(ang * 4) * 1.2));
      for (let y = 0; y <= topH; y += 1) {
        let col;
        if (y === topH) {
          col = t < 0.45 ? P.snowBright : P.snowPure;
        } else if (y === topH - 1) {
          col = P.snowShadow;
        } else {
          col = y < 2 ? P.rockDark : P.rockMid;
        }
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Frosted lichen boulders emerging around the rocky knoll perimeter
  buildLichenBoulder(g, CX - 26, 2, CZ + 18, 9, 10, 8, P);
  buildLichenBoulder(g, CX + 24, 2, CZ + 22, 8, 9, 7, P);
  buildLichenBoulder(g, CX + 28, 2, CZ - 16, 10, 11, 8, P);
  buildLichenBoulder(g, CX - 22, 2, CZ - 24, 8, 8, 8, P);
  buildLichenBoulder(g, CX + 4, 3, CZ + 30, 7, 7, 6, P);

  // ---------------------------------------------------------------------------
  // 2. Dark weathered scaly spruce trunk & flared snow-dusted root buttresses
  // ---------------------------------------------------------------------------
  // Five flared root buttresses gripping the knoll (y = 3..20)
  for (let i = 0; i < 5; i += 1) {
    const ang = (i * Math.PI * 2) / 5 + 0.35;
    for (let s = 4; s <= 21; s += 1) {
      const t = (s - 4) / 17;
      const rx = Math.round(CX + Math.cos(ang) * s);
      const rz = Math.round(CZ + Math.sin(ang) * s);
      const topY = Math.round(20 * (1 - t * 0.72));
      const halfW = Math.max(1, Math.round(2.8 * (1 - t * 0.55)));
      clampBox(g, rx - halfW, 3, rz - halfW, rx + halfW, topY, rz + halfW, s % 3 === 0 ? P.barkDeep : P.barkDark);
      // Snow dusting resting on upper root ridge
      if (t > 0.28 && t < 0.88) {
        clampBox(g, rx - halfW + 1, topY + 1, rz - halfW + 1, rx + halfW - 1, topY + 2, rz + halfW - 1, P.snowBright);
      }
    }
  }

  // Tall tapering scaly spruce trunk (y = 6..148)
  for (let y = 6; y <= 148; y += 1) {
    const t = (y - 6) / 142;
    const rad = Math.max(1.2, 6.8 * (1 - t * 0.78));
    const rMax = Math.ceil(rad);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          const scalePat = (Math.floor(y / 3) + Math.floor(Math.atan2(dz, dx) * 3 + 10)) % 4;
          const col = scalePat === 0
            ? P.barkDeep
            : scalePat === 1
              ? P.barkDark
              : scalePat === 2
                ? P.barkMid
                : (y > 40 && dx < 0)
                  ? P.barkFrost
                  : P.barkWarm;
          g.set(CX + dx, y, CZ + dz, col, 1);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Eight staggered tiers of drooping snow-hooded boughs, rime tips, icicles & pinecones
  // ---------------------------------------------------------------------------
  const tiers = [
    { baseY: 32, len: 43, count: 9, droop: 13, thick: 5, phase: 0.10, cones: true, icicles: true },
    { baseY: 48, len: 39, count: 9, droop: 12, thick: 5, phase: 0.45, cones: true, icicles: true },
    { baseY: 64, len: 34, count: 8, droop: 11, thick: 4, phase: 0.82, cones: true, icicles: true },
    { baseY: 80, len: 29, count: 8, droop: 10, thick: 4, phase: 0.22, cones: false, icicles: true },
    { baseY: 96, len: 24, count: 7, droop: 8,  thick: 4, phase: 0.61, cones: false, icicles: false },
    { baseY: 111, len: 19, count: 7, droop: 7, thick: 3, phase: 0.15, cones: false, icicles: false },
    { baseY: 125, len: 14, count: 6, droop: 5, thick: 3, phase: 0.52, cones: false, icicles: false },
    { baseY: 138, len: 9,  count: 5, droop: 4, thick: 2, phase: 0.90, cones: false, icicles: false },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    for (let bi = 0; bi < tier.count; bi += 1) {
      const ang = tier.phase + (bi * Math.PI * 2) / tier.count;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const perpX = -sin;
      const perpZ = cos;

      // Step along each drooping bough from trunk to outer rime-frosted tip
      for (let s = 3; s <= tier.len; s += 2) {
        const u = s / tier.len; // 0 at trunk -> 1 at outer tip
        // Parabolic heavy-snow droop curve
        const yCenter = Math.round(tier.baseY - u * u * tier.droop);
        const bx = Math.round(CX + cos * s);
        const bz = Math.round(CZ + sin * s);

        // Bough width swells across mid-frond and tapers to a frosted point
        const frondHalfW = Math.max(1, Math.round((1 - u * 0.65) * (tier.thick + 2.5) * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5 + 0.35)));
        const frondH = Math.max(2, Math.round(tier.thick * (1 - u * 0.45)));

        // Central woody branch core on inner half
        if (u < 0.65) {
          clampBox(g, bx - 1, yCenter - 1, bz - 1, bx + 1, yCenter, bz + 1, P.barkDark);
        }

        // Dense deep pine-green & slate-blue needle cluster with sculpted snow pillow hood
        for (let lw = -frondHalfW; lw <= frondHalfW; lw += 1) {
          const wx = Math.round(bx + perpX * lw);
          const wz = Math.round(bz + perpZ * lw);
          const edgeDist = Math.abs(lw) / Math.max(1, frondHalfW);
          const localTop = yCenter + Math.round(frondH * (1 - edgeDist * 0.45));
          const localBot = yCenter - Math.max(1, Math.round(frondH * 0.55 * (1 - edgeDist * 0.5)));

          for (let y = localBot; y <= localTop; y += 1) {
            let col;
            if (u > 0.86) {
              // Crystalline rime-frost outer branch tips
              col = y >= localTop - 1 ? P.rimeFrost : P.rimeNeedle;
            } else if (y === localTop) {
              col = P.snowPure;
            } else if (y === localTop - 1) {
              col = P.snowBright;
            } else if (y === localTop - 2 && frondH >= 3) {
              col = P.snowShadow;
            } else if (y === localBot) {
              col = P.needleShadow;
            } else {
              const pat = (Math.abs(lw) + ti + bi + y) % 4;
              col = pat === 0 ? P.needleDeep : pat === 1 ? P.needlePine : pat === 2 ? P.needleSlate : P.needleBlue;
            }
            g.set(wx, y, wz, col, 1);
          }
        }

        // Hanging icicles dripping beneath snow-hooded mid-outer boughs
        if (tier.icicles && u >= 0.72 && u <= 0.82 && bi % 2 === 0) {
          const icLen = 3 + ((bi + ti) % 4);
          for (let iy = 1; iy <= icLen; iy += 1) {
            g.set(bx, yCenter - 2 - iy, bz, iy === icLen ? P.iceTip : P.icePale, 1);
          }
        }

        // Pinecones tucked beneath lower boughs
        if (tier.cones && u >= 0.50 && u <= 0.60 && bi % 2 === 1) {
          buildPinecone(g, bx, yCenter - 2, bz, P);
        }
      }
    }
  }

  // Pointed rime-frosted alpine spruce leader spire rising to y = 156
  for (let y = 144; y <= 156; y += 1) {
    const t = (y - 144) / 12;
    const rad = Math.max(0.8, 4.5 * (1 - t));
    const rMax = Math.ceil(rad);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          const col = y >= 153 ? P.rimeFrost : y >= 149 ? P.snowPure : (dx + dz) % 2 === 0 ? P.needleSlate : P.snowBright;
          g.set(CX + dx, y, CZ + dz, col, 1);
        }
      }
    }
  }

  measureOccupiedBounds(g);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 170 && gr > 178 && b > 185) return 'snow';
    if (b > r + 8 && gr > r + 6 && b > 80 && y > 6) return 'snow';
    if (gr > r + 6 && gr > b + 4) return 'foliage';
    if (y <= 6 && Math.abs(r - b) < 22 && r > 70 && r < 140) return 'stone';
    if (y <= 5 && r < 90 && gr < 78) return 'soil';
    return 'bark';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt3']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.6,7.85,4.6]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.6,7.85,4.6]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.42,
  amplitudeM: 0.14,
  freqHz: 0.65,
  gustResponse: 0.85,
  phaseSeed: 405,
});

function _buildLeafSprigCards() {
  let s = 2478004405 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#eef6fa', '#b8d4e0', '#5c8572', '#2f5246'];
  const variants = ['needle_sprig_a', 'needle_sprig_b', 'needle_rime_tip'];
  const cards = [];
  const total = 620;
  for (let i = 0; i < total; i++) {
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3; // 0: outer shell, 1: mid crown, 2: interior boughs
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.16 + Math.pow(v, 0.85) * 0.82;
    const crownH = 7.75;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.max(0.28, (1.0 - (hNorm - 0.14) / 0.88) * 2.25);
    const r = maxR * layerScale * (0.82 + rnd() * 0.28);
    const x = Number((Math.cos(theta) * r).toFixed(3));
    const z = Number((Math.sin(theta) * r).toFixed(3));
    // 3D outward crown dome normal with organic pitch strictly in [15, 75] deg (NEVER 90 deg vertical!)
    const pitchDeg = Number((18 + (1 - hNorm) * 42 + (rnd() - 0.5) * 14).toFixed(1));
    const clampedPitch = Math.max(15, Math.min(75, pitchDeg));
    const yawDeg = Number((rnd() * 360).toFixed(1));
    const rollDeg = Number(((rnd() - 0.5) * 48).toFixed(1));
    const pRad = (clampedPitch * Math.PI) / 180;
    const ny = Number(Math.cos(pRad).toFixed(4));
    const nh = Math.sin(pRad);
    const nx = Number((Math.cos(theta) * nh).toFixed(4));
    const nz = Number((Math.sin(theta) * nh).toFixed(4));
    const tintIdx = hNorm > 0.76 ? 0 : hNorm > 0.56 ? 1 : layer === 2 ? 3 : 2;
    cards.push(Object.freeze({
      pos: Object.freeze([x, y, z]),
      normal: Object.freeze([nx, ny, nz]),
      pitchDeg: clampedPitch,
      yawDeg,
      rollDeg,
      scaleM: Number((0.42 + rnd() * 0.34).toFixed(3)),
      cardVariant: variants[i % variants.length],
      tintHex: tints[tintIdx],
      windPhase: Number((rnd() * Math.PI * 2).toFixed(3)),
    }));
  }
  return Object.freeze(cards);
}

export const leafSprigCards = _buildLeafSprigCards();


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
