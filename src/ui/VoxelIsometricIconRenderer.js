/**
 * VoxelIsometricIconRenderer.js
 * =============================================================================
 * V19 True 3D Micro-Voxel Isometric Software Sculpting & Rasterization Engine
 *
 * Replaces flat 2D polygon/ellipse collage icons with genuine 3D (x, y, z)
 * micro-voxel volumes (18x18x18 to 20x20x20) rendered via an isometric 2:1
 * depth-sorted painter's algorithm with:
 *   1. Three-face physical directional lighting (V19 R9-04 sharpness calibration):
 *      - Top face (+Y): 1.16x warm sky + key illumination (+ metal/glaze/liquid micro-specular glints)
 *      - Left lit face (+Z): 0.94x natural warm midtone
 *      - Right shadow face (+X): 0.66x cool-shifted umbra shadow
 *   2. Per-edge 3D Voxel Ambient Occlusion (AO crease darkening) & convex bevel highlight
 *   3. Grounded soft contact shadow platter beneath the 3D footprint
 *   4. Crisp 1px #1a1410 dark-brown-black pixel-art outer silhouette outline
 *   5. Dual Browser <canvas> ImageData baker + zero-dependency pure-JS PNG DataURL
 *      encoder so both browser DOM and headless Node tests produce identical PNGs
 *   6. 540 distinct 3D micro-voxel models across all 18 game categories (50 dishes,
 *      40 raw ingredients, 48 weapons/armor/relics, 42 tools/consumables/plaques,
 *      64 furniture/ships/pets/HUD tactical sigils) + intelligent semantic router.
 * =============================================================================
 */

import { resolveTerm } from '../i18n/index.js';
import {
  TRANSPARENT_GLYPH_PLACEHOLDER_SVG,
  ZERO_RASTER_LIFECYCLE_STATES
} from '../assets/IconLoadPolicy.js';
import {
  SHARED_ATLAS_MANIFEST_LOADER
} from '../assets/atlas/AtlasManifestLoader.js';

export const MAT_MATTE = 0;
export const MAT_GLOSSY_BROTH = 1;
export const MAT_SPECULAR_METAL = 2;
export const MAT_TRANSLUCENT_GLASS = 3;
export const MAT_EMISSIVE_GLOW = 4;
export const MAT_STEAM_WISP = 5;

const OUTLINE_RGB = [26, 20, 16]; // #1a1410

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function parseHexRgb(hex) {
  if (Array.isArray(hex)) return [hex[0] | 0, hex[1] | 0, hex[2] | 0];
  const s = String(hex || '#c8a870').replace('#', '').trim();
  const n = parseInt(s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s, 16);
  if (!Number.isFinite(n)) return [200, 168, 112];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(hexA, hexB, t) {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const k = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k)
  ];
}

/* =============================================================================
 * SECTION 1: CURATED CULINARY & MEDIEVAL FANTASY MICRO-VOXEL PALETTE
 * ========================================================================== */
const P = {
  // Cast iron, steel, silver, brass, gold, guild metals
  ironDark: '#2d3138',
  ironMid: '#434954',
  ironRim: '#5c6472',
  steel: '#9aa5b4',
  steelBright: '#cfd8e3',
  steelEdge: '#eef4fa',
  mithril: '#7ee2f8',
  mithrilDeep: '#3b97b8',
  adamantine: '#b68ef5',
  adamantineDeep: '#5b398c',
  orichalcum: '#f08243',
  platinum: '#dceaf7',
  bronze: '#b97843',
  bronzeDark: '#7d4d26',
  brass: '#cfa152',
  brassBright: '#ecc674',
  gold: '#f0be49',
  goldBright: '#ffe38a',
  goldDeep: '#a87822',

  // Woods, bamboo, wicker, leather, rope, parchment
  oakDark: '#5b3a22',
  oakMid: '#7d5230',
  oakWarm: '#9d6b3f',
  oakLight: '#c4935d',
  cuttingBoard: '#caa06c',
  bamboo: '#8cb359',
  bambooLight: '#b3d478',
  wicker: '#b8894a',
  leatherDark: '#4f2f1d',
  leather: '#76472a',
  leatherTan: '#a26b42',
  rope: '#bfa06a',
  parchment: '#ead9b5',
  parchmentAged: '#cbb386',
  linenWhite: '#efeae0',

  // Ceramics, stone, masonry, soil
  porcelain: '#ebeef2',
  porcelainBlue: '#4b79b4',
  celadon: '#9ec5b2',
  clayTerracotta: '#a85734',
  clayDark: '#6e3720',
  stoneDark: '#55585e',
  stoneMid: '#7a7e85',
  stoneLight: '#a3a7ae',
  mossGreen: '#5a8f49',
  soilDark: '#4b3321',

  // Culinary broths, meats, crust, dairy, vegetables, seafood, drinks
  brothGold: '#e59b32',
  brothAmber: '#c96d24',
  brothCrimson: '#c43b25',
  brothCream: '#f0e2be',
  curryRich: '#b8701e',
  meatRaw: '#c93b3b',
  meatMarbled: '#e88b84',
  meatSeared: '#8c4423',
  meatCrust: '#542613',
  meatJuicy: '#b55b2e',
  boneIvory: '#f2ead8',
  breadCrust: '#ba762e',
  breadGolden: '#df9d45',
  breadCrumb: '#f3dfb4',
  butterYellow: '#f7d665',
  cheeseGold: '#f0b93c',
  cheeseBlue: '#93b0a4',
  eggYolk: '#f59e1d',
  eggWhite: '#f7f5ee',
  salmonOrange: '#f0784a',
  salmonStripe: '#fbd3be',
  crabRed: '#d9412b',
  crabCoral: '#f26a4b',
  fishSilver: '#9fb4c7',
  fishBelly: '#dfe8ef',
  fishBlue: '#567fa6',
  kelpDark: '#2d5436',
  leafFresh: '#58a846',
  leafBright: '#82cc5c',
  leafDeep: '#38702e',
  wasabi: '#8fd45f',
  carrotOrange: '#eb7526',
  appleRed: '#d4332c',
  appleGold: '#f6c844',
  grapePurple: '#7a3b9e',
  grapeLight: '#a665cc',
  pumpkinOrange: '#df7622',
  chiliRed: '#d92920',
  mushroomCap: '#b58456',
  mushroomRed: '#cf382e',
  mushroomStem: '#efe5cf',
  truffleBlack: '#332b28',
  honeyAmber: '#eba328',
  aleAmber: '#d48122',
  foamWhite: '#fbf9f2',
  slimeCyan: '#4cd4e0',
  slimeBlue: '#2998c9',
  berryCrimson: '#a82348',
  riceWhite: '#f6f4ec',
  noodleWheat: '#edd08a',

  // Gems, potions, fire, arcane, steam
  rubyRed: '#e02f3d',
  rubyBright: '#ff7582',
  sapphireBlue: '#2c7be5',
  sapphireBright: '#7cc0ff',
  emeraldGreen: '#26b368',
  emeraldBright: '#7ef0ad',
  amethyst: '#9d56e8',
  flameCore: '#fff199',
  flameMid: '#ff9d2e',
  flameOuter: '#e03e1f',
  lightningGold: '#ffe66d',
  iceCyan: '#8be8ff',
  glassTint: '#b9e3f5',
  steamWhite: '#f5f8fc',

  // Pets & fur
  furHound: '#b57a42',
  furTabby: '#df8a3b',
  furFox: '#d95726',
  furOtter: '#785238',
  featherBrown: '#7c5838',
  woolWhite: '#f0ece1',
  shellTurtle: '#4d7344'
};

/* =============================================================================
 * SECTION 2: 3D (X, Y, Z) VOXEL VOLUME & SOLID GEOMETRY SCULPTING ENGINE
 * ========================================================================== */
export class VoxelVolume3D {
  constructor(size = 18) {
    this.size = size | 0;
    const total = this.size * this.size * this.size;
    this.r = new Uint8Array(total);
    this.g = new Uint8Array(total);
    this.b = new Uint8Array(total);
    this.a = new Uint8Array(total);
    this.mat = new Uint8Array(total);
  }

  _idx(x, y, z) {
    return (y * this.size + z) * this.size + x;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.size && y >= 0 && y < this.size && z >= 0 && z < this.size;
  }

  set(x, y, z, color, mat = MAT_MATTE, alpha = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return this;
    const rgb = parseHexRgb(color);
    const i = this._idx(ix, iy, iz);
    this.r[i] = rgb[0];
    this.g[i] = rgb[1];
    this.b[i] = rgb[2];
    this.a[i] = clamp(Math.round(alpha), 0, 255);
    this.mat[i] = mat;
    return this;
  }

  clearVoxel(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return this;
    this.a[this._idx(ix, iy, iz)] = 0;
    return this;
  }

  isOpaque(x, y, z) {
    if (!this.inBounds(x, y, z)) return false;
    const i = this._idx(x, y, z);
    return this.a[i] >= 242 && this.mat[i] !== MAT_STEAM_WISP && this.mat[i] !== MAT_TRANSLUCENT_GLASS;
  }

  hasVoxel(x, y, z) {
    if (!this.inBounds(x, y, z)) return false;
    return this.a[this._idx(x, y, z)] > 0;
  }

  box(x0, y0, z0, x1, y1, z1, color, mat = MAT_MATTE, alpha = 255) {
    const xa = Math.max(0, Math.round(Math.min(x0, x1)));
    const xb = Math.min(this.size - 1, Math.round(Math.max(x0, x1)));
    const ya = Math.max(0, Math.round(Math.min(y0, y1)));
    const yb = Math.min(this.size - 1, Math.round(Math.max(y0, y1)));
    const za = Math.max(0, Math.round(Math.min(z0, z1)));
    const zb = Math.min(this.size - 1, Math.round(Math.max(z0, z1)));
    const rgb = parseHexRgb(color);
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          this.set(x, y, z, rgb, mat, alpha);
        }
      }
    }
    return this;
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const xa = Math.max(0, Math.round(Math.min(x0, x1)));
    const xb = Math.min(this.size - 1, Math.round(Math.max(x0, x1)));
    const ya = Math.max(0, Math.round(Math.min(y0, y1)));
    const yb = Math.min(this.size - 1, Math.round(Math.max(y0, y1)));
    const za = Math.max(0, Math.round(Math.min(z0, z1)));
    const zb = Math.min(this.size - 1, Math.round(Math.max(z0, z1)));
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          this.a[this._idx(x, y, z)] = 0;
        }
      }
    }
    return this;
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, color, mat = MAT_MATTE, alpha = 255) {
    const rgb = parseHexRgb(color);
    const invX = 1 / Math.max(0.45, rx);
    const invY = 1 / Math.max(0.45, ry);
    const invZ = 1 / Math.max(0.45, rz);
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(this.size - 1, Math.ceil(cy + ry + 1));
    const z0 = Math.max(0, Math.floor(cz - rz - 1));
    const z1 = Math.min(this.size - 1, Math.ceil(cz + rz + 1));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) * invZ;
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) * invX;
          if (dx * dx + dy * dy + dz * dz <= 1.03) {
            this.set(x, y, z, rgb, mat, alpha);
          }
        }
      }
    }
    return this;
  }

  sphere(cx, cy, cz, r, color, mat = MAT_MATTE, alpha = 255) {
    return this.ellipsoid(cx, cy, cz, r, r, r, color, mat, alpha);
  }

  cylinderY(cx, cz, y0, y1, rOuter, rInner = 0, color = P.ironMid, mat = MAT_MATTE, alpha = 255) {
    const rgb = parseHexRgb(color);
    const ya = Math.max(0, Math.round(Math.min(y0, y1)));
    const yb = Math.min(this.size - 1, Math.round(Math.max(y0, y1)));
    const ro2 = (rOuter + 0.18) * (rOuter + 0.18);
    const ri2 = rInner > 0 ? Math.max(0, rInner - 0.15) * Math.max(0, rInner - 0.15) : -1;
    const x0 = Math.max(0, Math.floor(cx - rOuter - 1));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rOuter + 1));
    const z0 = Math.max(0, Math.floor(cz - rOuter - 1));
    const z1 = Math.min(this.size - 1, Math.ceil(cz + rOuter + 1));
    for (let y = ya; y <= yb; y++) {
      for (let z = z0; z <= z1; z++) {
        const dz = z - cz;
        for (let x = x0; x <= x1; x++) {
          const d2 = (x - cx) * (x - cx) + dz * dz;
          if (d2 <= ro2 && d2 >= ri2) {
            this.set(x, y, z, rgb, mat, alpha);
          }
        }
      }
    }
    return this;
  }

  discY(cx, cz, y, rx, rz, color, mat = MAT_MATTE, alpha = 255) {
    const iy = Math.round(y);
    if (iy < 0 || iy >= this.size) return this;
    const rgb = parseHexRgb(color);
    const invX = 1 / Math.max(0.45, rx);
    const invZ = 1 / Math.max(0.45, rz);
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rx + 1));
    const z0 = Math.max(0, Math.floor(cz - rz - 1));
    const z1 = Math.min(this.size - 1, Math.ceil(cz + rz + 1));
    for (let z = z0; z <= z1; z++) {
      const dz = (z - cz) * invZ;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dz * dz <= 1.04) {
          this.set(x, iy, z, rgb, mat, alpha);
        }
      }
    }
    return this;
  }

  hemisphereBowl(cx, cy, cz, rOuter, ry, wallThickness, upperHalf, color, mat = MAT_MATTE, alpha = 255) {
    const rgb = parseHexRgb(color);
    const rIn = Math.max(0, rOuter - wallThickness);
    const ryIn = Math.max(0, ry - wallThickness);
    const x0 = Math.max(0, Math.floor(cx - rOuter - 1));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rOuter + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(this.size - 1, Math.ceil(cy + ry + 1));
    const z0 = Math.max(0, Math.floor(cz - rOuter - 1));
    const z1 = Math.min(this.size - 1, Math.ceil(cz + rOuter + 1));
    for (let y = y0; y <= y1; y++) {
      if (upperHalf && y < cy) continue;
      if (!upperHalf && y > cy) continue;
      const dyO = (y - cy) / Math.max(0.5, ry);
      const dyI = ryIn > 0.2 ? (y - cy) / ryIn : 9;
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const dxO = (x - cx) / Math.max(0.5, rOuter);
          const dzO = (z - cz) / Math.max(0.5, rOuter);
          const dOut = dxO * dxO + dyO * dyO + dzO * dzO;
          if (dOut <= 1.05) {
            if (wallThickness <= 0) {
              this.set(x, y, z, rgb, mat, alpha);
            } else {
              const dxI = rIn > 0.2 ? (x - cx) / rIn : 9;
              const dzI = rIn > 0.2 ? (z - cz) / rIn : 9;
              const dIn = dxI * dxI + dyI * dyI + dzI * dzI;
              if (dIn >= 0.92) {
                this.set(x, y, z, rgb, mat, alpha);
              }
            }
          }
        }
      }
    }
    return this;
  }

  coneY(cx, cz, yBase, yTip, rBase, rTip, color, mat = MAT_MATTE, alpha = 255) {
    const ya = Math.round(Math.min(yBase, yTip));
    const yb = Math.round(Math.max(yBase, yTip));
    const span = Math.max(1, yTip - yBase);
    for (let y = ya; y <= yb; y++) {
      const t = clamp((y - yBase) / span, 0, 1);
      const r = rBase + (rTip - rBase) * t;
      this.discY(cx, cz, y, r, r, color, mat, alpha);
    }
    return this;
  }

  line3D(x0, y0, z0, x1, y1, z1, radius = 0.55, color = P.steel, mat = MAT_MATTE, alpha = 255) {
    const rgb = parseHexRgb(color);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * 2.5));
    const r = Math.max(0.1, radius);
    const ir = Math.ceil(r);
    const r2 = (r + 0.15) * (r + 0.15);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      const pz = z0 + dz * t;
      if (r <= 0.62) {
        this.set(px, py, pz, rgb, mat, alpha);
      } else {
        for (let oy = -ir; oy <= ir; oy++) {
          for (let oz = -ir; oz <= ir; oz++) {
            for (let ox = -ir; ox <= ir; ox++) {
              const vx = Math.round(px) + ox;
              const vy = Math.round(py) + oy;
              const vz = Math.round(pz) + oz;
              const dist2 = (vx - px) * (vx - px) + (vy - py) * (vy - py) + (vz - pz) * (vz - pz);
              if (dist2 <= r2) {
                this.set(vx, vy, vz, rgb, mat, alpha);
              }
            }
          }
        }
      }
    }
    return this;
  }

  addSteamWisps(cx, yBase, cz, count = 3) {
    const offsets = [
      [-2, 0, -1],
      [1, 1, 1],
      [0, 2, -2],
      [2, 0, -1]
    ];
    for (let i = 0; i < Math.min(count, offsets.length); i++) {
      const [ox, oy, oz] = offsets[i];
      this.set(cx + ox, yBase + oy, cz + oz, P.steamWhite, MAT_STEAM_WISP, 150);
      this.set(cx + ox, yBase + oy + 1, cz + oz - (i % 2 ? 1 : 0), P.steamWhite, MAT_STEAM_WISP, 118);
      if (yBase + oy + 3 < this.size) {
        this.set(cx + ox + (i % 2 ? 1 : -1), yBase + oy + 2, cz + oz, P.steamWhite, MAT_STEAM_WISP, 88);
      }
    }
    return this;
  }

  getOccupiedStats() {
    let minX = this.size;
    let minY = this.size;
    let minZ = this.size;
    let maxX = -1;
    let maxY = -1;
    let maxZ = -1;
    const voxels = [];
    for (let y = 0; y < this.size; y++) {
      for (let z = 0; z < this.size; z++) {
        for (let x = 0; x < this.size; x++) {
          const i = this._idx(x, y, z);
          const a = this.a[i];
          if (a > 0) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (z < minZ) minZ = z;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            if (z > maxZ) maxZ = z;
            voxels.push({
              x,
              y,
              z,
              r: this.r[i],
              g: this.g[i],
              b: this.b[i],
              a,
              mat: this.mat[i]
            });
          }
        }
      }
    }
    return { voxels, minX, minY, minZ, maxX, maxY, maxZ, count: voxels.length };
  }
}

/* =============================================================================
 * SECTION 3: REUSABLE 3D MICRO-VOXEL CULINARY & ARTIFACT SUB-ASSEMBLIES
 * ========================================================================== */
function sculptTripodCauldron(v, potCol = P.ironDark, rimCol = P.ironRim, brothCol = P.brothGold) {
  // Three sturdy cast-iron legs
  v.box(5, 1, 5, 6, 3, 6, potCol, MAT_SPECULAR_METAL);
  v.box(11, 1, 5, 12, 3, 6, potCol, MAT_SPECULAR_METAL);
  v.box(6, 1, 11, 7, 3, 12, potCol, MAT_SPECULAR_METAL);
  // Rounded cast-iron pot belly + lip rim
  v.hemisphereBowl(8.5, 8.5, 8.5, 6.2, 5.8, 1.4, false, potCol, MAT_SPECULAR_METAL);
  v.cylinderY(8.5, 8.5, 8, 9, 6.1, 4.7, rimCol, MAT_SPECULAR_METAL);
  // Twin side handles (ears)
  v.box(2, 8, 8, 3, 9, 9, rimCol, MAT_SPECULAR_METAL);
  v.box(14, 8, 8, 15, 9, 9, rimCol, MAT_SPECULAR_METAL);
  // Rich simmering broth disc inside
  v.discY(8.5, 8.5, 8, 4.9, 4.9, brothCol, MAT_GLOSSY_BROTH);
  // Specular oil glints on soup surface
  v.set(7, 8, 10, P.goldBright, MAT_GLOSSY_BROTH);
  v.set(10, 8, 7, P.butterYellow, MAT_GLOSSY_BROTH);
}

function sculptCeramicBowl(v, bodyCol = P.porcelain, bandCol = P.porcelainBlue, brothCol = P.brothAmber) {
  v.cylinderY(8.5, 8.5, 2, 3, 3.3, 0, bandCol);
  v.hemisphereBowl(8.5, 8.5, 8.5, 6.3, 5.6, 1.3, false, bodyCol);
  v.cylinderY(8.5, 8.5, 8, 8, 6.2, 4.9, bandCol);
  v.discY(8.5, 8.5, 7, 5.0, 5.0, brothCol, MAT_GLOSSY_BROTH);
  v.discY(8.5, 8.5, 8, 4.9, 4.9, brothCol, MAT_GLOSSY_BROTH);
}

function sculptWoodPlatter(v, woodCol = P.oakWarm, rimCol = P.oakDark, y = 3) {
  v.box(3, y - 1, 4, 14, y, 13, woodCol);
  v.box(2, y, 4, 3, y + 1, 13, rimCol);
  v.box(14, y, 4, 15, y + 1, 13, rimCol);
  v.box(3, y, 3, 14, y + 1, 4, rimCol);
  v.box(3, y, 13, 14, y + 1, 14, rimCol);
}

function sculptRoundPlate(v, plateCol = P.porcelain, rimCol = P.porcelainBlue, y = 3) {
  v.discY(8.5, 8.5, y - 1, 5.2, 5.2, rimCol);
  v.discY(8.5, 8.5, y, 6.4, 6.4, rimCol);
  v.discY(8.5, 8.5, y, 5.3, 5.3, plateCol);
}

function sculptSkilletPan(v, panCol = P.ironDark, rimCol = P.ironRim) {
  v.discY(8, 9, 3, 5.4, 5.4, panCol, MAT_SPECULAR_METAL);
  v.cylinderY(8, 9, 4, 5, 5.6, 4.4, rimCol, MAT_SPECULAR_METAL);
  v.line3D(12, 5, 5, 16, 6, 2, 0.85, panCol, MAT_SPECULAR_METAL);
}

function sculptGlassGobletBase(v, liquidCol = P.slimeCyan, glassCol = P.glassTint) {
  v.discY(8.5, 8.5, 2, 3.6, 3.6, glassCol, MAT_SPECULAR_METAL);
  v.box(8, 3, 8, 9, 6, 9, glassCol, MAT_SPECULAR_METAL);
  // Liquid core inside goblet
  v.coneY(8.5, 8.5, 7, 12, 2.2, 3.8, liquidCol, MAT_GLOSSY_BROTH, 240);
  // Outer translucent glass rim + highlight
  v.cylinderY(8.5, 8.5, 12, 13, 4.3, 3.3, glassCol, MAT_TRANSLUCENT_GLASS, 190);
  v.line3D(6, 8, 11, 6, 13, 12, 0.55, P.steelEdge, MAT_EMISSIVE_GLOW);
}

function sculptPotionBottle(v, liquidHex, brightHex, bellyR = 4.6, neckTop = 14) {
  // Thick crystal glass base & filled potion belly
  v.ellipsoid(8.5, 6.5, 8.5, bellyR, 4.4, bellyR, glassMix(liquidHex), MAT_TRANSLUCENT_GLASS, 225);
  v.ellipsoid(8.5, 6.2, 8.5, bellyR - 0.7, 3.6, bellyR - 0.7, liquidHex, MAT_GLOSSY_BROTH, 255);
  // Liquid meniscus glow at top of potion fluid
  v.discY(8.5, 8.5, 8, bellyR - 1.1, bellyR - 1.1, brightHex, MAT_EMISSIVE_GLOW);
  // Glass neck collar + cork stopper
  v.cylinderY(8.5, 8.5, 10, neckTop - 2, 2.1, 1.0, P.glassTint, MAT_SPECULAR_METAL);
  v.cylinderY(8.5, 8.5, neckTop - 2, neckTop - 1, 2.6, 1.2, P.steelBright, MAT_SPECULAR_METAL);
  v.cylinderY(8.5, 8.5, neckTop - 1, neckTop + 1, 1.7, 0, P.oakLight);
  // Crisp glass specular streak on front-left shoulder
  v.line3D(6, 5, 11, 6, 9, 11, 0.6, P.foamWhite, MAT_EMISSIVE_GLOW);
}

function glassMix(hex) {
  return mixHex(hex, P.glassTint, 0.36);
}

function sculptDiagonalBladeWeapon(v, opts = {}) {
  const {
    bladeCol = P.steelBright,
    edgeCol = P.steelEdge,
    guardCol = P.brassBright,
    gripCol = P.leatherDark,
    pommelCol = P.gold,
    gemCol = P.rubyRed,
    bladeRadius = 1.05,
    curved = false,
    basketGuard = false
  } = opts;
  // Decorative shadow stand / scabbard accent or aura stone so silhouette is rich & balanced
  v.line3D(3, 3, 13, 6, 6, 10, 0.95, gripCol);
  v.sphere(2.6, 2.6, 13.4, 1.35, pommelCol, MAT_SPECULAR_METAL);
  if (basketGuard) {
    v.ellipsoid(5.5, 5.5, 10.5, 2.3, 2.0, 2.3, guardCol, MAT_SPECULAR_METAL);
  } else {
    v.line3D(4, 8, 9, 9, 4, 13, 1.0, guardCol, MAT_SPECULAR_METAL);
    v.set(6, 6, 10, gemCol, MAT_EMISSIVE_GLOW);
  }
  if (curved) {
    v.line3D(6, 6, 10, 10, 11, 7, bladeRadius, bladeCol, MAT_SPECULAR_METAL);
    v.line3D(10, 11, 7, 15, 15, 3, bladeRadius * 1.08, bladeCol, MAT_SPECULAR_METAL);
    v.line3D(7, 8, 10, 14, 15, 4, 0.55, edgeCol, MAT_EMISSIVE_GLOW);
  } else {
    v.line3D(6, 6, 10, 15, 15, 3, bladeRadius, bladeCol, MAT_SPECULAR_METAL);
    v.line3D(6, 7, 10, 14, 15, 4, 0.6, edgeCol, MAT_EMISSIVE_GLOW);
  }
}

function sculptGuildPlaque3D(v, plateCol, borderCol, gemCol, crestStyle = 0) {
  // Hanging chain ring at top
  v.cylinderY(8.5, 8.5, 14, 16, 2.2, 1.0, P.brassBright, MAT_SPECULAR_METAL);
  // Thick embossed beveled dog-tag metallic plate
  v.box(4, 2, 6, 13, 13, 10, borderCol, MAT_SPECULAR_METAL);
  v.box(5, 3, 6, 12, 14, 10, borderCol, MAT_SPECULAR_METAL);
  v.box(5, 3, 7, 12, 12, 11, plateCol, MAT_SPECULAR_METAL);
  // Raised central crest & rank gemstone
  v.sphere(8.5, 9.5, 11, 1.7, gemCol, MAT_EMISSIVE_GLOW);
  if (crestStyle >= 1) {
    // Side wings for mid/high ranks
    v.box(3, 8, 8, 4, 12, 10, P.goldBright, MAT_SPECULAR_METAL);
    v.box(13, 8, 8, 14, 12, 10, P.goldBright, MAT_SPECULAR_METAL);
  }
  if (crestStyle >= 2) {
    // Sovereign star crown at top for S / SS / SSS
    v.box(6, 14, 8, 11, 15, 10, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(6, 16, 9, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(9, 16, 9, gemCol, MAT_EMISSIVE_GLOW);
    v.set(11, 16, 9, P.goldBright, MAT_EMISSIVE_GLOW);
  }
  // Engraved rank bars at bottom
  v.box(6, 5, 11, 11, 5, 11, P.steelEdge, MAT_SPECULAR_METAL);
  v.box(7, 4, 11, 10, 4, 11, borderCol, MAT_SPECULAR_METAL);
}

function sculptTacticalPedestal(v, rimCol = P.brass, baseCol = P.ironDark) {
  v.discY(8.5, 8.5, 2, 5.6, 5.6, rimCol, MAT_SPECULAR_METAL);
  v.discY(8.5, 8.5, 3, 4.8, 4.8, baseCol, MAT_SPECULAR_METAL);
}

function sculptShipWaterAndHull(v, hullCol = P.oakDark, trimCol = P.oakLight) {
  // Blue ocean wave base with white foam wake
  v.box(2, 1, 3, 15, 2, 14, P.slimeBlue, MAT_GLOSSY_BROTH);
  v.line3D(3, 2, 12, 14, 2, 13, 0.7, P.foamWhite);
  // Tapered 3D wooden ship hull
  v.box(4, 3, 6, 13, 6, 11, hullCol);
  v.box(2, 4, 7, 4, 6, 10, hullCol);
  v.box(13, 4, 7, 15, 7, 10, hullCol);
  v.box(3, 6, 6, 14, 6, 11, trimCol);
}

function sculptDyePasteJar3D(v, dyeHex, waxHex, badgeHex, jarBodyHex = '#e6dfd3') {
  // Glazed stoneware dye paste jar with base foot & turned rim
  v.cylinderY(8.5, 8.5, 2, 3, 4.1, 0, P.clayDark);
  v.ellipsoid(8.5, 5.6, 8.5, 4.9, 3.3, 4.9, jarBodyHex);
  v.cylinderY(8.5, 8.5, 8, 9, 4.4, 3.2, P.parchmentAged);
  // Brimming glossy natural dye pigment paste & wax drip seal collar
  v.discY(8.5, 8.5, 9, 3.5, 3.5, dyeHex, MAT_GLOSSY_BROTH);
  v.cylinderY(8.5, 8.5, 9, 10, 3.9, 2.7, waxHex, MAT_GLOSSY_BROTH);
  v.set(6, 8, 12, waxHex, MAT_GLOSSY_BROTH);
  v.set(10, 8, 12, dyeHex, MAT_GLOSSY_BROTH);
  // Tapered oak cork stopper
  v.cylinderY(8.5, 8.5, 10, 12, 2.5, 0, P.oakLight);
  v.discY(8.5, 8.5, 13, 1.9, 1.9, P.oakWarm);
  // Front embossed swatch tag & botanical/mineral emblem pip
  v.box(7, 4, 13, 10, 7, 13, P.parchment);
  v.box(8, 5, 13, 9, 6, 14, dyeHex, MAT_GLOSSY_BROTH);
  v.set(10, 6, 13, badgeHex, MAT_EMISSIVE_GLOW);
  // Wooden stirring paddle leaning at side with pigment tip
  v.line3D(13, 3, 7, 15, 13, 5, 0.72, P.oakWarm);
  v.sphere(13, 4, 7.5, 1.25, dyeHex, MAT_GLOSSY_BROTH);
}

function sculptMineralOreCluster3D(v, rockHex, crystalHex, glintHex, matType = MAT_SPECULAR_METAL, mode = 'prism') {
  // Stepped geological host rock matrix bed
  v.box(3, 2, 4, 14, 4, 13, rockHex);
  v.box(4, 4, 5, 13, 5, 12, mixHex(rockHex, P.stoneLight, 0.22));
  if (mode === 'cubic') {
    v.box(5, 5, 7, 9, 10, 11, crystalHex, matType);
    v.box(9, 4, 5, 13, 9, 9, crystalHex, matType);
    v.box(7, 7, 9, 11, 13, 13, glintHex, matType);
    v.set(8, 13, 12, P.foamWhite, MAT_EMISSIVE_GLOW);
  } else if (mode === 'geode') {
    v.ellipsoid(8.5, 7.5, 8.5, 5.3, 4.8, 4.8, rockHex);
    v.clearBox(5, 5, 9, 12, 11, 15);
    v.ellipsoid(8.5, 7.5, 8.8, 3.8, 3.4, 2.8, crystalHex, matType);
    v.line3D(7, 6, 10, 7, 11, 11, 0.85, glintHex, MAT_EMISSIVE_GLOW);
    v.line3D(10, 6, 10, 10, 10, 11, 0.85, glintHex, MAT_EMISSIVE_GLOW);
  } else if (mode === 'nugget') {
    v.ellipsoid(7, 6.5, 9, 2.5, 2.0, 2.2, crystalHex, matType);
    v.ellipsoid(10.5, 7, 7.5, 2.4, 2.2, 2.1, crystalHex, matType);
    v.ellipsoid(8.5, 9.5, 9.5, 2.1, 1.9, 2.0, glintHex, matType);
    v.set(8, 11, 10, P.foamWhite, MAT_EMISSIVE_GLOW);
  } else if (mode === 'slab') {
    v.box(4, 5, 6, 12, 8, 11, crystalHex, matType);
    v.box(6, 8, 7, 13, 11, 12, glintHex, matType);
    v.line3D(5, 6, 11, 11, 10, 12, 0.7, rockHex);
  } else {
    // Multi-spire hexagonal crystal cluster
    v.line3D(8, 4, 8, 8, 15, 9, 1.65, crystalHex, matType);
    v.line3D(5, 4, 9, 4, 12, 11, 1.35, crystalHex, matType);
    v.line3D(11, 4, 7, 13, 12, 6, 1.35, crystalHex, matType);
    v.line3D(10, 4, 10, 11, 11, 12, 1.15, glintHex, matType);
    v.set(8, 15, 9, glintHex, MAT_EMISSIVE_GLOW);
    v.set(4, 12, 11, glintHex, MAT_EMISSIVE_GLOW);
  }
}

function sculptSmeltedIngotStack3D(v, metalHex, edgeHex, stampHex = P.goldBright, stackCount = 2) {
  // Base heavy foundry bullion bar
  v.box(3, 2, 6, 14, 5, 12, metalHex, MAT_SPECULAR_METAL);
  v.box(4, 5, 7, 13, 6, 11, edgeHex, MAT_SPECULAR_METAL);
  if (stackCount >= 2) {
    v.box(4, 2, 10, 13, 4, 14, mixHex(metalHex, P.ironDark, 0.18), MAT_SPECULAR_METAL);
    v.box(5, 6, 7, 12, 9, 11, metalHex, MAT_SPECULAR_METAL);
    v.box(6, 9, 8, 11, 10, 10, edgeHex, MAT_SPECULAR_METAL);
    v.set(8, 10, 9, stampHex, MAT_EMISSIVE_GLOW);
  } else {
    v.set(8, 6, 9, stampHex, MAT_EMISSIVE_GLOW);
  }
}

function sculptFlowerBouquet3D(v, wrapHex, ribbonHex, bloomPrimary, bloomSecondary) {
  // Diagonal florist kraft/silk paper bouquet cone + satin bow
  v.coneY(8.5, 8.5, 2, 9, 1.7, 5.2, wrapHex);
  v.box(6, 5, 11, 11, 6, 12, ribbonHex);
  v.set(7, 4, 12, ribbonHex);
  v.set(10, 4, 12, ribbonHex);
  // Lush emerald foliage crown
  v.discY(8.5, 8.5, 9, 5.3, 5.3, P.leafDeep);
  v.discY(8.5, 8.5, 10, 4.9, 4.9, P.leafFresh);
  // 5 sculpted 3D flower heads
  const centers = [
    [6.5, 11.5, 10, bloomPrimary],
    [10.5, 11.5, 9.5, bloomPrimary],
    [8.5, 13, 8, bloomSecondary],
    [6.5, 11.5, 6.8, bloomSecondary],
    [10.8, 11.2, 6.8, bloomPrimary]
  ];
  for (const [fx, fy, fz, col] of centers) {
    v.sphere(fx, fy, fz, 1.75, col);
    v.set(Math.round(fx), Math.round(fy + 1), Math.round(fz), P.goldBright, MAT_EMISSIVE_GLOW);
  }
}

function sculptMusicScoreScroll3D(v, vellumHex, rollerHex, noteHex, sealHex) {
  // Unfurling tilted music score vellum sheet with twin rollers
  v.line3D(3, 13, 6, 13, 13, 6, 1.2, rollerHex, MAT_SPECULAR_METAL);
  v.line3D(4, 3, 12, 14, 3, 12, 1.2, rollerHex, MAT_SPECULAR_METAL);
  for (let s = 0; s <= 8; s++) {
    const y = 4 + s;
    const z = Math.round(11.5 - s * 0.55);
    v.box(4, y, z, 13, y, z + 1, vellumHex);
    if (s % 2 === 1) {
      v.line3D(5, y, z + 1, 12, y, z + 1, 0.52, mixHex(vellumHex, P.oakDark, 0.38));
    }
  }
  // Musical notes & wax clef seal
  v.box(6, 8, 9, 7, 10, 10, noteHex);
  v.box(10, 7, 9, 11, 9, 10, noteHex);
  v.sphere(11, 5, 12, 1.45, sealHex, MAT_EMISSIVE_GLOW);
}

/* =============================================================================
 * SECTION 4: 12-CATEGORY, 244-MODEL 3D MICRO-VOXEL SCULPTING CATALOG
 * ========================================================================== */
const RAW_CATALOG_SPECS = [
  /* -------------------------------------------------------------------------
   * CATEGORY 1: BOILING HOTPOTS, CAULDRONS & DUNGEON MESHI STEWS (16)
   * ----------------------------------------------------------------------- */
  ['food_scorpion_mushroom_hotpot', 'food_hotpots', '大蝎子走路菇滚沸铁锅', (v) => {
    sculptTripodCauldron(v, P.ironDark, P.ironRim, P.brothCrimson);
    // Raised crimson scorpion pincers emerging from broth
    v.line3D(5, 8, 9, 4, 13, 11, 1.0, P.crabRed);
    v.line3D(4, 13, 11, 6, 14, 11, 0.7, P.crabCoral);
    v.line3D(11, 8, 7, 13, 12, 6, 0.95, P.crabRed);
    // Floating red-white mushroom cap chunks & green scallions
    v.ellipsoid(8, 9, 10, 2.0, 1.3, 2.0, P.mushroomCap);
    v.set(8, 10, 10, P.foamWhite);
    v.box(9, 9, 6, 10, 9, 8, P.leafBright);
    v.box(6, 9, 7, 7, 9, 8, P.slimeCyan, MAT_GLOSSY_BROTH);
    v.addSteamWisps(8, 12, 8, 3);
  }],
  ['food_boiled_mimic_claw_platter', 'food_hotpots', '蒜香黄油水煮宝箱怪蟹钳', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    v.discY(8.5, 8.5, 4, 4.8, 3.6, P.leafFresh);
    // Two plump crimson mimic crab claws with white pincer tips
    v.ellipsoid(7, 6, 8, 3.2, 2.0, 2.1, P.crabRed);
    v.line3D(9, 6, 8, 13, 9, 6, 1.15, P.crabCoral);
    v.line3D(9, 5, 9, 12, 7, 10, 0.9, P.boneIvory);
    v.ellipsoid(8, 6, 11, 2.6, 1.8, 1.8, P.crabRed);
    // Melted garlic butter ramekin & lemon wedge
    v.cylinderY(5, 6, 4, 6, 1.7, 0, P.porcelain);
    v.discY(5, 6, 6, 1.2, 1.2, P.butterYellow, MAT_GLOSSY_BROTH);
    v.box(12, 4, 10, 13, 5, 11, P.goldBright);
  }],
  ['food_living_armor_garlic_stirfry', 'food_hotpots', '蒜爆活动铠甲软体贝肉锅', (v) => {
    sculptSkilletPan(v, P.ironDark, P.ironRim);
    v.discY(8, 9, 4, 4.3, 4.3, P.meatSeared);
    // Curled pearlescent living-armor mollusk medallions + golden garlic + greens
    v.ellipsoid(6.5, 5.5, 9, 1.8, 1.3, 1.6, P.boneIvory, MAT_GLOSSY_BROTH);
    v.ellipsoid(9.5, 5.5, 8, 1.8, 1.3, 1.6, P.parchment, MAT_GLOSSY_BROTH);
    v.ellipsoid(8, 5.5, 11, 1.7, 1.2, 1.5, P.boneIvory);
    v.box(7, 5, 7, 8, 6, 7, P.butterYellow);
    v.box(10, 5, 10, 11, 6, 11, P.leafBright);
    v.box(5, 5, 10, 6, 6, 11, P.leafFresh);
    v.addSteamWisps(8, 8, 9, 2);
  }],
  ['food_mandrake_cockatrice_stew', 'food_hotpots', '曼德拉草鸡蛇浓香砂锅', (v) => {
    sculptTripodCauldron(v, P.clayTerracotta, P.clayDark, P.brothCream);
    v.ellipsoid(7, 9, 9, 1.8, 1.4, 1.8, P.carrotOrange);
    v.ellipsoid(10, 9, 8, 1.9, 1.5, 1.6, P.breadGolden);
    v.box(8, 9, 6, 9, 10, 7, P.leafFresh);
    v.set(9, 10, 10, P.chiliRed);
    v.addSteamWisps(8, 11, 8, 3);
  }],
  ['food_undine_tentacle_ragout', 'food_hotpots', '温蒂妮魔泉炖海怪触手盅', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.sapphireBlue, P.slimeBlue);
    v.line3D(6, 8, 9, 7, 13, 11, 1.25, P.berryCrimson);
    v.set(8, 11, 11, P.foamWhite);
    v.set(8, 12, 11, P.foamWhite);
    v.line3D(10, 8, 7, 12, 12, 8, 1.1, P.berryCrimson);
    v.set(11, 10, 9, P.foamWhite);
    v.addSteamWisps(8, 13, 8, 2);
  }],
  ['food_salamander_chili_pot', 'food_hotpots', '火蜥蜴暴雪红油辣味锅', (v) => {
    sculptTripodCauldron(v, P.ironDark, P.brass, P.chiliRed);
    v.line3D(5, 9, 10, 9, 11, 11, 0.85, P.flameOuter);
    v.set(5, 9, 10, P.leafFresh);
    v.box(9, 9, 7, 11, 10, 9, P.meatSeared);
    v.box(6, 9, 7, 8, 10, 8, P.meatJuicy);
    v.set(8, 9, 9, P.flameCore, MAT_EMISSIVE_GLOW);
    v.addSteamWisps(8, 12, 8, 3);
  }],
  ['food_wraith_exorcism_herb_soup', 'food_hotpots', '驱魔圣香料净灵翡翠汤', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.gold, P.emeraldGreen);
    v.discY(8.5, 8.5, 8, 3.6, 3.6, P.emeraldBright, MAT_GLOSSY_BROTH);
    v.box(7, 9, 8, 10, 9, 9, P.foamWhite);
    v.box(8, 9, 7, 9, 9, 10, P.goldBright, MAT_EMISSIVE_GLOW);
    v.addSteamWisps(8, 11, 8, 3);
  }],
  ['food_dryad_pumpkin_potage', 'food_hotpots', '树精金南瓜奶油浓汤盅', (v) => {
    // Whole carved golden pumpkin tureen
    v.ellipsoid(8.5, 6.2, 8.5, 5.8, 4.4, 5.8, P.pumpkinOrange);
    v.discY(8.5, 8.5, 8, 4.1, 4.1, P.butterYellow, MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 8, 2.1, 2.1, P.foamWhite, MAT_GLOSSY_BROTH);
    v.set(8, 9, 8, P.leafFresh);
    // Pumpkin lid leaning on right side
    v.discY(13, 7, 9, 2.4, 2.4, P.pumpkinOrange);
    v.box(13, 10, 7, 14, 11, 7, P.leafDeep);
    v.addSteamWisps(8, 11, 9, 2);
  }],
  ['food_kelpie_brisket_kelp_pot', 'food_hotpots', '水马海带结慢炖牛腩煲', (v) => {
    sculptTripodCauldron(v, P.clayDark, P.oakWarm, P.brothAmber);
    v.box(6, 9, 8, 8, 10, 10, P.meatSeared);
    v.box(9, 9, 7, 11, 10, 9, P.meatCrust);
    v.box(7, 9, 6, 9, 10, 7, P.kelpDark);
    v.box(9, 9, 10, 11, 10, 11, P.kelpDark);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['food_hippogriff_dumpling_broth', 'food_hotpots', '骏鹰龙骨清汤鲜肉水饺碗', (v) => {
    sculptCeramicBowl(v, P.celadon, P.leafDeep, P.brothGold);
    // Three plump crescent white dumplings floating in clear golden broth
    v.ellipsoid(6.8, 9, 9.2, 1.9, 1.2, 1.2, P.foamWhite);
    v.ellipsoid(10.2, 9, 8.8, 1.9, 1.2, 1.2, P.foamWhite);
    v.ellipsoid(8.5, 9, 6.8, 1.9, 1.2, 1.2, P.linenWhite);
    v.set(8, 9, 10, P.leafBright);
    v.set(9, 9, 8, P.leafFresh);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['food_nightmare_clam_chowder', 'food_hotpots', '梦魇紫贝酥皮面包碗浓汤', (v) => {
    // Hollowed crusty sourdough bread bowl filled with creamy clam chowder
    v.ellipsoid(8.5, 5.8, 8.5, 5.6, 4.2, 5.6, P.breadCrust);
    v.discY(8.5, 8.5, 8, 4.3, 4.3, P.breadCrumb);
    v.discY(8.5, 8.5, 8, 3.6, 3.6, P.brothCream, MAT_GLOSSY_BROTH);
    // Open purple clam shells emerging from chowder
    v.box(7, 9, 9, 8, 11, 10, P.grapePurple);
    v.box(9, 9, 7, 11, 10, 8, P.grapeLight);
    v.set(8, 9, 8, P.leafFresh);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['food_butter_shroom_foot_pot', 'food_hotpots', '浓香黄油煎炖走路菇脚锅', (v) => {
    sculptTripodCauldron(v, P.brass, P.brassBright, P.butterYellow);
    v.cylinderY(7, 9, 8, 11, 1.4, 0, P.mushroomStem);
    v.cylinderY(10, 8, 8, 10, 1.4, 0, P.mushroomStem);
    v.ellipsoid(8.5, 11, 7.5, 2.1, 1.3, 2.1, P.mushroomCap);
    v.set(7, 9, 11, P.leafBright);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['food_blue_cheese_fondue', 'food_hotpots', '矮人地热蓝纹芝士拉丝火锅', (v) => {
    // Small flame stand under ceramic fondue pot + long dipping fork with bread cube
    v.box(6, 1, 6, 11, 2, 11, P.ironDark);
    v.set(8, 2, 9, P.flameMid, MAT_EMISSIVE_GLOW);
    v.hemisphereBowl(8.5, 8.5, 8.5, 5.2, 4.5, 1.3, false, P.clayTerracotta);
    v.discY(8.5, 8.5, 8, 4.0, 4.0, P.cheeseGold, MAT_GLOSSY_BROTH);
    v.line3D(9, 10, 9, 14, 15, 4, 0.55, P.steelBright, MAT_SPECULAR_METAL);
    v.box(8, 10, 8, 10, 12, 10, P.breadGolden);
    v.line3D(9, 8, 9, 9, 10, 9, 0.7, P.cheeseGold, MAT_GLOSSY_BROTH);
  }],
  ['food_golden_curry_cutlet_plate', 'food_hotpots', '角兔香草炸排黄金咖喱饭', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    // Half fluffy white rice, half glossy amber curry + crispy sliced tonkatsu cutlet
    v.ellipsoid(6.8, 4.5, 8.5, 2.8, 1.7, 3.6, P.riceWhite);
    v.ellipsoid(10.2, 4.2, 8.5, 2.9, 1.3, 3.8, P.curryRich, MAT_GLOSSY_BROTH);
    v.box(7, 5, 6, 11, 7, 11, P.breadGolden);
    v.box(8, 7, 6, 8, 7, 11, P.breadCrust);
    v.box(10, 7, 6, 10, 7, 11, P.breadCrust);
    v.set(6, 6, 9, P.leafFresh);
  }],
  ['food_hundred_monster_royal_feast', 'food_hotpots', '黄金乡百魔珍馐三层皇家宴盘', (v) => {
    v.discY(8.5, 8.5, 2, 6.2, 6.2, P.gold, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 13, 9, P.goldBright, MAT_SPECULAR_METAL);
    // Lower platter: roast meats & greens
    v.box(4, 3, 7, 7, 5, 11, P.meatSeared);
    v.box(10, 3, 6, 13, 5, 10, P.crabRed);
    v.box(7, 3, 11, 10, 4, 13, P.leafFresh);
    // Mid tier: pastries & cheeses
    v.discY(8.5, 8.5, 8, 4.4, 4.4, P.gold, MAT_SPECULAR_METAL);
    v.box(6, 9, 7, 8, 10, 10, P.cheeseGold);
    v.ellipsoid(10, 9.5, 9, 1.6, 1.3, 1.6, P.appleRed);
    // Crown tier
    v.discY(8.5, 8.5, 12, 2.6, 2.6, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 14, 8.5, 1.5, P.appleGold, MAT_EMISSIVE_GLOW);
  }],
  ['food_charred_mystery_stew', 'food_hotpots', '焦黑不可名状冒泡暗黑炖锅', (v) => {
    sculptTripodCauldron(v, P.ironDark, P.ironMid, P.grapePurple);
    v.discY(8.5, 8.5, 8, 4.4, 4.4, P.truffleBlack, MAT_GLOSSY_BROTH);
    v.sphere(7, 9, 9, 1.2, P.amethyst, MAT_EMISSIVE_GLOW);
    v.sphere(10, 9, 8, 1.1, P.leafFresh, MAT_EMISSIVE_GLOW);
    v.line3D(8, 8, 8, 12, 13, 6, 0.75, P.boneIvory);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 2: SEARED ROASTS, SASHIMI PLATTERS & GRILLED SEAFOOD (16)
   * ----------------------------------------------------------------------- */
  ['food_roast_red_dragon_steak', 'food_roasts_seafood', '带骨焦香炙烤深渊赤龙厚排', (v) => {
    sculptWoodPlatter(v, P.cuttingBoard, P.oakDark, 3);
    // Fresh garnish lettuce leaf bed
    v.discY(9.5, 9.5, 4, 4.6, 3.6, P.leafFresh);
    // Thick juicy seared dragon steak slab
    v.ellipsoid(8.5, 6.2, 8.5, 4.5, 2.3, 3.4, P.meatJuicy);
    v.ellipsoid(8.5, 7.2, 8.5, 3.9, 1.3, 2.9, P.meatSeared);
    // Charred cross-hatch grill sear marks on top face
    v.line3D(6, 8, 7, 10, 8, 10, 0.55, P.meatCrust);
    v.line3D(7, 8, 10, 11, 8, 7, 0.55, P.meatCrust);
    // 3D white marrow bone handle protruding cleanly on left-front + marrow ring
    v.line3D(2, 6, 11, 5, 6, 9, 1.15, P.boneIvory);
    v.sphere(2, 6.5, 11.5, 1.35, P.boneIvory);
    v.sphere(2, 5.5, 10.5, 1.25, P.boneIvory);
    // Melted herb butter pat on top
    v.box(8, 8, 8, 9, 9, 9, P.butterYellow, MAT_GLOSSY_BROTH);
    v.addSteamWisps(9, 10, 8, 2);
  }],
  ['food_barometz_lamb_chop', 'food_roasts_seafood', '巴罗梅茨迷迭香炙烤羊排', (v) => {
    sculptRoundPlate(v, P.porcelain, P.brass, 3);
    v.ellipsoid(8, 5.2, 9, 3.4, 1.8, 2.5, P.meatSeared);
    v.line3D(9, 6, 8, 14, 10, 5, 0.85, P.boneIvory);
    v.line3D(8, 6, 10, 13, 10, 7, 0.85, P.boneIvory);
    v.discY(7, 9, 7, 1.8, 1.4, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.line3D(5, 4, 11, 9, 5, 12, 0.55, P.leafFresh);
  }],
  ['food_crispy_roast_whole_chicken', 'food_roasts_seafood', '金黄酥脆蜜汁烤全鸡', (v) => {
    sculptRoundPlate(v, P.bronze, P.gold, 3);
    v.discY(8.5, 8.5, 4, 5.0, 4.2, P.leafFresh);
    // Plump golden roast chicken breast & body
    v.ellipsoid(8.5, 6.8, 8.5, 4.4, 3.0, 3.5, P.breadGolden, MAT_GLOSSY_BROTH);
    v.ellipsoid(8.5, 8.2, 8.5, 3.2, 1.6, 2.5, P.breadCrust, MAT_GLOSSY_BROTH);
    // Twin raised drumsticks with white paper frill bone tips
    v.ellipsoid(5.5, 7.5, 10.5, 1.8, 1.6, 1.6, P.breadGolden);
    v.box(3, 8, 11, 4, 9, 12, P.boneIvory);
    v.ellipsoid(5.5, 7.5, 6.5, 1.8, 1.6, 1.6, P.breadGolden);
    v.box(3, 8, 5, 4, 9, 6, P.boneIvory);
    v.addSteamWisps(9, 11, 8, 2);
  }],
  ['food_grilled_fish_skewer', 'food_roasts_seafood', '炭火盐烤溪流虹鳟鱼串', (v) => {
    // Diagonal bamboo skewer piercing whole golden-charred curved trout
    v.line3D(2, 3, 14, 15, 14, 3, 0.7, P.oakLight);
    v.ellipsoid(8.5, 8.5, 8.5, 4.6, 2.3, 2.2, P.breadGolden);
    v.ellipsoid(8.5, 9.2, 8.5, 3.8, 1.5, 1.8, P.fishSilver);
    // Score sear stripes & tail fin
    v.line3D(7, 10, 7, 7, 8, 10, 0.55, P.meatCrust);
    v.line3D(9, 10, 7, 9, 8, 10, 0.55, P.meatCrust);
    v.box(12, 9, 5, 14, 12, 7, P.breadCrust);
    v.set(5, 9, 10, P.foamWhite);
  }],
  ['food_salmon_sashimi_platter', 'food_roasts_seafood', '桧木板厚切三文鱼刺身拼盘', (v) => {
    // Hinoki cypress sushi geta board with wooden feet
    v.box(4, 2, 5, 5, 3, 12, P.oakMid);
    v.box(12, 2, 5, 13, 3, 12, P.oakMid);
    v.box(3, 3, 4, 14, 4, 13, P.cuttingBoard);
    // Bed of shredded white daikon & shiso leaf
    v.box(4, 5, 5, 11, 5, 11, P.leafFresh);
    // Four thick orange-and-white marbled salmon sashimi slices overlapping in 3D
    for (let s = 0; s < 4; s++) {
      const sx = 5 + s * 2;
      v.box(sx, 5, 6, sx + 1, 7, 10, P.salmonOrange, MAT_GLOSSY_BROTH);
      v.line3D(sx, 7, 6, sx + 1, 7, 10, 0.5, P.salmonStripe);
    }
    // Sculpted 3D mound of fresh green wasabi & soy dipping saucer
    v.sphere(12, 5.5, 11, 1.4, P.wasabi);
    v.cylinderY(12, 6.5, 5, 6, 1.5, 0, P.ironDark);
  }],
  ['food_roast_basilisk_drumstick', 'food_roasts_seafood', '香烤蛇鸡巨型脆皮大鸡腿', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    v.ellipsoid(9.5, 7.2, 8.5, 4.2, 3.1, 3.2, P.breadGolden, MAT_GLOSSY_BROTH);
    v.ellipsoid(10, 8.4, 8.5, 3.0, 1.7, 2.3, P.meatSeared);
    v.line3D(3, 8, 10, 6, 7, 9, 1.25, P.boneIvory);
    v.sphere(2.5, 8.5, 10.5, 1.45, P.boneIvory);
    v.box(7, 4, 11, 11, 5, 12, P.leafBright);
  }],
  ['food_mandrake_bat_tempura', 'food_roasts_seafood', '金黄酥炸曼德拉草大虾天妇罗', (v) => {
    // Vermilion lacquerware tray + stacked crispy golden tempura prawns + dipping cup
    sculptWoodPlatter(v, P.ironDark, P.chiliRed, 3);
    v.line3D(5, 5, 11, 11, 9, 7, 1.45, P.butterYellow);
    v.box(11, 9, 6, 13, 10, 7, P.crabRed);
    v.line3D(6, 5, 7, 12, 8, 10, 1.35, P.breadGolden);
    v.discY(6, 10, 5, 1.8, 1.8, P.leafBright);
    v.cylinderY(12.5, 6, 4, 6, 1.6, 0, P.porcelain);
  }],
  ['food_kelpie_meat_skewers', 'food_roasts_seafood', '炭烤水马彩椒焦香肉串三拼', (v) => {
    sculptWoodPlatter(v, P.oakMid, P.oakDark, 3);
    for (let k = 0; k < 3; k++) {
      const z = 6 + k * 2.5;
      v.line3D(3, 5, z, 14, 6, z, 0.5, P.oakLight);
      v.box(5, 5, z - 0.5, 7, 7, z + 0.5, P.meatSeared);
      v.box(8, 5, z - 0.5, 9, 7, z + 0.5, k === 1 ? P.chiliRed : P.leafBright);
      v.box(10, 5, z - 0.5, 12, 7, z + 0.5, P.meatJuicy);
    }
  }],
  ['food_kabayaki_eel_rice_don', 'food_roasts_seafood', '朱漆重箱蒲烧鳗鱼晶米饭', (v) => {
    // Traditional black-and-vermilion jubako lacquer box
    v.box(3, 2, 4, 14, 6, 13, P.ironDark);
    v.box(4, 3, 5, 13, 6, 12, P.chiliRed);
    v.box(4, 6, 5, 13, 7, 12, P.riceWhite);
    // Two glossy amber glazed kabayaki eel fillets over steamed rice
    v.box(5, 7, 6, 12, 8, 8, P.meatSeared, MAT_GLOSSY_BROTH);
    v.box(5, 7, 9, 12, 8, 11, P.brothAmber, MAT_GLOSSY_BROTH);
    v.set(7, 9, 7, P.riceWhite);
    v.set(10, 9, 10, P.leafBright);
  }],
  ['food_abyssal_eel_claypot_rice', 'food_roasts_seafood', '深海鳗鱼焦香锅巴砂锅饭', (v) => {
    sculptCeramicBowl(v, P.clayDark, P.clayTerracotta, P.riceWhite);
    v.cylinderY(8.5, 8.5, 8, 9, 4.4, 2.4, P.meatSeared, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 9.5, 8.5, 1.5, P.eggYolk, MAT_GLOSSY_BROTH);
    v.set(7, 9, 10, P.leafBright);
    v.set(10, 9, 7, P.leafBright);
  }],
  ['food_griffon_marbled_sirloin', 'food_roasts_seafood', '狮鹫雪花西冷牛排配浆果酱', (v) => {
    sculptSkilletPan(v, P.ironDark, P.ironMid);
    v.box(5, 4, 7, 11, 7, 11, P.meatSeared);
    v.box(6, 7, 8, 10, 7, 10, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.sphere(11, 5, 7, 1.2, P.linenWhite);
    v.box(5, 5, 6, 7, 6, 6, P.leafFresh);
  }],
  ['food_monster_sausage_pancake', 'food_roasts_seafood', '盘曲炙烤魔物香肠配松饼盘', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    // Coiled grilled sausage spiral + golden dungeon pancake side
    v.cylinderY(7.5, 8.5, 4, 6, 3.3, 1.5, P.meatSeared, MAT_GLOSSY_BROTH);
    v.cylinderY(7.5, 8.5, 4, 6, 1.4, 0, P.meatJuicy);
    v.discY(12, 9, 4, 2.4, 2.4, P.breadGolden);
    v.discY(12, 9, 5, 2.2, 2.2, P.breadGolden);
    v.set(12, 6, 9, P.butterYellow);
  }],
  ['food_basilisk_thick_tamagoyaki', 'food_roasts_seafood', '蛇鸡双黄厚切卷心玉子烧', (v) => {
    sculptWoodPlatter(v, P.bambooLight, P.bamboo, 3);
    v.box(5, 4, 6, 12, 8, 11, P.butterYellow);
    v.box(6, 5, 11, 11, 7, 11, P.eggYolk);
    v.line3D(7, 8, 6, 7, 8, 11, 0.5, P.breadGolden);
    v.line3D(10, 8, 6, 10, 8, 11, 0.5, P.breadGolden);
    v.sphere(13, 5, 10, 1.2, P.foamWhite);
    v.set(13, 6, 10, P.leafFresh);
  }],
  ['food_treasure_bug_roe_blini', 'food_roasts_seafood', '宝虫晶莹鱼籽俄式薄饼拼盘', (v) => {
    sculptRoundPlate(v, P.steelBright, P.gold, 3);
    const spots = [[6.5, 9.5], [10.5, 9.2], [8.5, 6.5]];
    for (const [bx, bz] of spots) {
      v.discY(bx, bz, 4, 2.0, 2.0, P.breadGolden);
      v.discY(bx, bz, 5, 1.5, 1.5, P.foamWhite);
      v.sphere(bx, 6, bz, 1.2, P.flameOuter, MAT_EMISSIVE_GLOW);
    }
  }],
  ['food_golem_garden_herb_salad', 'food_roasts_seafood', '魔像背园鲜蔬白酪大沙拉碗', (v) => {
    sculptCeramicBowl(v, P.oakWarm, P.oakDark, P.leafFresh);
    v.sphere(7, 9, 9, 1.8, P.leafBright);
    v.sphere(10, 9, 8, 1.8, P.leafFresh);
    v.sphere(8, 10, 7, 1.6, P.leafDeep);
    v.sphere(9, 10, 10, 1.2, P.appleRed);
    v.sphere(6, 10, 8, 1.1, P.appleRed);
    v.box(8, 10, 8, 9, 11, 9, P.foamWhite);
  }],
  ['food_cockatrice_oyakodon', 'food_roasts_seafood', '鸡蛇滑蛋金黄亲子盖饭碗', (v) => {
    sculptCeramicBowl(v, P.ironDark, P.chiliRed, P.eggYolk);
    v.discY(8.5, 8.5, 8, 4.6, 4.6, P.butterYellow, MAT_GLOSSY_BROTH);
    v.box(6, 9, 8, 8, 10, 10, P.breadGolden);
    v.box(9, 9, 7, 11, 10, 9, P.breadGolden);
    v.box(8, 9, 9, 9, 10, 10, P.leafBright);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 3: BAKERY, RAMEN NOODLES, DESSERTS & TAVERN DRINKS (18)
   * ----------------------------------------------------------------------- */
  ['food_orc_miso_dungeon_ramen', 'food_bakery_noodles_drinks', '半兽人浓味噌溏心蛋叉烧拉面', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.porcelainBlue, P.brothAmber);
    // Textured wheat noodle mound
    v.discY(8.5, 8.5, 8, 4.1, 4.1, P.noodleWheat);
    // Sliced chashu pork belly + soft-boiled ajitama egg half + standing nori sheet
    v.discY(6.8, 9.5, 9, 1.8, 1.4, P.meatMarbled);
    v.discY(10.3, 9.2, 9, 1.6, 1.3, P.eggWhite);
    v.set(10, 10, 9, P.eggYolk, MAT_GLOSSY_BROTH);
    // Crispy dark nori seaweed squares standing at back rim + chopsticks
    v.box(7, 9, 5, 11, 13, 5, P.kelpDark);
    v.line3D(4, 11, 12, 14, 11, 5, 0.45, P.oakLight);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['food_giant_frog_cutlet_pasta', 'food_bakery_noodles_drinks', '巨蛙酥排番茄红酱卷意面', (v) => {
    sculptRoundPlate(v, P.porcelain, P.porcelainBlue, 3);
    v.coneY(8.5, 8.5, 4, 8, 4.4, 1.8, P.noodleWheat);
    v.discY(8.5, 8.5, 7, 2.6, 2.6, P.chiliRed, MAT_GLOSSY_BROTH);
    v.box(9, 5, 8, 13, 7, 11, P.breadGolden);
    v.set(8, 9, 8, P.leafBright);
  }],
  ['food_red_dragon_cheese_risotto', 'food_bakery_noodles_drinks', '赤龙火腿浓芝士铜锅烩饭', (v) => {
    sculptSkilletPan(v, P.bronze, P.brassBright);
    v.discY(8, 9, 5, 4.4, 4.4, P.cheeseGold, MAT_GLOSSY_BROTH);
    v.set(7, 6, 9, P.chiliRed);
    v.set(9, 6, 8, P.meatRaw);
    v.set(8, 6, 11, P.leafFresh);
    v.set(10, 6, 10, P.foamWhite);
  }],
  ['food_layered_wheat_sandwich', 'food_bakery_noodles_drinks', '多层夹心麦香芝士火腿三明治', (v) => {
    sculptWoodPlatter(v, P.cuttingBoard, P.oakDark, 2);
    // Thick multi-layered artisan sandwich showing toasted bread, lettuce, tomato, cheese, ham
    v.box(4, 3, 5, 13, 4, 12, P.breadCrust);
    v.box(5, 4, 6, 12, 4, 11, P.breadCrumb);
    v.box(4, 5, 5, 13, 5, 12, P.leafBright);
    v.box(5, 6, 6, 12, 6, 11, P.meatMarbled);
    v.box(4, 7, 5, 13, 7, 12, P.cheeseGold);
    v.box(5, 8, 6, 12, 8, 11, P.appleRed);
    v.box(4, 9, 5, 13, 10, 12, P.breadGolden);
    v.box(5, 10, 6, 12, 10, 11, P.breadCrust);
    // Wooden cocktail pick with green olive pinning top
    v.line3D(8.5, 9, 8.5, 8.5, 13, 8.5, 0.45, P.oakLight);
    v.sphere(8.5, 12, 8.5, 1.1, P.leafFresh);
  }],
  ['food_honey_butter_pancakes', 'food_bakery_noodles_drinks', '三层蜂蜜奶油淋面蓬松松饼塔', (v) => {
    sculptRoundPlate(v, P.porcelain, P.brass, 2);
    // Three stacked golden pancakes with honey drip & whipped cream berry crown
    v.cylinderY(8.5, 8.5, 3, 4, 4.6, 0, P.breadGolden);
    v.cylinderY(8.5, 8.5, 5, 6, 4.4, 0, P.breadCrust);
    v.cylinderY(8.5, 8.5, 7, 8, 4.2, 0, P.breadGolden);
    v.discY(8.5, 8.5, 9, 3.5, 3.5, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.line3D(7, 9, 12, 7, 4, 12, 0.7, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 10.5, 8.5, 1.8, P.foamWhite);
    v.set(8.5, 12, 8.5, P.appleRed);
  }],
  ['food_artisan_crusty_bread_loaf', 'food_bakery_noodles_drinks', '窑烤十字割纹金黄麦香大欧包', (v) => {
    sculptWoodPlatter(v, P.oakMid, P.oakDark, 3);
    v.ellipsoid(8.5, 6.8, 8.5, 5.4, 3.5, 4.2, P.breadCrust);
    v.ellipsoid(8.5, 7.6, 8.5, 4.4, 2.5, 3.2, P.breadGolden);
    // Scored golden-cream slash across loaf crown
    v.line3D(5, 9, 8, 12, 9, 9, 0.9, P.breadCrumb);
    v.line3D(7, 9, 6, 10, 9, 11, 0.75, P.breadCrumb);
  }],
  ['food_salamander_garlic_focaccia', 'food_bakery_noodles_drinks', '火蜥蜴香草蒜香金黄佛卡夏', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakMid, 3);
    v.box(4, 4, 5, 13, 7, 12, P.breadGolden);
    v.box(5, 7, 6, 12, 8, 11, P.butterYellow);
    v.set(6, 8, 7, P.leafDeep);
    v.set(9, 8, 9, P.chiliRed);
    v.set(11, 8, 8, P.leafFresh);
    v.set(7, 8, 10, P.chiliRed);
  }],
  ['food_orc_cheese_hearth_pizza', 'food_bakery_noodles_drinks', '石窑焦边拉丝芝士魔物肉披萨', (v) => {
    // Round wooden pizza peel + blistered crust ring + melted cheese + pepperoni slices
    v.discY(8.5, 8.5, 3, 6.2, 6.2, P.oakWarm);
    v.line3D(13, 3, 4, 16, 3, 2, 1.1, P.oakWarm);
    v.cylinderY(8.5, 8.5, 4, 5, 5.6, 4.3, P.breadGolden);
    v.discY(8.5, 8.5, 4, 4.5, 4.5, P.cheeseGold, MAT_GLOSSY_BROTH);
    v.box(6, 5, 8, 7, 5, 9, P.chiliRed);
    v.box(9, 5, 7, 10, 5, 8, P.chiliRed);
    v.box(8, 5, 10, 9, 5, 11, P.chiliRed);
    v.set(8, 5, 8, P.leafBright);
  }],
  ['food_wyvern_highland_meat_pie', 'food_bakery_noodles_drinks', '双足飞龙高地波浪酥皮大肉派', (v) => {
    v.cylinderY(8.5, 8.5, 3, 6, 5.5, 0, P.clayTerracotta);
    v.ellipsoid(8.5, 7.2, 8.5, 5.4, 2.4, 5.4, P.breadGolden);
    v.cylinderY(8.5, 8.5, 6, 7, 5.7, 4.6, P.breadCrumb);
    v.line3D(7, 9, 8.5, 10, 9, 8.5, 0.55, P.meatCrust);
    v.line3D(8.5, 9, 7, 8.5, 9, 10, 0.55, P.meatCrust);
    v.addSteamWisps(8, 10, 8, 2);
  }],
  ['food_man_eating_plant_tart', 'food_bakery_noodles_drinks', '食人植物奇异果冻酥皮水果挞', (v) => {
    v.cylinderY(8.5, 8.5, 3, 5, 5.4, 0, P.breadGolden);
    v.discY(8.5, 8.5, 6, 4.5, 4.5, P.brothCream);
    v.sphere(7, 7, 9, 1.5, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.sphere(10, 7, 8, 1.5, P.appleGold, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 7, 6.8, 1.4, P.emeraldGreen, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 8, 8.8, 1.2, P.amethyst, MAT_GLOSSY_BROTH);
  }],
  ['food_harpy_oven_souffle', 'food_bakery_noodles_drinks', '鹰身女妖巨蛋云朵高顶舒芙蕾', (v) => {
    v.cylinderY(8.5, 8.5, 2, 8, 4.5, 0, P.porcelain);
    v.cylinderY(8.5, 8.5, 8, 11, 4.7, 0, P.breadGolden);
    v.ellipsoid(8.5, 11.5, 8.5, 4.5, 2.3, 4.5, P.butterYellow);
    v.set(8, 13, 9, P.foamWhite);
    v.set(10, 13, 8, P.foamWhite);
  }],
  ['food_dryad_cheese_gratin', 'food_bakery_noodles_drinks', '树精嫩花苞浓香芝士焗烤盅', (v) => {
    v.box(3, 3, 5, 14, 6, 12, P.porcelain);
    v.box(2, 5, 8, 3, 6, 9, P.porcelain);
    v.box(14, 5, 8, 15, 6, 9, P.porcelain);
    v.ellipsoid(8.5, 7, 8.5, 4.6, 1.8, 3.0, P.cheeseGold, MAT_GLOSSY_BROTH);
    v.box(7, 8, 8, 10, 8, 9, P.breadCrust);
    v.sphere(6.5, 8, 9, 1.1, P.leafBright);
    v.sphere(10.5, 8, 8, 1.1, P.leafBright);
  }],
  ['food_aged_cheese_platter', 'food_bakery_noodles_drinks', '陈年大孔车轮奶酪配紫葡萄盘', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 2);
    // Golden cheese wheel with missing wedge slice + grape cluster
    v.cylinderY(7.8, 8.5, 3, 7, 4.4, 0, P.cheeseGold);
    v.clearBox(8, 3, 9, 13, 8, 13);
    v.set(6, 7, 7, P.goldDeep);
    v.set(8, 5, 11, P.goldDeep);
    v.sphere(11.5, 4.5, 10.5, 1.3, P.grapePurple);
    v.sphere(13, 4.5, 9.5, 1.2, P.grapeLight);
    v.sphere(12, 5.8, 9.8, 1.2, P.grapePurple);
  }],
  ['food_almiraj_caramel_pudding', 'food_bakery_noodles_drinks', '角兔蜂蜜焦糖樱桃卡仕达布丁', (v) => {
    v.discY(8.5, 8.5, 2, 4.0, 4.0, P.porcelain);
    v.discY(8.5, 8.5, 4, 5.2, 5.2, P.porcelain);
    v.coneY(8.5, 8.5, 5, 10, 4.1, 2.9, P.butterYellow, MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 10, 3.0, 3.0, P.meatCrust, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 12, 8.5, 1.3, P.rubyRed, MAT_GLOSSY_BROTH);
  }],
  ['food_minotaur_apple_bread_pudding', 'food_bakery_noodles_drinks', '弥诺陶鲜奶金苹果肉桂烤布丁', (v) => {
    sculptCeramicBowl(v, P.clayTerracotta, P.brass, P.breadGolden);
    v.sphere(7, 9, 9, 1.6, P.appleGold);
    v.sphere(10, 9, 8, 1.6, P.breadCrumb);
    v.line3D(8, 9, 7, 12, 13, 5, 0.7, P.oakDark);
  }],
  ['food_shaved_ice_honey_parfait', 'food_bakery_noodles_drinks', '冰魔像刨冰甲虫蜜晶高脚芭菲', (v) => {
    sculptGlassGobletBase(v, P.iceCyan, P.glassTint);
    v.coneY(8.5, 8.5, 11, 15, 3.8, 1.2, P.foamWhite);
    v.line3D(7, 14, 9, 9, 11, 11, 0.7, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.box(9, 14, 7, 11, 15, 8, P.leafBright);
  }],
  ['food_chilled_slime_nectar_goblet', 'food_bakery_noodles_drinks', '冰镇史莱姆蜜露高脚水晶玻璃杯', (v) => {
    sculptGlassGobletBase(v, P.slimeCyan, P.glassTint);
    v.discY(8.5, 8.5, 12, 3.5, 3.5, P.honeyAmber, MAT_GLOSSY_BROTH);
    // Golden lemon wheel perched on crystal rim
    v.discY(12, 8.5, 13, 1.8, 1.2, P.goldBright);
    v.set(8, 13, 9, P.iceCyan, MAT_EMISSIVE_GLOW);
  }],
  ['food_oak_ale_tankard', 'food_bakery_noodles_drinks', '铁箍橡木麦酒大扎啤杯挂雪沫', (v) => {
    // Heavy iron-hooped oak tavern beer mug
    v.cylinderY(8, 8.5, 2, 11, 4.5, 0, P.oakMid);
    v.cylinderY(8, 8.5, 3, 3, 4.7, 3.8, P.ironDark, MAT_SPECULAR_METAL);
    v.cylinderY(8, 8.5, 9, 9, 4.7, 3.8, P.ironDark, MAT_SPECULAR_METAL);
    // Sturdy carved wooden side handle
    v.box(12, 4, 8, 15, 5, 9, P.oakDark);
    v.box(12, 9, 8, 15, 10, 9, P.oakDark);
    v.box(14, 5, 8, 15, 9, 9, P.oakDark);
    // Overflowing snowy white beer foam crown & side drip!
    v.ellipsoid(8, 12.2, 8.5, 4.7, 2.2, 4.7, P.foamWhite);
    v.sphere(6.5, 13.5, 9.5, 1.8, P.foamWhite);
    v.line3D(5, 12, 12.5, 5, 7, 12.5, 0.85, P.foamWhite);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 4: FRESH MONSTER INGREDIENTS & HOMESTEAD CROPS (24)
   * ----------------------------------------------------------------------- */
  ['ing_walking_mushroom', 'ingredients_crops_monster', '立体菌褶双足走路菇', (v) => {
    // Two stubby little walking feet!
    v.cylinderY(6.8, 9, 1, 5, 1.5, 0, P.mushroomStem);
    v.cylinderY(10.2, 8, 1, 5, 1.5, 0, P.mushroomStem);
    v.ellipsoid(8.5, 6.8, 8.5, 2.6, 2.5, 2.6, P.mushroomStem);
    // White gill ring underneath plump tan mushroom cap
    v.discY(8.5, 8.5, 9, 5.2, 5.2, P.parchment);
    v.hemisphereBowl(8.5, 9, 8.5, 5.8, 4.8, 0, true, P.mushroomCap);
    v.set(7, 12, 11, P.parchment);
    v.set(10, 13, 8, P.parchment);
  }],
  ['ing_red_cap_toadstool', 'ingredients_crops_monster', '鲜红白斑伞盖森林蘑菇', (v) => {
    v.discY(8.5, 8.5, 2, 4.2, 4.2, P.mossGreen);
    v.coneY(8.5, 8.5, 2, 9, 2.4, 1.7, P.mushroomStem);
    v.discY(8.5, 8.5, 9, 5.3, 5.3, P.foamWhite);
    v.hemisphereBowl(8.5, 9, 8.5, 6.0, 5.0, 0, true, P.mushroomRed);
    v.sphere(6.5, 12, 10.5, 1.1, P.foamWhite);
    v.sphere(10.5, 12.5, 8, 1.1, P.foamWhite);
    v.sphere(8, 13.5, 7, 1.0, P.foamWhite);
  }],
  ['ing_starfall_black_truffle', 'ingredients_crops_monster', '星陨大理石纹黑松露珍菌', (v) => {
    v.ellipsoid(8, 6.5, 8.5, 4.8, 4.2, 4.5, P.truffleBlack);
    v.sphere(10.5, 8, 7, 2.6, P.truffleBlack);
    v.sphere(6, 7.5, 10, 2.4, P.soilDark);
    // Sliced cross-section showing fine white marbling veins
    v.discY(9.5, 10.5, 6, 2.4, 2.0, P.parchmentAged);
    v.set(9, 6, 11, P.truffleBlack);
    v.set(10, 10, 9, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['ing_muddy_carrot_bunch', 'ingredients_crops_monster', '带泥鲜脆甜胡萝卜缨串', (v) => {
    // Tapered orange carrots bundled together with earthy soil spots & bushy green tops
    v.line3D(4, 3, 12, 10, 10, 7, 2.0, P.carrotOrange);
    v.line3D(7, 2, 11, 12, 9, 8, 1.7, P.carrotOrange);
    v.set(4, 3, 12, P.soilDark);
    v.set(6, 5, 11, P.soilDark);
    // Lush leafy green tops
    v.line3D(10, 10, 7, 14, 15, 4, 1.2, P.leafFresh);
    v.line3D(11, 10, 7, 15, 13, 7, 1.1, P.leafBright);
    v.line3D(10, 10, 7, 11, 15, 4, 1.1, P.leafDeep);
  }],
  ['ing_golden_sun_apple', 'ingredients_crops_monster', '黄金乡流光太阳金苹果', (v) => {
    v.ellipsoid(8.5, 7.2, 8.5, 5.2, 4.9, 5.2, P.appleGold, MAT_SPECULAR_METAL);
    v.clearVoxel(8, 12, 8);
    v.line3D(8.5, 11, 8.5, 9, 14, 8, 0.65, P.oakDark);
    v.box(9, 13, 9, 12, 14, 11, P.leafBright);
    v.sphere(6.5, 9, 11.5, 1.1, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['ing_homestead_red_apple', 'ingredients_crops_monster', '向阳农庄饱满绯红甜苹果', (v) => {
    v.ellipsoid(8.5, 7.2, 8.5, 5.2, 4.9, 5.2, P.appleRed, MAT_GLOSSY_BROTH);
    v.line3D(8.5, 11, 8.5, 9, 14, 8, 0.65, P.oakDark);
    v.box(9, 13, 9, 12, 14, 11, P.leafFresh);
    v.set(6, 9, 12, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['ing_purple_grape_cluster', 'ingredients_crops_monster', '皇家庄园紫宝石葡萄串', (v) => {
    const grapes = [
      [8.5, 4, 8.5], [7, 6, 9.5], [10, 6, 8], [8.5, 6.5, 7],
      [6, 8.5, 8.5], [8.5, 8.5, 10.5], [11, 8.5, 9], [8.5, 9, 7.5],
      [7, 10.5, 9], [10, 10.5, 8.5]
    ];
    for (let i = 0; i < grapes.length; i++) {
      const [gx, gy, gz] = grapes[i];
      v.sphere(gx, gy, gz, 1.85, i % 3 === 0 ? P.grapeLight : P.grapePurple, MAT_GLOSSY_BROTH);
    }
    v.line3D(8.5, 11, 8.5, 9, 15, 8, 0.7, P.oakDark);
    v.box(6, 12, 7, 10, 13, 11, P.leafFresh);
  }],
  ['ing_golden_wheat_sheaf', 'ingredients_crops_monster', '金穗束腰饱满丰收麦捆', (v) => {
    // Flared golden wheat base, rope-cinched waist, and heavy golden grain heads at top
    v.coneY(8.5, 8.5, 2, 7, 4.6, 2.7, P.breadGolden);
    v.cylinderY(8.5, 8.5, 7, 8, 3.0, 0, P.chiliRed);
    v.coneY(8.5, 8.5, 9, 15, 2.8, 5.0, P.goldBright);
    v.line3D(6, 9, 11, 5, 15, 12, 0.8, P.appleGold);
    v.line3D(11, 9, 6, 12, 15, 5, 0.8, P.appleGold);
  }],
  ['ing_screaming_mandrake_root', 'ingredients_crops_monster', '扭曲人形分叉尖叫曼德拉根茎', (v) => {
    // Plump humanoid tuber torso, kicking root legs, flailing arms & leafy green hair tuft
    v.ellipsoid(8.5, 7.5, 8.5, 2.8, 3.5, 2.6, P.oakLight);
    v.line3D(7.5, 5, 8.5, 5.5, 2, 10, 1.15, P.oakWarm);
    v.line3D(9.5, 5, 8.5, 11.5, 2, 7.5, 1.15, P.oakWarm);
    v.line3D(6.5, 8.5, 8.5, 3.5, 10.5, 10, 0.95, P.oakWarm);
    v.line3D(10.5, 8.5, 8.5, 13.5, 10.5, 7, 0.95, P.oakWarm);
    v.set(7, 9, 11, P.soilDark);
    v.set(9, 9, 11, P.soilDark);
    v.box(8, 7, 11, 9, 8, 11, P.soilDark);
    // Leafy green crown
    v.line3D(8.5, 11, 8.5, 6, 15, 10, 1.1, P.leafFresh);
    v.line3D(8.5, 11, 8.5, 11, 15, 7, 1.1, P.leafBright);
    v.line3D(8.5, 11, 8.5, 8.5, 16, 8.5, 1.0, P.leafDeep);
  }],
  ['ing_emerald_sweet_cabbage', 'ingredients_crops_monster', '层裹翡翠清甜大卷心菜', (v) => {
    v.discY(8.5, 8.5, 3, 5.8, 5.8, P.leafDeep);
    v.sphere(8.5, 7.5, 8.5, 4.9, P.leafFresh);
    v.ellipsoid(8.5, 8.2, 8.5, 4.0, 3.8, 4.0, P.leafBright);
    v.line3D(6, 10, 11, 10, 11, 6, 0.7, P.celadon);
  }],
  ['ing_harvest_honey_pumpkin', 'ingredients_crops_monster', '八棱金秋蜜糖大南瓜', (v) => {
    v.ellipsoid(8.5, 6.8, 8.5, 5.6, 4.4, 5.6, P.pumpkinOrange);
    v.ellipsoid(8.5, 6.8, 8.5, 3.2, 4.7, 6.0, P.carrotOrange);
    v.ellipsoid(8.5, 6.8, 8.5, 6.0, 4.7, 3.2, P.carrotOrange);
    v.line3D(8.5, 11, 8.5, 10, 14, 7, 1.0, P.leafDeep);
  }],
  ['ing_crimson_tomato_cluster', 'ingredients_crops_monster', '带萼饱满鲜红藤熟番茄双果', (v) => {
    v.ellipsoid(7, 6.5, 9.2, 4.0, 3.6, 4.0, P.appleRed, MAT_GLOSSY_BROTH);
    v.ellipsoid(11.2, 5.8, 7.2, 3.2, 2.9, 3.2, P.chiliRed, MAT_GLOSSY_BROTH);
    v.box(6, 10, 8, 8, 11, 10, P.leafFresh);
    v.box(10, 8.5, 6, 12, 9.5, 8, P.leafFresh);
    v.line3D(7, 11, 9, 11, 10, 7, 0.55, P.leafDeep);
  }],
  ['ing_ravencrown_potato_sack', 'ingredients_crops_monster', '鸦冠高地粉糯马铃薯堆', (v) => {
    v.ellipsoid(7, 5.5, 9.5, 3.8, 2.8, 3.0, P.oakLight);
    v.ellipsoid(11, 5.2, 7.8, 3.3, 2.6, 2.8, P.wicker);
    v.ellipsoid(8.5, 8.5, 8.2, 3.1, 2.4, 2.5, P.parchmentAged);
    v.set(6, 7, 11, P.soilDark);
    v.set(10, 9, 9, P.soilDark);
  }],
  ['ing_windmill_garlic_onion', 'ingredients_crops_monster', '风车农庄紫洋葱与雪白蒜头', (v) => {
    v.sphere(6.8, 6.2, 9.5, 3.6, P.foamWhite);
    v.coneY(6.8, 9.5, 9, 12, 1.8, 0.5, P.parchment);
    v.sphere(11.2, 6.2, 7.5, 3.5, P.berryCrimson);
    v.coneY(11.2, 7.5, 9, 12, 1.6, 0.5, P.leafBright);
  }],
  ['ing_salamander_fire_chili', 'ingredients_crops_monster', '火蜥蜴余烬油亮赤红辣椒束', (v) => {
    v.line3D(4, 4, 12, 9, 11, 8, 1.7, P.chiliRed, MAT_GLOSSY_BROTH);
    v.line3D(8, 3, 11, 12, 11, 7, 1.6, P.flameOuter, MAT_GLOSSY_BROTH);
    v.box(9, 11, 7, 13, 13, 8, P.leafFresh);
  }],
  ['ing_dawn_strawberry_basket', 'ingredients_crops_monster', '晨曦木篮鲜红甜草莓满筐', (v) => {
    v.box(4, 2, 5, 13, 7, 12, P.wicker);
    v.sphere(6.5, 8.5, 9.5, 2.1, P.appleRed);
    v.sphere(10.5, 8.5, 9, 2.1, P.chiliRed);
    v.sphere(8.5, 9, 7, 2.1, P.appleRed);
    v.box(6, 10.5, 9, 7, 11, 10, P.leafBright);
    v.box(10, 10.5, 8, 11, 11, 9, P.leafBright);
    v.box(8, 11, 6, 9, 11.5, 7, P.leafFresh);
  }],
  ['ing_moonpetal_healing_herb', 'ingredients_crops_monster', '月瓣银蓝微光治愈药草束', (v) => {
    v.line3D(5, 3, 11, 8, 8, 9, 1.1, P.leafDeep);
    v.cylinderY(8, 9, 6, 7, 1.8, 0, P.rope);
    v.ellipsoid(7, 11, 10, 2.4, 2.8, 1.4, P.leafFresh);
    v.ellipsoid(10.5, 11, 7.5, 2.4, 2.8, 1.4, P.celadon);
    v.sphere(8.5, 13, 8.5, 1.8, P.slimeCyan, MAT_EMISSIVE_GLOW);
  }],
  ['ing_wormwood_incense_bundle', 'ingredients_crops_monster', '驱虫苦艾干花红绳熏香束', (v) => {
    v.line3D(4, 4, 12, 13, 12, 5, 2.2, P.cheeseBlue);
    v.line3D(5, 5, 11, 12, 11, 6, 1.8, P.mossGreen);
    v.cylinderY(8.5, 8.5, 7, 9, 2.4, 0, P.chiliRed);
  }],
  ['ing_wild_fragrant_rice_sack', 'ingredients_crops_monster', '敞口粗麻袋满溢雪白香稻米', (v) => {
    v.ellipsoid(8.5, 6.2, 8.5, 5.2, 4.5, 4.8, P.wicker);
    v.cylinderY(8.5, 8.5, 9, 10, 4.6, 3.4, P.oakWarm);
    v.coneY(8.5, 8.5, 9, 13, 3.8, 1.0, P.riceWhite);
  }],
  ['ing_slime_jelly_core', 'ingredients_crops_monster', '冰青半透明弹润史莱姆凝核', (v) => {
    v.ellipsoid(8.5, 7.2, 8.5, 5.4, 4.8, 5.4, P.slimeCyan, MAT_TRANSLUCENT_GLASS, 210);
    v.sphere(8.5, 7.5, 8.5, 2.3, P.sapphireBright, MAT_EMISSIVE_GLOW);
    v.sphere(6.5, 9.5, 11, 1.1, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['ing_dragon_marbled_raw_meat', 'ingredients_crops_monster', '带骨雪花纹理生鲜赤龙厚肉块', (v) => {
    v.box(4, 3, 5, 13, 9, 12, P.meatRaw);
    v.box(4, 8, 5, 13, 9, 6, P.foamWhite);
    v.line3D(6, 9, 7, 11, 9, 11, 0.6, P.meatMarbled);
    v.line3D(9, 9, 6, 12, 9, 9, 0.55, P.foamWhite);
    v.cylinderY(8.5, 9, 3, 10, 1.5, 0, P.boneIvory);
  }],
  ['ing_cockatrice_plump_poultry', 'ingredients_crops_monster', '肥嫩生鲜拔毛鸡蛇禽腿肉', (v) => {
    v.ellipsoid(9.5, 7.5, 8.5, 4.4, 3.3, 3.5, P.salmonStripe);
    v.ellipsoid(10, 8.2, 8.5, 3.4, 2.4, 2.6, P.meatMarbled);
    v.line3D(3, 8, 10, 6, 7, 9, 1.25, P.boneIvory);
    v.sphere(2.5, 8.5, 10.5, 1.4, P.boneIvory);
  }],
  ['ing_barometz_melon_pod', 'ingredients_crops_monster', '半剖巴罗梅茨植物羊甜瓜荚', (v) => {
    v.hemisphereBowl(8.5, 8.5, 8.5, 5.8, 4.8, 1.4, false, P.leafFresh);
    v.ellipsoid(8.5, 8, 8.5, 4.3, 2.6, 4.3, P.meatMarbled);
    v.set(7, 10, 9, P.goldBright);
    v.set(10, 10, 8, P.goldBright);
  }],
  ['ing_ancient_sunflower_head', 'ingredients_crops_monster', '古橡阳坡金瓣饱满向日葵盘', (v) => {
    v.line3D(8.5, 1, 8.5, 8.5, 6, 8.5, 1.1, P.leafDeep);
    v.discY(8.5, 8.5, 7, 5.8, 5.8, P.goldBright);
    v.discY(8.5, 8.5, 8, 3.6, 3.6, P.oakDark);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 5: FRESH RIVER/SEA FISH, CRUSTACEANS, EGGS & DAIRY (16)
   * ----------------------------------------------------------------------- */
  ['ing_silver_scale_bass', 'ingredients_seafood_dairy', '鲜活跃水银鳞大鲈鱼', (v) => {
    v.ellipsoid(8.5, 8, 8.5, 5.2, 2.8, 2.1, P.fishSilver, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 7, 9, 4.4, 1.8, 1.8, P.fishBelly);
    v.box(7, 10.5, 8, 10, 12, 9, P.fishBlue);
    v.box(13, 7, 8, 15, 10, 9, P.fishBlue);
    v.set(5, 8.5, 10, P.ironDark);
  }],
  ['ing_emerald_rainbow_trout', 'ingredients_seafood_dairy', '翡翠溪粉带斑点鲜虹鳟', (v) => {
    v.ellipsoid(8.5, 8, 8.5, 5.3, 2.7, 2.0, P.celadon, MAT_SPECULAR_METAL);
    v.line3D(4, 8, 10, 12, 8, 10, 0.8, P.salmonOrange);
    v.box(13, 7, 8, 15, 10, 9, P.leafDeep);
    v.set(5, 8.5, 10, P.ironDark);
  }],
  ['ing_golden_imperial_koi', 'ingredients_seafood_dairy', '流金绯红皇家大锦鲤', (v) => {
    v.ellipsoid(8, 8, 8.5, 5.0, 2.8, 2.2, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(7, 9, 9, 1.8, P.chiliRed);
    v.box(12.5, 6.5, 7.5, 15.5, 11, 9.5, P.foamWhite);
    v.set(4.5, 8.5, 10, P.ironDark);
  }],
  ['ing_abyssal_crimson_lobster', 'ingredients_seafood_dairy', '深渊赤甲巨螯大龙虾', (v) => {
    v.line3D(5, 5, 11, 12, 8, 6, 2.1, P.crabRed);
    v.ellipsoid(4.5, 9.5, 11, 2.4, 1.4, 1.6, P.crabCoral);
    v.ellipsoid(8, 10.5, 12, 2.3, 1.4, 1.6, P.crabCoral);
    v.box(12, 6, 4, 15, 8, 7, P.crabRed);
    v.line3D(4, 7, 12, 2, 12, 15, 0.45, P.gold);
  }],
  ['ing_heavy_armor_golden_crab', 'ingredients_seafood_dairy', '重甲横行黄金大膏蟹', (v) => {
    v.ellipsoid(8.5, 7, 8.5, 4.6, 2.6, 3.6, P.crabRed);
    v.discY(8.5, 8.5, 9, 3.5, 2.6, P.gold);
    // Raised twin claws & splayed crab legs
    v.sphere(4.5, 9.5, 11.5, 1.9, P.crabCoral);
    v.sphere(12.5, 9.5, 11.5, 1.9, P.crabCoral);
    v.line3D(4, 6, 8, 2, 3, 9, 0.7, P.crabRed);
    v.line3D(13, 6, 8, 15, 3, 9, 0.7, P.crabRed);
    v.line3D(5, 6, 6, 3, 3, 5, 0.7, P.crabRed);
    v.line3D(12, 6, 6, 14, 3, 5, 0.7, P.crabRed);
  }],
  ['ing_mimic_giant_crab_claw', 'ingredients_seafood_dairy', '拆解宝箱怪雪白断口巨蟹钳', (v) => {
    v.ellipsoid(8, 7.5, 8.5, 4.8, 3.0, 2.8, P.crabRed);
    v.line3D(9, 9, 8.5, 14, 13, 6, 1.5, P.crabCoral);
    v.line3D(10, 6.5, 9, 14, 9, 7, 1.15, P.crabRed);
    v.sphere(4, 6.5, 9.5, 2.0, P.foamWhite);
  }],
  ['ing_blue_estuary_prawn', 'ingredients_seafood_dairy', '河口晶莹弯尾青蓝大明虾', (v) => {
    v.line3D(5, 9, 11, 10, 10, 7, 2.0, P.slimeBlue, MAT_GLOSSY_BROTH);
    v.line3D(10, 10, 7, 12, 5, 9, 1.6, P.sapphireBlue, MAT_GLOSSY_BROTH);
    v.box(11, 3, 9, 13, 5, 11, P.crabCoral);
  }],
  ['ing_abyssal_eel_raw', 'ingredients_seafood_dairy', '盘曲深海银腹黑背鲜海鳗', (v) => {
    v.cylinderY(8.5, 8.5, 4, 7, 4.8, 2.6, P.ironDark, MAT_GLOSSY_BROTH);
    v.line3D(7, 7, 12, 12, 11, 7, 1.7, P.fishBlue, MAT_GLOSSY_BROTH);
    v.set(12, 11, 8, P.goldBright);
  }],
  ['ing_pearl_clam_shell', 'ingredients_seafood_dairy', '微张紫贝海蚌内藏莹白珍珠', (v) => {
    v.discY(8.5, 9, 4, 5.2, 4.2, P.grapePurple);
    v.line3D(5, 5, 6, 12, 11, 6, 2.6, P.grapeLight);
    v.sphere(8.5, 6.8, 9.5, 2.1, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['ing_kraken_tentacle_cut', 'ingredients_seafood_dairy', '克拉肯粗壮白吸盘章鱼足段', (v) => {
    v.line3D(5, 3, 11, 9, 10, 8, 2.6, P.berryCrimson);
    v.line3D(9, 10, 8, 13, 14, 6, 1.6, P.berryCrimson);
    v.sphere(7, 6, 11.5, 1.1, P.foamWhite);
    v.sphere(9, 9, 10.5, 1.0, P.foamWhite);
    v.sphere(11, 12, 8.5, 0.9, P.foamWhite);
  }],
  ['ing_wicker_egg_basket', 'ingredients_seafood_dairy', '柳条圆篮盛满农庄鲜鸡蛋', (v) => {
    v.cylinderY(8.5, 8.5, 2, 7, 5.2, 0, P.wicker);
    v.discY(8.5, 8.5, 7, 4.4, 4.4, P.breadGolden);
    // Overhead wicker basket handle arch
    v.line3D(4, 7, 8.5, 8.5, 14, 8.5, 0.75, P.oakWarm);
    v.line3D(8.5, 14, 8.5, 13, 7, 8.5, 0.75, P.oakWarm);
    // Plump white & brown farm eggs nestled inside
    v.ellipsoid(6.8, 8.5, 9.5, 1.6, 2.0, 1.6, P.eggWhite);
    v.ellipsoid(10.2, 8.5, 9.2, 1.6, 2.0, 1.6, P.oakLight);
    v.ellipsoid(8.5, 8.8, 7, 1.6, 2.0, 1.6, P.eggWhite);
  }],
  ['ing_ceramic_milk_jug', 'ingredients_seafood_dairy', '蓝白釉带把农庄纯鲜奶陶罐', (v) => {
    v.ellipsoid(8, 6.5, 8.5, 4.5, 4.6, 4.5, P.porcelain);
    v.cylinderY(8, 8.5, 5, 6, 4.6, 3.6, P.porcelainBlue);
    v.cylinderY(8, 8.5, 10, 13, 2.8, 1.6, P.porcelain);
    v.discY(8, 8.5, 12, 2.0, 2.0, P.foamWhite, MAT_GLOSSY_BROTH);
    v.box(12, 6, 8, 14, 11, 9, P.porcelainBlue);
  }],
  ['ing_amber_honey_jar', 'ingredients_seafood_dairy', '麻布封盖琥珀金野生蜂蜜罐', (v) => {
    v.cylinderY(8.5, 8.5, 2, 10, 4.6, 0, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 11, 4.9, 4.9, P.parchment);
    v.cylinderY(8.5, 8.5, 12, 13, 3.8, 0, P.rope);
    v.line3D(6, 4, 12, 6, 9, 12, 0.65, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['ing_aged_butter_wheel', 'ingredients_seafood_dairy', '切角金黄浓郁牧场黄油砖', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    v.box(5, 4, 6, 12, 8, 11, P.butterYellow);
    v.box(11, 4, 10, 13, 6, 12, P.butterYellow);
  }],
  ['ing_flour_linen_sack', 'ingredients_seafood_dairy', '麦穗印记系绳精磨白面粉袋', (v) => {
    v.ellipsoid(8.5, 6.8, 8.5, 5.0, 4.8, 4.4, P.linenWhite);
    v.cylinderY(8.5, 8.5, 11, 12, 2.4, 0, P.rope);
    v.coneY(8.5, 8.5, 12, 14, 1.8, 3.0, P.linenWhite);
    v.box(8, 6, 12, 9, 9, 12, P.gold);
  }],
  ['ing_spice_salt_cellar', 'ingredients_seafood_dairy', '双格橡木海盐晶与红椒香料盒', (v) => {
    v.box(3, 3, 5, 14, 7, 12, P.oakDark);
    v.box(4, 7, 6, 8, 9, 11, P.foamWhite);
    v.box(9, 7, 6, 13, 9, 11, P.chiliRed);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 6: WEAPONS ARSENAL (28)
   * ----------------------------------------------------------------------- */
  ['wpn_greatsword', 'weapons_arsenal', '鎏金护手精钢双手巨剑', (v) => {
    sculptDiagonalBladeWeapon(v, { bladeRadius: 1.55, guardCol: P.gold, gemCol: P.rubyRed });
  }],
  ['wpn_longsword', 'weapons_arsenal', '骑士十字护手制式直刃长剑', (v) => {
    sculptDiagonalBladeWeapon(v, { bladeRadius: 1.15, guardCol: P.brassBright, gemCol: P.sapphireBlue });
  }],
  ['wpn_rapier', 'weapons_arsenal', '镂空护手杯篮决斗精钢刺剑', (v) => {
    sculptDiagonalBladeWeapon(v, { bladeRadius: 0.9, guardCol: P.goldBright, basketGuard: true });
  }],
  ['wpn_scimitar', 'weapons_arsenal', '新月弧刃黄金护手大弯刀', (v) => {
    sculptDiagonalBladeWeapon(v, { bladeRadius: 1.25, curved: true, guardCol: P.gold });
  }],
  ['wpn_dagger_twin', 'weapons_arsenal', '寒光刺客短匕配暗影皮鞘', (v) => {
    v.line3D(3, 5, 12, 11, 13, 5, 1.1, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(4, 8, 10, 7, 5, 13, 0.85, P.brass);
    v.line3D(7, 3, 13, 14, 10, 7, 1.2, P.leatherDark);
    v.sphere(14, 10, 7, 1.2, P.brass, MAT_SPECULAR_METAL);
  }],
  ['wpn_katana', 'weapons_arsenal', '修长弧刃圆锷东方打刀', (v) => {
    sculptDiagonalBladeWeapon(v, { bladeRadius: 1.0, curved: true, guardCol: P.ironDark, gripCol: P.chiliRed });
  }],
  ['wpn_battleaxe', 'weapons_arsenal', '双刃新月铆钉重型战斧', (v) => {
    v.line3D(3, 2, 13, 13, 14, 4, 1.0, P.oakMid);
    v.ellipsoid(11, 11, 6, 4.2, 3.6, 1.4, P.steel, MAT_SPECULAR_METAL);
    v.ellipsoid(11, 11, 6, 4.6, 2.2, 1.1, P.steelEdge, MAT_SPECULAR_METAL);
    v.sphere(11, 11, 6, 1.5, P.brass, MAT_SPECULAR_METAL);
  }],
  ['wpn_handaxe', 'weapons_arsenal', '缠皮木柄单手投掷猎斧', (v) => {
    v.line3D(4, 2, 12, 11, 13, 6, 1.0, P.oakWarm);
    v.box(9, 9, 6, 14, 14, 9, P.steel, MAT_SPECULAR_METAL);
    v.box(13, 9, 6, 14, 14, 9, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['wpn_warhammer', 'weapons_arsenal', '方头破甲尖喙精钢战锤', (v) => {
    v.line3D(4, 2, 13, 12, 13, 5, 1.0, P.oakDark);
    v.box(8, 10, 4, 14, 14, 9, P.ironMid, MAT_SPECULAR_METAL);
    v.box(13, 10, 5, 15, 14, 8, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(8, 12, 7, 5, 14, 10, 0.9, P.steel, MAT_SPECULAR_METAL);
  }],
  ['wpn_maul', 'weapons_arsenal', '符文黑铁双手破城巨锤', (v) => {
    v.line3D(3, 2, 13, 11, 11, 6, 1.1, P.oakMid);
    v.box(7, 9, 3, 15, 15, 10, P.ironDark, MAT_SPECULAR_METAL);
    v.box(8, 10, 10, 14, 14, 10, P.brass, MAT_SPECULAR_METAL);
    v.set(11, 12, 10, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['wpn_mace_flanged', 'weapons_arsenal', '六翼凸缘圣殿破甲钉头锤', (v) => {
    v.line3D(3, 2, 13, 11, 11, 6, 1.0, P.leather);
    v.sphere(11.5, 12, 5.5, 3.3, P.steelBright, MAT_SPECULAR_METAL);
    v.box(11, 9, 2, 12, 15, 9, P.brassBright, MAT_SPECULAR_METAL);
    v.box(8, 11, 5, 15, 13, 6, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['wpn_flail', 'weapons_arsenal', '铁链垂挂重刺铁球链枷', (v) => {
    v.line3D(3, 2, 12, 7, 13, 8, 1.05, P.oakDark);
    // Hanging chain arc + spiked iron morningstar ball
    v.line3D(7, 13, 8, 11, 14, 7, 0.65, P.steel);
    v.line3D(11, 14, 7, 12, 9, 7, 0.65, P.steel);
    v.sphere(12, 6.8, 7.5, 3.0, P.ironMid, MAT_SPECULAR_METAL);
    v.set(12, 10, 7, P.steelEdge);
    v.set(15, 7, 7, P.steelEdge);
    v.set(12, 7, 11, P.steelEdge);
    v.set(12, 3, 7, P.steelEdge);
  }],
  ['wpn_halberd', 'weapons_arsenal', '枪尖宽斧背钩瑞士长柄战戟', (v) => {
    v.line3D(3, 2, 14, 14, 15, 3, 0.95, P.oakMid);
    v.box(10, 9, 5, 15, 13, 7, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(13, 14, 4, 16, 16, 2, 0.85, P.steelEdge, MAT_SPECULAR_METAL);
    v.line3D(10, 12, 6, 7, 14, 9, 0.8, P.steel);
    v.box(9, 8, 7, 11, 9, 9, P.chiliRed);
  }],
  ['wpn_spear', 'weapons_arsenal', '红缨白蜡木精钢菱尖长枪', (v) => {
    v.line3D(2, 2, 14, 12, 12, 5, 0.95, P.oakLight);
    v.sphere(11, 11, 6, 1.6, P.chiliRed);
    v.line3D(11, 11, 6, 15, 15, 2, 1.25, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['wpn_glaive', 'weapons_arsenal', '鎏金吞口偃月长柄斩马刀', (v) => {
    v.line3D(2, 2, 14, 9, 9, 8, 1.0, P.oakDark);
    v.sphere(9, 9, 8, 1.5, P.gold, MAT_SPECULAR_METAL);
    v.line3D(9, 9, 8, 15, 15, 3, 1.6, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['wpn_trident', 'weapons_arsenal', '怒涛三齿鎏金海神三叉戟', (v) => {
    v.line3D(3, 2, 14, 11, 11, 6, 0.95, P.sapphireBlue);
    v.line3D(9, 12, 8, 13, 9, 4, 0.9, P.gold, MAT_SPECULAR_METAL);
    v.line3D(11, 11, 6, 15, 15, 2, 0.9, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(9, 12, 8, 13, 16, 4, 0.8, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(13, 9, 4, 16, 13, 2, 0.8, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['wpn_quarterstaff', 'weapons_arsenal', '黄铜箍头武僧修行橡木长棍', (v) => {
    v.line3D(3, 2, 14, 14, 15, 3, 1.25, P.oakWarm);
    v.sphere(3.5, 2.5, 13.5, 1.45, P.brassBright, MAT_SPECULAR_METAL);
    v.sphere(13.5, 14.5, 3.5, 1.45, P.brassBright, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 7, 9, 1.7, 0, P.linenWhite);
  }],
  ['wpn_longbow', 'weapons_arsenal', '紫杉木满弦搭箭反曲长弓', (v) => {
    // Curved yew bow limbs + taut silver bowstring + nocked white-fletched arrow
    v.line3D(4, 13, 11, 9, 14, 6, 1.0, P.oakWarm);
    v.line3D(9, 14, 6, 13, 9, 4, 1.05, P.oakDark);
    v.line3D(13, 9, 4, 11, 3, 8, 1.0, P.oakWarm);
    v.line3D(4, 13, 11, 11, 3, 8, 0.45, P.linenWhite);
    v.line3D(6, 7, 11, 14, 13, 4, 0.65, P.oakLight);
    v.set(14, 13, 4, P.steelEdge, MAT_SPECULAR_METAL);
    v.box(5, 6, 11, 7, 8, 12, P.foamWhite);
  }],
  ['wpn_shortbow', 'weapons_arsenal', '轻捷游侠翠羽猎短弓', (v) => {
    v.line3D(5, 12, 11, 10, 12, 6, 1.0, P.oakLight);
    v.line3D(10, 12, 6, 12, 4, 8, 1.0, P.oakLight);
    v.line3D(5, 12, 11, 12, 4, 8, 0.45, P.rope);
    v.line3D(6, 7, 11, 13, 12, 5, 0.65, P.bambooLight);
    v.box(5, 6, 11, 7, 8, 12, P.leafBright);
  }],
  ['wpn_heavy_crossbow', 'weapons_arsenal', '胡桃木托精钢弓臂重型十字弩', (v) => {
    v.line3D(4, 4, 13, 13, 12, 5, 1.25, P.oakDark);
    v.line3D(7, 13, 4, 15, 7, 11, 1.1, P.steel, MAT_SPECULAR_METAL);
    v.line3D(7, 13, 4, 8, 7, 10, 0.45, P.rope);
    v.line3D(15, 7, 11, 8, 7, 10, 0.45, P.rope);
    v.line3D(8, 8, 9, 14, 13, 4, 0.65, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['wpn_hand_crossbow', 'weapons_arsenal', '黄铜机括巧匠单手轻连弩', (v) => {
    v.line3D(5, 4, 12, 12, 11, 6, 1.15, P.brass, MAT_SPECULAR_METAL);
    v.line3D(7, 12, 5, 14, 7, 10, 0.95, P.steelBright, MAT_SPECULAR_METAL);
    v.box(5, 2, 11, 7, 5, 13, P.oakDark);
  }],
  ['wpn_quiver_arrows', 'weapons_arsenal', '满插白羽精钢箭矢皮革箭袋', (v) => {
    v.line3D(5, 2, 11, 10, 10, 7, 2.5, P.leather);
    v.line3D(9, 9, 8, 13, 15, 5, 0.7, P.foamWhite);
    v.line3D(10, 9, 6, 15, 14, 4, 0.7, P.chiliRed);
    v.line3D(8, 10, 8, 11, 15, 7, 0.7, P.foamWhite);
  }],
  ['wpn_archmage_staff', 'weapons_arsenal', '盘龙古木悬浮蓝晶大法师杖', (v) => {
    v.line3D(3, 2, 14, 11, 11, 6, 1.05, P.oakDark);
    v.cylinderY(12, 5, 10, 14, 2.8, 1.6, P.gold, MAT_SPECULAR_METAL);
    v.sphere(12.5, 13, 4.5, 2.1, P.sapphireBright, MAT_EMISSIVE_GLOW);
  }],
  ['wpn_druid_living_staff', 'weapons_arsenal', '新绿藤蔓盘绕翡翠自然木杖', (v) => {
    v.line3D(3, 2, 14, 11, 11, 6, 1.1, P.oakWarm);
    v.line3D(5, 5, 12, 10, 10, 7, 0.7, P.leafFresh);
    v.ellipsoid(12.5, 13, 5, 2.5, 2.4, 2.5, P.oakWarm);
    v.sphere(12.5, 13, 5, 1.8, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['wpn_arcane_wand', 'weapons_arsenal', '镶金乌木星芒秘法短魔杖', (v) => {
    v.line3D(3, 3, 13, 12, 12, 5, 1.0, P.truffleBlack);
    v.sphere(4, 4, 12, 1.4, P.gold, MAT_SPECULAR_METAL);
    v.sphere(13.5, 13.5, 3.5, 2.1, P.amethyst, MAT_EMISSIVE_GLOW);
    v.set(15, 15, 3, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['wpn_grimoire_tome', 'weapons_arsenal', '黄铜包角符文锁扣厚重魔导书', (v) => {
    v.box(3, 3, 5, 14, 8, 13, P.berryCrimson);
    v.box(4, 4, 12, 13, 7, 13, P.parchment);
    // Brass corner brackets & glowing arcane sigil on cover
    v.box(3, 8, 5, 5, 8, 7, P.gold, MAT_SPECULAR_METAL);
    v.box(12, 8, 5, 14, 8, 7, P.gold, MAT_SPECULAR_METAL);
    v.box(3, 8, 11, 5, 8, 13, P.gold, MAT_SPECULAR_METAL);
    v.box(12, 8, 11, 14, 8, 13, P.gold, MAT_SPECULAR_METAL);
    v.discY(8.5, 9, 8, 2.2, 2.2, P.goldBright, MAT_EMISSIVE_GLOW);
    v.box(8, 2, 13, 9, 5, 14, P.gold);
  }],
  ['wpn_lute_instrument', 'weapons_arsenal', '吟游诗人梨形雕花六弦鲁特琴', (v) => {
    v.ellipsoid(7.5, 6.5, 9.5, 4.4, 3.5, 3.8, P.oakWarm);
    v.discY(7.5, 9.5, 9, 3.2, 2.8, P.cuttingBoard);
    v.sphere(7.5, 9, 9.5, 1.2, P.oakDark);
    v.line3D(9, 8, 8, 15, 14, 3, 1.15, P.oakDark);
    v.box(14, 13, 2, 16, 15, 4, P.gold);
  }],
  ['wpn_holy_censer_mace', 'weapons_arsenal', '圣殿银链镂空金香炉圣锤', (v) => {
    v.line3D(3, 3, 13, 8, 13, 8, 1.0, P.gold, MAT_SPECULAR_METAL);
    v.line3D(8, 13, 8, 12, 11, 7, 0.65, P.steelBright);
    v.ellipsoid(12, 7, 7.5, 2.9, 3.4, 2.9, P.goldBright, MAT_SPECULAR_METAL);
    v.cylinderY(12, 7.5, 7, 8, 3.1, 2.0, P.rubyRed, MAT_EMISSIVE_GLOW);
    v.addSteamWisps(12, 11, 7, 2);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 7: ARMOR, SHIELDS & ISEKAI RELICS (20)
   * ----------------------------------------------------------------------- */
  ['arm_wooden_buckler', 'armor_shields_relics', '铁箍橡木中央盾脐轻圆盾', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 5.6, 5.6, 2.0, P.ironMid, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 8.5, 9.2, 4.6, 4.6, 1.6, P.oakWarm);
    v.sphere(8.5, 8.5, 10.8, 1.9, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['arm_heraldic_iron_round_shield', 'armor_shields_relics', '金十字纹章精钢重圆盾', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 5.8, 5.8, 2.0, P.steelBright, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 8.5, 9.2, 4.8, 4.8, 1.6, P.sapphireBlue);
    v.box(8, 5, 10, 9, 12, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.box(5, 8, 10, 12, 9, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['arm_tower_kite_shield', 'armor_shields_relics', '绯红金剑圣骑士鸢形重塔盾', (v) => {
    v.box(4, 5, 7, 13, 15, 10, P.gold, MAT_SPECULAR_METAL);
    v.coneY(8.5, 8.5, 1, 5, 1.2, 4.6, P.gold, MAT_SPECULAR_METAL);
    v.box(5, 6, 8, 12, 14, 11, P.chiliRed);
    v.box(8, 5, 11, 9, 13, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.box(6, 11, 11, 11, 12, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['arm_adamantine_wok_shield', 'armor_shields_relics', `${resolveTerm('race.dwarf')}精金铁锅重盾`, (v) => {
    v.hemisphereBowl(8.5, 8.5, 7.5, 6.0, 6.0, 0, true, P.ironDark, MAT_SPECULAR_METAL);
    v.box(2, 8, 8, 3, 10, 9, P.brass, MAT_SPECULAR_METAL);
    v.box(14, 8, 8, 15, 10, 9, P.brass, MAT_SPECULAR_METAL);
    v.sphere(8.5, 10, 11, 1.6, P.ironRim, MAT_SPECULAR_METAL);
  }],
  ['arm_silver_mirror_aegis', 'armor_shields_relics', '秘银镜面反魔圣盾', (v) => {
    v.box(4, 4, 7, 13, 14, 10, P.mithrilDeep, MAT_SPECULAR_METAL);
    v.box(5, 5, 8, 12, 13, 11, P.platinum, MAT_SPECULAR_METAL);
    v.line3D(6, 6, 11, 11, 12, 11, 1.0, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['arm_plate_cuirass', 'armor_shields_relics', '鎏金胸线骑士精钢板甲胸铠', (v) => {
    // Sculpted waist, broad chest plate, and twin pauldrons
    v.box(5, 3, 6, 12, 12, 11, P.steel, MAT_SPECULAR_METAL);
    v.box(4, 7, 6, 13, 12, 11, P.steelBright, MAT_SPECULAR_METAL);
    v.sphere(3.5, 11.5, 8.5, 2.4, P.steelBright, MAT_SPECULAR_METAL);
    v.sphere(13.5, 11.5, 8.5, 2.4, P.steelBright, MAT_SPECULAR_METAL);
    v.clearBox(7, 11, 6, 10, 13, 11);
    v.box(8, 4, 11, 9, 10, 11, P.gold, MAT_SPECULAR_METAL);
  }],
  ['arm_chainmail_hauberk', 'armor_shields_relics', '细密环纹精钢锁子甲衫', (v) => {
    v.box(5, 3, 6, 12, 12, 11, P.ironRim, MAT_SPECULAR_METAL);
    v.box(3, 9, 7, 14, 12, 10, P.steel, MAT_SPECULAR_METAL);
    v.clearBox(7, 11, 6, 10, 13, 11);
    v.box(5, 5, 6, 12, 6, 11, P.leatherDark);
    v.set(8.5, 5.5, 11, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['arm_leather_brigandine', 'armor_shields_relics', '铆钉镶铁游侠熟皮胸甲', (v) => {
    v.box(5, 3, 6, 12, 12, 11, P.leather);
    v.box(3, 9, 7, 14, 12, 10, P.leatherDark);
    v.clearBox(7, 11, 6, 10, 13, 11);
    v.set(6, 9, 11, P.brassBright);
    v.set(11, 9, 11, P.brassBright);
    v.set(6, 6, 11, P.brassBright);
    v.set(11, 6, 11, P.brassBright);
  }],
  ['arm_archmage_robe', 'armor_shields_relics', '星辰金边立领大法师长袍', (v) => {
    v.coneY(8.5, 8.5, 2, 12, 5.4, 3.2, P.sapphireBlue);
    v.box(3, 9, 7, 14, 12, 10, P.sapphireBlue);
    v.box(6, 12, 6, 11, 14, 9, P.gold, MAT_SPECULAR_METAL);
    v.box(8, 2, 11, 9, 12, 12, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['arm_knight_greathelm', 'armor_shields_relics', '十字视缝红翎骑士全覆铁盔', (v) => {
    v.cylinderY(8.5, 8.5, 3, 12, 4.6, 0, P.steel, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 11, 8.5, 4.6, 2.5, 0, true, P.steelBright, MAT_SPECULAR_METAL);
    v.box(6, 8, 12, 11, 9, 13, P.ironDark);
    v.box(8, 4, 12, 9, 11, 13, P.brass, MAT_SPECULAR_METAL);
    v.line3D(8.5, 13, 8, 8.5, 16, 5, 1.3, P.chiliRed);
  }],
  ['arm_ranger_hood', 'armor_shields_relics', '森林幽影铜扣游侠兜帽', (v) => {
    v.discY(8.5, 8.5, 3, 5.4, 5.0, P.leafDeep);
    v.ellipsoid(8.5, 8.5, 8.5, 4.5, 4.8, 4.6, P.mossGreen);
    v.ellipsoid(8.5, 8, 11, 2.8, 3.2, 2.0, P.ironDark);
    v.sphere(8.5, 4, 12, 1.2, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['arm_wizard_pointed_hat', 'armor_shields_relics', '金扣星芒宽檐歪尖巫师高帽', (v) => {
    v.discY(8.5, 8.5, 3, 6.2, 6.2, P.amethyst);
    v.coneY(8.5, 8.5, 4, 12, 4.2, 1.8, P.grapePurple);
    v.cylinderY(8.5, 8.5, 4, 5, 4.4, 0, P.gold);
    v.line3D(8.5, 12, 8.5, 12, 15, 6, 1.3, P.amethyst);
  }],
  ['arm_iron_greaves_boots', 'armor_shields_relics', '包铁护胫重装骑士战靴', (v) => {
    v.box(5, 2, 5, 10, 13, 10, P.steel, MAT_SPECULAR_METAL);
    v.box(5, 2, 5, 14, 6, 10, P.steelBright, MAT_SPECULAR_METAL);
    v.box(5, 2, 5, 14, 3, 10, P.ironDark);
    v.box(5, 12, 5, 10, 13, 10, P.brass, MAT_SPECULAR_METAL);
  }],
  ['arm_traveler_leather_boots', 'armor_shields_relics', '翻口黄铜搭扣轻便旅人皮靴', (v) => {
    v.box(5, 2, 5, 10, 12, 10, P.leather);
    v.box(5, 2, 5, 14, 6, 10, P.leatherTan);
    v.box(4, 10, 4, 11, 13, 11, P.leatherDark);
    v.set(10, 8, 10, P.brassBright);
  }],
  ['arm_gauntlet_gloves', 'armor_shields_relics', '五指分节铆钉精钢护手铁手套', (v) => {
    v.coneY(8.5, 8.5, 2, 7, 4.2, 3.2, P.steel, MAT_SPECULAR_METAL);
    v.box(5, 7, 6, 12, 11, 11, P.steelBright, MAT_SPECULAR_METAL);
    for (let f = 5; f <= 11; f += 2) {
      v.box(f, 11, 7, f + 1, 14, 10, P.steel, MAT_SPECULAR_METAL);
    }
  }],
  ['arm_muffled_plush_earmuffs', 'armor_shields_relics', '防曼德拉尖叫蜜蜡厚绒隔音耳罩', (v) => {
    // Springy brass-and-leather headband arch + twin thick plush wool ear cushions
    v.line3D(4, 8, 8.5, 6, 14, 8.5, 1.0, P.leatherDark);
    v.line3D(6, 14, 8.5, 11, 14, 8.5, 1.0, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(11, 14, 8.5, 13, 8, 8.5, 1.0, P.leatherDark);
    v.ellipsoid(4, 6.5, 8.5, 2.3, 3.2, 3.0, P.woolWhite);
    v.ellipsoid(3, 6.5, 8.5, 1.4, 2.5, 2.3, P.honeyAmber);
    v.ellipsoid(13, 6.5, 8.5, 2.3, 3.2, 3.0, P.woolWhite);
    v.ellipsoid(14, 6.5, 8.5, 1.4, 2.5, 2.3, P.honeyAmber);
  }],
  ['arm_true_eye_gold_monocle', 'armor_shields_relics', '真眼鉴定垂链单片纯金圆镜', (v) => {
    // Thick embossed golden monocle ring + gleaming azure appraisal lens + hanging gold chain
    v.ellipsoid(8, 9.5, 8.5, 4.8, 4.8, 1.8, P.gold, MAT_SPECULAR_METAL);
    v.ellipsoid(8, 9.5, 8.8, 3.5, 3.5, 1.6, P.sapphireBright, MAT_TRANSLUCENT_GLASS, 225);
    v.line3D(6, 11, 10, 9, 8, 10, 0.65, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.box(12, 9, 8, 14, 10, 9, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(13, 9, 8.5, 14, 3, 11, 0.65, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(14, 3, 11, 10, 2, 12, 0.65, P.gold, MAT_SPECULAR_METAL);
  }],
  ['arm_signet_ruby_ring', 'armor_shields_relics', '多面切割红宝石黄金纹章戒', (v) => {
    v.cylinderY(8.5, 8.5, 4, 8, 4.8, 3.0, P.gold, MAT_SPECULAR_METAL);
    v.sphere(8.5, 9.5, 11.5, 2.4, P.rubyRed, MAT_EMISSIVE_GLOW);
    v.set(8, 11, 13, P.rubyBright, MAT_EMISSIVE_GLOW);
  }],
  ['arm_amulet_sun_medallion', 'armor_shields_relics', '皮绳悬挂太阳圣徽黄金护符', (v) => {
    v.line3D(5, 14, 7, 8.5, 9, 8.5, 0.7, P.leatherDark);
    v.line3D(12, 14, 7, 8.5, 9, 8.5, 0.7, P.leatherDark);
    v.ellipsoid(8.5, 6.5, 9, 4.2, 4.2, 1.6, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 6.5, 10.5, 1.8, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['arm_travel_cloak_brooch', 'armor_shields_relics', '金叶胸针绯红垂褶旅人披风', (v) => {
    v.coneY(8.5, 8.5, 2, 13, 5.6, 2.8, P.chiliRed);
    v.cylinderY(8.5, 8.5, 12, 14, 3.4, 0, P.berryCrimson);
    v.sphere(8.5, 12, 11.5, 1.5, P.goldBright, MAT_SPECULAR_METAL);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 8: DAILY, ADVENTURE & NAUTICAL TOOLS (20)
   * ----------------------------------------------------------------------- */
  ['tool_iron_pickaxe', 'tools_instruments', '双尖弧刃精钢采矿铁镐', (v) => {
    v.line3D(3, 2, 13, 12, 13, 5, 1.0, P.oakWarm);
    v.line3D(7, 14, 4, 12, 12, 6, 1.35, P.steel, MAT_SPECULAR_METAL);
    v.line3D(12, 12, 6, 15, 7, 9, 1.35, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['tool_lumber_axe', 'tools_instruments', '红木弯柄宽刃伐木大斧', (v) => {
    v.line3D(3, 2, 13, 12, 14, 5, 1.05, P.oakDark);
    v.box(9, 9, 5, 15, 14, 9, P.steel, MAT_SPECULAR_METAL);
    v.box(14, 9, 5, 15, 14, 9, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['tool_bamboo_fishing_rod', 'tools_instruments', '绕线轮青竹长鱼竿配红白浮漂', (v) => {
    v.line3D(2, 3, 14, 14, 15, 3, 0.95, P.bamboo);
    v.sphere(5, 6, 12, 1.8, P.brass, MAT_SPECULAR_METAL);
    // Fishing line + suspended red-and-white bobber float
    v.line3D(14, 15, 3, 14, 8, 5, 0.45, P.linenWhite);
    v.sphere(14, 6.5, 5.5, 2.0, P.foamWhite);
    v.hemisphereBowl(14, 6.5, 5.5, 2.1, 2.1, 0, true, P.chiliRed);
  }],
  ['tool_fishing_bobber', 'tools_instruments', '特写红白球形立式垂钓浮标', (v) => {
    v.line3D(8.5, 1, 8.5, 8.5, 16, 8.5, 0.8, P.oakLight);
    v.hemisphereBowl(8.5, 8.5, 8.5, 4.8, 4.5, 0, false, P.foamWhite);
    v.hemisphereBowl(8.5, 8.5, 8.5, 4.8, 4.5, 0, true, P.chiliRed);
    v.set(8.5, 16, 8.5, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['tool_bug_catching_net', 'tools_instruments', '竹圈纱袋田园长柄捕虫网', (v) => {
    v.line3D(3, 2, 14, 9, 9, 8, 0.95, P.bamboo);
    v.cylinderY(11.5, 6, 9, 10, 4.0, 2.9, P.oakWarm);
    v.coneY(11.5, 6, 4, 9, 1.8, 3.8, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
  }],
  ['tool_grappling_hook_rope', 'tools_instruments', '三爪精钢飞爪钩配盘绕麻绳', (v) => {
    v.cylinderY(8, 9, 2, 5, 5.2, 2.6, P.rope);
    v.line3D(8, 5, 8, 11, 14, 6, 1.0, P.steel, MAT_SPECULAR_METAL);
    v.line3D(11, 14, 6, 7, 11, 5, 0.95, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(11, 14, 6, 15, 11, 6, 0.95, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(11, 14, 6, 11, 11, 10, 0.95, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['tool_brass_spyglass', 'tools_instruments', '三节伸缩蓝晶物镜黄铜单筒望远镜', (v) => {
    v.line3D(3, 4, 13, 7, 8, 9, 1.4, P.brass, MAT_SPECULAR_METAL);
    v.line3D(7, 8, 9, 11, 11, 6, 1.9, P.leather);
    v.line3D(11, 11, 6, 14, 14, 4, 2.4, P.brassBright, MAT_SPECULAR_METAL);
    v.sphere(14, 14, 4, 1.9, P.sapphireBright, MAT_EMISSIVE_GLOW);
  }],
  ['tool_nautical_sextant', 'tools_instruments', '精密刻度弧架黄铜航海六分仪', (v) => {
    v.line3D(8.5, 14, 7, 4, 4, 11, 0.95, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 14, 7, 13, 4, 7, 0.95, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(3, 4, 12, 14, 4, 6, 1.25, P.brass, MAT_SPECULAR_METAL);
    v.line3D(8.5, 14, 7, 9, 3, 9, 0.85, P.gold, MAT_SPECULAR_METAL);
    v.line3D(5, 10, 6, 12, 10, 11, 1.1, P.ironDark, MAT_SPECULAR_METAL);
  }],
  ['tool_brass_compass', 'tools_instruments', '翻盖红北针黄铜探险指南针', (v) => {
    v.cylinderY(8.5, 9, 3, 6, 5.2, 0, P.brass, MAT_SPECULAR_METAL);
    v.discY(8.5, 9, 6, 4.1, 4.1, P.parchment);
    v.line3D(8.5, 7, 9, 11, 7, 6, 0.7, P.chiliRed);
    v.line3D(8.5, 7, 9, 6, 7, 12, 0.7, P.ironDark);
    // Hinged open brass lid at back
    v.ellipsoid(8.5, 11, 4.5, 4.6, 4.2, 1.2, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['tool_whetstone_block', 'tools_instruments', '双层粗细砂长方磨刀油石', (v) => {
    v.box(3, 3, 5, 14, 5, 12, P.oakDark);
    v.box(4, 5, 6, 13, 7, 11, P.clayTerracotta);
    v.box(4, 7, 6, 13, 9, 11, P.stoneLight);
    v.box(7, 9, 8, 10, 9, 9, P.iceCyan, MAT_GLOSSY_BROTH);
  }],
  ['tool_watering_can', 'tools_instruments', '莲蓬长嘴田园镀锌铁皮洒水壶', (v) => {
    v.cylinderY(7.5, 9, 2, 10, 4.2, 0, P.celadon, MAT_SPECULAR_METAL);
    v.line3D(10, 5, 8, 15, 11, 5, 1.0, P.steel, MAT_SPECULAR_METAL);
    v.sphere(15, 11.5, 4.5, 1.6, P.brass, MAT_SPECULAR_METAL);
    v.line3D(4, 5, 10, 4, 11, 10, 0.85, P.steel);
    v.line3D(4, 11, 10, 8, 12, 9, 0.85, P.steel);
  }],
  ['tool_blacksmith_tongs_hammer', 'tools_instruments', '锻炉铁匠火钳与方头锻锤组', (v) => {
    v.line3D(3, 3, 13, 13, 13, 5, 0.9, P.oakWarm);
    v.box(10, 11, 4, 15, 14, 8, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(4, 12, 6, 13, 3, 12, 0.85, P.ironDark, MAT_SPECULAR_METAL);
    v.line3D(5, 13, 5, 14, 4, 11, 0.85, P.ironDark, MAT_SPECULAR_METAL);
  }],
  ['tool_lockpick_piton_kit', 'tools_instruments', '奇尔查克麂皮卷包精巧开锁钩针组', (v) => {
    v.box(3, 3, 5, 14, 6, 13, P.leather);
    v.box(3, 6, 5, 6, 9, 13, P.leatherDark);
    v.line3D(7, 7, 7, 13, 7, 7, 0.55, P.steelEdge, MAT_SPECULAR_METAL);
    v.line3D(7, 7, 9, 13, 7, 9, 0.55, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(7, 7, 11, 12, 7, 11, 0.55, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['tool_torch_lit', 'tools_instruments', '缠油布烈焰跳跃冒险火把', (v) => {
    v.line3D(4, 2, 13, 10, 9, 7, 1.15, P.oakDark);
    v.sphere(10, 9.5, 7, 2.0, P.rope);
    v.ellipsoid(11.5, 12.5, 6, 2.6, 3.4, 2.6, P.flameOuter, MAT_EMISSIVE_GLOW);
    v.ellipsoid(11.5, 12.2, 6, 1.8, 2.5, 1.8, P.flameMid, MAT_EMISSIVE_GLOW);
    v.sphere(11.5, 11.5, 6.5, 1.1, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['tool_storm_oil_lantern', 'tools_instruments', '手提黄铜玻璃罩暖光防风油灯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 4, 4.2, 0, P.brass, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 5, 11, 3.8, 0, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
    v.sphere(8.5, 7.5, 8.5, 2.0, P.flameCore, MAT_EMISSIVE_GLOW);
    v.coneY(8.5, 8.5, 11, 14, 4.4, 1.6, P.brass, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 14, 16, 1.8, 0.8, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['tool_camping_tent', 'tools_instruments', '暖光敞门双坡帆布野营帐篷', (v) => {
    for (let y = 2; y <= 11; y++) {
      const half = Math.max(0.8, 6.2 - (y - 2) * 0.58);
      v.box(8.5 - half, y, 4, 8.5 + half, y, 13, y % 3 === 0 ? P.parchmentAged : P.parchment);
    }
    // Warm lit tent doorway opening in front
    v.box(7, 2, 12, 10, 7, 13, P.flameMid, MAT_EMISSIVE_GLOW);
    v.line3D(8.5, 11, 3, 8.5, 11, 14, 0.7, P.oakDark);
  }],
  ['tool_alchemy_mortar_pestle', 'tools_instruments', '花岗石捣药研钵配翠绿草药杵', (v) => {
    sculptCeramicBowl(v, P.stoneMid, P.stoneDark, P.leafFresh);
    v.line3D(8.5, 8, 8.5, 13, 14, 5, 1.35, P.stoneLight);
    v.set(7, 9, 9, P.leafBright);
  }],
  ['tool_merchant_balance_scales', 'tools_instruments', '公平商贸双金盘黄铜立柱天平', (v) => {
    v.discY(8.5, 8.5, 2, 4.2, 4.2, P.brass, MAT_SPECULAR_METAL);
    v.line3D(8.5, 3, 8.5, 8.5, 14, 8.5, 0.9, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(3, 13, 10, 14, 13, 7, 0.8, P.gold, MAT_SPECULAR_METAL);
    v.discY(4, 10, 7, 2.6, 2.6, P.goldBright, MAT_SPECULAR_METAL);
    v.discY(13, 7, 7, 2.6, 2.6, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['tool_hourglass_timer', 'tools_instruments', '双木座黄铜立柱流金沙漏', (v) => {
    v.discY(8.5, 8.5, 2, 4.8, 4.8, P.oakDark);
    v.discY(8.5, 8.5, 15, 4.8, 4.8, P.oakDark);
    v.coneY(8.5, 8.5, 3, 8, 3.6, 1.0, P.goldBright, MAT_GLOSSY_BROTH);
    v.coneY(8.5, 8.5, 9, 14, 1.0, 3.6, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
    v.line3D(5, 3, 11, 5, 14, 11, 0.65, P.brass, MAT_SPECULAR_METAL);
    v.line3D(12, 3, 6, 12, 14, 6, 0.65, P.brass, MAT_SPECULAR_METAL);
  }],
  ['tool_silver_pocketwatch', 'tools_instruments', '星野银壳机械怀表配垂挂表链', (v) => {
    v.ellipsoid(8.5, 7.5, 8.5, 5.2, 5.2, 2.0, P.steelBright, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 7.5, 9.5, 3.8, 3.8, 1.4, P.foamWhite);
    v.line3D(8.5, 7.5, 10.5, 8.5, 10, 10.5, 0.55, P.ironDark);
    v.line3D(8.5, 7.5, 10.5, 11, 7.5, 10.5, 0.55, P.chiliRed);
    v.cylinderY(8.5, 8.5, 13, 15, 1.6, 0.6, P.gold, MAT_SPECULAR_METAL);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 9: POTIONS, CONSUMABLES, COINS & 9 GUILD RANK PLAQUES (22)
   * ----------------------------------------------------------------------- */
  ['item_potion_ruby_red', 'consumables_coins_plaques', '软木塞圆腹绯红生命治愈药水瓶', (v) => {
    sculptPotionBottle(v, P.rubyRed, P.rubyBright, 4.8, 14);
  }],
  ['item_potion_sapphire_blue', 'consumables_coins_plaques', '软木塞棱腹湛蓝魔力源泉药水瓶', (v) => {
    sculptPotionBottle(v, P.sapphireBlue, P.sapphireBright, 4.6, 14);
  }],
  ['item_potion_emerald_green', 'consumables_coins_plaques', '细颈翠绿解毒活力灵药玻璃瓶', (v) => {
    sculptPotionBottle(v, P.emeraldGreen, P.emeraldBright, 4.5, 15);
  }],
  ['item_alchemist_fire_bomb', 'consumables_coins_plaques', '点燃引信缠绳炼金炽火炸弹瓶', (v) => {
    sculptPotionBottle(v, P.flameOuter, P.flameCore, 4.7, 13);
    v.line3D(8.5, 14, 8.5, 13, 16, 6, 0.65, P.rope);
    v.sphere(13, 16, 6, 1.3, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['item_linen_bandage_roll', 'consumables_coins_plaques', '红十字扣洁白亚麻急救绷带卷', (v) => {
    v.cylinderY(8, 8.5, 3, 11, 4.5, 1.5, P.linenWhite);
    v.box(9, 3, 11, 15, 7, 12, P.foamWhite);
    v.box(7, 6, 12, 9, 8, 13, P.chiliRed);
  }],
  ['item_pet_taming_jerky', 'consumables_coins_plaques', '麻绳穿挂油亮风干捕宠香肉干', (v) => {
    v.box(4, 3, 7, 8, 12, 10, P.meatSeared);
    v.box(8, 2, 8, 13, 11, 11, P.meatCrust);
    v.line3D(6, 12, 8.5, 9, 15, 9, 0.65, P.rope);
    v.line3D(11, 11, 9.5, 9, 15, 9, 0.65, P.rope);
  }],
  ['item_ornate_brass_key', 'consumables_coins_plaques', '镂空王冠柄头精密齿纹黄铜大钥匙', (v) => {
    v.cylinderY(5.5, 11.5, 8, 11, 3.3, 1.5, P.gold, MAT_SPECULAR_METAL);
    v.line3D(7, 9.5, 10, 15, 9.5, 3, 1.1, P.brassBright, MAT_SPECULAR_METAL);
    v.box(12, 6, 5, 13, 9, 6, P.goldBright, MAT_SPECULAR_METAL);
    v.box(14, 6, 3, 15, 9, 4, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['item_gold_coin_pouch', 'consumables_coins_plaques', '金绳束口满溢闪耀金币麂皮钱袋', (v) => {
    v.ellipsoid(8, 6.2, 8.5, 4.8, 4.4, 4.6, P.leatherTan);
    v.cylinderY(8, 8.5, 10, 11, 2.7, 0, P.gold, MAT_SPECULAR_METAL);
    v.coneY(8, 8.5, 11, 14, 2.0, 3.4, P.leather);
    // Spilled stack of gleaming gold coins beside pouch
    v.cylinderY(12.5, 10.5, 2, 5, 2.2, 0, P.goldBright, MAT_SPECULAR_METAL);
    v.discY(10.5, 12.5, 2, 1.8, 1.8, P.gold, MAT_SPECULAR_METAL);
  }],
  ['item_dimensional_bag', 'consumables_coins_plaques', '秘银星芒锁扣次元储物魔导腰包', (v) => {
    v.box(4, 3, 5, 13, 11, 11, P.sapphireBlue);
    v.box(3, 8, 5, 14, 12, 12, P.leatherDark);
    v.box(7, 7, 11, 10, 10, 13, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['item_wax_sealed_scroll', 'consumables_coins_plaques', '朱红火漆印章羊皮纸契约卷轴', (v) => {
    v.line3D(4, 5, 12, 13, 12, 5, 2.5, P.parchment);
    v.sphere(3.5, 4.5, 12.5, 1.5, P.oakDark);
    v.sphere(13.5, 12.5, 4.5, 1.5, P.oakDark);
    v.sphere(8.5, 8.5, 10.5, 2.1, P.chiliRed, MAT_GLOSSY_BROTH);
    v.set(8.5, 8.5, 12, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['item_hexagram_mana_core', 'consumables_coins_plaques', '悬浮六芒多面切割星辉魔核晶石', (v) => {
    v.coneY(8.5, 8.5, 8, 15, 4.6, 0.8, P.amethyst, MAT_EMISSIVE_GLOW);
    v.coneY(8.5, 8.5, 2, 8, 0.8, 4.6, P.mithril, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 8, 9, 5.2, 3.6, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['item_warmstone_fertilizer', 'consumables_coins_plaques', '嵌地热琥珀晶粒肥沃灵土肥料袋', (v) => {
    v.box(4, 2, 5, 13, 11, 12, P.wicker);
    v.discY(8.5, 8.5, 11, 4.0, 3.2, P.soilDark);
    v.set(7, 12, 9, P.flameMid, MAT_EMISSIVE_GLOW);
    v.set(10, 12, 8, P.leafBright);
  }],
  ['item_guild_plaque_f', 'consumables_coins_plaques', 'F阶黑铁冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.ironMid, P.ironRim, P.stoneLight, 0);
  }],
  ['item_guild_plaque_e', 'consumables_coins_plaques', 'E阶青铜冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.bronze, P.bronzeDark, P.brassBright, 0);
  }],
  ['item_guild_plaque_d', 'consumables_coins_plaques', 'D阶精银冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.steelBright, P.steel, P.sapphireBright, 0);
  }],
  ['item_guild_plaque_c', 'consumables_coins_plaques', 'C阶赤金冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.gold, P.goldDeep, P.rubyRed, 1);
  }],
  ['item_guild_plaque_b', 'consumables_coins_plaques', 'B阶白金冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.platinum, P.steelBright, P.emeraldBright, 1);
  }],
  ['item_guild_plaque_a', 'consumables_coins_plaques', 'A阶秘银冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.mithril, P.mithrilDeep, P.foamWhite, 1);
  }],
  ['item_guild_plaque_s', 'consumables_coins_plaques', 'S阶精金冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.adamantine, P.adamantineDeep, P.goldBright, 2);
  }],
  ['item_guild_plaque_ss', 'consumables_coins_plaques', 'SS阶山铜冒险者公会金属铭牌', (v) => {
    sculptGuildPlaque3D(v, P.orichalcum, P.goldBright, P.rubyBright, 2);
  }],
  ['item_guild_plaque_sss', 'consumables_coins_plaques', 'SSS阶星冕神话公会至尊铭牌', (v) => {
    sculptGuildPlaque3D(v, P.goldBright, P.orichalcum, P.mithril, 2);
  }],
  ['item_d20_icosahedron_die', 'consumables_coins_plaques', '绯红鎏金棱线立体二十面检定骰', (v) => {
    v.sphere(8.5, 8.5, 8.5, 5.6, P.chiliRed);
    v.box(5, 5, 5, 12, 12, 12, P.berryCrimson);
    v.line3D(5, 12, 12, 12, 12, 12, 0.55, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 5, 12, 5, 12, 12, 0.55, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 5, 12, 12, 12, 12, 0.55, P.goldBright, MAT_SPECULAR_METAL);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 10: RENTAL HOUSE FURNITURE & WORKSHOP FIXTURES (16)
   * ----------------------------------------------------------------------- */
  ['furn_oak_shop_counter', 'furniture_workshop', '包铜角账本钱匣橡木商铺柜台', (v) => {
    v.box(2, 2, 5, 15, 9, 12, P.oakMid);
    v.box(2, 9, 4, 15, 10, 13, P.oakWarm);
    v.box(4, 10, 7, 8, 11, 11, P.parchment);
    v.box(10, 10, 7, 13, 12, 10, P.brass, MAT_SPECULAR_METAL);
  }],
  ['furn_stocked_wooden_shelf', 'furniture_workshop', '三层满载药瓶面包百货实木货架', (v) => {
    v.box(3, 2, 5, 4, 15, 11, P.oakDark);
    v.box(13, 2, 5, 14, 15, 11, P.oakDark);
    v.box(3, 3, 5, 14, 4, 11, P.oakWarm);
    v.box(3, 8, 5, 14, 9, 11, P.oakWarm);
    v.box(3, 13, 5, 14, 14, 11, P.oakWarm);
    // Stocked merchandise on shelves
    v.box(5, 4, 7, 7, 7, 10, P.rubyRed, MAT_GLOSSY_BROTH);
    v.box(9, 4, 7, 12, 6, 10, P.breadGolden);
    v.box(5, 9, 7, 8, 12, 10, P.sapphireBlue, MAT_GLOSSY_BROTH);
    v.box(10, 9, 7, 12, 12, 10, P.emeraldGreen, MAT_GLOSSY_BROTH);
  }],
  ['furn_blacksmith_iron_anvil', 'furniture_workshop', '橡木桩底座单角厚重黑铁打铁砧', (v) => {
    v.cylinderY(8.5, 8.5, 1, 5, 4.6, 0, P.oakWarm);
    v.box(5, 6, 6, 12, 8, 11, P.ironDark, MAT_SPECULAR_METAL);
    v.box(4, 9, 6, 13, 12, 11, P.ironMid, MAT_SPECULAR_METAL);
    v.coneY(14, 8.5, 9, 12, 2.2, 0.8, P.ironRim, MAT_SPECULAR_METAL);
    v.box(2, 10, 7, 5, 12, 10, P.ironRim, MAT_SPECULAR_METAL);
  }],
  ['furn_cozy_wooden_bed', 'furniture_workshop', '白枕红格暖被实木单人床', (v) => {
    v.box(3, 2, 4, 4, 11, 13, P.oakDark);
    v.box(14, 2, 4, 15, 8, 13, P.oakDark);
    v.box(4, 4, 4, 14, 6, 13, P.oakWarm);
    v.box(5, 6, 5, 7, 8, 12, P.foamWhite);
    v.box(8, 6, 5, 14, 8, 12, P.chiliRed);
    v.box(8, 8, 5, 10, 8, 12, P.linenWhite);
  }],
  ['furn_dining_table_chair', 'furniture_workshop', '烛台橡木方餐桌配靠背木椅', (v) => {
    v.box(5, 2, 5, 6, 8, 6, P.oakDark);
    v.box(13, 2, 5, 14, 8, 6, P.oakDark);
    v.box(5, 2, 12, 6, 8, 13, P.oakDark);
    v.box(13, 2, 12, 14, 8, 13, P.oakDark);
    v.box(4, 8, 4, 15, 9, 14, P.oakWarm);
    // Chair tucked on left + lit candle on tabletop
    v.box(2, 2, 7, 3, 11, 11, P.oakMid);
    v.box(2, 5, 7, 5, 6, 11, P.oakLight);
    v.box(9, 10, 9, 10, 12, 10, P.linenWhite);
    v.set(9.5, 13, 9.5, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['furn_ironbound_treasure_chest', 'furniture_workshop', '拱盖金箍黄金锁扣橡木大宝箱', (v) => {
    v.box(3, 2, 5, 14, 8, 12, P.oakMid);
    v.ellipsoid(8.5, 8.5, 8.5, 5.6, 3.4, 3.8, P.oakWarm);
    v.box(3, 2, 5, 4, 11, 12, P.gold, MAT_SPECULAR_METAL);
    v.box(13, 2, 5, 14, 11, 12, P.gold, MAT_SPECULAR_METAL);
    v.box(7, 6, 12, 10, 9, 13, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['furn_for_rent_wooden_sign', 'furniture_workshop', '铁链悬挂招租木匾立柱招牌', (v) => {
    v.discY(5, 8.5, 2, 3.4, 3.4, P.mossGreen);
    v.box(4, 2, 8, 6, 15, 9, P.oakDark);
    v.box(4, 14, 8, 15, 15, 9, P.oakDark);
    v.box(7, 6, 8, 14, 12, 9, P.oakLight);
    v.box(8, 12, 8, 8, 14, 9, P.ironMid);
    v.box(13, 12, 8, 13, 14, 9, P.ironMid);
    v.box(8, 9, 9, 13, 10, 9, P.chiliRed);
  }],
  ['furn_stone_hearth_fireplace', 'furniture_workshop', '噼啪柴火拱门砌石温暖壁炉', (v) => {
    v.box(3, 2, 5, 14, 12, 11, P.stoneMid);
    v.box(6, 12, 6, 11, 16, 10, P.stoneDark);
    v.box(5, 2, 9, 12, 8, 12, P.ironDark);
    v.sphere(8.5, 4.5, 10, 2.2, P.flameMid, MAT_EMISSIVE_GLOW);
    v.set(8.5, 5.5, 11, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['furn_alchemy_distiller_table', 'furniture_workshop', '曲颈玻璃蒸馏瓶炼金实验木台', (v) => {
    v.box(3, 2, 5, 14, 7, 12, P.oakMid);
    v.sphere(6.5, 9.5, 8.5, 2.3, P.emeraldBright, MAT_EMISSIVE_GLOW);
    v.line3D(6.5, 11, 8.5, 11, 10, 8.5, 0.85, P.glassTint, MAT_TRANSLUCENT_GLASS, 210);
    v.cylinderY(11.5, 8.5, 7, 10, 1.8, 0, P.sapphireBright, MAT_GLOSSY_BROTH);
  }],
  ['furn_oak_ale_barrel', 'furniture_workshop', '铁箍木龙头酒窖横置橡木大酒桶', (v) => {
    v.box(4, 2, 6, 13, 4, 11, P.oakDark);
    v.ellipsoid(8.5, 8, 8.5, 5.5, 4.4, 4.4, P.oakWarm);
    v.cylinderY(8.5, 8.5, 4, 12, 4.4, 3.6, P.ironDark, MAT_SPECULAR_METAL);
    v.box(8, 6, 13, 9, 8, 15, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['furn_wooden_crate_cargo', 'furniture_workshop', '斜撑加固港务货运大木箱', (v) => {
    v.box(3, 2, 4, 14, 13, 13, P.oakWarm);
    v.box(4, 3, 5, 13, 12, 12, P.cuttingBoard);
    v.line3D(4, 3, 13, 13, 12, 13, 0.85, P.oakDark);
    v.line3D(13, 3, 4, 13, 12, 13, 0.85, P.oakDark);
  }],
  ['furn_bookshelf_library', 'furniture_workshop', '满排彩装古籍学院高耸藏书架', (v) => {
    v.box(3, 2, 5, 14, 15, 11, P.oakDark);
    v.box(4, 4, 7, 7, 8, 11, P.chiliRed);
    v.box(8, 4, 7, 10, 8, 11, P.sapphireBlue);
    v.box(11, 4, 7, 13, 8, 11, P.emeraldGreen);
    v.box(4, 10, 7, 8, 14, 11, P.gold);
    v.box(9, 10, 7, 13, 14, 11, P.amethyst);
  }],
  ['furn_cooking_iron_hearth', 'furniture_workshop', '红砖柴火灶台配双耳黑铁大锅', (v) => {
    v.box(3, 2, 4, 14, 8, 13, P.clayTerracotta);
    v.box(6, 2, 12, 11, 5, 13, P.flameMid, MAT_EMISSIVE_GLOW);
    v.hemisphereBowl(8.5, 10, 8.5, 4.8, 3.6, 1.2, false, P.ironDark, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 10, 3.8, 3.8, P.brothGold, MAT_GLOSSY_BROTH);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['furn_drying_meat_fish_rack', 'furniture_workshop', 'A字木架悬挂风干腊肉与银鱼干', (v) => {
    v.line3D(3, 2, 6, 3, 14, 9, 0.9, P.oakDark);
    v.line3D(3, 2, 12, 3, 14, 9, 0.9, P.oakDark);
    v.line3D(14, 2, 6, 14, 14, 9, 0.9, P.oakDark);
    v.line3D(14, 2, 12, 14, 14, 9, 0.9, P.oakDark);
    v.line3D(2, 14, 9, 15, 14, 9, 0.9, P.oakWarm);
    v.box(5, 6, 8, 7, 13, 10, P.meatSeared);
    v.box(9, 7, 8, 10, 13, 10, P.fishSilver);
    v.box(11, 6, 8, 13, 13, 10, P.meatJuicy);
  }],
  ['furn_homestead_red_barn', 'furniture_workshop', '红墙白框双坡顶向阳田园大谷仓', (v) => {
    v.box(3, 2, 4, 14, 10, 13, P.chiliRed);
    for (let y = 10; y <= 15; y++) {
      const h = Math.max(1, 6 - (y - 10));
      v.box(8.5 - h, y, 4, 8.5 + h, y, 13, P.oakDark);
    }
    v.box(6, 2, 13, 11, 8, 13, P.foamWhite);
    v.line3D(6, 2, 13, 11, 8, 13, 0.55, P.chiliRed);
  }],
  ['furn_caravan_covered_wagon', 'furniture_workshop', '拱形白帆布篷四轮远行商队马车', (v) => {
    v.cylinderY(5, 12, 3, 4, 2.2, 0, P.oakDark);
    v.cylinderY(12, 12, 3, 4, 2.2, 0, P.oakDark);
    v.box(3, 4, 5, 14, 7, 12, P.oakWarm);
    v.ellipsoid(8.5, 9.5, 8.5, 5.4, 4.2, 3.6, P.linenWhite);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 11: SAILING SHIPS & HARBOR NAUTICAL GEAR (10)
   * ----------------------------------------------------------------------- */
  ['ship_lateen_sloop', 'ships_nautical', '劈波单桅三角白帆轻快单桅船', (v) => {
    sculptShipWaterAndHull(v, P.oakWarm, P.oakLight);
    v.line3D(8, 6, 8.5, 8, 16, 8.5, 0.8, P.oakDark);
    for (let y = 7; y <= 15; y++) {
      const span = Math.max(1, Math.round((16 - y) * 0.8));
      v.box(8, y, 8, 8 + span, y, 9, P.foamWhite);
    }
  }],
  ['ship_brigantine_galleon', 'ships_nautical', '双桅鼓风横帆船尾楼武装大帆船', (v) => {
    sculptShipWaterAndHull(v, P.oakDark, P.gold);
    v.box(12, 6, 6, 15, 9, 11, P.oakMid);
    // Twin masts + billowing white square sails + red pennant
    v.box(6, 8, 6, 7, 14, 11, P.foamWhite);
    v.box(10, 8, 6, 11, 15, 11, P.linenWhite);
    v.box(10, 15, 8, 13, 16, 9, P.chiliRed);
  }],
  ['ship_steam_paddlewheeler', 'ships_nautical', '黑烟囱赤红侧明轮蒸汽明轮船', (v) => {
    sculptShipWaterAndHull(v, P.ironMid, P.brass);
    v.box(5, 7, 7, 12, 10, 10, P.linenWhite);
    // Tall black iron smokestack puffing steam + crimson side paddlewheel!
    v.cylinderY(8.5, 8.5, 10, 15, 1.5, 0, P.ironDark, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 5.5, 12, 2.8, 2.8, 1.2, P.chiliRed);
    v.addSteamWisps(9, 15, 8, 2);
  }],
  ['ship_river_rowboat', 'ships_nautical', '双木桨溪流轻便渡河小木船', (v) => {
    sculptShipWaterAndHull(v, P.oakWarm, P.cuttingBoard);
    v.line3D(6, 6, 11, 4, 2, 15, 0.7, P.oakLight);
    v.line3D(10, 6, 6, 12, 2, 2, 0.7, P.oakLight);
  }],
  ['ship_drakkar_longship', 'ships_nautical', '龙头船首红白条纹帆盾舷维京长船', (v) => {
    sculptShipWaterAndHull(v, P.oakDark, P.oakWarm);
    v.line3D(3, 6, 8.5, 2, 12, 8.5, 1.1, P.oakWarm);
    v.box(6, 8, 6, 11, 14, 11, P.chiliRed);
    v.box(8, 8, 6, 9, 14, 11, P.foamWhite);
    v.sphere(6, 5, 12, 1.2, P.gold);
    v.sphere(10, 5, 12, 1.2, P.steelBright);
  }],
  ['ship_iron_anchor', 'ships_nautical', '缠麻绳顶环厚重黑铁海军大船锚', (v) => {
    v.cylinderY(8.5, 8.5, 13, 16, 2.2, 1.0, P.ironRim, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 13, 9, P.ironMid, MAT_SPECULAR_METAL);
    v.box(5, 11, 8, 12, 12, 9, P.oakWarm);
    v.line3D(8.5, 3, 8.5, 3, 7, 8.5, 1.3, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(8.5, 3, 8.5, 14, 7, 8.5, 1.3, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(7, 7, 9, 10, 10, 9, 0.85, P.rope);
  }],
  ['ship_wooden_helm_wheel', 'ships_nautical', '八辐握柄黄铜轮毂橡木大船舵', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 5.4, 5.4, 1.6, P.oakWarm);
    v.ellipsoid(8.5, 8.5, 8.5, 3.4, 3.4, 1.8, P.ironDark);
    // Clear hollow ring + 8 radiating helm spokes & handles
    v.clearBox(6, 6, 7, 11, 11, 10);
    v.line3D(2, 8.5, 8.5, 15, 8.5, 8.5, 0.85, P.oakDark);
    v.line3D(8.5, 2, 8.5, 8.5, 15, 8.5, 0.85, P.oakDark);
    v.line3D(4, 4, 8.5, 13, 13, 8.5, 0.85, P.oakDark);
    v.line3D(4, 13, 8.5, 13, 4, 8.5, 0.85, P.oakDark);
    v.sphere(8.5, 8.5, 9, 1.9, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['ship_harbor_lighthouse', 'ships_nautical', '红白条纹礁石底座暖光海岸灯塔', (v) => {
    v.discY(8.5, 8.5, 2, 5.6, 5.6, P.stoneDark);
    v.coneY(8.5, 8.5, 3, 6, 4.2, 3.6, P.chiliRed);
    v.coneY(8.5, 8.5, 7, 10, 3.5, 2.9, P.foamWhite);
    v.coneY(8.5, 8.5, 11, 13, 2.8, 2.5, P.chiliRed);
    v.cylinderY(8.5, 8.5, 13, 15, 2.6, 0, P.flameCore, MAT_EMISSIVE_GLOW);
    v.coneY(8.5, 8.5, 15, 17, 3.0, 0.6, P.ironDark);
  }],
  ['ship_cannon_broadside', 'ships_nautical', '木轮炮架黄铜舰载重火炮配炮弹', (v) => {
    v.box(4, 2, 6, 11, 6, 11, P.oakDark);
    v.line3D(4, 7, 8.5, 15, 10, 8.5, 2.3, P.ironDark, MAT_SPECULAR_METAL);
    v.sphere(3.5, 7, 8.5, 1.5, P.brass, MAT_SPECULAR_METAL);
    v.sphere(13, 3, 12, 1.6, P.ironMid, MAT_SPECULAR_METAL);
  }],
  ['ship_cargo_bale_net', 'ships_nautical', '麻绳吊网捆扎远洋贸易货包', (v) => {
    v.box(4, 2, 5, 13, 10, 12, P.wicker);
    v.line3D(4, 2, 8.5, 8.5, 15, 8.5, 0.75, P.rope);
    v.line3D(13, 2, 8.5, 8.5, 15, 8.5, 0.75, P.rope);
    v.sphere(8.5, 15, 8.5, 1.4, P.ironMid, MAT_SPECULAR_METAL);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 12: PETS, MOUNTS & HUD TACTICAL / TOP-BAR SIGILS (38)
   * ----------------------------------------------------------------------- */
  ['pet_hound_dog', 'pets_and_hud_sigils', '铜铃红项圈垂耳忠诚棕猎犬', (v) => {
    v.ellipsoid(8.5, 5.5, 8, 4.0, 3.5, 4.2, P.furHound);
    v.cylinderY(8.5, 9, 8, 9, 3.2, 0, P.chiliRed);
    v.set(8.5, 8, 12.5, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 11, 9, 3.5, P.furHound);
    v.box(7, 9.5, 11, 10, 11.5, 14, P.oakLight);
    v.set(8.5, 11.5, 14, P.ironDark);
    // Floppy hound ears
    v.box(4, 8, 8, 5, 13, 10, P.oakDark);
    v.box(12, 8, 8, 13, 13, 10, P.oakDark);
    v.set(7, 12, 12, P.ironDark);
    v.set(10, 12, 12, P.ironDark);
  }],
  ['pet_tabby_cat', 'pets_and_hud_sigils', '竖耳粉鼻卷尾灵动橘白虎斑猫', (v) => {
    v.ellipsoid(8.5, 5.5, 8, 3.8, 3.5, 3.8, P.furTabby);
    v.box(7, 4, 11, 10, 7, 12, P.foamWhite);
    v.sphere(8.5, 10.5, 9, 3.4, P.furTabby);
    // Pointed cat ears & curled striped tail
    v.coneY(6, 9, 13, 16, 1.6, 0.4, P.furTabby);
    v.coneY(11, 9, 13, 16, 1.6, 0.4, P.furTabby);
    v.set(7, 11, 12, P.emeraldGreen, MAT_EMISSIVE_GLOW);
    v.set(10, 11, 12, P.emeraldGreen, MAT_EMISSIVE_GLOW);
    v.set(8.5, 10, 12.5, P.meatMarbled);
    v.line3D(11, 4, 6, 14, 10, 7, 1.0, P.furTabby);
  }],
  ['pet_crimson_fox', 'pets_and_hud_sigils', '尖耳雪白胸毛蓬松白尾尖赤狐', (v) => {
    v.ellipsoid(8, 5.5, 8.5, 3.6, 3.4, 3.6, P.furFox);
    v.box(6.5, 4, 11, 9.5, 8, 12, P.foamWhite);
    v.sphere(8, 10.5, 9.5, 3.2, P.furFox);
    v.coneY(5.5, 9.5, 13, 16, 1.6, 0.4, P.ironDark);
    v.coneY(10.5, 9.5, 13, 16, 1.6, 0.4, P.ironDark);
    // Big fluffy white-tipped fox tail
    v.ellipsoid(12.5, 6.5, 7, 2.4, 3.6, 2.2, P.furFox);
    v.sphere(13, 9.5, 7, 1.9, P.foamWhite);
  }],
  ['pet_hunting_falcon', 'pets_and_hud_sigils', '金喙展翼栖木锐目猎隼', (v) => {
    v.line3D(3, 3, 9, 14, 3, 8, 1.1, P.oakDark);
    v.ellipsoid(8.5, 8, 8.5, 3.2, 4.4, 3.0, P.featherBrown);
    v.ellipsoid(8.5, 7.5, 10.5, 2.2, 3.0, 1.4, P.parchment);
    v.sphere(8.5, 12.8, 9, 2.3, P.foamWhite);
    v.box(8, 12, 11, 9, 13, 13, P.goldBright);
    v.box(4, 6, 7, 6, 11, 9, P.oakDark);
    v.box(11, 6, 7, 13, 11, 9, P.oakDark);
  }],
  ['pet_moss_rock_turtle', 'pets_and_hud_sigils', '六角青苔厚岩壳探头小岩龟', (v) => {
    v.hemisphereBowl(8.5, 5, 8, 5.4, 4.8, 0, true, P.shellTurtle);
    v.discY(8.5, 8, 9, 3.2, 3.2, P.mossGreen);
    // Cute turtle head & four stubby legs
    v.sphere(8.5, 6, 13.5, 2.1, P.leafFresh);
    v.box(4, 3, 10, 6, 5, 12, P.leafDeep);
    v.box(11, 3, 10, 13, 5, 12, P.leafDeep);
    v.box(4, 3, 5, 6, 5, 7, P.leafDeep);
    v.box(11, 3, 5, 13, 5, 7, P.leafDeep);
  }],
  ['pet_river_otter', 'pets_and_hud_sigils', '白须圆脸怀抱小银鱼憨态水獭', (v) => {
    v.ellipsoid(8.5, 6.5, 8.5, 3.8, 4.5, 3.6, P.furOtter);
    v.sphere(8.5, 12, 9, 3.1, P.furOtter);
    v.box(7, 11, 11, 10, 12.5, 12, P.parchment);
    // Holding a shiny silver fish across its belly!
    v.line3D(5, 7, 12, 12, 8, 12, 1.3, P.fishSilver, MAT_SPECULAR_METAL);
  }],
  ['pet_royal_griffon', 'pets_and_hud_sigils', '金喙雪冠展翼皇家狮鹫坐骑徽像', (v) => {
    v.ellipsoid(8.5, 7, 8, 3.8, 4.2, 4.0, P.oakWarm);
    v.sphere(8.5, 12, 9.5, 3.2, P.foamWhite);
    v.box(8, 11, 12, 9, 13, 14, P.goldBright);
    v.line3D(4, 8, 7, 2, 14, 6, 1.4, P.foamWhite);
    v.line3D(13, 8, 7, 15, 14, 6, 1.4, P.foamWhite);
  }],
  ['pet_armored_warhorse', 'pets_and_hud_sigils', '鎏金面甲绯红鬃毛重装战马首', (v) => {
    v.box(6, 2, 6, 11, 10, 10, P.oakWarm);
    v.box(6, 9, 7, 11, 13, 14, P.steelBright, MAT_SPECULAR_METAL);
    v.box(8, 10, 14, 9, 13, 15, P.gold, MAT_SPECULAR_METAL);
    v.box(8, 5, 5, 9, 15, 7, P.chiliRed);
  }],
  ['pet_crimson_wyvern', 'pets_and_hud_sigils', '双金角琥珀竖瞳深渊赤鳞飞龙首', (v) => {
    v.box(5, 3, 6, 12, 10, 11, P.chiliRed);
    v.box(6, 8, 9, 11, 12, 15, P.crabRed);
    v.line3D(6, 12, 8, 4, 16, 5, 1.0, P.goldBright);
    v.line3D(11, 12, 8, 13, 16, 5, 1.0, P.goldBright);
    v.set(6, 11, 12, P.flameCore, MAT_EMISSIVE_GLOW);
    v.set(11, 11, 12, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['pet_golden_chocobo', 'pets_and_hud_sigils', '金羽冠橙扁喙疾风陆行大鸟', (v) => {
    v.ellipsoid(8.5, 5.5, 8, 4.0, 3.5, 4.2, P.goldBright);
    v.sphere(8.5, 11.5, 9.5, 3.3, P.goldBright);
    v.box(7, 10.5, 12, 10, 12, 15, P.pumpkinOrange);
    v.line3D(8.5, 14, 9, 8.5, 16, 6, 1.2, P.gold);
  }],
  ['pet_dairy_cow', 'pets_and_hud_sigils', '黑白花纹粉鼻铜铃牧场奶牛', (v) => {
    v.ellipsoid(8.5, 6, 8, 4.4, 3.6, 4.2, P.foamWhite);
    v.sphere(6.5, 7, 9, 2.1, P.ironDark);
    v.sphere(8.5, 10.5, 10, 3.3, P.foamWhite);
    v.box(6.5, 9, 12, 10.5, 11, 14, P.meatMarbled);
    v.set(6, 13.5, 10, P.oakLight);
    v.set(11, 13.5, 10, P.oakLight);
  }],
  ['pet_fluffy_sheep', 'pets_and_hud_sigils', '蓬松云朵白毛弯角黑脸小绵羊', (v) => {
    v.ellipsoid(8.5, 7.5, 8.5, 5.2, 4.4, 4.8, P.woolWhite);
    v.sphere(8.5, 9.5, 12.5, 2.5, P.ironDark);
    v.sphere(6, 10.5, 12, 1.4, P.oakWarm);
    v.sphere(11, 10.5, 12, 1.4, P.oakWarm);
  }],

  /* ---- 26 HUD Top-Bar & Tactical Quickbar Action Sigils ---- */
  ['hud_attack_crossed_swords', 'pets_and_hud_sigils', '双剑交叉寒光近战攻击徽记', (v) => {
    sculptTacticalPedestal(v, P.brass, P.chiliRed);
    v.line3D(4, 4, 12, 13, 15, 5, 1.15, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(13, 4, 12, 4, 15, 5, 1.15, P.steelEdge, MAT_SPECULAR_METAL);
    v.sphere(8.5, 9.5, 8.5, 1.6, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['hud_defend_aegis_shield', 'pets_and_hud_sigils', '黄金狮徽坚盾格挡防御徽记', (v) => {
    v.box(4, 4, 7, 13, 15, 10, P.gold, MAT_SPECULAR_METAL);
    v.coneY(8.5, 8.5, 2, 5, 1.4, 4.6, P.gold, MAT_SPECULAR_METAL);
    v.box(5, 5, 8, 12, 14, 11, P.sapphireBlue);
    v.sphere(8.5, 9.5, 11, 2.0, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['hud_spell_arcane_burst', 'pets_and_hud_sigils', '环轨星芒秘法晶核施法徽记', (v) => {
    v.sphere(8.5, 8.5, 8.5, 3.4, P.amethyst, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 8, 9, 5.8, 4.5, P.mithril, MAT_EMISSIVE_GLOW);
    v.box(8, 3, 8, 9, 14, 9, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['hud_spell_fireball', 'pets_and_hud_sigils', '翻腾炽焰核心火球术徽记', (v) => {
    v.sphere(8.5, 7.8, 8.5, 5.0, P.flameOuter, MAT_EMISSIVE_GLOW);
    v.sphere(8.5, 8.8, 9, 3.6, P.flameMid, MAT_EMISSIVE_GLOW);
    v.coneY(8.5, 8.5, 11, 16, 3.2, 0.8, P.flameOuter, MAT_EMISSIVE_GLOW);
    v.sphere(8.5, 8.2, 10.5, 2.0, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['hud_spell_lightning', 'pets_and_hud_sigils', '锯齿金蓝雷霆霹雳法术徽记', (v) => {
    sculptTacticalPedestal(v, P.sapphireBlue, P.ironDark);
    v.line3D(11, 16, 6, 6, 10, 9, 1.45, P.lightningGold, MAT_EMISSIVE_GLOW);
    v.line3D(6, 10, 9, 11, 10, 8, 1.35, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.line3D(11, 10, 8, 6, 3, 11, 1.45, P.lightningGold, MAT_EMISSIVE_GLOW);
  }],
  ['hud_spell_ice_crystal', 'pets_and_hud_sigils', '六棱极寒冰晶尖簇霜冻徽记', (v) => {
    v.coneY(8.5, 8.5, 2, 16, 3.2, 0.7, P.iceCyan, MAT_EMISSIVE_GLOW);
    v.line3D(4, 4, 11, 8, 12, 9, 1.4, P.mithril, MAT_EMISSIVE_GLOW);
    v.line3D(13, 4, 6, 9, 12, 8, 1.4, P.sapphireBright, MAT_EMISSIVE_GLOW);
  }],
  ['hud_spell_healing_lotus', 'pets_and_hud_sigils', '翡翠圣光绽放莲华治愈徽记', (v) => {
    v.discY(8.5, 8.5, 3, 5.5, 5.5, P.emeraldGreen);
    v.hemisphereBowl(8.5, 4, 8.5, 4.8, 4.5, 1.4, true, P.emeraldBright, MAT_EMISSIVE_GLOW);
    v.sphere(8.5, 7.5, 8.5, 2.2, P.goldBright, MAT_EMISSIVE_GLOW);
    v.box(8, 10, 8, 9, 15, 9, P.goldBright, MAT_EMISSIVE_GLOW);
    v.box(6, 12, 8, 11, 13, 9, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['hud_spell_nature_vines', 'pets_and_hud_sigils', '翠绿荆棘藤蔓自然缠绕徽记', (v) => {
    sculptTacticalPedestal(v, P.oakWarm, P.soilDark);
    v.line3D(5, 3, 10, 7, 14, 8, 1.25, P.leafFresh);
    v.line3D(12, 3, 7, 10, 14, 9, 1.25, P.leafBright);
    v.line3D(5, 9, 10, 12, 9, 7, 1.1, P.leafDeep);
  }],
  ['hud_spell_divine_smite', 'pets_and_hud_sigils', '圣洁金翼光剑至圣斩徽记', (v) => {
    v.line3D(8.5, 2, 8.5, 8.5, 16, 8.5, 1.25, P.goldBright, MAT_EMISSIVE_GLOW);
    v.box(4, 9, 8, 13, 12, 9, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.box(3, 11, 8, 5, 14, 9, P.gold, MAT_SPECULAR_METAL);
    v.box(12, 11, 8, 14, 14, 9, P.gold, MAT_SPECULAR_METAL);
  }],
  ['hud_spell_necromancy_skull', 'pets_and_hud_sigils', '幽绿魂火立体白骨颅死灵徽记', (v) => {
    v.sphere(8.5, 9.5, 8.5, 4.6, P.boneIvory);
    v.box(6, 4, 9, 11, 7, 12, P.parchment);
    v.set(7, 9, 13, P.emeraldBright, MAT_EMISSIVE_GLOW);
    v.set(10, 9, 13, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['hud_campfire_rest', 'pets_and_hud_sigils', '围石交叉柴火跃动营火调息徽记', (v) => {
    v.cylinderY(8.5, 8.5, 2, 3, 5.8, 3.8, P.stoneMid);
    v.line3D(4, 3, 11, 13, 5, 6, 1.0, P.oakDark);
    v.line3D(5, 5, 6, 12, 3, 11, 1.0, P.oakWarm);
    v.coneY(8.5, 8.5, 4, 14, 3.8, 0.8, P.flameOuter, MAT_EMISSIVE_GLOW);
    v.coneY(8.5, 8.5, 5, 12, 2.5, 0.6, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['hud_labyrinth_stone_gate', 'pets_and_hud_sigils', '幽蓝符文下沉石阶地下迷宫拱门', (v) => {
    v.box(3, 2, 5, 14, 4, 13, P.stoneDark);
    v.box(3, 4, 6, 6, 14, 11, P.stoneMid);
    v.box(11, 4, 6, 14, 14, 11, P.stoneMid);
    v.box(4, 13, 6, 13, 15, 11, P.stoneLight);
    v.box(6, 4, 8, 11, 13, 10, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['hud_world_map_scroll', 'pets_and_hud_sigils', '山河沙盘小红旗大陆舆图卷轴', (v) => {
    v.box(3, 3, 4, 14, 5, 13, P.parchment);
    v.cylinderY(3, 8.5, 3, 6, 1.4, 0, P.parchmentAged);
    v.cylinderY(14, 8.5, 3, 6, 1.4, 0, P.parchmentAged);
    v.coneY(7, 8, 5, 9, 2.6, 0.8, P.leafFresh);
    v.line3D(11, 5, 9, 11, 12, 9, 0.55, P.oakDark);
    v.box(11, 10, 9, 14, 12, 9, P.chiliRed);
  }],
  ['hud_backpack_knapsack', 'pets_and_hud_sigils', '满载睡袋黄铜扣旅人皮革行囊', (v) => {
    v.box(4, 2, 5, 13, 11, 11, P.leather);
    v.box(4, 8, 5, 13, 12, 12, P.leatherTan);
    v.line3D(4, 13, 8.5, 13, 13, 8.5, 1.6, P.chiliRed);
    v.box(6, 5, 11, 7, 10, 12, P.brassBright, MAT_SPECULAR_METAL);
    v.box(10, 5, 11, 11, 10, 12, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['hud_chronicle_codex', 'pets_and_hud_sigils', '三曜星盘镶金编年史手札厚典', (v) => {
    v.box(4, 2, 5, 13, 14, 11, P.oakDark);
    v.box(5, 3, 10, 13, 13, 11, P.parchment);
    v.box(4, 2, 5, 12, 14, 10, P.sapphireBlue);
    v.cylinderY(8, 8, 7, 11, 2.8, 1.4, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['hud_seasons_sun_wheel', 'pets_and_hud_sigils', '四时日月交辉黄铜天象罗盘轮', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 5.6, 5.6, 1.6, P.gold, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 8.5, 9, 4.0, 4.0, 0, true, P.flameMid, MAT_EMISSIVE_GLOW);
    v.hemisphereBowl(8.5, 8.5, 9, 4.0, 4.0, 0, false, P.sapphireBlue);
  }],
  ['hud_party_banner', 'pets_and_hud_sigils', '金狮纹章绯红迎风佣兵团战旗', (v) => {
    v.line3D(4, 1, 8.5, 4, 16, 8.5, 0.9, P.gold, MAT_SPECULAR_METAL);
    v.box(5, 6, 8, 14, 15, 9, P.chiliRed);
    v.box(7, 9, 9, 12, 12, 9, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['hud_gear_settings', 'pets_and_hud_sigils', '精密咬合八齿黄铜机括设置齿轮', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 5.6, 5.6, 2.0, P.brass, MAT_SPECULAR_METAL);
    v.box(7, 2, 7, 10, 15, 10, P.brassBright, MAT_SPECULAR_METAL);
    v.box(2, 7, 7, 15, 10, 10, P.brassBright, MAT_SPECULAR_METAL);
    v.clearBox(7, 7, 6, 10, 10, 11);
  }],
  ['hud_save_wax_tablet', 'pets_and_hud_sigils', '金印铭刻存档石板配白羽鹅毛笔', (v) => {
    v.box(3, 2, 6, 12, 13, 10, P.stoneDark);
    v.box(4, 3, 10, 11, 12, 10, P.gold, MAT_SPECULAR_METAL);
    v.line3D(9, 4, 12, 15, 15, 5, 1.1, P.foamWhite);
  }],
  ['hud_crown_sovereign', 'pets_and_hud_sigils', '镶三色宝钻立体烬冠王者金冠', (v) => {
    v.cylinderY(8.5, 8.5, 3, 8, 5.4, 3.8, P.gold, MAT_SPECULAR_METAL);
    v.coneY(5, 12, 8, 13, 1.5, 0.5, P.goldBright, MAT_SPECULAR_METAL);
    v.coneY(8.5, 13, 8, 14, 1.6, 0.5, P.goldBright, MAT_SPECULAR_METAL);
    v.coneY(12, 12, 8, 13, 1.5, 0.5, P.goldBright, MAT_SPECULAR_METAL);
    v.coneY(8.5, 4, 8, 13, 1.5, 0.5, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 6, 13.5, 1.3, P.rubyRed, MAT_EMISSIVE_GLOW);
  }],
  ['hud_eye_perception', 'pets_and_hud_sigils', '洞察万物黄金棱框碧玉瞳徽记', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 6.0, 3.6, 2.0, P.gold, MAT_SPECULAR_METAL);
    v.sphere(8.5, 8.5, 9.5, 2.6, P.foamWhite);
    v.sphere(8.5, 8.5, 10.5, 1.5, P.emeraldGreen, MAT_EMISSIVE_GLOW);
  }],
  ['hud_boot_sprint_dash', 'pets_and_hud_sigils', '银翼生风疾行冲刺战靴徽记', (v) => {
    v.box(4, 2, 6, 9, 11, 10, P.leatherTan);
    v.box(4, 2, 6, 13, 6, 10, P.leather);
    v.line3D(4, 9, 8, 2, 14, 5, 1.2, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.line3D(5, 10, 10, 2, 15, 9, 1.2, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['hud_gauntlet_shove', 'pets_and_hud_sigils', '震波重击精钢铁拳推撞徽记', (v) => {
    v.box(4, 5, 6, 12, 12, 11, P.steelBright, MAT_SPECULAR_METAL);
    v.box(3, 5, 7, 5, 9, 10, P.brass, MAT_SPECULAR_METAL);
    v.discY(13, 8.5, 8, 2.2, 4.2, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['hud_stealth_cloak_shadow', 'pets_and_hud_sigils', '暗影兜帽寒刃潜行伏击徽记', (v) => {
    v.coneY(8.5, 8.5, 2, 14, 5.4, 1.8, P.ironDark);
    v.line3D(4, 4, 13, 14, 12, 6, 1.0, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['hud_boss_throne_doors', 'pets_and_hud_sigils', '鎏金浮雕双扇首领王座厅巨门', (v) => {
    v.box(3, 2, 6, 14, 15, 10, P.ironDark, MAT_SPECULAR_METAL);
    v.box(4, 3, 10, 8, 14, 11, P.bronze);
    v.box(9, 3, 10, 13, 14, 11, P.bronze);
    v.sphere(7, 8, 11.5, 1.1, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(10, 8, 11.5, 1.1, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['hud_astrolabe_deduction', 'pets_and_hud_sigils', '三环交错旋转黄铜星象推演仪', (v) => {
    v.discY(8.5, 8.5, 2, 4.2, 4.2, P.brass, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 3, 5, 1.4, 0, P.brass);
    v.ellipsoid(8.5, 10, 8.5, 5.2, 5.2, 1.5, P.gold, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 9, 11, 5.2, 3.8, P.brassBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 10, 8.5, 1.8, P.sapphireBright, MAT_EMISSIVE_GLOW);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 13: V19 24 TABLEWARE VESSELS, 42 GOURMET DISHES & 32 BEVERAGES (98)
   * ----------------------------------------------------------------------- */
  ['vessel_blue_white_soup_bowl', 'tableware_dishes_beverages_v19', '青花瓷高足宽口大汤碗', (v) => {
    v.cylinderY(8.5, 8.5, 2, 3, 3.4, 0, P.porcelainBlue);
    v.hemisphereBowl(8.5, 9, 8.5, 6.4, 5.8, 1.3, false, P.porcelain);
    v.cylinderY(8.5, 8.5, 8, 9, 6.3, 5.0, P.porcelainBlue);
    v.cylinderY(8.5, 8.5, 5, 6, 5.4, 4.0, P.porcelainBlue);
  }],
  ['vessel_walnut_charcuterie_board', 'tableware_dishes_beverages_v19', '胡桃木铜铆把手长方冷切托盘', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 4);
    v.box(2, 4, 7, 3, 6, 10, P.brass, MAT_SPECULAR_METAL);
    v.box(14, 4, 7, 15, 6, 10, P.brass, MAT_SPECULAR_METAL);
    v.discY(6, 8, 5, 1.8, 1.8, P.porcelain);
  }],
  ['vessel_cast_iron_sizzle_skillet', 'tableware_dishes_beverages_v19', '黑铸铁双耳牛排铁盘配木垫板', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakMid, 3);
    v.discY(8.5, 8.5, 4, 5.4, 4.4, P.ironDark, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 5, 6, 5.5, 4.3, P.ironRim, MAT_SPECULAR_METAL);
    v.box(2, 5, 8, 3, 6, 9, P.ironMid, MAT_SPECULAR_METAL);
    v.box(14, 5, 8, 15, 6, 9, P.ironMid, MAT_SPECULAR_METAL);
  }],
  ['vessel_copper_charcoal_hotpot', 'tableware_dishes_beverages_v19', '紫铜中空烟囱炭火涮火锅', (v) => {
    v.cylinderY(8.5, 8.5, 2, 4, 3.8, 0, P.bronzeDark, MAT_SPECULAR_METAL);
    v.set(8, 3, 12, P.flameCore, MAT_EMISSIVE_GLOW);
    v.hemisphereBowl(8.5, 8, 8.5, 6.2, 4.6, 1.3, false, P.orichalcum, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 5, 14, 2.0, 0.9, P.bronze, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 14, 15, 2.4, 1.1, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['vessel_bamboo_double_steamer', 'tableware_dishes_beverages_v19', '双层青竹篾编圆顶小笼蒸屉', (v) => {
    v.cylinderY(8.5, 8.5, 2, 6, 5.6, 4.4, P.bambooLight);
    v.cylinderY(8.5, 8.5, 4, 4, 5.8, 4.6, P.bamboo);
    v.cylinderY(8.5, 8.5, 6, 10, 5.6, 4.4, P.bambooLight);
    v.coneY(8.5, 8.5, 10, 13, 5.7, 1.6, P.wicker);
    v.box(8, 13, 8, 9, 14, 9, P.oakWarm);
  }],
  ['vessel_earthenware_casserole', 'tableware_dishes_beverages_v19', '粗陶黑釉双耳带盖焖砂锅', (v) => {
    v.ellipsoid(8.5, 6, 8.5, 5.8, 4.0, 5.8, P.clayDark);
    v.cylinderY(8.5, 8.5, 8, 9, 5.5, 4.2, P.clayTerracotta);
    v.coneY(8.5, 8.5, 9, 12, 5.3, 1.5, P.clayTerracotta);
    v.sphere(8.5, 12.5, 8.5, 1.3, P.porcelain);
    v.box(2, 7, 8, 3, 8, 9, P.clayDark);
    v.box(14, 7, 8, 15, 8, 9, P.clayDark);
  }],
  ['vessel_gilded_porcelain_dinner_plate', 'tableware_dishes_beverages_v19', '白瓷描金宽边皇家西餐圆盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 4);
    v.cylinderY(8.5, 8.5, 4, 5, 6.4, 5.2, P.goldBright, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 4, 3.8, 3.8, P.foamWhite);
  }],
  ['vessel_hinoki_sashimi_boat', 'tableware_dishes_beverages_v19', '桧木雕花船首冰镇刺身船盘', (v) => {
    v.box(4, 2, 6, 13, 5, 11, P.oakLight);
    v.line3D(2, 5, 8.5, 4, 3, 8.5, 1.4, P.cuttingBoard);
    v.line3D(13, 4, 8.5, 16, 8, 8.5, 1.3, P.oakWarm);
    v.box(5, 5, 7, 12, 6, 10, P.iceCyan, MAT_TRANSLUCENT_GLASS, 210);
  }],
  ['vessel_three_tier_silver_dessert_stand', 'tableware_dishes_beverages_v19', '三层纯银提环下午茶甜点塔架', (v) => {
    v.discY(8.5, 8.5, 2, 3.6, 3.6, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 2, 8.5, 8.5, 15, 8.5, 0.85, P.steelEdge, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 4, 5.8, 5.8, P.porcelain);
    v.discY(8.5, 8.5, 8, 4.6, 4.6, P.porcelain);
    v.discY(8.5, 8.5, 12, 3.3, 3.3, P.porcelain);
    v.sphere(8.5, 15.5, 8.5, 1.2, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['vessel_lotus_leaf_bamboo_basket', 'tableware_dishes_beverages_v19', '鲜荷叶垫底青竹细编小圆篮', (v) => {
    v.cylinderY(8.5, 8.5, 2, 6, 5.5, 4.3, P.wicker);
    v.discY(8.5, 8.5, 5, 5.2, 5.2, P.leafFresh);
    v.box(3, 6, 8, 5, 7, 10, P.leafBright);
    v.box(12, 6, 7, 14, 7, 9, P.leafDeep);
  }],
  ['vessel_granite_bibimbap_stone_bowl', 'tableware_dishes_beverages_v19', '厚壁青花岗岩保温石锅钵', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakMid, 3);
    v.hemisphereBowl(8.5, 9, 8.5, 5.6, 5.2, 1.5, false, P.stoneDark);
    v.cylinderY(8.5, 8.5, 8, 9, 5.6, 4.2, P.stoneMid);
  }],
  ['vessel_bronze_footed_compote', 'tableware_dishes_beverages_v19', '古青铜饕餮纹高足瑞果盘', (v) => {
    v.discY(8.5, 8.5, 2, 3.8, 3.8, P.bronzeDark, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 3, 7, 1.8, 0, P.bronze, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 10, 8.5, 6.1, 3.4, 1.3, false, P.bronze, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 10, 11, 6.2, 5.0, P.brass, MAT_SPECULAR_METAL);
  }],
  ['vessel_wicker_bread_basket', 'tableware_dishes_beverages_v19', '红白格餐布衬底柳条面包篮', (v) => {
    v.ellipsoid(8.5, 5.5, 8.5, 6.0, 3.5, 4.8, P.wicker);
    v.discY(8.5, 8.5, 6, 5.0, 3.8, P.linenWhite);
    v.box(4, 6, 11, 6, 8, 12, P.rubyRed);
    v.box(11, 6, 11, 13, 8, 12, P.rubyRed);
  }],
  ['vessel_oak_salad_bowl_with_spoon', 'tableware_dishes_beverages_v19', '整木旋削橡木沙拉大钵配木叉勺', (v) => {
    v.hemisphereBowl(8.5, 8.5, 8.5, 6.0, 5.4, 1.4, false, P.oakWarm);
    v.line3D(9, 6, 8, 15, 13, 5, 0.85, P.oakLight);
    v.line3D(7, 6, 9, 4, 13, 12, 0.85, P.oakLight);
  }],
  ['vessel_iron_hooped_oak_tankard', 'tableware_dishes_beverages_v19', '双铁箍铆钉橡木大号扎啤杯', (v) => {
    v.cylinderY(8, 8.5, 2, 13, 4.4, 3.2, P.oakWarm);
    v.cylinderY(8, 8.5, 4, 5, 4.6, 3.3, P.ironDark, MAT_SPECULAR_METAL);
    v.cylinderY(8, 8.5, 10, 11, 4.6, 3.3, P.ironDark, MAT_SPECULAR_METAL);
    v.box(12, 5, 8, 15, 11, 9, P.oakDark);
    v.clearBox(12, 6, 8, 13, 10, 9);
  }],
  ['vessel_chased_silver_wine_goblet', 'tableware_dishes_beverages_v19', '錾花纯银镶宝高脚葡萄酒圣杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.8, 3.8, P.steelBright, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 3, 7, 1.3, 0, P.platinum, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 12, 8.5, 4.5, 5.2, 1.2, false, P.steelEdge, MAT_SPECULAR_METAL);
    v.set(8, 10, 12, P.rubyRed, MAT_EMISSIVE_GLOW);
  }],
  ['vessel_crystal_champagne_flute', 'tableware_dishes_beverages_v19', '星院吹制通透水晶细长香槟杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.3, 3.3, P.glassTint, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 7, 9, P.steelEdge, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 7, 15, 2.7, 1.7, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
    v.line3D(7, 8, 10, 7, 14, 10, 0.55, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['vessel_red_clay_sealed_wine_jar_and_bowl', 'tableware_dishes_beverages_v19', '红绸泥封大酒坛配粗陶大酒碗', (v) => {
    v.ellipsoid(7, 6.5, 7.5, 4.6, 4.8, 4.6, P.clayTerracotta);
    v.cylinderY(7, 7.5, 11, 13, 2.7, 0, P.rubyRed);
    v.box(5, 9, 11, 9, 10, 12, P.parchment);
    v.hemisphereBowl(12.5, 5, 11.5, 3.1, 2.8, 1.1, false, P.clayDark);
    v.discY(12.5, 11.5, 4, 2.2, 2.2, P.glassTint, MAT_GLOSSY_BROTH);
  }],
  ['vessel_swan_neck_glass_decanter', 'tableware_dishes_beverages_v19', '曲颈水晶玻璃红酒醒酒壶', (v) => {
    v.ellipsoid(8.5, 5.5, 8.5, 5.0, 3.6, 5.0, P.glassTint, MAT_TRANSLUCENT_GLASS, 210);
    v.discY(8.5, 8.5, 5, 4.1, 4.1, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.line3D(8.5, 8, 8.5, 10, 12, 8.5, 1.5, P.glassTint, MAT_TRANSLUCENT_GLASS, 205);
    v.line3D(10, 12, 8.5, 8, 15, 9.5, 1.35, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['vessel_dwarven_twin_ear_pewter_cup', 'tableware_dishes_beverages_v19', '矮人锤纹双耳厚锡烈酒杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 11, 4.1, 3.0, P.steel, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 10, 11, 4.4, 3.1, P.brass, MAT_SPECULAR_METAL);
    v.box(3, 5, 8, 4, 10, 9, P.steelBright, MAT_SPECULAR_METAL);
    v.box(13, 5, 8, 14, 10, 9, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['vessel_steppe_oxhorn_kumis_horn', 'tableware_dishes_beverages_v19', '塞北银箍弯牛角马奶酒杯架', (v) => {
    v.box(5, 2, 7, 12, 4, 10, P.oakDark);
    v.line3D(4, 11, 9, 8, 6, 9, 2.5, P.boneIvory);
    v.line3D(8, 6, 9, 14, 8, 8, 1.5, P.parchmentAged);
    v.cylinderY(4.5, 9, 10, 12, 2.9, 1.8, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['vessel_celadon_sake_flask_and_cups', 'tableware_dishes_beverages_v19', '天青汝窑清酒玉壶春瓶与双酒盅', (v) => {
    v.ellipsoid(6.8, 6, 7.8, 3.5, 4.0, 3.5, P.celadon);
    v.cylinderY(6.8, 7.8, 9, 13, 1.5, 0, P.celadon);
    v.cylinderY(6.8, 7.8, 13, 14, 2.1, 1.0, P.celadon);
    v.cylinderY(12.2, 10.5, 2, 5, 2.1, 1.2, P.celadon);
    v.cylinderY(10.5, 13, 2, 5, 2.0, 1.1, P.porcelain);
  }],
  ['vessel_zisha_teapot_and_twin_cups', 'tableware_dishes_beverages_v19', '宜兴紫砂西施茶壶配双白瓷品茗盏', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 3);
    v.ellipsoid(7.5, 6.5, 7.5, 3.8, 3.0, 3.8, P.clayDark);
    v.sphere(7.5, 9.8, 7.5, 1.1, P.clayTerracotta);
    v.line3D(10.5, 6.5, 7.5, 13, 8.5, 7.5, 0.9, P.clayDark);
    v.box(3, 5, 7, 4, 8, 8, P.clayDark);
    v.cylinderY(12, 11.5, 4, 6, 1.8, 1.0, P.porcelain);
    v.cylinderY(8.5, 12.2, 4, 6, 1.8, 1.0, P.porcelain);
  }],
  ['vessel_sailor_brass_hip_flask', 'tableware_dishes_beverages_v19', '远洋水手海锚浮雕黄铜随身扁酒壶', (v) => {
    v.box(4, 2, 7, 13, 12, 10, P.brass, MAT_SPECULAR_METAL);
    v.box(5, 3, 10, 12, 11, 11, P.leather);
    v.cylinderY(8.5, 8.5, 12, 15, 1.7, 0, P.brassBright, MAT_SPECULAR_METAL);
    v.box(8, 5, 11, 9, 9, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],

  // --- 42 Signature Plated Gourmet Dishes ---
  ['dish_roast_suckling_pig_board', 'tableware_dishes_beverages_v19', '脆皮蜜汁烤乳猪配红苹果胡桃木盘', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 3);
    v.discY(8.5, 8.5, 4, 5.2, 3.8, P.leafFresh);
    v.ellipsoid(8.5, 6.5, 8.5, 4.8, 2.7, 3.1, P.brothAmber, MAT_GLOSSY_BROTH);
    v.ellipsoid(5.0, 7.0, 9.0, 2.2, 2.0, 2.0, P.breadCrust, MAT_GLOSSY_BROTH);
    v.sphere(3.4, 6.3, 9.5, 1.15, P.appleRed);
    v.line3D(6, 8.8, 8.5, 11, 8.8, 8.5, 0.75, P.goldBright, MAT_GLOSSY_BROTH);
    v.addSteamWisps(8, 10, 8, 2);
  }],
  ['dish_sizzling_tbone_skillet', 'tableware_dishes_beverages_v19', '黑铸铁木垫炙烤黑椒T骨厚牛排', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakMid, 3);
    v.discY(8.5, 8.5, 4, 5.4, 4.4, P.ironDark, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 6.0, 8.5, 4.2, 1.7, 3.0, P.meatSeared);
    // White T-bone ridge + melting herb garlic butter pat
    v.line3D(8.5, 7.2, 6.2, 8.5, 7.2, 10.8, 0.7, P.boneIvory);
    v.line3D(6.5, 7.2, 8.5, 10.8, 7.2, 8.5, 0.7, P.boneIvory);
    v.sphere(10, 7.8, 9, 1.15, P.butterYellow, MAT_GLOSSY_BROTH);
    v.box(5, 5, 10, 7, 6, 11, P.leafFresh);
    v.addSteamWisps(8, 10, 8, 3);
  }],
  ['dish_rosemary_lamb_rack_skillet', 'tableware_dishes_beverages_v19', '迷迭香法式交叉骨烤羊排铁盘', (v) => {
    sculptSkilletPan(v, P.ironDark, P.ironRim);
    v.ellipsoid(7.5, 6, 9, 3.0, 1.8, 2.2, P.meatSeared);
    v.ellipsoid(9.5, 6, 8.5, 2.8, 1.8, 2.2, P.meatJuicy);
    v.line3D(6.5, 7, 9, 5, 13, 11, 0.72, P.boneIvory);
    v.line3D(8.5, 7, 9, 8, 13, 11, 0.72, P.boneIvory);
    v.line3D(10.5, 7, 8, 12, 13, 7, 0.72, P.boneIvory);
    v.line3D(6, 6, 11, 11, 7, 10, 0.65, P.leafBright);
  }],
  ['dish_applewood_roast_duck_plate', 'tableware_dishes_beverages_v19', '果木烟熏枣红脆皮烤鸭描金圆盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.ellipsoid(8.5, 6.6, 8.5, 4.4, 2.8, 3.3, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.ellipsoid(8.5, 7.2, 8.8, 3.8, 2.2, 2.7, P.brothAmber, MAT_GLOSSY_BROTH);
    v.line3D(11.5, 6.5, 8, 14, 9.5, 7, 1.1, P.breadCrust);
    v.set(14, 10, 7, P.boneIvory);
    v.box(5, 4, 11, 8, 5, 12, P.leafFresh);
  }],
  ['dish_pork_knuckle_sauerkraut_board', 'tableware_dishes_beverages_v19', '德式酸菜金黄脆皮大烤猪肘木盘', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    v.discY(8.5, 8.5, 4, 4.8, 3.6, P.noodleWheat);
    v.ellipsoid(8.5, 7.5, 8.5, 3.5, 3.4, 3.2, P.breadCrust, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 10, 14, 1.35, 0, P.boneIvory);
    v.sphere(12.5, 5, 10, 1.4, P.butterYellow);
  }],
  ['dish_beef_wellington_pastry_plate', 'tableware_dishes_beverages_v19', '网格金黄酥皮惠灵顿牛柳切面餐盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.box(5, 4, 6, 12, 9, 11, P.breadGolden);
    v.box(6, 5, 11, 11, 8, 11, P.meatRaw);
    v.line3D(5, 9, 7, 12, 9, 10, 0.6, P.breadCrust);
    v.line3D(5, 9, 10, 12, 9, 7, 0.6, P.breadCrust);
    v.discY(8.5, 11.5, 4, 2.2, 1.2, P.brothCrimson, MAT_GLOSSY_BROTH);
  }],
  ['dish_red_wine_braised_brisket_pot', 'tableware_dishes_beverages_v19', '红酒慢炖胡萝卜牛腩粗陶砂锅', (v) => {
    v.ellipsoid(8.5, 6, 8.5, 5.8, 4.0, 5.8, P.clayDark);
    v.discY(8.5, 8.5, 8, 4.8, 4.8, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.box(6, 8, 8, 8, 10, 10, P.meatSeared);
    v.box(9, 8, 7, 11, 10, 9, P.meatCrust);
    v.sphere(8, 9, 6.5, 1.25, P.carrotOrange);
    v.set(9, 10, 10, P.leafBright);
    v.addSteamWisps(8, 11, 8, 3);
  }],
  ['dish_steppe_hand_pulled_mutton_board', 'tableware_dishes_beverages_v19', '草原带骨手把羊肉配野韭花酱木盘', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakDark, 3);
    v.line3D(5, 5, 7, 11, 8, 11, 1.8, P.meatJuicy);
    v.line3D(4, 4, 6, 6, 6, 8, 0.95, P.boneIvory);
    v.line3D(7, 5, 6, 13, 7, 9, 1.6, P.meatSeared);
    v.cylinderY(5.5, 11, 4, 6, 1.7, 0, P.porcelain);
    v.discY(5.5, 11, 6, 1.2, 1.2, P.leafFresh, MAT_GLOSSY_BROTH);
  }],
  ['dish_charcoal_boar_skewers_board', 'tableware_dishes_beverages_v19', '炭烤孜然彩椒野猪肉串木托盘', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 3);
    for (const z of [6.5, 9.0, 11.2]) {
      v.line3D(3, 5, z, 14, 6, z, 0.55, P.bambooLight);
      v.sphere(6, 5.5, z, 1.25, P.meatSeared);
      v.sphere(8.5, 5.7, z, 1.15, z > 10 ? P.chiliRed : P.leafBright);
      v.sphere(11, 5.9, z, 1.25, P.meatCrust);
    }
  }],
  ['dish_dwarf_pepper_short_ribs_skillet', 'tableware_dishes_beverages_v19', '矮人黑椒炙烤带骨牛肋排铁板', (v) => {
    sculptSkilletPan(v, P.ironDark, P.ironRim);
    v.box(5, 5, 6, 11, 8, 11, P.meatCrust);
    v.box(4, 6, 7, 13, 6, 7, P.boneIvory);
    v.box(4, 6, 9, 13, 6, 9, P.boneIvory);
    v.box(6, 8, 7, 10, 9, 10, P.brothAmber, MAT_GLOSSY_BROTH);
    v.addSteamWisps(8, 10, 8, 2);
  }],
  ['dish_garlic_steamed_giant_lobster', 'tableware_dishes_beverages_v19', '金银蒜蓉粉丝清蒸开背大龙虾', (v) => {
    sculptRoundPlate(v, P.porcelain, P.porcelainBlue, 3);
    v.discY(8.5, 8.5, 4, 4.6, 3.5, P.noodleWheat);
    v.line3D(4, 6, 10, 13, 7, 7, 2.3, P.crabRed);
    v.line3D(5, 7.5, 9.5, 12, 8.2, 7.5, 1.2, P.butterYellow);
    v.line3D(3, 6, 11, 2, 10, 14, 0.75, P.crabCoral);
    v.line3D(4, 6, 9, 2, 10, 6, 0.75, P.crabCoral);
    v.set(8, 9, 8, P.leafBright);
    v.set(10, 9, 8, P.chiliRed);
  }],
  ['dish_hinoki_sea_urchin_sashimi_boat', 'tableware_dishes_beverages_v19', '桧木海胆金枪鱼甜虾冰镇刺身船', (v) => {
    v.box(4, 2, 6, 13, 5, 11, P.oakLight);
    v.line3D(13, 4, 8.5, 16, 9, 8.5, 1.3, P.oakWarm);
    v.box(5, 5, 7, 12, 6, 10, P.iceCyan, MAT_TRANSLUCENT_GLASS, 215);
    // Spiky purple sea urchin shell cradling golden uni roe + toro sashimi
    v.sphere(7, 7.5, 8.8, 2.1, P.ironDark);
    v.sphere(7, 8.2, 9.0, 1.4, P.eggYolk, MAT_GLOSSY_BROTH);
    v.box(10, 6, 7, 12, 8, 10, P.salmonOrange);
    v.set(5, 7, 10, P.wasabi);
  }],
  ['dish_steamed_roe_mud_crab_plate', 'tableware_dishes_beverages_v19', '紫苏姜醋清蒸红膏大肉蟹白瓷盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.porcelainBlue, 3);
    v.ellipsoid(8.5, 6.5, 8.5, 3.8, 2.2, 3.0, P.crabRed);
    v.discY(8.5, 8.5, 8, 1.8, 1.5, P.eggYolk, MAT_GLOSSY_BROTH);
    v.line3D(4, 5, 10, 6, 6, 9, 1.15, P.crabCoral);
    v.line3D(13, 5, 10, 11, 6, 9, 1.15, P.crabCoral);
    v.cylinderY(12.5, 6, 4, 5, 1.3, 0, P.porcelain);
  }],
  ['dish_seafood_saffron_paella_pan', 'tableware_dishes_beverages_v19', '藏红花大虾青口贝海鲜烩饭双耳铁锅', (v) => {
    v.discY(8.5, 8.5, 3, 5.8, 5.8, P.ironDark, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 4, 5.2, 5.2, P.appleGold);
    v.line3D(6, 5, 9, 9, 6, 11, 1.1, P.crabCoral);
    v.line3D(9, 5, 6, 12, 6, 8, 1.1, P.crabCoral);
    v.box(5, 5, 6, 7, 7, 8, P.ironMid);
    v.box(10, 5, 10, 12, 7, 11, P.ironMid);
    v.sphere(8.5, 5.5, 8.5, 1.2, P.butterYellow);
  }],
  ['dish_brandy_gratin_scallops_plate', 'tableware_dishes_beverages_v19', '白兰地拉丝芝士焗海湾扇贝半壳盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    for (const [sx, sz] of [[6.5, 9.5], [10.8, 9.2], [8.5, 6.4]]) {
      v.discY(sx, sz, 4, 2.2, 1.9, P.parchment);
      v.sphere(sx, 5.5, sz, 1.45, P.cheeseGold, MAT_GLOSSY_BROTH);
      v.set(Math.round(sx), 7, Math.round(sz), P.breadCrust);
    }
  }],
  ['dish_charcoal_garlic_oysters_board', 'tableware_dishes_beverages_v19', '炭烤蒜蓉小米辣生蚝半打木托盘', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakMid, 3);
    for (const [ox, oz] of [[5.5, 7], [9, 7], [12, 7], [6, 10.5], [9.5, 10.5], [12.5, 10.5]]) {
      v.ellipsoid(ox, 4.6, oz, 1.6, 1.0, 1.3, P.stoneMid);
      v.set(Math.round(ox), 5, Math.round(oz), P.butterYellow, MAT_GLOSSY_BROTH);
      v.set(Math.round(ox), 6, Math.round(oz), P.chiliRed);
    }
  }],
  ['dish_golden_sour_spicy_fish_pot', 'tableware_dishes_beverages_v19', '金汤野山椒酸辣雪花鱼片青花大钵', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.porcelainBlue, P.appleGold);
    v.ellipsoid(7, 9, 9, 2.0, 1.0, 1.4, P.foamWhite);
    v.ellipsoid(10, 9, 8, 2.0, 1.0, 1.4, P.foamWhite);
    v.set(8, 9, 10, P.chiliRed);
    v.set(9, 9, 7, P.leafBright);
    v.addSteamWisps(8, 11, 8, 3);
  }],
  ['dish_lotus_steamed_river_eel_basket', 'tableware_dishes_beverages_v19', '竹笼鲜荷叶米粉清蒸肥美河鳗', (v) => {
    v.cylinderY(8.5, 8.5, 2, 6, 5.6, 4.4, P.bambooLight);
    v.discY(8.5, 8.5, 5, 5.0, 5.0, P.leafDeep);
    v.line3D(5, 6.5, 10, 12, 7, 7, 1.7, P.meatSeared);
    v.line3D(6, 7.2, 9.5, 11, 7.6, 7.5, 0.95, P.parchment);
    v.addSteamWisps(8, 10, 8, 2);
  }],
  ['dish_crispy_calamari_rings_basket', 'tableware_dishes_beverages_v19', '金黄酥炸鱿鱼圈配塔塔酱柳编篮', (v) => {
    v.ellipsoid(8.5, 4.8, 8.5, 5.8, 2.8, 4.8, P.wicker);
    v.cylinderY(7, 9, 5, 8, 2.2, 0.9, P.breadGolden);
    v.cylinderY(10, 8, 5, 9, 2.2, 0.9, P.breadCrust);
    v.cylinderY(8.5, 6.5, 5, 8, 2.0, 0.8, P.breadGolden);
    v.cylinderY(12, 10.5, 5, 6, 1.4, 0, P.foamWhite);
  }],
  ['dish_chargrilled_octopus_pesto_plate', 'tableware_dishes_beverages_v19', '炭烤焦香八爪鱼足配罗勒青酱白盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.celadon, 3);
    v.discY(8.5, 8.5, 4, 4.2, 3.6, P.emeraldGreen, MAT_GLOSSY_BROTH);
    v.line3D(5, 5, 10, 10, 8, 7, 1.45, P.berryCrimson);
    v.line3D(10, 8, 7, 13, 6, 9, 1.1, P.crabRed);
    v.set(7, 7, 10, P.foamWhite);
    v.set(9, 8, 8, P.foamWhite);
  }],
  ['dish_stone_pot_abalone_rice', 'tableware_dishes_beverages_v19', '滚沸石锅溏心鲍鱼金汤捞饭钵', (v) => {
    v.hemisphereBowl(8.5, 8.5, 8.5, 5.6, 5.2, 1.4, false, P.stoneDark);
    v.discY(8.5, 8.5, 7, 4.4, 4.4, P.brothGold, MAT_GLOSSY_BROTH);
    v.ellipsoid(7.2, 8.5, 9, 2.2, 1.3, 1.7, P.oakWarm, MAT_GLOSSY_BROTH);
    v.ellipsoid(10.2, 8.2, 7.8, 1.9, 1.2, 1.5, P.riceWhite);
    v.box(8, 8, 6, 10, 9, 7, P.leafFresh);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['dish_white_wine_butter_clams_pot', 'tableware_dishes_beverages_v19', '白葡萄酒欧芹黄油煮花蛤开口锅', (v) => {
    sculptTripodCauldron(v, P.ironDark, P.brass, P.butterYellow);
    v.box(6, 9, 8, 8, 11, 10, P.parchment);
    v.box(9, 9, 7, 11, 11, 9, P.porcelainBlue);
    v.box(7, 9, 6, 9, 11, 8, P.parchmentAged);
    v.set(8, 10, 9, P.leafBright);
  }],
  ['dish_copper_charcoal_spicy_hotpot', 'tableware_dishes_beverages_v19', '老紫铜炭火烟囱红油麻辣毛肚火锅', (v) => {
    v.cylinderY(8.5, 8.5, 2, 4, 3.8, 0, P.bronzeDark, MAT_SPECULAR_METAL);
    v.set(8, 3, 12, P.flameMid, MAT_EMISSIVE_GLOW);
    v.hemisphereBowl(8.5, 8, 8.5, 6.2, 4.6, 1.3, false, P.orichalcum, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 8, 5.0, 5.0, P.chiliRed, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 5, 14, 1.9, 0.8, P.bronze, MAT_SPECULAR_METAL);
    v.set(6, 9, 10, P.leafBright);
    v.set(11, 9, 9, P.meatRaw);
    v.addSteamWisps(8, 14, 8, 3);
  }],
  ['dish_steppe_clear_copper_mutton_pot', 'tableware_dishes_beverages_v19', '塞北山泉清汤紫铜锅手切羊肉卷', (v) => {
    v.cylinderY(8.5, 8.5, 2, 4, 3.8, 0, P.bronzeDark, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 8, 8.5, 6.2, 4.6, 1.3, false, P.brass, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 8, 5.0, 5.0, P.brothCream, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 5, 14, 1.9, 0.8, P.brassBright, MAT_SPECULAR_METAL);
    v.box(6, 9, 9, 7, 9, 11, P.meatMarbled);
    v.set(10, 9, 10, P.chiliRed);
    v.set(10, 9, 7, P.leafFresh);
    v.addSteamWisps(8, 14, 8, 2);
  }],
  ['dish_bamboo_double_steamer_xiaolongbao', 'tableware_dishes_beverages_v19', '双层青竹蒸屉汤汁蟹黄鲜虾小笼包', (v) => {
    v.cylinderY(8.5, 8.5, 2, 5, 5.6, 4.4, P.bamboo);
    v.cylinderY(8.5, 8.5, 5, 9, 5.6, 4.4, P.bambooLight);
    v.discY(8.5, 8.5, 8, 4.5, 4.5, P.leafFresh);
    for (const [bx, bz] of [[6.8, 9.6], [10.2, 9.4], [8.5, 6.8], [8.5, 9.0]]) {
      v.sphere(bx, 9.2, bz, 1.45, P.foamWhite);
      v.set(Math.round(bx), 11, Math.round(bz), P.eggYolk);
    }
    v.addSteamWisps(8, 12, 8, 3);
  }],
  ['dish_bamboo_steamer_jade_shumai', 'tableware_dishes_beverages_v19', '青竹圆蒸屉红蟹籽翡翠烧麦皇', (v) => {
    v.cylinderY(8.5, 8.5, 2, 7, 5.6, 4.4, P.bambooLight);
    v.discY(8.5, 8.5, 6, 4.5, 4.5, P.leafDeep);
    for (const [sx, sz] of [[6.8, 9.5], [10.2, 9.5], [7.2, 6.8], [10.0, 6.8]]) {
      v.cylinderY(sx, sz, 6, 9, 1.35, 0, P.leafBright);
      v.set(Math.round(sx), 10, Math.round(sz), P.crabCoral, MAT_GLOSSY_BROTH);
    }
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['dish_blue_white_beef_ramen_bowl', 'tableware_dishes_beverages_v19', '青花大汤碗大片腱子肉香菜手工拉面', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.porcelainBlue, P.brothAmber);
    v.box(6, 8, 7, 11, 9, 10, P.noodleWheat);
    v.box(6, 9, 9, 8, 10, 11, P.meatSeared);
    v.box(9, 9, 8, 11, 10, 10, P.meatCrust);
    v.box(7, 9, 6, 9, 10, 8, P.leafBright);
    v.line3D(5, 11, 5, 14, 10, 11, 0.52, P.oakDark);
    v.addSteamWisps(8, 11, 8, 3);
  }],
  ['dish_black_garlic_tonkotsu_ramen', 'tableware_dishes_beverages_v19', '黑蒜麻油溏心蛋海苔浓汤豚骨拉面', (v) => {
    sculptCeramicBowl(v, P.ironDark, P.rubyRed, P.brothCream);
    v.ellipsoid(7, 9, 9.5, 1.6, 1.1, 1.3, P.eggWhite);
    v.set(7, 10, 10, P.eggYolk, MAT_GLOSSY_BROTH);
    v.discY(10, 8.5, 9, 1.7, 1.7, P.meatMarbled);
    v.box(8, 9, 5, 11, 13, 6, P.kelpDark);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['dish_stone_oven_margherita_pizza', 'tableware_dishes_beverages_v19', '石窑焦斑水牛莫扎里拉罗勒玛格丽特披萨', (v) => {
    v.discY(8.5, 8.5, 3, 6.2, 6.2, P.cuttingBoard);
    v.discY(8.5, 8.5, 4, 5.6, 5.6, P.breadCrust);
    v.discY(8.5, 8.5, 5, 4.7, 4.7, P.chiliRed, MAT_GLOSSY_BROTH);
    v.discY(7, 9.5, 5, 1.4, 1.4, P.foamWhite);
    v.discY(10, 8.5, 5, 1.4, 1.4, P.foamWhite);
    v.discY(8.5, 6.8, 5, 1.3, 1.3, P.foamWhite);
    v.set(8, 6, 9, P.leafBright);
    v.set(9, 6, 8, P.leafFresh);
  }],
  ['dish_sizzling_granite_bibimbap', 'tableware_dishes_beverages_v19', '滚烫花岗石锅太阳蛋五色时蔬牛肉拌饭', (v) => {
    v.hemisphereBowl(8.5, 8.5, 8.5, 5.7, 5.2, 1.5, false, P.stoneDark);
    v.discY(8.5, 8.5, 8, 4.5, 4.5, P.riceWhite);
    v.box(6, 8, 9, 8, 9, 11, P.meatSeared);
    v.box(9, 8, 9, 11, 9, 11, P.carrotOrange);
    v.box(6, 8, 6, 8, 9, 8, P.leafFresh);
    v.sphere(8.5, 9.2, 8.5, 1.3, P.eggYolk, MAT_GLOSSY_BROTH);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['dish_squid_ink_seafood_spaghetti', 'tableware_dishes_beverages_v19', '威尼斯乌亮墨鱼汁大虾扇贝意面金边盘', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.coneY(8.5, 8.5, 4, 9, 4.5, 1.8, P.ironDark);
    v.line3D(7, 8, 9, 10, 10, 8, 1.15, P.crabCoral);
    v.set(8, 10, 9, P.leafBright);
    v.set(6, 6, 10, P.chiliRed);
  }],
  ['dish_lotus_leaf_sticky_rice_chicken', 'tableware_dishes_beverages_v19', '清香鲜荷叶解绳腊肠香菇糯米鸡', (v) => {
    v.cylinderY(8.5, 8.5, 2, 6, 5.6, 4.4, P.wicker);
    v.box(4, 5, 5, 13, 8, 12, P.leafDeep);
    v.ellipsoid(8.5, 8.2, 8.5, 3.2, 1.8, 2.6, P.brothGold);
    v.set(8, 10, 9, P.crabRed);
    v.set(9, 10, 8, P.mushroomCap);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['dish_crispy_pan_fried_shengjian_buns', 'tableware_dishes_beverages_v19', '铸铁平锅黑芝麻葱花金底生煎肉包', (v) => {
    sculptSkilletPan(v, P.ironDark, P.ironRim);
    for (const [bx, bz] of [[6.5, 10], [10, 10], [6.8, 7.2], [10.2, 7.2]]) {
      v.cylinderY(bx, bz, 4, 5, 1.5, 0, P.breadGolden);
      v.sphere(bx, 6.2, bz, 1.5, P.foamWhite);
      v.set(Math.round(bx), 8, Math.round(bz), P.leafBright);
    }
  }],
  ['dish_three_tier_silver_afternoon_tea', 'tableware_dishes_beverages_v19', '三层纯银架马卡龙草莓塔皇家下午茶', (v) => {
    v.discY(8.5, 8.5, 2, 3.6, 3.6, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 2, 8.5, 8.5, 15, 8.5, 0.8, P.steelEdge, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 4, 5.8, 5.8, P.porcelain);
    v.box(5, 5, 9, 7, 6, 11, P.breadCrumb);
    v.box(10, 5, 8, 12, 6, 10, P.breadGolden);
    v.discY(8.5, 8.5, 8, 4.6, 4.6, P.porcelain);
    v.sphere(6.8, 9.3, 9.5, 1.1, P.rubyBright);
    v.sphere(10.2, 9.3, 8.5, 1.1, P.emeraldBright);
    v.discY(8.5, 8.5, 12, 3.3, 3.3, P.porcelain);
    v.sphere(8.5, 13.5, 9.2, 1.15, P.appleRed);
  }],
  ['dish_walnut_cheese_prosciutto_board', 'tableware_dishes_beverages_v19', '胡桃木陈年车达火腿无花果葡萄冷切盘', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 3);
    v.box(4, 4, 6, 8, 7, 9, P.cheeseGold);
    v.box(9, 4, 9, 13, 6, 12, P.meatMarbled);
    v.sphere(11, 5.5, 6.5, 1.5, P.grapePurple);
    v.sphere(6.5, 5.2, 11, 1.25, P.berryCrimson);
  }],
  ['dish_strawberry_cream_mille_feuille', 'tableware_dishes_beverages_v19', '三层焦糖千层酥夹香草卡仕达鲜草莓', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.box(5, 4, 6, 12, 5, 11, P.breadGolden);
    v.box(5, 6, 6, 12, 7, 11, P.foamWhite);
    v.box(5, 8, 6, 12, 9, 11, P.breadCrust);
    v.sphere(7.5, 10.5, 8.5, 1.35, P.appleRed);
    v.sphere(10, 10.5, 8.5, 1.35, P.appleRed);
    v.set(8, 12, 8, P.leafBright);
  }],
  ['dish_molten_chocolate_lava_cake', 'tableware_dishes_beverages_v19', '流心黑巧熔岩热蛋糕配香草冰球覆盆子', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.cylinderY(8, 8.5, 4, 9, 3.8, 0, P.oakDark);
    v.discY(8, 8.5, 9, 2.4, 2.4, P.meatCrust, MAT_GLOSSY_BROTH);
    v.box(8, 5, 11, 9, 9, 12, P.meatCrust, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 10.5, 8.5, 1.6, P.foamWhite);
    v.set(9, 12, 9, P.rubyRed);
  }],
  ['dish_matcha_azuki_crepe_cake', 'tableware_dishes_beverages_v19', '宇治抹茶蜜红豆二十层千层切角蛋糕', (v) => {
    sculptRoundPlate(v, P.porcelain, P.celadon, 3);
    for (let y = 4; y <= 9; y++) {
      const col = y % 2 === 0 ? P.leafFresh : P.foamWhite;
      v.box(5, y, 6, 12, y, 11, col);
    }
    v.discY(8.5, 8.5, 10, 2.6, 1.8, P.leafDeep);
    v.set(8, 11, 9, P.berryCrimson);
    v.set(9, 11, 8, P.foamWhite);
  }],
  ['dish_pistachio_raspberry_macarons', 'tableware_dishes_beverages_v19', '开心果翠绿与覆盆子绯粉法式马卡龙碟', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.cylinderY(6.8, 9.5, 4, 6, 2.1, 0, P.rubyBright);
    v.cylinderY(10.5, 9, 4, 6, 2.1, 0, P.emeraldBright);
    v.cylinderY(8.5, 7, 6, 9, 2.1, 0, P.butterYellow);
  }],
  ['dish_black_forest_cherry_cake', 'tableware_dishes_beverages_v19', '黑森林巧克力碎鲜奶油红樱桃蛋糕', (v) => {
    sculptRoundPlate(v, P.porcelain, P.gold, 3);
    v.cylinderY(8.5, 8.5, 4, 10, 4.4, 0, P.oakDark);
    v.cylinderY(8.5, 8.5, 6, 7, 4.5, 0, P.foamWhite);
    v.discY(8.5, 8.5, 10, 4.3, 4.3, P.foamWhite);
    v.sphere(7, 11.5, 10, 1.1, P.rubyRed);
    v.sphere(10, 11.5, 10, 1.1, P.rubyRed);
    v.sphere(8.5, 11.5, 7, 1.1, P.rubyRed);
  }],
  ['dish_chilled_mango_pomelo_sago_bowl', 'tableware_dishes_beverages_v19', '冰镇杨枝甘露金芒红柚西米露甜碗', (v) => {
    sculptCeramicBowl(v, P.porcelain, P.porcelainBlue, P.appleGold);
    v.box(6, 9, 8, 8, 10, 10, P.eggYolk);
    v.box(9, 9, 8, 10, 10, 9, P.foamWhite);
    v.set(8, 10, 7, P.rubyBright);
    v.set(9, 10, 10, P.leafBright);
  }],
  ['dish_crispy_golden_spring_rolls', 'tableware_dishes_beverages_v19', '酥炸黄金脆皮三丝春卷配酸梅蘸酱碟', (v) => {
    sculptWoodPlatter(v, P.oakWarm, P.oakMid, 3);
    v.line3D(5, 5, 10, 11, 6, 7, 1.25, P.breadGolden);
    v.line3D(6, 5, 12, 12, 6, 9, 1.25, P.breadGolden);
    v.line3D(6, 7, 10, 11, 8, 8, 1.2, P.breadCrust);
    v.cylinderY(13, 11, 4, 6, 1.6, 0, P.porcelain);
    v.discY(13, 11, 6, 1.1, 1.1, P.chiliRed, MAT_GLOSSY_BROTH);
  }],

  // --- 32 Regional Ales, Fine Wines, Spirits & Artisanal Teas ---
  ['drink_stout_dark_oak_tankard', 'tableware_dishes_beverages_v19', '铜砧橡木桶绵密奶泡黑麦世涛大酒杯', (v) => {
    v.cylinderY(8, 8.5, 2, 12, 4.4, 3.1, P.oakDark);
    v.cylinderY(8, 8.5, 4, 5, 4.6, 3.2, P.ironMid, MAT_SPECULAR_METAL);
    v.discY(8, 8.5, 11, 3.6, 3.6, P.truffleBlack, MAT_GLOSSY_BROTH);
    v.ellipsoid(8, 13, 8.5, 4.3, 2.0, 4.3, P.parchment);
    v.box(12, 5, 8, 15, 11, 9, P.oakWarm);
    v.clearBox(12, 6, 8, 13, 10, 9);
  }],
  ['drink_golden_wheat_witbier_tankard', 'tableware_dishes_beverages_v19', '晨辉金穗橙片小麦白啤满泡扎啤杯', (v) => {
    v.cylinderY(8, 8.5, 2, 12, 4.2, 3.0, P.butterYellow, MAT_TRANSLUCENT_GLASS, 230);
    v.ellipsoid(8, 13, 8.5, 4.4, 2.1, 4.4, P.foamWhite);
    v.box(5, 12, 11, 6, 14, 12, P.foamWhite);
    v.discY(11.5, 10, 13, 1.6, 1.6, P.eggYolk);
    v.box(12, 5, 8, 15, 11, 9, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
  }],
  ['drink_amber_hop_ipa_tankard', 'tableware_dishes_beverages_v19', '酒花风暴琥珀双倍IPA铁箍木酒杯', (v) => {
    v.cylinderY(8, 8.5, 2, 12, 4.4, 3.2, P.oakWarm);
    v.cylinderY(8, 8.5, 9, 10, 4.6, 3.3, P.brass, MAT_SPECULAR_METAL);
    v.discY(8, 8.5, 12, 3.8, 3.8, P.aleAmber, MAT_GLOSSY_BROTH);
    v.ellipsoid(8, 13, 8.5, 3.9, 1.6, 3.9, P.foamWhite);
    v.sphere(5, 3.5, 12, 1.4, P.leafFresh);
    v.box(12, 5, 8, 15, 11, 9, P.oakDark);
  }],
  ['drink_abbey_dubbel_silver_chalice', 'tableware_dishes_beverages_v19', '修道院焦糖双料烈艾尔宽口纯银圣杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.8, 3.8, P.steelBright, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 3, 6, 1.4, 0, P.gold, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 11, 8.5, 5.0, 4.8, 1.2, false, P.steelEdge, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 11, 4.1, 4.1, P.brothAmber, MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 12, 3.5, 3.5, P.foamWhite);
  }],
  ['drink_wild_berry_sour_flute', 'tableware_dishes_beverages_v19', '迷雾野莓绯红酸小麦精酿水晶高杯', (v) => {
    sculptGlassGobletBase(v, P.rubyBright, P.glassTint);
    v.discY(8.5, 8.5, 12, 3.7, 3.7, P.foamWhite);
    v.sphere(11, 13, 9.5, 1.15, P.berryCrimson);
  }],
  ['drink_cabernet_red_silver_goblet', 'tableware_dishes_beverages_v19', '晨辉山谷赤霞珠干红錾花银托高脚杯', (v) => {
    sculptGlassGobletBase(v, P.berryCrimson, P.steelBright);
    v.discY(8.5, 8.5, 11, 3.5, 3.5, P.rubyRed, MAT_GLOSSY_BROTH);
  }],
  ['drink_glacier_icewine_gold_flute', 'tableware_dishes_beverages_v19', '冰川晚收琥珀贵腐甜白细长水晶杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.3, 3.3, P.glassTint, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 7, 9, P.steelEdge, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 7, 13, 2.4, 0, P.gold, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 13, 15, 2.6, 1.7, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
  }],
  ['drink_rose_sparkling_champagne_flute', 'tableware_dishes_beverages_v19', '桃红起泡葡萄酿细密金珠水晶香槟杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.3, 3.3, P.glassTint, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 7, 9, P.steelEdge, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 7, 14, 2.5, 0, P.rubyBright, MAT_TRANSLUCENT_GLASS, 225);
    v.set(8, 10, 10, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.set(9, 12, 10, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.discY(8.5, 8.5, 14, 2.3, 2.3, P.foamWhite);
  }],
  ['drink_green_plum_orchard_celadon_cup', 'tableware_dishes_beverages_v19', '翠峡青梅冰酿青瓷冰裂纹果酒杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 9, 4.4, 3.2, P.celadon);
    v.discY(8.5, 8.5, 8, 3.4, 3.4, P.emeraldBright, MAT_GLOSSY_BROTH);
    v.sphere(7.5, 9, 9, 1.35, P.leafBright);
    v.box(9, 9, 7, 11, 10, 9, P.iceCyan, MAT_TRANSLUCENT_GLASS, 215);
  }],
  ['drink_crisp_apple_cider_mug', 'tableware_dishes_beverages_v19', '爽口果园鲜苹果西打气泡厚玻璃杯', (v) => {
    v.cylinderY(8, 8.5, 2, 12, 4.1, 0, P.honeyAmber, MAT_TRANSLUCENT_GLASS, 225);
    v.discY(8, 8.5, 12, 3.8, 3.8, P.foamWhite);
    v.sphere(4.5, 4, 12, 1.8, P.appleRed);
    v.box(12, 5, 8, 14, 10, 9, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
  }],
  ['drink_spiced_mulled_wine_cinnamon_cup', 'tableware_dishes_beverages_v19', '热红酒肉桂卷甜橙片暖手红陶杯', (v) => {
    v.cylinderY(8, 8.5, 2, 10, 4.3, 3.1, P.clayTerracotta);
    v.discY(8, 8.5, 9, 3.4, 3.4, P.berryCrimson, MAT_GLOSSY_BROTH);
    v.line3D(7, 9, 8, 5, 14, 10, 0.75, P.oakDark);
    v.discY(10.5, 9.5, 10, 1.6, 1.6, P.pumpkinOrange);
    v.box(12, 4, 8, 14, 9, 9, P.clayDark);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['drink_mulberry_amethyst_decanter', 'tableware_dishes_beverages_v19', '桑葚紫晶古窖果酒曲颈水晶醒酒瓶', (v) => {
    sculptPotionBottle(v, P.grapePurple, P.amethyst, 4.9, 14);
    v.sphere(13, 4, 11, 1.5, P.grapeLight);
  }],
  ['drink_amber_mead_horn_goblet', 'tableware_dishes_beverages_v19', '黄金乡陈年野花蜂蜜酒镶金铜足杯', (v) => {
    sculptGlassGobletBase(v, P.honeyAmber, P.gold);
    v.discY(8.5, 8.5, 12, 3.8, 3.8, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['drink_dwarven_peated_malt_pewter_cup', 'tableware_dishes_beverages_v19', '矮人泥煤单一麦芽威士忌双耳厚锡杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 10, 4.1, 2.9, P.steel, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 9, 3.2, 3.2, P.brothAmber, MAT_GLOSSY_BROTH);
    v.box(3, 5, 8, 4, 9, 9, P.brass, MAT_SPECULAR_METAL);
    v.box(13, 5, 8, 14, 9, 9, P.brass, MAT_SPECULAR_METAL);
  }],
  ['drink_south_seas_dark_rum_flask', 'tableware_dishes_beverages_v19', '南洋海盗香料黑朗姆草编捆绳圆肚瓶', (v) => {
    sculptPotionBottle(v, P.oakDark, P.brothAmber, 4.8, 14);
    v.cylinderY(8.5, 8.5, 3, 6, 5.1, 3.9, P.wicker);
  }],
  ['drink_xo_amber_cognac_snifter', 'tableware_dishes_beverages_v19', '百年古窖XO琥珀干邑矮脚宽腹郁金香杯', (v) => {
    v.discY(8.5, 8.5, 2, 3.5, 3.5, P.glassTint, MAT_SPECULAR_METAL);
    v.box(8, 3, 8, 9, 5, 9, P.glassTint, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 8.2, 8.5, 4.6, 3.4, 4.6, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
    v.hemisphereBowl(8.5, 8.5, 8.5, 4.0, 2.8, 4.0, false, P.brothAmber, MAT_GLOSSY_BROTH);
  }],
  ['drink_steppe_kumis_oxhorn_cup', 'tableware_dishes_beverages_v19', '敕勒发酵醇白马奶酒银雕牛角盛杯', (v) => {
    v.line3D(4, 12, 9, 8, 5, 9, 2.6, P.boneIvory);
    v.line3D(8, 5, 9, 14, 7, 8, 1.5, P.parchmentAged);
    v.cylinderY(4.5, 9, 11, 13, 3.0, 1.9, P.steelBright, MAT_SPECULAR_METAL);
    v.discY(4.5, 9, 12, 2.1, 2.1, P.foamWhite, MAT_GLOSSY_BROTH);
  }],
  ['drink_sakura_ginjo_celadon_sake_set', 'tableware_dishes_beverages_v19', '春樱大吟酿青瓷酒壶配樱瓣小酒盅', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakMid, 3);
    v.ellipsoid(6.8, 7, 7.8, 3.2, 3.5, 3.2, P.celadon);
    v.cylinderY(6.8, 7.8, 10, 13, 1.4, 0, P.celadon);
    v.cylinderY(12, 10.5, 4, 7, 2.1, 1.1, P.porcelain);
    v.discY(12, 10.5, 6, 1.4, 1.4, P.glassTint, MAT_GLOSSY_BROTH);
    v.set(11, 4, 12, P.rubyBright);
  }],
  ['drink_red_clay_sorghum_sealed_jar', 'tableware_dishes_beverages_v19', '高粱红泥拍封烧刀子大酒坛配满碗烈酒', (v) => {
    v.ellipsoid(7, 6.5, 7.5, 4.5, 4.6, 4.5, P.clayTerracotta);
    v.cylinderY(7, 7.5, 11, 13, 2.6, 0, P.chiliRed);
    v.box(5, 8, 11, 9, 10, 12, P.appleRed);
    v.hemisphereBowl(12.5, 5.5, 11.5, 3.1, 2.8, 1.1, false, P.clayDark);
    v.discY(12.5, 11.5, 5, 2.3, 2.3, P.foamWhite, MAT_GLOSSY_BROTH);
  }],
  ['drink_emerald_absinthe_sugar_goblet', 'tableware_dishes_beverages_v19', '翡翠苦艾茴香烈酒搭银漏匙方糖高杯', (v) => {
    sculptGlassGobletBase(v, P.emeraldGreen, P.glassTint);
    v.line3D(4, 13, 8.5, 14, 13, 8.5, 0.65, P.steelEdge, MAT_SPECULAR_METAL);
    v.box(8, 14, 8, 9, 15, 9, P.foamWhite);
  }],
  ['drink_dragonbreath_chili_fire_shot', 'tableware_dishes_beverages_v19', '龙息红椒烈焰伏特加燃火矮厚烈酒杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 9, 3.8, 0, P.chiliRed, MAT_TRANSLUCENT_GLASS, 230);
    v.coneY(8.5, 8.5, 9, 15, 2.8, 0.8, P.flameMid, MAT_EMISSIVE_GLOW);
    v.sphere(8.5, 10.5, 8.5, 1.5, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['drink_velvet_cream_whiskey_liqueur', 'tableware_dishes_beverages_v19', '牧场丝绒鲜奶油威士忌双层冰球玻璃杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 6, 4.1, 0, P.oakWarm, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 6, 11, 4.1, 0, P.brothCream, MAT_GLOSSY_BROTH);
    v.sphere(8.5, 11, 8.5, 1.7, P.parchment);
  }],
  ['drink_alpine_green_tea_zisha_set', 'tableware_dishes_beverages_v19', '高山云雾明前绿茶紫砂壶配翠汤茶盏', (v) => {
    sculptWoodPlatter(v, P.oakDark, P.oakWarm, 3);
    v.ellipsoid(7.2, 6.5, 7.5, 3.6, 2.9, 3.6, P.clayDark);
    v.line3D(10, 6.5, 7.5, 12.5, 8.5, 7.5, 0.85, P.clayDark);
    v.cylinderY(12, 11, 4, 6, 2.1, 0, P.porcelain);
    v.discY(12, 11, 6, 1.5, 1.5, P.leafBright, MAT_GLOSSY_BROTH);
    v.addSteamWisps(9, 10, 9, 2);
  }],
  ['drink_wuyi_rock_oolong_gaiwan', 'tableware_dishes_beverages_v19', '炭焙岩韵乌龙琥珀茶汤青花三才盖碗', (v) => {
    v.discY(8.5, 8.5, 3, 4.8, 4.8, P.porcelainBlue);
    sculptCeramicBowl(v, P.porcelain, P.porcelainBlue, P.brothGold);
    v.discY(11, 6.5, 10, 3.4, 3.4, P.porcelain);
    v.set(11, 11, 6, P.porcelainBlue);
    v.addSteamWisps(8, 11, 9, 2);
  }],
  ['drink_iced_honey_lemon_sparkler', 'tableware_dishes_beverages_v19', '蜂蜜鲜柠檬薄荷冰块气泡高脚冷饮杯', (v) => {
    v.cylinderY(8.5, 8.5, 2, 13, 3.8, 0, P.butterYellow, MAT_TRANSLUCENT_GLASS, 215);
    v.box(7, 10, 8, 9, 12, 10, P.iceCyan, MAT_TRANSLUCENT_GLASS, 225);
    v.discY(11.5, 9, 13, 1.8, 1.8, P.goldBright);
    v.box(6, 13, 8, 8, 15, 9, P.leafBright);
  }],
  ['drink_spiced_cinnamon_apple_hot_tea', 'tableware_dishes_beverages_v19', '热香料肉桂红苹果暖胃玻璃花果茶壶', (v) => {
    v.ellipsoid(8.5, 6.8, 8.5, 4.6, 4.0, 4.6, P.brothAmber, MAT_TRANSLUCENT_GLASS, 225);
    v.sphere(8.5, 7, 10, 1.5, P.appleRed);
    v.line3D(12, 6.5, 8.5, 15, 9.5, 8.5, 1.0, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
    v.box(3, 5, 8, 5, 10, 9, P.glassTint, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 11, 2.5, 2.5, P.oakWarm);
    v.addSteamWisps(8, 12, 8, 2);
  }],
  ['drink_fresh_pasture_warm_milk_pitcher', 'tableware_dishes_beverages_v19', '牧场鲜挤醇香热牛奶白瓷肚奶壶', (v) => {
    v.ellipsoid(8.5, 6.2, 8.5, 4.5, 4.2, 4.5, P.porcelain);
    v.cylinderY(8.5, 8.5, 9, 12, 3.1, 2.1, P.porcelain);
    v.discY(8.5, 8.5, 11, 2.4, 2.4, P.foamWhite, MAT_GLOSSY_BROTH);
    v.box(12, 5, 8, 14, 10, 9, P.porcelainBlue);
    v.addSteamWisps(8, 13, 8, 2);
  }],
  ['drink_marshmallow_velvet_hot_cocoa', 'tableware_dishes_beverages_v19', '浓郁棉花糖浮顶丝绒热可可红釉马克杯', (v) => {
    v.cylinderY(8, 8.5, 2, 11, 4.4, 3.2, P.rubyRed);
    v.discY(8, 8.5, 10, 3.5, 3.5, P.oakDark, MAT_GLOSSY_BROTH);
    v.box(6, 10, 8, 8, 12, 10, P.foamWhite);
    v.box(9, 10, 7, 10, 12, 9, P.foamWhite);
    v.box(12, 4, 8, 14, 9, 9, P.rubyRed);
    v.addSteamWisps(8, 13, 8, 2);
  }],
  ['drink_uji_matcha_velvet_latte_chawan', 'tableware_dishes_beverages_v19', '石磨宇治抹茶鲜奶拉花天目黑釉茶碗', (v) => {
    sculptCeramicBowl(v, P.ironDark, P.stoneMid, P.leafFresh);
    v.discY(8.5, 8.5, 8, 2.6, 2.0, P.foamWhite, MAT_GLOSSY_BROTH);
    v.set(8, 9, 9, P.leafBright);
  }],
  ['drink_charcoal_latte_coffee_cup', 'tableware_dishes_beverages_v19', '炭烧榛果郁金香拉花白瓷咖啡杯碟', (v) => {
    v.discY(8.5, 8.5, 2, 5.5, 5.5, P.porcelain);
    v.hemisphereBowl(8.5, 8, 8.5, 4.5, 4.4, 1.1, false, P.porcelain);
    v.discY(8.5, 8.5, 8, 3.6, 3.6, P.oakWarm, MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 8, 1.8, 1.8, P.foamWhite);
    v.box(12, 5, 8, 14, 8, 9, P.gold, MAT_SPECULAR_METAL);
  }],
  ['drink_steppe_butter_milk_tea_bowl', 'tableware_dishes_beverages_v19', '塞北咸香酥油炒米奶茶银边桦木碗', (v) => {
    sculptCeramicBowl(v, P.oakWarm, P.steelBright, P.parchment);
    v.discY(8.5, 8.5, 8, 1.8, 1.8, P.butterYellow, MAT_GLOSSY_BROTH);
    v.set(7, 9, 9, P.breadGolden);
    v.set(10, 9, 8, P.breadGolden);
    v.addSteamWisps(8, 11, 8, 2);
  }],
  ['drink_chilled_plum_osmanthus_pitcher', 'tableware_dishes_beverages_v19', '古法冰镇金桂乌梅酸梅汤玻璃冷泡壶', (v) => {
    v.cylinderY(8, 8.5, 2, 13, 4.2, 0, P.berryCrimson, MAT_TRANSLUCENT_GLASS, 225);
    v.set(7, 12, 10, P.goldBright);
    v.set(9, 12, 9, P.goldBright);
    v.box(12, 5, 8, 14, 11, 9, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 14: V19 7-SLOT BOUTIQUE FASHION GARMENTS & FLORIST BOUQUETS (42)
   * ----------------------------------------------------------------------- */
  ['fash_hat_admiral_tricorn', 'fashion_wardrobe_7slot_v19', '白鸥远洋船长金滚边羽饰三角帽', (v) => {
    // Triangular upturned 3-corner naval tricorn brim + gold braid + white plume
    v.line3D(3, 5, 11, 8.5, 5, 3, 2.2, '#1a2740');
    v.line3D(8.5, 5, 3, 14, 5, 11, 2.2, '#1a2740');
    v.line3D(3, 5, 11, 14, 5, 11, 2.2, '#1a2740');
    v.ellipsoid(8.5, 6.5, 8.5, 3.6, 2.6, 3.6, '#233554');
    v.line3D(3, 7, 11, 8.5, 7, 3, 0.72, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(8.5, 7, 3, 14, 7, 11, 0.72, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(3, 7, 11, 14, 7, 11, 0.72, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(10, 7, 8, 14, 13, 6, 1.15, P.foamWhite);
  }],
  ['fash_hat_plumed_cavalier', 'fashion_wardrobe_7slot_v19', '吟游骑士丝绒宽檐白翎礼帽', (v) => {
    v.discY(8.5, 8.5, 4, 6.4, 5.4, P.berryCrimson);
    v.ellipsoid(8.5, 7, 8.5, 3.9, 2.8, 3.7, P.rubyRed);
    v.cylinderY(8.5, 8.5, 5, 6, 4.2, 3.0, P.gold, MAT_SPECULAR_METAL);
    v.line3D(5, 6, 10, 12, 13, 6, 1.35, P.foamWhite);
    v.line3D(6, 7, 11, 10, 14, 7, 0.95, P.goldBright);
  }],
  ['fash_hat_bamboo_rain_kasa', 'fashion_wardrobe_7slot_v19', '青篾油纸农家锥顶避雨斗笠', (v) => {
    v.coneY(8.5, 8.5, 4, 12, 6.6, 0.8, P.bambooLight);
    v.cylinderY(8.5, 8.5, 4, 5, 6.6, 5.4, P.bamboo);
    v.cylinderY(8.5, 8.5, 7, 8, 4.4, 3.2, P.wicker);
    v.sphere(8.5, 12.2, 8.5, 1.2, P.oakDark);
  }],
  ['fash_hat_elven_silverleaf_wreath', 'fashion_wardrobe_7slot_v19', '翠枝银叶晨露白花编织花环冠', (v) => {
    v.cylinderY(8.5, 8.5, 5, 8, 5.6, 3.8, P.leafFresh);
    for (const [fx, fz, col] of [[8.5, 13.5, P.foamWhite], [4, 10, P.mithril], [13, 10, P.goldBright], [5.5, 4.5, P.foamWhite], [11.5, 4.5, P.rubyBright]]) {
      v.sphere(fx, 7.5, fz, 1.4, col, col === P.mithril ? MAT_EMISSIVE_GLOW : MAT_MATTE);
    }
  }],
  ['fash_hat_nomad_sable_ushanka', 'fashion_wardrobe_7slot_v19', '敕勒紫貂厚绒翻边护耳御寒冬帽', (v) => {
    v.ellipsoid(8.5, 8.5, 8.5, 4.8, 3.6, 4.6, P.leather);
    v.box(4, 6, 11, 13, 10, 13, P.oakDark);
    v.box(3, 3, 7, 5, 9, 11, P.oakDark);
    v.box(12, 3, 7, 14, 9, 11, P.oakDark);
    v.set(8, 9, 13, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_hat_astrolabe_spire_hat', 'fashion_wardrobe_7slot_v19', '星院观星导师靛青银星尖顶帽', (v) => {
    v.discY(8.5, 8.5, 3, 6.4, 6.4, '#1d3563');
    v.coneY(8.5, 8.5, 4, 14, 4.2, 1.1, '#264b8a');
    v.line3D(8.5, 13, 8.5, 12, 15, 6, 1.1, '#264b8a');
    v.cylinderY(8.5, 8.5, 4, 5, 4.4, 3.1, P.steelBright, MAT_SPECULAR_METAL);
    v.set(8, 9, 11, P.goldBright, MAT_EMISSIVE_GLOW);
  }],

  // --- Face Accessories (5) ---
  ['fash_face_noble_gold_monocle', 'fashion_wardrobe_7slot_v19', '王都鉴宝金丝圆框垂链单片眼镜', (v) => {
    v.cylinderY(8.5, 8.5, 6, 14, 4.6, 3.3, P.gold, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 9, 3.4, 3.4, P.iceCyan, MAT_TRANSLUCENT_GLASS, 210);
    v.line3D(12, 7, 10, 14, 2, 12, 0.7, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(14, 2, 12, 10, 2, 13, 0.7, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_face_scholar_round_glasses', 'fashion_wardrobe_7slot_v19', '星院典籍官银丝双圆框学者眼镜', (v) => {
    v.ellipsoid(5.5, 7, 10, 2.7, 2.7, 1.2, P.steelBright, MAT_SPECULAR_METAL);
    v.ellipsoid(11.5, 7, 10, 2.7, 2.7, 1.2, P.steelBright, MAT_SPECULAR_METAL);
    v.sphere(5.5, 7, 10.3, 1.8, P.iceCyan, MAT_TRANSLUCENT_GLASS, 210);
    v.sphere(11.5, 7, 10.3, 1.8, P.iceCyan, MAT_TRANSLUCENT_GLASS, 210);
    v.box(8, 7, 10, 9, 8, 11, P.gold, MAT_SPECULAR_METAL);
    v.line3D(3, 8, 10, 5, 10, 4, 0.7, P.steel);
    v.line3D(14, 8, 10, 12, 10, 4, 0.7, P.steel);
  }],
  ['fash_face_brass_furnace_goggles', 'fashion_wardrobe_7slot_v19', '铜砧熔炉防溅双筒黄铜护目风镜', (v) => {
    v.box(3, 6, 6, 14, 9, 10, P.leather);
    v.cylinderY(6, 11, 5, 10, 2.5, 1.5, P.brass, MAT_SPECULAR_METAL);
    v.cylinderY(11, 11, 5, 10, 2.5, 1.5, P.brass, MAT_SPECULAR_METAL);
    v.sphere(6, 7.5, 11.5, 1.6, P.flameMid, MAT_EMISSIVE_GLOW);
    v.sphere(11, 7.5, 11.5, 1.6, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['fash_face_velvet_opera_mask', 'fashion_wardrobe_7slot_v19', '晨辉歌剧夜宴紫绒金边半脸假面', (v) => {
    v.box(3, 5, 9, 14, 11, 11, P.grapePurple);
    v.box(4, 10, 9, 13, 12, 11, P.gold, MAT_SPECULAR_METAL);
    v.clearBox(5, 7, 8, 7, 9, 12);
    v.clearBox(10, 7, 8, 12, 9, 12);
    v.line3D(13, 9, 10, 15, 15, 7, 1.15, P.foamWhite);
    v.line3D(3, 5, 10, 3, 1, 11, 0.7, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_face_embroidered_silk_veil', 'fashion_wardrobe_7slot_v19', '蔷薇歌姬金缕珠链轻纱护颜面帘', (v) => {
    v.box(4, 10, 8, 13, 12, 11, P.gold, MAT_SPECULAR_METAL);
    v.box(4, 3, 9, 13, 10, 11, P.rubyBright, MAT_TRANSLUCENT_GLASS, 195);
    v.set(6, 10, 11, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(8, 9, 11, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(11, 10, 11, P.goldBright, MAT_EMISSIVE_GLOW);
  }],

  // --- Upper Outfits (6) ---
  ['fash_upper_royal_velvet_tailcoat', 'fashion_wardrobe_7slot_v19', '晨辉宫廷绯丝绒金排扣双燕尾礼服', (v) => {
    v.box(5, 5, 7, 12, 14, 10, P.berryCrimson);
    v.box(3, 7, 7, 5, 13, 10, P.rubyRed);
    v.box(12, 7, 7, 14, 13, 10, P.rubyRed);
    v.box(7, 8, 10, 10, 14, 11, P.foamWhite);
    // Twin swallowtail coat tails + gold buttons
    v.box(5, 2, 6, 7, 6, 9, P.berryCrimson);
    v.box(10, 2, 6, 12, 6, 9, P.berryCrimson);
    v.set(6, 9, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.set(11, 9, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.set(6, 11, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.set(11, 11, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_upper_elven_leafvein_tunic', 'fashion_wardrobe_7slot_v19', '翠枝叶脉银线刺绣收腰巡林短袄', (v) => {
    v.box(5, 4, 7, 12, 14, 10, P.leafDeep);
    v.box(3, 7, 7, 5, 13, 10, P.leafFresh);
    v.box(12, 7, 7, 14, 13, 10, P.leafFresh);
    v.box(5, 7, 6, 12, 8, 11, P.leather);
    v.line3D(7, 9, 11, 10, 13, 11, 0.65, P.mithril, MAT_SPECULAR_METAL);
    v.line3D(10, 9, 11, 7, 13, 11, 0.65, P.mithril, MAT_SPECULAR_METAL);
  }],
  ['fash_upper_sailor_striped_shirt', 'fashion_wardrobe_7slot_v19', '白鸥海港水手蓝白横条纹海魂衫', (v) => {
    for (let y = 4; y <= 13; y++) {
      const col = y % 2 === 0 ? P.sapphireBlue : P.foamWhite;
      v.box(5, y, 7, 12, y, 10, col);
      if (y >= 8) {
        v.box(3, y, 7, 5, y, 10, col);
        v.box(12, y, 7, 14, y, 10, col);
      }
    }
    v.box(6, 12, 10, 11, 14, 11, '#1d3f8a');
  }],
  ['fash_upper_blacksmith_leather_apron', 'fashion_wardrobe_7slot_v19', '铜砧厚牛皮铜铆钉挂锤铁匠围裙衫', (v) => {
    v.box(5, 5, 7, 12, 14, 10, P.parchmentAged);
    v.box(3, 8, 7, 5, 13, 10, P.parchmentAged);
    v.box(12, 8, 7, 14, 13, 10, P.parchmentAged);
    v.box(5, 3, 10, 12, 12, 11, P.leatherDark);
    v.box(6, 12, 10, 7, 15, 11, P.leather);
    v.box(10, 12, 10, 11, 15, 11, P.leather);
    v.set(6, 11, 11, P.brassBright, MAT_SPECULAR_METAL);
    v.set(11, 11, 11, P.brassBright, MAT_SPECULAR_METAL);
    v.box(8, 5, 11, 10, 8, 12, P.steel, MAT_SPECULAR_METAL);
  }],
  ['fash_upper_nomad_sable_deel', 'fashion_wardrobe_7slot_v19', '敕勒貂毛斜襟翻领云纹织锦骑射袍', (v) => {
    v.box(5, 3, 7, 12, 14, 10, '#264b77');
    v.box(3, 7, 7, 5, 13, 10, '#264b77');
    v.box(12, 7, 7, 14, 13, 10, '#264b77');
    v.line3D(6, 14, 11, 11, 8, 11, 1.0, P.oakDark);
    v.box(5, 7, 6, 12, 8, 11, P.rubyRed);
    v.set(8, 8, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_upper_tavern_bartender_vest', 'fashion_wardrobe_7slot_v19', '临河酒保白衬卷袖黑绒领结马甲衫', (v) => {
    v.box(4, 6, 7, 13, 14, 10, P.foamWhite);
    v.box(5, 4, 8, 12, 13, 11, P.ironDark);
    v.box(7, 9, 10, 10, 14, 11, P.foamWhite);
    v.box(7, 13, 11, 10, 13, 12, P.rubyRed);
  }],

  // --- Lower Outfits (4) ---
  ['fash_lower_velvet_pleated_skirt', 'fashion_wardrobe_7slot_v19', '王都舞会绯紫丝绒鎏金边百褶长裙', (v) => {
    v.coneY(8.5, 8.5, 2, 13, 6.0, 3.0, P.grapePurple);
    v.cylinderY(8.5, 8.5, 12, 14, 3.2, 0, P.gold, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 2, 3, 6.1, 4.9, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_lower_royal_riding_breeches', 'fashion_wardrobe_7slot_v19', '晨辉皇家骑士金线侧章修身白马裤', (v) => {
    v.box(5, 11, 7, 12, 14, 10, P.linenWhite);
    v.box(5, 13, 6, 12, 14, 11, P.leather);
    v.box(5, 2, 7, 8, 11, 10, P.linenWhite);
    v.box(9, 2, 7, 12, 11, 10, P.linenWhite);
    v.line3D(5, 3, 9, 5, 12, 9, 0.55, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(12, 3, 9, 12, 12, 9, 0.55, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_lower_forge_kneepad_trousers', 'fashion_wardrobe_7slot_v19', '铜砧锻炉铆皮厚护膝重帆布工装裤', (v) => {
    v.box(5, 11, 7, 12, 14, 10, P.oakWarm);
    v.box(5, 2, 7, 8, 11, 10, P.oakWarm);
    v.box(9, 2, 7, 12, 11, 10, P.oakWarm);
    v.box(5, 6, 10, 8, 9, 11, P.leatherDark);
    v.box(9, 6, 10, 12, 9, 11, P.leatherDark);
    v.set(8, 13, 11, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['fash_lower_dwarf_plaid_kilt', 'fashion_wardrobe_7slot_v19', '氏族红绿格呢毛皮腰包百褶重战裙', (v) => {
    v.coneY(8.5, 8.5, 3, 13, 5.4, 3.3, P.rubyRed);
    v.cylinderY(8.5, 8.5, 6, 8, 4.9, 0, P.leafDeep);
    v.cylinderY(8.5, 8.5, 12, 14, 3.5, 0, P.leatherDark);
    v.sphere(8.5, 9, 12, 1.6, P.oakWarm);
  }],

  // --- Footwear (5) ---
  ['fash_shoe_cavalier_cuffed_boots', 'fashion_wardrobe_7slot_v19', '金马刺宽翻口皇家火枪手高筒皮靴', (v) => {
    v.box(5, 2, 6, 9, 13, 10, P.leatherDark);
    v.box(4, 10, 5, 10, 13, 11, P.leatherTan);
    v.box(5, 2, 6, 14, 6, 10, P.leather);
    v.set(3, 4, 8, P.goldBright, MAT_SPECULAR_METAL);
    v.set(9, 8, 11, P.gold, MAT_SPECULAR_METAL);
  }],
  ['fash_shoe_straw_woven_sandals', 'fashion_wardrobe_7slot_v19', '稻草细编麻绳红系带行脚双草鞋', (v) => {
    v.box(3, 2, 5, 8, 4, 13, P.wicker);
    v.box(9, 2, 5, 14, 4, 13, P.wicker);
    v.line3D(4, 4, 8, 7, 6, 11, 0.75, P.rubyRed);
    v.line3D(10, 4, 8, 13, 6, 11, 0.75, P.rubyRed);
  }],
  ['fash_shoe_steeltoe_riveted_boots', 'fashion_wardrobe_7slot_v19', '铜砧包钢头双排铜铆钉防砸重工靴', (v) => {
    v.box(4, 2, 6, 9, 11, 11, P.leatherDark);
    v.box(4, 2, 6, 14, 6, 11, P.leather);
    v.box(11, 2, 6, 14, 6, 11, P.steelBright, MAT_SPECULAR_METAL);
    v.set(8, 8, 11, P.brassBright, MAT_SPECULAR_METAL);
    v.set(8, 10, 11, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['fash_shoe_court_buckle_brogues', 'fashion_wardrobe_7slot_v19', '王都宫廷金方扣黑漆皮红底礼鞋', (v) => {
    v.box(4, 2, 6, 14, 3, 11, P.rubyRed);
    v.box(4, 3, 6, 10, 7, 11, P.ironDark);
    v.box(9, 3, 6, 14, 6, 11, P.ironDark);
    v.box(9, 6, 7, 11, 8, 10, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_shoe_nomad_cloudtip_boots', 'fashion_wardrobe_7slot_v19', '敕勒白毛毡云头翘尖草原骑射长靴', (v) => {
    v.box(4, 3, 6, 9, 13, 10, '#264b77');
    v.box(4, 2, 6, 13, 6, 10, P.leather);
    v.box(12, 4, 7, 15, 8, 9, P.linenWhite);
    v.box(4, 12, 6, 9, 13, 10, P.rubyRed);
  }],

  // --- Cloaks & Backpieces (5) ---
  ['fash_cloak_herbalist_bamboo_basket', 'fashion_wardrobe_7slot_v19', '青竹藤编双肩采药背篓满载灵草花束', (v) => {
    v.cylinderY(8.5, 8.5, 2, 11, 4.8, 3.5, P.wicker);
    v.cylinderY(8.5, 8.5, 6, 7, 5.0, 3.7, P.bamboo);
    v.box(5, 4, 12, 6, 11, 13, P.leather);
    v.box(11, 4, 12, 12, 11, 13, P.leather);
    v.discY(8.5, 8.5, 11, 4.4, 4.4, P.leafFresh);
    v.sphere(7, 13, 9, 1.5, P.mushroomRed);
    v.sphere(10, 13, 8, 1.4, P.goldBright);
  }],
  ['fash_cloak_bard_lute_cape', 'fashion_wardrobe_7slot_v19', '游吟诗人绯紫半边披肩与斜背鲁特琴囊', (v) => {
    v.coneY(7.5, 8.5, 2, 13, 5.0, 2.5, P.berryCrimson);
    v.ellipsoid(10.5, 6.5, 10.5, 3.0, 3.6, 2.0, P.oakWarm);
    v.line3D(10.5, 9, 10.5, 13.5, 15, 9, 1.15, P.oakDark);
    v.set(8, 12, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_cloak_ermine_winter_greatcape', 'fashion_wardrobe_7slot_v19', '王都白鼬黑斑厚毛领绯绒御寒大氅', (v) => {
    v.coneY(8.5, 8.5, 2, 13, 6.0, 3.0, P.rubyRed);
    v.ellipsoid(8.5, 13, 8.5, 4.4, 2.0, 4.0, P.foamWhite);
    v.set(6, 13, 11, P.ironDark);
    v.set(10, 13, 11, P.ironDark);
    v.set(8, 12, 12, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_cloak_prospector_ore_creel', 'fashion_wardrobe_7slot_v19', '铜砧勘矿师铁箍木背篓满载紫晶金矿', (v) => {
    v.box(4, 2, 5, 13, 11, 12, P.oakWarm);
    v.box(4, 5, 5, 13, 6, 12, P.ironDark, MAT_SPECULAR_METAL);
    v.line3D(7, 11, 8, 6, 15, 9, 1.35, P.amethyst, MAT_EMISSIVE_GLOW);
    v.line3D(10, 11, 8, 11, 14, 8, 1.35, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['fash_cloak_swallowtail_heraldic_cape', 'fashion_wardrobe_7slot_v19', '晨辉王廷金绶纹章双燕尾礼服长披风', (v) => {
    v.box(4, 6, 7, 13, 14, 10, '#1d3f8a');
    v.box(4, 2, 7, 7, 6, 10, '#1d3f8a');
    v.box(10, 2, 7, 13, 6, 10, '#1d3f8a');
    v.box(5, 13, 7, 12, 15, 11, P.gold, MAT_SPECULAR_METAL);
    v.sphere(8.5, 10, 10.5, 1.5, P.goldBright, MAT_SPECULAR_METAL);
  }],

  // --- Waist Ornaments (5) ---
  ['fash_waist_brass_abacus_pendant', 'fashion_wardrobe_7slot_v19', '金库掌柜红铜五珠小算盘与账房钥匙腰挂', (v) => {
    v.box(3, 4, 8, 14, 13, 10, P.oakDark);
    v.box(4, 5, 8, 13, 12, 10, P.ironDark);
    for (const x of [5, 7, 9, 11, 12]) {
      v.line3D(x, 5, 10, x, 12, 10, 0.55, P.brassBright, MAT_SPECULAR_METAL);
      v.set(x, 7, 11, P.goldBright, MAT_SPECULAR_METAL);
      v.set(x, 10, 11, P.gold, MAT_SPECULAR_METAL);
    }
    v.cylinderY(8.5, 9, 13, 15, 1.6, 0.8, P.gold, MAT_SPECULAR_METAL);
  }],
  ['fash_waist_embroidered_herb_sachet', 'fashion_wardrobe_7slot_v19', '金线兰草刺绣红丝穗安神香囊荷包', (v) => {
    v.line3D(8.5, 12, 8.5, 8.5, 16, 8.5, 0.75, P.rubyRed);
    v.ellipsoid(8.5, 8, 8.5, 4.4, 4.0, 3.0, P.grapePurple);
    v.cylinderY(8.5, 8.5, 11, 12, 2.4, 0, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 8, 11, 1.4, P.goldBright, MAT_SPECULAR_METAL);
    v.box(7, 2, 8, 10, 4, 9, P.rubyRed);
  }],
  ['fash_waist_jade_sword_tassel', 'fashion_wardrobe_7slot_v19', '王廷羊脂白玉镂空环双绯穗礼剑腰佩', (v) => {
    v.line3D(8.5, 13, 8.5, 8.5, 16, 8.5, 0.75, P.gold);
    v.cylinderY(8.5, 8.5, 6, 13, 4.2, 1.8, P.celadon);
    v.sphere(8.5, 9.5, 9.5, 1.2, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.box(6, 2, 8, 7, 6, 9, P.rubyRed);
    v.box(10, 2, 8, 11, 6, 9, P.rubyRed);
  }],
  ['fash_waist_rum_pewter_flask_belt', 'fashion_wardrobe_7slot_v19', '水手黄铜方扣宽皮腰带挂锤纹锡扁酒壶', (v) => {
    v.cylinderY(8.5, 8.5, 9, 12, 5.6, 4.2, P.leatherDark);
    v.box(7, 9, 13, 10, 12, 14, P.brassBright, MAT_SPECULAR_METAL);
    v.box(6, 2, 10, 11, 9, 13, P.steelBright, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 11.5, 9, 11, 1.2, 0, P.brass, MAT_SPECULAR_METAL);
  }],
  ['fash_waist_alchemist_vial_holster', 'fashion_wardrobe_7slot_v19', '星院药剂师三色琉璃试剂斜挎皮挂带', (v) => {
    v.box(3, 5, 7, 14, 9, 10, P.leather);
    v.cylinderY(5.5, 10, 7, 13, 1.4, 0, P.rubyRed, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 10, 7, 13, 1.4, 0, P.emeraldGreen, MAT_EMISSIVE_GLOW);
    v.cylinderY(11.5, 10, 7, 13, 1.4, 0, P.sapphireBlue, MAT_EMISSIVE_GLOW);
  }],

  // --- Florist Fresh Flower Bouquets (6) ---
  ['florist_crimson_rose_bouquet', 'fashion_wardrobe_7slot_v19', '绯红丝带牛皮纸大马士革红玫瑰花束', (v) => {
    sculptFlowerBouquet3D(v, P.parchmentAged, P.rubyRed, P.rubyRed, P.berryCrimson);
  }],
  ['florist_amethyst_violet_bouquet', 'fashion_wardrobe_7slot_v19', '银纱包装香紫罗兰与蓝绣球鲜花束', (v) => {
    sculptFlowerBouquet3D(v, P.linenWhite, P.grapePurple, P.amethyst, P.sapphireBright);
  }],
  ['florist_golden_marigold_bouquet', 'fashion_wardrobe_7slot_v19', '暖阳麻布金盏万寿菊与小向日葵花束', (v) => {
    sculptFlowerBouquet3D(v, P.wicker, P.pumpkinOrange, P.goldBright, P.pumpkinOrange);
  }],
  ['florist_coral_tulip_bouquet', 'fashion_wardrobe_7slot_v19', '晨露白纸翠叶珊瑚橙粉郁金香花束', (v) => {
    sculptFlowerBouquet3D(v, P.foamWhite, P.emeraldGreen, P.crabCoral, P.rubyBright);
  }],
  ['florist_blush_camellia_bouquet', 'fashion_wardrobe_7slot_v19', '春樱绯粉重瓣山茶与白茉莉礼盒花束', (v) => {
    sculptFlowerBouquet3D(v, P.celadon, P.rubyBright, P.salmonStripe, P.foamWhite);
  }],
  ['florist_lavender_herb_bundle', 'fashion_wardrobe_7slot_v19', '麻绳捆扎高原紫薰衣草芬芳干花束', (v) => {
    v.coneY(8.5, 8.5, 2, 8, 1.8, 3.8, P.leafFresh);
    v.cylinderY(8.5, 8.5, 5, 7, 2.9, 0, P.rope);
    for (const [lx, lz] of [[6.5, 9.5], [8.5, 10.5], [10.5, 9.5], [7, 7], [10, 7], [8.5, 8.5]]) {
      v.line3D(lx, 8, lz, lx, 15, lz, 1.15, P.amethyst);
    }
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 15: V19 ALL 36 NATURAL PLANT & MINERAL CERAMIC DYE PASTE JARS (36)
   * ----------------------------------------------------------------------- */
  ['dye_madder_crimson', 'natural_dyes_36_v19', '茜草深绯红天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#b8292f', '#d9484e', P.leafFresh);
  }],
  ['dye_cochineal_scarlet', 'natural_dyes_36_v19', '胭脂虫绯朱红天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#d63a2f', '#f26457', P.goldBright);
  }],
  ['dye_pomegranate_ruby', 'natural_dyes_36_v19', '石榴皮暗酒红天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#7c1d2b', '#a82c3e', P.appleRed);
  }],
  ['dye_camellia_blush', 'natural_dyes_36_v19', '春山茶浅绯粉天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#e5989b', '#f4bcc0', P.foamWhite);
  }],
  ['dye_wild_rose_coral', 'natural_dyes_36_v19', '野蔷薇珊瑚粉天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#d86c70', '#ef9598', P.leafBright);
  }],
  ['dye_safflower_peach', 'natural_dyes_36_v19', '南境红花蜜桃杏天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#ec8f6a', '#f7b294', P.goldBright);
  }],
  ['dye_marigold_warm_yellow', 'natural_dyes_36_v19', '万寿菊明暖黄天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#eab308', '#fde047', P.leafFresh);
  }],
  ['dye_turmeric_dark_gold', 'natural_dyes_36_v19', '姜黄古暗金天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#c88a1e', '#eab34b', P.oakWarm);
  }],
  ['dye_ochre_terracotta', 'natural_dyes_36_v19', '赤铁赭石陶土橙天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#c2592b', '#e07a4d', P.stoneLight, '#d5c7b4');
  }],
  ['dye_amber_beeswax', 'natural_dyes_36_v19', '松脂蜂蜡琥珀黄天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#d99b38', '#f3bf63', P.honeyAmber);
  }],
  ['dye_autumn_maple_rust', 'natural_dyes_36_v19', '霜枫铁锈橘棕天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#9e3f24', '#c75a3a', P.pumpkinOrange);
  }],
  ['dye_sunflower_lemon', 'natural_dyes_36_v19', '向日葵嫩柠檬黄天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#f3cf55', '#fef08a', P.leafFresh);
  }],
  ['dye_malachite_emerald', 'natural_dyes_36_v19', '孔雀石翡翠绿天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#1f8a5b', '#34b37a', P.emeraldBright, '#d5c7b4');
  }],
  ['dye_mugwort_sage', 'natural_dyes_36_v19', '苦艾灰豆青天然草本染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#6d8b6a', '#8fad8c', P.leafBright);
  }],
  ['dye_bamboo_celadon', 'natural_dyes_36_v19', '竹叶粉青梅子绿天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#8ab07c', '#aad09c', P.bambooLight);
  }],
  ['dye_pine_needle_forest', 'natural_dyes_36_v19', '冷杉针深林墨绿天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#234832', '#386e4e', P.leafFresh);
  }],
  ['dye_moss_olive', 'natural_dyes_36_v19', '岩苔橄榄军绿天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#616f39', '#829352', P.mossGreen);
  }],
  ['dye_verdigris_mint', 'natural_dyes_36_v19', '铜绿薄荷青碧天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#48a999', '#6fd1c0', P.mithril, '#d5c7b4');
  }],
  ['dye_woad_indigo', 'natural_dyes_36_v19', '菘蓝古法靛青天然草本染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#264b77', '#3c6ca3', P.leafFresh);
  }],
  ['dye_lapis_royal_blue', 'natural_dyes_36_v19', '青金石皇家群青天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#1d3f8a', '#3560bd', P.goldBright, '#d5c7b4');
  }],
  ['dye_gentian_sky_azure', 'natural_dyes_36_v19', '高山龙胆晴空蔚蓝天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#4a8ec2', '#70b1e3', P.foamWhite);
  }],
  ['dye_hydrangea_mist_blue', 'natural_dyes_36_v19', '蓝绣球烟雨雾蓝天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#7b9bb8', '#a1bfd9', P.sapphireBright);
  }],
  ['dye_deep_sea_navy', 'natural_dyes_36_v19', '远洋墨乌深海军蓝天然染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#16263d', '#2b4366', P.steelBright);
  }],
  ['dye_glacier_ice_cyan', 'natural_dyes_36_v19', '冰川雪绒浅冰青天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#a8d0db', '#cbe9f2', P.iceCyan);
  }],
  ['dye_violet_amethyst', 'natural_dyes_36_v19', '香紫罗兰紫晶色天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#6c3d8e', '#8e57b5', P.amethyst);
  }],
  ['dye_lavender_lilac', 'natural_dyes_36_v19', '薰衣草浅丁香紫天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#9d84b7', '#bda6d6', P.leafFresh);
  }],
  ['dye_mulberry_plum', 'natural_dyes_36_v19', '熟桑葚暗梅子紫天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#4a2346', '#6e3869', P.rubyBright);
  }],
  ['dye_iris_twilight', 'natural_dyes_36_v19', '德国鸢尾暮光蓝紫天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#54457f', '#7564a6', P.goldBright);
  }],
  ['dye_walnut_deep_brown', 'natural_dyes_36_v19', '黑胡桃壳深浓褐天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#4d3323', '#704d37', P.oakLight);
  }],
  ['dye_oak_bark_tan', 'natural_dyes_36_v19', '橡树皮暖驼棕天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#8c623f', '#b08057', P.leafFresh);
  }],
  ['dye_chestnut_umber', 'natural_dyes_36_v19', '板栗壳焦茶褐天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#633d28', '#87573d', P.oakWarm);
  }],
  ['dye_raw_flax_oat', 'natural_dyes_36_v19', '原色亚麻燕麦米褐天然陶封染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#cbb799', '#e3d2b8', P.wheat || P.goldBright);
  }],
  ['dye_bone_porcelain_ivory', 'natural_dyes_36_v19', '白垩贝壳象牙瓷白天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#efeae0', '#ffffff', P.gold, '#c8beb0');
  }],
  ['dye_pearl_silver_grey', 'natural_dyes_36_v19', '珍珠母贝月影银灰天然染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#aeb5be', '#d0d7e0', P.steelEdge, '#d5c7b4');
  }],
  ['dye_slate_ash_charcoal', 'natural_dyes_36_v19', '青页岩炭炉深铅灰天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#4c525a', '#6e7680', P.steelBright, '#d5c7b4');
  }],
  ['dye_obsidian_pitch_black', 'natural_dyes_36_v19', '松烟黑曜石纯墨黑天然矿石染膏罐', (v) => {
    sculptDyePasteJar3D(v, '#1c1e24', '#383c47', P.goldBright, '#d5c7b4');
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 16: V19 ALL 12 MUSICAL INSTRUMENTS & 4 SONG SCORE SCROLLS (16)
   * ----------------------------------------------------------------------- */
  ['inst_oak_lute', 'bardic_instruments_v19', '橡木圆腹雕花音孔八弦鲁特琴', (v) => {
    v.ellipsoid(6.8, 6.2, 10, 3.8, 4.2, 2.6, P.oakWarm);
    v.discY(6.8, 10, 6, 1.5, 1.5, P.oakDark);
    v.set(7, 6, 12, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(9, 8.5, 9, 14.5, 14.5, 4.5, 1.15, P.oakDark);
    v.line3D(14.5, 14.5, 4.5, 13, 15.5, 6.5, 1.0, P.oakLight);
    v.line3D(6.5, 6.5, 12, 13.5, 13.5, 5.5, 0.52, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['inst_elven_gilded_harp', 'bardic_instruments_v19', '翠枝精灵鎏金天鹅柱竖琴', (v) => {
    v.box(4, 2, 7, 12, 4, 10, P.oakWarm);
    v.line3D(5, 3, 8.5, 5, 15, 8.5, 1.15, P.gold, MAT_SPECULAR_METAL);
    v.line3D(5, 15, 8.5, 13, 12, 8.5, 1.1, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(11, 3, 8.5, 13, 12, 8.5, 1.25, P.oakWarm);
    for (const x of [7, 8.5, 10]) {
      v.line3D(x, 4, 8.5, x, 13, 8.5, 0.5, P.steelEdge, MAT_EMISSIVE_GLOW);
    }
  }],
  ['inst_bamboo_transverse_flute', 'bardic_instruments_v19', '清风翠竹骨节红丝穗横笛', (v) => {
    v.line3D(3, 4, 13, 15, 14, 4, 1.15, P.bambooLight);
    v.sphere(6, 6.5, 10.8, 1.2, P.bamboo);
    v.sphere(10, 9.8, 7.8, 1.2, P.bamboo);
    v.sphere(13, 12.3, 5.5, 1.2, P.bamboo);
    // Hanging crimson silk tassel & jade bead
    v.sphere(4, 3.5, 13, 1.0, P.celadon, MAT_EMISSIVE_GLOW);
    v.box(3, 1, 13, 4, 4, 14, P.rubyRed);
  }],
  ['inst_highland_plaid_bagpipe', 'bardic_instruments_v19', '北境高地红绿格呢三音管风笛', (v) => {
    v.ellipsoid(8, 6.5, 9.5, 4.0, 2.8, 3.0, P.rubyRed);
    v.box(6, 5, 11, 10, 8, 12, P.leafDeep);
    v.line3D(7, 8, 9, 5, 15, 7, 0.9, P.oakDark);
    v.line3D(8.5, 8, 9, 8.5, 16, 7, 0.9, P.oakDark);
    v.line3D(10, 8, 9, 12, 14, 7, 0.9, P.oakDark);
    v.set(5, 15, 7, P.boneIvory);
    v.set(8, 16, 7, P.boneIvory);
    v.set(12, 14, 7, P.boneIvory);
    v.line3D(9, 5, 11, 13, 2, 13, 0.85, P.oakWarm);
  }],
  ['inst_steppe_morin_khuur', 'bardic_instruments_v19', '敕勒草原梯形共鸣箱雕花马头琴', (v) => {
    v.box(5, 2, 8, 10, 7, 11, P.oakWarm);
    v.box(6, 3, 11, 9, 6, 11, P.leatherTan);
    v.line3D(7.5, 7, 9.5, 7.5, 15, 9.5, 0.95, P.oakDark);
    // Carved horse-head scroll finial + crossing horsehair bow
    v.box(7, 14, 9, 10, 16, 11, P.oakWarm);
    v.line3D(3, 6, 12, 14, 9, 6, 0.65, P.bambooLight);
  }],
  ['inst_tavern_spruce_fiddle', 'bardic_instruments_v19', '酒馆琥珀云杉双F孔小提琴配琴弓', (v) => {
    v.ellipsoid(6.5, 5.2, 10, 3.2, 2.4, 1.8, P.brothAmber, MAT_GLOSSY_BROTH);
    v.ellipsoid(8.5, 8.2, 9, 2.5, 2.1, 1.7, P.brothAmber, MAT_GLOSSY_BROTH);
    v.line3D(9.5, 9.5, 8.5, 14, 14.5, 5.5, 0.95, P.oakDark);
    v.line3D(3, 9, 12, 14, 4, 6, 0.6, P.oakLight);
  }],
  ['inst_sailor_button_accordion', 'bardic_instruments_v19', '白鸥海港红风箱珍珠键钮水手手风琴', (v) => {
    v.box(3, 3, 7, 6, 12, 11, P.oakDark);
    v.box(11, 3, 7, 14, 12, 11, P.oakDark);
    for (let x = 6; x <= 10; x++) {
      const col = x % 2 === 0 ? P.rubyRed : P.parchment;
      v.box(x, 4, 7, x, 11, 11, col);
    }
    v.set(4, 6, 11, P.foamWhite);
    v.set(4, 9, 11, P.foamWhite);
    v.box(12, 5, 11, 13, 10, 12, P.foamWhite);
  }],
  ['inst_pearwood_pipa', 'bardic_instruments_v19', '花梨木半梨形面板曲颈四弦琵琶', (v) => {
    v.ellipsoid(7, 6, 10, 3.6, 4.5, 2.1, P.oakLight);
    v.ellipsoid(7, 5.8, 9.2, 3.4, 4.3, 1.8, P.clayDark);
    v.line3D(8.5, 9.5, 9.5, 13.5, 15, 6, 1.05, P.oakDark);
    v.box(6, 4, 12, 8, 5, 12, P.oakDark);
  }],
  ['inst_brass_hunting_horn', 'bardic_instruments_v19', '晨辉黄铜圆环盘管红绒握把猎号', (v) => {
    v.cylinderY(8.5, 8.5, 4, 12, 5.2, 3.4, P.brassBright, MAT_SPECULAR_METAL);
    v.coneY(12, 11, 8, 13, 1.6, 3.4, P.goldBright, MAT_SPECULAR_METAL);
    v.box(4, 7, 8, 6, 10, 10, P.rubyRed);
  }],
  ['inst_sheepskin_tambourine', 'bardic_instruments_v19', '羊皮鼓面六对黄铜响钹欢庆手鼓', (v) => {
    v.cylinderY(8.5, 8.5, 4, 8, 5.8, 4.5, P.oakWarm);
    v.discY(8.5, 8.5, 8, 4.7, 4.7, P.parchment);
    for (const [cx, cz] of [[3, 8.5], [14, 8.5], [5, 13], [12, 13], [5, 4], [12, 4]]) {
      v.sphere(cx, 6, cz, 1.15, P.goldBright, MAT_SPECULAR_METAL);
    }
  }],
  ['inst_pocket_silver_harmonica', 'bardic_instruments_v19', '旅人十方吹孔雕花纯银盖板口琴', (v) => {
    v.box(3, 5, 6, 14, 9, 11, P.oakWarm);
    v.box(3, 8, 6, 14, 10, 11, P.steelEdge, MAT_SPECULAR_METAL);
    v.box(3, 4, 6, 14, 5, 11, P.steelBright, MAT_SPECULAR_METAL);
    for (const x of [4, 6, 8, 10, 12]) {
      v.set(x, 7, 11, P.ironDark);
    }
  }],
  ['inst_crystal_glockenspiel', 'bardic_instruments_v19', '地下星晶八音阶发光音板双槌钟琴', (v) => {
    v.box(3, 3, 5, 14, 5, 12, P.oakDark);
    const cols = [P.sapphireBright, P.mithril, P.emeraldBright, P.goldBright, P.amethyst];
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 2;
      v.box(x, 5, 6, x + 1, 6, 12 - i * 0.6, cols[i], MAT_EMISSIVE_GLOW);
    }
    v.line3D(5, 8, 12, 11, 12, 7, 0.6, P.oakLight);
    v.sphere(11, 12, 7, 1.15, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['score_tavern_folk_scroll', 'bardic_instruments_v19', '麦酒欢歌酒馆民谣火漆曲谱卷轴', (v) => {
    sculptMusicScoreScroll3D(v, P.parchment, P.oakWarm, P.oakDark, P.rubyRed);
  }],
  ['score_maritime_shanty_scroll', 'bardic_instruments_v19', '怒涛扬帆远洋水手号子蓝印曲谱', (v) => {
    sculptMusicScoreScroll3D(v, P.linenWhite, P.brass, P.sapphireBlue, P.sapphireBright);
  }],
  ['score_pastoral_ballad_scroll', 'bardic_instruments_v19', '四境清风田园牧歌翠印金轴曲谱', (v) => {
    sculptMusicScoreScroll3D(v, P.parchment, P.bamboo, P.leafDeep, P.emeraldGreen);
  }],
  ['score_ancient_epic_tome_score', 'bardic_instruments_v19', '迷宫黄金乡古史诗鎏金五线谱乐典', (v) => {
    sculptMusicScoreScroll3D(v, P.goldBright, P.gold, P.berryCrimson, P.amethyst);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 17: V19 24 MINERAL ORES, 16 METALLURGY INGOTS & 24 ALCHEMY (64)
   * ----------------------------------------------------------------------- */
  ['ore_cuprite_copper', 'mining_metallurgy_alchemy_v19', '赤铜矿孔雀绿斑原生红铜矿簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, P.orichalcum, P.emeraldBright, MAT_SPECULAR_METAL, 'nugget');
  }],
  ['ore_cassiterite_tin', 'mining_metallurgy_alchemy_v19', '锡石矿黑褐金刚光泽四方晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, '#4a3d36', P.steelBright, MAT_SPECULAR_METAL, 'cubic');
  }],
  ['ore_hematite_iron', 'mining_metallurgy_alchemy_v19', '赤铁矿暗红肾状金属铁矿石簇', (v) => {
    sculptMineralOreCluster3D(v, P.ironDark, '#7c2f26', P.steel, MAT_SPECULAR_METAL, 'nugget');
  }],
  ['ore_galena_sphalerite', 'mining_metallurgy_alchemy_v19', '方铅闪锌矿银灰立方体伴琥珀晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, P.ironRim, P.steelEdge, MAT_SPECULAR_METAL, 'cubic');
  }],
  ['ore_native_silver', 'mining_metallurgy_alchemy_v19', '辉银矿树枝状雪亮自然银矿脉', (v) => {
    sculptMineralOreCluster3D(v, P.ironDark, P.steelBright, P.steelEdge, MAT_SPECULAR_METAL, 'prism');
  }],
  ['ore_gold_quartz', 'mining_metallurgy_alchemy_v19', '狗头金乳白石英母岩明金矿块', (v) => {
    sculptMineralOreCluster3D(v, P.foamWhite, P.gold, P.goldBright, MAT_SPECULAR_METAL, 'nugget');
  }],
  ['ore_deepwell_mithril', 'mining_metallurgy_alchemy_v19', '深井秘银天青星芒微光晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.ironMid, P.mithrilDeep, P.mithril, MAT_EMISSIVE_GLOW, 'prism');
  }],
  ['ore_mantle_orichalcum', 'mining_metallurgy_alchemy_v19', '地幔山铜玄武熔岩金橘辉光矿核', (v) => {
    sculptMineralOreCluster3D(v, P.truffleBlack, P.orichalcum, P.flameCore, MAT_EMISSIVE_GLOW, 'prism');
  }],
  ['fuel_anthracite_coal', 'mining_metallurgy_alchemy_v19', '高炉无烟精煤乌亮贝壳断口煤块', (v) => {
    sculptMineralOreCluster3D(v, '#1a1c20', '#2b2f38', P.ironRim, MAT_SPECULAR_METAL, 'cubic');
  }],
  ['flux_limestone_chunk', 'mining_metallurgy_alchemy_v19', '熔剂灰白层理方解石石灰岩块', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, P.parchment, P.linenWhite, MAT_MATTE, 'slab');
  }],
  ['mineral_quartz_silica_sand', 'mining_metallurgy_alchemy_v19', '高纯通透六棱柱水晶硅砂晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, P.glassTint, P.foamWhite, MAT_TRANSLUCENT_GLASS, 'prism');
  }],
  ['mineral_native_sulfur', 'mining_metallurgy_alchemy_v19', '火山喷口柠檬明黄自然硫磺晶块', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, '#eab308', '#fef08a', MAT_EMISSIVE_GLOW, 'nugget');
  }],
  ['mineral_saltpeter_frost', 'mining_metallurgy_alchemy_v19', '岩洞壁针状霜白芒硝火硝结晶', (v) => {
    sculptMineralOreCluster3D(v, P.soilDark, P.linenWhite, P.foamWhite, MAT_EMISSIVE_GLOW, 'prism');
  }],
  ['mineral_halite_rock_salt', 'mining_metallurgy_alchemy_v19', '玫瑰粉晶透亮立方大颗粒岩盐簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, P.salmonStripe, P.foamWhite, MAT_TRANSLUCENT_GLASS, 'cubic');
  }],
  ['mineral_obsidian_shard', 'mining_metallurgy_alchemy_v19', '火山玻璃镜面锋刃黑曜石原石簇', (v) => {
    sculptMineralOreCluster3D(v, P.truffleBlack, '#1c1f29', P.adamantine, MAT_SPECULAR_METAL, 'prism');
  }],
  ['flux_borax_crystal', 'mining_metallurgy_alchemy_v19', '焊金助熔乳白半透硼砂板晶块', (v) => {
    sculptMineralOreCluster3D(v, P.parchmentAged, P.porcelain, P.iceCyan, MAT_TRANSLUCENT_GLASS, 'slab');
  }],
  ['pigment_ore_malachite', 'mining_metallurgy_alchemy_v19', '同心环带翠绿孔雀石颜料原矿', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, P.emeraldGreen, P.emeraldBright, MAT_GLOSSY_BROTH, 'nugget');
  }],
  ['pigment_ore_lapis_lazuli', 'mining_metallurgy_alchemy_v19', '撒金星点皇家深蓝青金石原矿', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, '#1d3f8a', P.goldBright, MAT_SPECULAR_METAL, 'slab');
  }],
  ['pigment_ore_cinnabar', 'mining_metallurgy_alchemy_v19', '丹砂朱红金刚光泽辰砂晶体簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, P.chiliRed, P.rubyBright, MAT_EMISSIVE_GLOW, 'prism');
  }],
  ['pigment_ore_red_ochre', 'mining_metallurgy_alchemy_v19', '暖橘褐土状赤铁赭石颜料矿块', (v) => {
    sculptMineralOreCluster3D(v, P.clayDark, P.clayTerracotta, P.pumpkinOrange, MAT_MATTE, 'slab');
  }],
  ['gem_amethyst_crystal', 'mining_metallurgy_alchemy_v19', '玄武岩晶洞紫罗兰六棱紫水晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneDark, P.grapePurple, P.amethyst, MAT_EMISSIVE_GLOW, 'geode');
  }],
  ['gem_fluorite_glow', 'mining_metallurgy_alchemy_v19', '暗河夜光青碧八面体萤石晶簇', (v) => {
    sculptMineralOreCluster3D(v, P.ironDark, P.slimeCyan, P.emeraldBright, MAT_EMISSIVE_GLOW, 'cubic');
  }],
  ['gem_topaz_amber', 'mining_metallurgy_alchemy_v19', '酒黄通透斜方柱帝王托帕黄玉簇', (v) => {
    sculptMineralOreCluster3D(v, P.stoneMid, P.honeyAmber, P.goldBright, MAT_EMISSIVE_GLOW, 'prism');
  }],
  ['pigment_ore_white_chalk', 'mining_metallurgy_alchemy_v19', '白崖细腻雪白白垩粉笔矿石块', (v) => {
    sculptMineralOreCluster3D(v, P.stoneLight, P.linenWhite, P.foamWhite, MAT_MATTE, 'slab');
  }],

  // --- All 16 Metallurgy Smelted Ingots, Blanks, Hardware & Empty Vials ---
  ['ingot_tin_pewter', 'mining_metallurgy_alchemy_v19', '银白亮泽精炼白锡锭双叠砖', (v) => {
    sculptSmeltedIngotStack3D(v, P.steel, P.steelBright, P.foamWhite, 2);
  }],
  ['ingot_red_copper', 'mining_metallurgy_alchemy_v19', '玫瑰紫红高导纯紫铜铸锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.orichalcum, P.crabCoral, P.goldBright, 2);
  }],
  ['ingot_tin_bronze', 'mining_metallurgy_alchemy_v19', '古法锡铜合金暖褐青铜重锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.bronze, P.brass, P.goldBright, 2);
  }],
  ['ingot_naval_brass', 'mining_metallurgy_alchemy_v19', '白鸥船坞耐盐雾金黄海军黄铜锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.brass, P.brassBright, P.foamWhite, 2);
  }],
  ['ingot_sterling_silver', 'mining_metallurgy_alchemy_v19', '晨辉造币厂星印九二五纯银锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.platinum, P.steelEdge, P.sapphireBright, 2);
  }],
  ['ingot_fine_gold', 'mining_metallurgy_alchemy_v19', '王室金库皇冠火印足赤黄金条锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.gold, P.goldBright, P.rubyRed, 2);
  }],
  ['ingot_cast_pig_iron', 'mining_metallurgy_alchemy_v19', '高炉粗铸乌黑生铁沉重方锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.ironDark, P.ironRim, P.flameMid, 2);
  }],
  ['ingot_folded_fine_steel', 'mining_metallurgy_alchemy_v19', '百炼折叠寒光精钢标准母锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.ironRim, P.steelBright, P.steelEdge, 2);
  }],
  ['ingot_damascus_pattern_steel', 'mining_metallurgy_alchemy_v19', '流水旋焊云纹大马士革花纹钢锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.ironMid, P.steelEdge, P.mithril, 1);
    v.line3D(4, 6, 8, 13, 6, 10, 0.65, P.ironDark);
    v.line3D(4, 6, 10, 13, 6, 8, 0.65, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['ingot_deepwell_mithril_alloy', 'mining_metallurgy_alchemy_v19', '羽轻星辉深井秘银合金精锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.mithrilDeep, P.mithril, P.foamWhite, 2);
  }],
  ['ingot_mantle_orichalcum', 'mining_metallurgy_alchemy_v19', '太阳圣纹地幔山铜神铸金锭', (v) => {
    sculptSmeltedIngotStack3D(v, P.orichalcum, P.goldBright, P.flameCore, 2);
  }],
  ['blank_fine_steel_sword', 'mining_metallurgy_alchemy_v19', '未开刃红炽退火精钢长剑剑坯', (v) => {
    v.box(3, 2, 6, 14, 4, 11, P.oakDark);
    v.line3D(4, 5, 11, 14, 13, 5, 1.25, P.steel, MAT_SPECULAR_METAL);
    v.line3D(11, 10, 7, 14, 13, 5, 1.15, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['hardware_bronze_ship_rivets', 'mining_metallurgy_alchemy_v19', '船坞防锈青铜大帽船钉与铆钉盒', (v) => {
    v.box(4, 2, 5, 13, 6, 12, P.oakWarm);
    for (const [rx, rz] of [[6, 7], [9, 7], [11, 8], [7, 10], [10, 10]]) {
      v.line3D(rx, 6, rz, rx, 11, rz, 0.75, P.bronze, MAT_SPECULAR_METAL);
      v.discY(rx, rz, 11, 1.3, 1.3, P.brassBright, MAT_SPECULAR_METAL);
    }
  }],
  ['hardware_forged_horseshoes', 'mining_metallurgy_alchemy_v19', '驿站锻打七钉孔U形精铁马蹄铁对', (v) => {
    v.cylinderY(8, 8.5, 3, 6, 5.2, 3.2, P.ironMid, MAT_SPECULAR_METAL);
    v.clearBox(6, 2, 10, 10, 8, 15);
    v.cylinderY(9.5, 7.5, 6, 9, 4.6, 2.8, P.steel, MAT_SPECULAR_METAL);
    v.clearBox(8, 5, 9, 12, 10, 14);
  }],
  ['blank_silver_gilded_tableware', 'mining_metallurgy_alchemy_v19', '纯银鎏金高脚杯勺未錾刻礼器银坯', (v) => {
    v.discY(7, 8.5, 2, 2.8, 2.8, P.steelBright, MAT_SPECULAR_METAL);
    v.cylinderY(7, 8.5, 3, 10, 2.8, 1.8, P.platinum, MAT_SPECULAR_METAL);
    v.line3D(11, 3, 10, 14, 12, 6, 0.85, P.goldBright, MAT_SPECULAR_METAL);
    v.ellipsoid(11, 3.5, 10, 1.5, 1.0, 1.8, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['glass_clear_apothecary_vials', 'mining_metallurgy_alchemy_v19', '木架三支软木塞吹制清透空玻璃药瓶', (v) => {
    v.box(3, 2, 6, 14, 5, 11, P.oakWarm);
    for (const vx of [5.5, 8.5, 11.5]) {
      v.cylinderY(vx, 8.5, 5, 12, 1.45, 0.7, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
      v.cylinderY(vx, 8.5, 12, 14, 1.0, 0, P.oakLight);
    }
  }],

  // --- 24 Smelting Crucible, Alembic Retort, Pickaxes, Potions & Blade Oils ---
  ['forge_bellows_crucible', 'mining_metallurgy_alchemy_v19', '耐火石墨坩埚盛满滚沸赤金铁水', (v) => {
    v.cylinderY(8.5, 8.5, 2, 11, 5.2, 3.8, P.ironDark);
    v.discY(8.5, 8.5, 10, 4.0, 4.0, P.flameMid, MAT_EMISSIVE_GLOW);
    v.discY(8.5, 8.5, 11, 2.6, 2.6, P.flameCore, MAT_EMISSIVE_GLOW);
    v.box(8, 7, 13, 9, 11, 14, P.flameOuter, MAT_EMISSIVE_GLOW);
  }],
  ['alch_swan_neck_alembic_retort', 'mining_metallurgy_alchemy_v19', '炼金紫铜酒精灯曲颈琉璃蒸馏釜', (v) => {
    v.box(4, 2, 6, 10, 4, 11, P.brass, MAT_SPECULAR_METAL);
    v.set(7, 4, 9, P.flameCore, MAT_EMISSIVE_GLOW);
    v.ellipsoid(7, 8, 8.5, 3.6, 3.4, 3.6, P.glassTint, MAT_TRANSLUCENT_GLASS, 210);
    v.discY(7, 8.5, 7, 2.8, 2.8, P.emeraldGreen, MAT_EMISSIVE_GLOW);
    v.line3D(7, 11, 8.5, 13, 8, 8.5, 1.15, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
    v.sphere(13.5, 4.5, 8.5, 2.1, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['pick_bronze_pickaxe', 'mining_metallurgy_alchemy_v19', '橡木长柄锡青铜双尖勘矿十字镐', (v) => {
    v.line3D(4, 3, 13, 13, 13, 5, 1.0, P.oakWarm);
    v.line3D(8, 14, 8, 15, 9, 4, 1.35, P.bronze, MAT_SPECULAR_METAL);
    v.set(8, 14, 8, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['pick_steel_pickaxe', 'mining_metallurgy_alchemy_v19', '铁箍白蜡木柄百炼精钢破岩重镐', (v) => {
    v.line3D(4, 3, 13, 13, 13, 5, 1.05, P.oakDark);
    v.line3D(7, 14, 9, 15, 8, 4, 1.45, P.steelBright, MAT_SPECULAR_METAL);
    v.set(7, 14, 9, P.steelEdge, MAT_EMISSIVE_GLOW);
  }],
  ['pick_mithril_pickaxe', 'mining_metallurgy_alchemy_v19', '星纹黑檀柄深井秘银辉光宗师矿镐', (v) => {
    v.line3D(4, 3, 13, 13, 13, 5, 1.05, P.ironDark);
    v.line3D(7, 15, 9, 15, 8, 4, 1.5, P.mithril, MAT_EMISSIVE_GLOW);
    v.sphere(11.5, 11.5, 6.5, 1.5, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['alch_styptic_healing_draught', 'mining_metallurgy_alchemy_v19', '止血生肌蓍草红宝石圆腹药水瓶', (v) => {
    sculptPotionBottle(v, P.rubyRed, P.rubyBright, 4.6, 14);
    v.box(7, 5, 13, 10, 7, 13, P.linenWhite);
    v.set(8, 6, 13, P.rubyRed);
  }],
  ['alch_herbal_restorative_dew', 'mining_metallurgy_alchemy_v19', '百草归元银叶翡翠葫芦玉露瓶', (v) => {
    v.ellipsoid(8.5, 5.2, 8.5, 4.4, 3.2, 4.4, P.emeraldGreen, MAT_GLOSSY_BROTH);
    v.ellipsoid(8.5, 10.2, 8.5, 2.8, 2.4, 2.8, P.emeraldBright, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 7, 8, 2.4, 0, P.gold, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 12, 15, 1.4, 0, P.rubyRed);
  }],
  ['alch_antidote_miasma_draught', 'mining_metallurgy_alchemy_v19', '解毒清瘴苦艾青碧六角玻璃扁药瓶', (v) => {
    v.box(5, 3, 6, 12, 10, 11, P.slimeCyan, MAT_TRANSLUCENT_GLASS, 225);
    v.cylinderY(8.5, 8.5, 10, 13, 2.0, 0, P.glassTint, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 13, 15, 1.5, 0, P.oakLight);
  }],
  ['alch_nightvision_glow_eyedrops', 'mining_metallurgy_alchemy_v19', '夜视微光流萤胶头滴管琥珀小药瓶', (v) => {
    v.cylinderY(8.5, 8.5, 2, 9, 3.6, 0, P.clayDark);
    v.discY(8.5, 8.5, 6, 3.7, 3.7, P.goldBright, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 9, 11, 2.2, 0, P.ironDark);
    v.ellipsoid(8.5, 13, 8.5, 1.8, 2.4, 1.8, P.rubyRed);
  }],
  ['alch_frostward_warming_decoction', 'mining_metallurgy_alchemy_v19', '抗寒暖胃山姜红糖麻布封口热陶罐', (v) => {
    v.ellipsoid(8.5, 6.2, 8.5, 4.8, 4.2, 4.8, P.clayTerracotta);
    v.discY(8.5, 8.5, 10, 4.2, 4.2, P.parchment);
    v.cylinderY(8.5, 8.5, 9, 10, 3.8, 2.6, P.rubyRed);
    v.set(8, 6, 13, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['alch_underwater_breath_pills', 'mining_metallurgy_alchemy_v19', '水下闭气海藻碧蓝宝珠蜡丸锦盒', (v) => {
    v.box(4, 2, 5, 13, 6, 12, P.oakDark);
    v.sphere(6.8, 7, 8.5, 1.7, P.sapphireBright, MAT_EMISSIVE_GLOW);
    v.sphere(10.2, 7, 8.5, 1.7, P.iceCyan, MAT_EMISSIVE_GLOW);
    v.box(4, 6, 4, 13, 12, 5, P.gold, MAT_SPECULAR_METAL);
  }],
  ['alch_repellent_beeswax_balm', 'mining_metallurgy_alchemy_v19', '驱蚊避兽苦艾蜂蜡旋盖扁圆铜膏盒', (v) => {
    v.cylinderY(8.5, 8.5, 3, 7, 5.2, 0, P.brass, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 7, 4.4, 4.4, P.leafFresh, MAT_GLOSSY_BROTH);
    v.discY(12, 6, 8, 3.2, 3.2, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['alch_peppermint_smelling_salts', 'mining_metallurgy_alchemy_v19', '清醒薄荷冰晶翠绿磨砂玻璃嗅盐瓶', (v) => {
    v.cylinderY(8.5, 8.5, 2, 10, 3.5, 0, P.emeraldBright, MAT_TRANSLUCENT_GLASS, 220);
    v.sphere(8.5, 12.5, 8.5, 2.3, P.glassTint, MAT_SPECULAR_METAL);
  }],
  ['alch_soothing_burn_unguent', 'mining_metallurgy_alchemy_v19', '清凉退火雪绒花白瓷青边敷膏小盅', (v) => {
    v.cylinderY(8.5, 8.5, 2, 9, 4.6, 0, P.porcelain);
    v.cylinderY(8.5, 8.5, 8, 9, 4.7, 3.5, P.porcelainBlue);
    v.discY(8.5, 8.5, 9, 3.6, 3.6, P.iceCyan, MAT_GLOSSY_BROTH);
  }],
  ['alch_featherfall_wind_draught', 'mining_metallurgy_alchemy_v19', '轻身缓落银羽饰颈天青风暴药水瓶', (v) => {
    sculptPotionBottle(v, P.iceCyan, P.foamWhite, 4.3, 14);
    v.line3D(11, 8, 9, 15, 14, 6, 1.1, P.foamWhite);
  }],
  ['alch_coagulant_golden_powder', 'mining_metallurgy_alchemy_v19', '急效凝血红绳折叠油纸金疮药散包', (v) => {
    v.box(4, 3, 6, 13, 10, 11, P.parchment);
    v.line3D(4, 6.5, 11, 13, 6.5, 11, 0.65, P.rubyRed);
    v.line3D(8.5, 3, 11, 8.5, 10, 11, 0.65, P.rubyRed);
    v.discY(12, 11.5, 3, 2.2, 2.2, P.goldBright);
  }],
  ['alch_silver_exorcism_blade_oil', 'mining_metallurgy_alchemy_v19', '银粉驱魔圣印方肩水晶涂剑油瓶', (v) => {
    v.box(5, 2, 6, 12, 11, 11, P.platinum, MAT_SPECULAR_METAL);
    v.box(6, 4, 11, 11, 9, 12, P.sapphireBright, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 11, 15, 1.8, 0, P.gold, MAT_SPECULAR_METAL);
  }],
  ['alch_antirust_honing_oil', 'mining_metallurgy_alchemy_v19', '铁匠铺长细弯嘴防锈亚麻磨刃油壶', (v) => {
    v.coneY(7.5, 8.5, 2, 10, 4.8, 2.0, P.brass, MAT_SPECULAR_METAL);
    v.line3D(8, 9, 8.5, 15, 14, 8.5, 0.75, P.brassBright, MAT_SPECULAR_METAL);
    v.box(3, 4, 8, 5, 8, 9, P.ironMid, MAT_SPECULAR_METAL);
  }],
  ['alch_pine_resin_fire_flask', 'mining_metallurgy_alchemy_v19', '松脂黑油缠麻布燃火引信燃烧陶瓶', (v) => {
    v.ellipsoid(8.5, 6, 8.5, 4.8, 4.2, 4.8, P.clayDark);
    v.cylinderY(8.5, 8.5, 5, 7, 5.0, 3.8, P.rope);
    v.cylinderY(8.5, 8.5, 9, 12, 1.8, 0, P.linenWhite);
    v.sphere(9.5, 13.5, 8.5, 1.6, P.flameMid, MAT_EMISSIVE_GLOW);
    v.set(10, 15, 9, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['alch_black_powder_sapper_charge', 'mining_metallurgy_alchemy_v19', '深井开山麻绳捆扎双管黑火药爆破包', (v) => {
    v.box(4, 3, 6, 13, 9, 11, P.rubyRed);
    v.box(6, 3, 6, 7, 9, 11, P.rope);
    v.box(10, 3, 6, 11, 9, 11, P.rope);
    v.line3D(8.5, 9, 8.5, 12, 14, 9, 0.7, P.parchment);
    v.sphere(12.5, 14.5, 9, 1.3, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['alch_magnesium_signal_flare', 'mining_metallurgy_alchemy_v19', '远洋求救红漆铜帽刺目镁粉信号弹', (v) => {
    v.line3D(4, 3, 12, 12, 12, 6, 1.75, P.chiliRed);
    v.sphere(4, 3, 12, 1.8, P.brass, MAT_SPECULAR_METAL);
    v.sphere(13.5, 13.5, 5, 2.2, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['alch_smoke_escape_pellet', 'mining_metallurgy_alchemy_v19', '斥候藤编外壳灰紫迷雾瞬发烟雾弹丸', (v) => {
    v.sphere(8, 6.5, 9, 4.2, P.ironMid);
    v.line3D(5, 6, 12, 11, 7, 12, 0.75, P.rope);
    v.sphere(11, 11.5, 7, 2.3, P.stoneLight, MAT_STEAM_WISP, 185);
    v.sphere(8, 13, 8, 1.9, P.amethyst, MAT_STEAM_WISP, 160);
  }],
  ['alch_toad_venom_edge_paste', 'mining_metallurgy_alchemy_v19', '毒蟾耳腺紫绿警示封蜡涂刃麻痹膏罐', (v) => {
    sculptDyePasteJar3D(v, '#4d7c0f', '#7e22ce', P.emeraldBright, '#3a3532');
  }],
  ['alch_climber_chalk_pouch', 'mining_metallurgy_alchemy_v19', '峭壁攀岩者束口麂皮雪白镁白垩粉袋', (v) => {
    v.ellipsoid(8.5, 6.5, 8.5, 4.6, 4.4, 4.2, P.leatherTan);
    v.cylinderY(8.5, 8.5, 10, 12, 3.8, 2.4, P.rubyRed);
    v.discY(8.5, 8.5, 12, 2.8, 2.8, P.foamWhite);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 18: V19 SMALL-CRITTER DROPS, AGRARIAN & CIVIC EMBLEMS (40)
   * ----------------------------------------------------------------------- */
  ['drop_firefly_dew_vial', 'critter_drops_and_civic_v19', '夏夜流萤金绿微光晨露水晶小吊瓶', (v) => {
    sculptPotionBottle(v, '#a3e635', '#fef08a', 4.2, 14);
    v.set(7, 7, 12, P.flameCore, MAT_EMISSIVE_GLOW);
    v.set(10, 6, 12, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['drop_wild_honeycomb_beeswax', 'critter_drops_and_civic_v19', '野橡林流蜜六角金黄蜂巢与纯蜂蜡砖', (v) => {
    v.box(4, 3, 6, 12, 12, 10, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.box(5, 5, 10, 11, 11, 11, P.goldBright, MAT_GLOSSY_BROTH);
    v.set(7, 9, 11, P.brothAmber);
    v.set(9, 7, 11, P.brothAmber);
    v.box(9, 2, 10, 14, 5, 13, P.butterYellow);
  }],
  ['drop_golden_sea_urchin_roe', 'critter_drops_and_civic_v19', '礁石紫黑棘刺海胆半壳盛满金黄海胆黄', (v) => {
    v.hemisphereBowl(8.5, 8, 8.5, 5.4, 4.8, 1.4, false, '#2b1d38');
    v.discY(8.5, 8.5, 8, 4.0, 4.0, P.eggYolk, MAT_GLOSSY_BROTH);
    for (const [sx, sz] of [[3, 8], [14, 8], [8, 3], [8, 14], [4, 12], [13, 12]]) {
      v.set(sx, 7, sz, '#1a1224');
    }
  }],
  ['drop_coconut_crab_giant_claw', 'critter_drops_and_civic_v19', '南洋巨型椰子蟹紫红重甲大螯与雪白蟹肉', (v) => {
    v.ellipsoid(8, 7, 8.5, 4.6, 3.2, 3.2, P.crabRed);
    v.line3D(11, 7, 8.5, 15, 11, 7, 1.5, P.berryCrimson);
    v.line3D(11, 6, 9, 14, 8, 11, 1.2, P.crabCoral);
    v.sphere(4.5, 6.5, 9.5, 2.0, P.foamWhite);
  }],
  ['drop_blind_river_white_shrimp', 'critter_drops_and_civic_v19', '地下暗河冰晶通透弯身甜白盲虾对', (v) => {
    v.line3D(5, 8, 10, 11, 10, 8, 1.8, P.glassTint, MAT_TRANSLUCENT_GLASS, 225);
    v.line3D(11, 10, 8, 13, 6, 9, 1.35, P.foamWhite);
    v.line3D(4, 9, 11, 2, 13, 13, 0.55, P.iceCyan);
    v.line3D(6, 4, 10, 11, 5, 8, 1.5, P.foamWhite);
  }],
  ['drop_marsh_toad_antidote_dew', 'critter_drops_and_civic_v19', '沼泽花背蟾酥琥珀金绿解毒凝露小瓶', (v) => {
    sculptPotionBottle(v, '#65a30d', P.goldBright, 4.3, 13);
    v.sphere(13, 4, 11, 1.5, P.mossGreen);
  }],
  ['drop_iridescent_wing_scale_dust', 'critter_drops_and_civic_v19', '幻彩蓝闪蝶星屑鳞粉水晶试管', (v) => {
    v.line3D(5, 3, 11, 12, 13, 6, 2.1, P.sapphireBright, MAT_EMISSIVE_GLOW);
    v.line3D(6, 4, 11, 10, 10, 8, 1.5, P.amethyst, MAT_EMISSIVE_GLOW);
    v.sphere(12.5, 13.8, 5.5, 1.5, P.oakLight);
  }],
  ['drop_oak_stag_beetle_horn', 'critter_drops_and_civic_v19', '古橡树大锹甲乌亮分叉几丁质巨颚角', (v) => {
    v.box(5, 2, 7, 12, 5, 11, '#3b2316');
    v.line3D(6, 5, 9, 4, 14, 9, 1.3, '#542f1c', MAT_SPECULAR_METAL);
    v.line3D(11, 5, 9, 13, 14, 9, 1.3, '#542f1c', MAT_SPECULAR_METAL);
    v.set(6, 11, 9, '#542f1c');
    v.set(11, 11, 9, '#542f1c');
  }],
  ['drop_spiral_tidal_conch_shell', 'critter_drops_and_civic_v19', '白鸥潮间带螺旋彩纹粉唇大海螺壳', (v) => {
    v.coneY(8.5, 8.5, 3, 14, 5.0, 1.1, P.parchment);
    v.cylinderY(8.5, 8.5, 6, 7, 4.4, 0, P.brothAmber);
    v.cylinderY(8.5, 8.5, 9, 10, 3.2, 0, P.clayTerracotta);
    v.box(8, 3, 11, 12, 8, 13, P.salmonStripe);
  }],
  ['drop_wave_polished_nacre_shell', 'critter_drops_and_civic_v19', '海浪抛光虹彩扇形珍珠母贝壳含明珠', (v) => {
    v.discY(8.5, 8.5, 3, 5.6, 4.8, P.celadon);
    v.box(4, 4, 4, 13, 11, 6, P.platinum, MAT_SPECULAR_METAL);
    v.sphere(8.5, 5.5, 9.5, 1.8, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['drop_painted_terrapin_scute', 'critter_drops_and_civic_v19', '清溪彩纹泽龟自然脱落金线六角背甲片', (v) => {
    v.ellipsoid(8.5, 6.5, 8.5, 5.2, 3.4, 4.6, P.shellTurtle);
    v.line3D(5, 9, 8.5, 12, 9, 8.5, 0.7, P.goldBright);
    v.line3D(8.5, 9, 5, 8.5, 9, 12, 0.7, P.chiliRed);
  }],
  ['drop_alpine_snow_ginseng_root', 'critter_drops_and_civic_v19', '霜脊高山红绳捆扎人形老雪参须根', (v) => {
    v.line3D(8.5, 5, 8.5, 8.5, 13, 8.5, 1.8, P.parchment);
    v.cylinderY(8.5, 8.5, 11, 12, 2.0, 0, P.rubyRed);
    v.line3D(8, 6, 8.5, 5, 2, 10, 0.85, P.parchmentAged);
    v.line3D(9, 6, 8.5, 12, 2, 7, 0.85, P.parchmentAged);
    v.box(7, 13, 8, 10, 15, 9, P.leafFresh);
  }],
  ['drop_brocade_koi_gold_scale', 'critter_drops_and_civic_v19', '护城河吉祥大正三色锦鲤鎏金红斑巨鳞', (v) => {
    v.ellipsoid(8.5, 8, 8.5, 4.8, 5.2, 1.6, P.gold, MAT_SPECULAR_METAL);
    v.sphere(7.5, 9, 9.5, 2.1, P.chiliRed, MAT_GLOSSY_BROTH);
    v.set(9, 11, 10, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['drop_redtail_scorpion_venom_sac', 'critter_drops_and_civic_v19', '荒原红尾沙蝎弯钩尾针与紫晶毒腺囊', (v) => {
    v.sphere(7.5, 6, 9, 3.4, P.grapePurple, MAT_GLOSSY_BROTH);
    v.line3D(9, 7, 9, 13, 12, 8, 1.35, P.crabRed);
    v.line3D(13, 12, 8, 9, 14, 9, 1.0, P.truffleBlack);
    v.set(8, 14, 9, P.emeraldBright, MAT_EMISSIVE_GLOW);
  }],
  ['drop_shed_lizard_medicinal_tail', 'critter_drops_and_civic_v19', '岩缝蓝尾石龙子入药青碧鳞片断尾', (v) => {
    v.line3D(4, 4, 11, 9, 8, 8, 1.9, P.mossGreen);
    v.line3D(9, 8, 8, 14, 13, 6, 1.2, P.sapphireBright, MAT_GLOSSY_BROTH);
  }],
  ['drop_amber_midge_resin_drop', 'critter_drops_and_civic_v19', '远古松林金透虫珀水滴树脂凝块', (v) => {
    v.coneY(8.5, 8.5, 7, 14, 4.2, 0.9, P.honeyAmber, MAT_TRANSLUCENT_GLASS, 225);
    v.ellipsoid(8.5, 6, 8.5, 4.4, 3.4, 4.4, P.gold, MAT_TRANSLUCENT_GLASS, 225);
    v.box(8, 6, 9, 9, 8, 10, P.truffleBlack);
  }],
  ['drop_calcified_reef_starfish', 'critter_drops_and_civic_v19', '浅滩钙化珊瑚朱红五角星海星标本', (v) => {
    v.sphere(8.5, 5, 8.5, 2.4, P.crabCoral);
    for (const [tx, tz] of [[8.5, 14], [3, 10], [14, 10], [5, 3.5], [12, 3.5]]) {
      v.line3D(8.5, 5, 8.5, tx, 4, tz, 1.35, P.crabRed);
    }
    v.set(8, 7, 8, P.foamWhite);
  }],
  ['drop_warm_fire_flint_core', 'critter_drops_and_civic_v19', '火山熔蜥巢穴余温赤红火燧晶核', (v) => {
    sculptMineralOreCluster3D(v, P.truffleBlack, P.flameOuter, P.flameCore, MAT_EMISSIVE_GLOW, 'nugget');
  }],
  ['drop_ferric_chitin_carapace', 'critter_drops_and_civic_v19', '矿脉噬铁甲虫冷钢蓝黑弧面重甲壳', (v) => {
    v.ellipsoid(8.5, 6.8, 8.5, 5.2, 3.8, 4.6, '#233044', MAT_SPECULAR_METAL);
    v.line3D(8.5, 9, 4.5, 8.5, 9, 12.5, 0.7, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['drop_calico_whisker_lucky_charm', 'critter_drops_and_civic_v19', '街巷三花猫落须红金织锦招福御守袋', (v) => {
    v.box(5, 3, 7, 12, 12, 10, P.rubyRed);
    v.box(6, 12, 7, 11, 13, 10, P.gold, MAT_SPECULAR_METAL);
    v.box(7, 6, 10, 10, 9, 11, P.goldBright);
    v.line3D(4, 10, 11, 13, 6, 11, 0.55, P.foamWhite);
  }],
  ['crop_cloud_cotton_boll', 'critter_drops_and_civic_v19', '日耀农庄裂萼蓬松雪白三朵棉花桃枝', (v) => {
    v.line3D(8.5, 2, 8.5, 8.5, 10, 8.5, 0.9, P.oakDark);
    v.sphere(6.5, 10, 9.5, 2.3, P.foamWhite);
    v.sphere(10.5, 10.5, 8.5, 2.3, P.foamWhite);
    v.sphere(8.5, 12.5, 7.5, 2.2, P.linenWhite);
  }],
  ['crop_silverstream_flax_bundle', 'critter_drops_and_civic_v19', '银溪农田淡蓝小花金韧亚麻茎束', (v) => {
    v.cylinderY(8.5, 8.5, 2, 11, 3.4, 0, P.parchmentAged);
    v.cylinderY(8.5, 8.5, 6, 7, 3.7, 0, P.rope);
    v.sphere(7, 12.5, 9.5, 1.4, P.sapphireBright);
    v.sphere(10, 12.5, 8, 1.4, P.sapphireBright);
    v.sphere(8.5, 13, 7, 1.3, P.leafFresh);
  }],
  ['crop_cloudpeak_tea_leaves', 'critter_drops_and_civic_v19', '云峰茶园竹编圆簸箕摊晾一芽两叶春茶', (v) => {
    v.discY(8.5, 8.5, 3, 6.2, 6.2, P.bambooLight);
    v.cylinderY(8.5, 8.5, 4, 5, 6.2, 5.0, P.wicker);
    v.discY(8.5, 8.5, 4, 5.1, 5.1, P.leafDeep);
    v.ellipsoid(8.5, 5.5, 8.5, 3.6, 1.4, 3.4, P.leafBright);
  }],
  ['crop_dye_madder_woad_basket', 'critter_drops_and_civic_v19', '染坊柳编篮盛茜草红根与菘蓝靛青鲜叶', (v) => {
    v.cylinderY(8.5, 8.5, 2, 7, 5.2, 3.8, P.wicker);
    v.sphere(6.5, 8.5, 9, 2.2, P.rubyRed);
    v.sphere(10.5, 8.5, 8.5, 2.2, '#264b77');
    v.sphere(8.5, 9.5, 7, 1.9, P.goldBright);
  }],
  ['pet_alpine_dairy_goat', 'critter_drops_and_civic_v19', '高山牧场铜铃弯角雪白产奶山羊', (v) => {
    v.box(5, 5, 6, 11, 9, 10, P.foamWhite);
    v.box(5, 2, 6, 6, 5, 7, P.parchment);
    v.box(10, 2, 6, 11, 5, 7, P.parchment);
    v.box(5, 2, 9, 6, 5, 10, P.parchment);
    v.box(10, 2, 9, 11, 5, 10, P.parchment);
    v.box(10, 8, 7, 14, 12, 10, P.foamWhite);
    v.line3D(11, 12, 7, 9, 15, 6, 0.8, P.oakWarm);
    v.line3D(11, 12, 10, 9, 15, 11, 0.8, P.oakWarm);
    v.set(11, 7, 9, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['pet_golden_laying_hen', 'critter_drops_and_civic_v19', '农庄草窝红冠金羽咯咯下蛋肥母鸡', (v) => {
    v.discY(8.5, 8.5, 3, 5.2, 5.2, P.wicker);
    v.ellipsoid(8, 6.8, 8.5, 3.8, 3.0, 3.2, P.breadGolden);
    v.sphere(11, 9.5, 8.5, 2.0, P.goldBright);
    v.box(10, 11, 8, 12, 13, 9, P.chiliRed);
    v.set(13, 9, 8, P.pumpkinOrange);
    v.sphere(5, 5, 11, 1.2, P.eggWhite);
  }],

  // --- 14 Civic Commercial Building & Homestead Facility 3D Emblems ---
  ['civic_royal_prison_iron_gate', 'critter_drops_and_civic_v19', '王城铁栅石拱火炬治安牢狱门楼徽', (v) => {
    v.box(3, 2, 6, 6, 14, 11, P.stoneDark);
    v.box(11, 2, 6, 14, 14, 11, P.stoneDark);
    v.box(3, 12, 6, 14, 15, 11, P.stoneMid);
    for (const x of [7, 8.5, 10]) {
      v.line3D(x, 2, 9, x, 12, 9, 0.65, P.ironDark, MAT_SPECULAR_METAL);
    }
    v.set(5, 9, 12, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['civic_auction_golden_gavel', 'critter_drops_and_civic_v19', '皇家八角大拍卖行胡桃木音座与鎏金拍槌', (v) => {
    v.cylinderY(8.5, 9, 2, 5, 4.8, 0, P.oakDark);
    v.cylinderY(8.5, 9, 5, 6, 4.2, 3.0, P.gold, MAT_SPECULAR_METAL);
    v.line3D(4, 11, 12, 12, 8, 7, 1.0, P.oakWarm);
    v.cylinderY(11.5, 7.5, 7, 12, 2.2, 0, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['civic_fashion_boutique_mannequin', 'critter_drops_and_civic_v19', '锦绣绸缎成衣庄绯金礼服立裁木人台', (v) => {
    v.discY(8.5, 8.5, 2, 3.4, 3.4, P.oakDark);
    v.line3D(8.5, 3, 8.5, 8.5, 15, 8.5, 0.85, P.brass, MAT_SPECULAR_METAL);
    v.coneY(8.5, 8.5, 5, 10, 4.4, 2.2, P.rubyRed);
    v.box(6, 10, 7, 11, 14, 10, P.berryCrimson);
    v.box(7, 9, 7, 10, 10, 11, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['civic_luthier_conservatory_crest', 'critter_drops_and_civic_v19', '天籁乐器坊雕花拱窗与金弦竖琴门徽', (v) => {
    v.box(4, 2, 6, 13, 14, 9, P.oakDark);
    v.box(5, 3, 9, 12, 13, 10, P.parchment);
    v.ellipsoid(8.5, 6.5, 11, 2.6, 3.0, 1.5, P.oakWarm);
    v.line3D(8.5, 9, 11, 8.5, 14, 11, 0.9, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['civic_florist_garden_flower_cart', 'critter_drops_and_civic_v19', '芬芳花艺铺绿白条遮阳篷鲜花木推车', (v) => {
    v.box(3, 4, 6, 14, 8, 11, P.oakWarm);
    v.discY(6, 11.5, 3, 2.1, 2.1, P.oakDark);
    v.discY(11.5, 11.5, 3, 2.1, 2.1, P.oakDark);
    v.box(3, 12, 5, 14, 14, 12, P.emeraldGreen);
    v.box(6, 12, 5, 8, 14, 12, P.foamWhite);
    v.box(10, 12, 5, 12, 14, 12, P.foamWhite);
    v.sphere(6, 9, 9, 1.5, P.rubyRed);
    v.sphere(9, 9, 9, 1.5, P.goldBright);
    v.sphere(12, 9, 9, 1.5, P.amethyst);
  }],
  ['civic_coaching_post_stables', 'critter_drops_and_civic_v19', '四方官道车马大驿站暖灯木马厩门楼', (v) => {
    v.box(3, 2, 6, 14, 10, 11, P.oakWarm);
    v.coneY(8.5, 8.5, 10, 14, 6.4, 1.4, P.clayTerracotta);
    v.clearBox(6, 2, 8, 11, 8, 12);
    v.sphere(14, 9, 11, 1.35, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['civic_banquet_three_story_tower', 'critter_drops_and_civic_v19', '三层飞檐翘角双红灯笼迎宾大酒楼', (v) => {
    v.box(4, 2, 6, 13, 11, 11, P.oakDark);
    v.box(3, 6, 5, 14, 7, 12, P.chiliRed);
    v.box(3, 10, 5, 14, 11, 12, P.chiliRed);
    v.coneY(8.5, 8.5, 11, 15, 6.2, 1.2, P.gold);
    v.set(4, 9, 12, P.flameMid, MAT_EMISSIVE_GLOW);
    v.set(13, 9, 12, P.flameMid, MAT_EMISSIVE_GLOW);
  }],
  ['civic_timber_stone_material_yard', 'critter_drops_and_civic_v19', '木石砖瓦建材行松木原木垛与青石砖堆', (v) => {
    v.line3D(3, 3, 7, 13, 3, 7, 1.6, P.oakWarm);
    v.line3D(3, 3, 10, 13, 3, 10, 1.6, P.oakWarm);
    v.line3D(3, 6, 8.5, 13, 6, 8.5, 1.6, P.oakLight);
    v.box(7, 7, 6, 14, 11, 12, P.stoneMid);
    v.box(8, 11, 7, 13, 13, 11, P.clayTerracotta);
  }],
  ['civic_village_well_barter_stall', 'critter_drops_and_civic_v19', '村口木顶摇把古石井与果蔬杂货地摊', (v) => {
    v.cylinderY(7.5, 8.5, 2, 7, 4.2, 2.6, P.stoneMid);
    v.discY(7.5, 8.5, 5, 2.5, 2.5, P.sapphireBlue, MAT_GLOSSY_BROTH);
    v.box(4, 7, 8, 5, 13, 9, P.oakDark);
    v.box(10, 7, 8, 11, 13, 9, P.oakDark);
    v.coneY(7.5, 8.5, 12, 15, 5.0, 1.0, P.wicker);
    v.sphere(13, 3.5, 11, 1.6, P.pumpkinOrange);
  }],
  ['fac_windmill_grist_tower', 'critter_drops_and_civic_v19', '四翼白帆木十字旋转石基风车磨坊塔', (v) => {
    v.coneY(8.5, 7.5, 2, 13, 4.5, 2.4, P.parchment);
    v.coneY(8.5, 7.5, 12, 15, 3.0, 0.8, P.clayTerracotta);
    v.line3D(3, 6, 11, 14, 15, 11, 1.05, P.linenWhite);
    v.line3D(3, 15, 11, 14, 6, 11, 1.05, P.linenWhite);
    v.sphere(8.5, 10.5, 11.5, 1.2, P.oakDark);
  }],
  ['fac_wrought_iron_glass_greenhouse', 'critter_drops_and_civic_v19', '锻铁尖拱通透琉璃阳光育苗小温室', (v) => {
    v.box(3, 2, 5, 14, 4, 12, P.clayTerracotta);
    v.box(4, 4, 6, 13, 11, 11, P.iceCyan, MAT_TRANSLUCENT_GLASS, 190);
    v.coneY(8.5, 8.5, 11, 14, 5.2, 1.0, P.glassTint, MAT_TRANSLUCENT_GLASS, 195);
    v.sphere(8.5, 6.5, 8.5, 2.4, P.leafFresh);
    v.set(8, 9, 9, P.rubyRed);
  }],
  ['fac_apiary_grapevine_pergola', 'critter_drops_and_civic_v19', '庄园黄顶木蜂箱与垂挂紫葡萄藤花架', (v) => {
    v.box(3, 2, 5, 4, 13, 6, P.oakWarm);
    v.box(13, 2, 5, 14, 13, 6, P.oakWarm);
    v.box(3, 12, 5, 14, 14, 12, P.leafFresh);
    v.sphere(6, 11, 11, 1.5, P.grapePurple);
    v.sphere(11, 11, 10, 1.5, P.grapePurple);
    v.box(6, 2, 7, 11, 8, 11, P.butterYellow);
    v.box(5, 8, 6, 12, 9, 12, P.oakDark);
  }],
  ['fac_stone_cheese_wine_cellar', 'critter_drops_and_civic_v19', '石砌拱门橡木陈酿酒桶与金轮干酪地窖', (v) => {
    v.box(3, 2, 5, 14, 13, 10, P.stoneDark);
    v.box(5, 3, 8, 12, 10, 12, P.oakWarm);
    v.discY(6.5, 12.5, 4, 2.1, 2.1, P.cheeseGold);
    v.cylinderY(11, 12, 3, 7, 2.1, 0, P.oakDark);
  }],
  ['fac_orchard_oak_cider_press', 'critter_drops_and_civic_v19', '果园铁箍橡木螺旋栅格鲜苹果西打压榨机', (v) => {
    v.discY(8.5, 8.5, 2, 5.2, 5.2, P.oakDark);
    v.cylinderY(8.5, 8.5, 3, 10, 3.8, 0, P.oakWarm);
    v.cylinderY(8.5, 8.5, 5, 6, 4.0, 2.8, P.ironDark, MAT_SPECULAR_METAL);
    v.line3D(8.5, 10, 8.5, 8.5, 15, 8.5, 0.95, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(5, 14, 8.5, 12, 14, 8.5, 0.85, P.oakDark);
    v.set(8, 3, 13, P.honeyAmber, MAT_GLOSSY_BROTH);
  }],

  /* -------------------------------------------------------------------------
   * CATEGORY 19: V19 WAVE 6~9 PELAGIC 8-ISLAND CURIOS, SHIPWRIGHT & RENOVATION
   *              MATERIALS, SPECIALIZED SHOP PROPS & HEIRLOOM RELICS (76)
   * ----------------------------------------------------------------------- */
  ['pelagic_spruce_soundboard_plank', 'pelagic_renovation_and_props_v19', '三年海风云杉音板木纹板', (v) => {
    // Quarter-sawn golden Sitka spruce luthier tonewood board with sound-hole rosette & fine grain lines
    v.box(4, 2, 5, 13, 4, 13, P.oakDark);
    v.box(4, 3, 6, 13, 14, 9, P.cuttingBoard);
    v.box(5, 4, 9, 12, 13, 10, P.parchment);
    for (let gx = 5; gx <= 12; gx += 2) {
      v.line3D(gx, 4, 10, gx, 13, 10, 0.45, P.oakLight);
    }
    v.cylinderY(8.5, 9.8, 8, 9, 2.1, 1.1, P.oakDark);
    v.set(8, 9, 10, P.brassBright, MAT_SPECULAR_METAL);
    v.set(9, 12, 10, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['pelagic_barnacle_shipwreck_coffer', 'pelagic_renovation_and_props_v19', '藤壶包裹的沉船古遗物匣', (v) => {
    // Waterlogged sea-oak coffer encrusted with calcareous white/teal barnacles, red coral & brass lock
    v.box(3, 2, 5, 14, 8, 12, P.oakDark);
    v.box(3, 8, 5, 14, 11, 12, '#3a4a48');
    v.box(4, 3, 5, 5, 11, 12, P.bronze, MAT_SPECULAR_METAL);
    v.box(12, 3, 5, 13, 11, 12, P.bronze, MAT_SPECULAR_METAL);
    v.box(8, 6, 12, 9, 9, 13, P.gold, MAT_SPECULAR_METAL);
    // Conical barnacle clusters & coral branch
    v.coneY(5, 12, 4, 7, 1.6, 0.7, P.boneIvory);
    v.set(5, 7, 12, P.stoneDark);
    v.coneY(11, 11, 9, 12, 1.7, 0.8, P.celadon);
    v.set(11, 12, 11, P.ironDark);
    v.coneY(7, 7, 11, 13, 1.5, 0.7, P.porcelain);
    v.line3D(12, 11, 8, 14, 15, 7, 0.7, P.crabCoral);
    v.line3D(13, 13, 7, 15, 14, 9, 0.6, P.crabRed);
  }],
  ['pelagic_ambergris_oak_cask', 'pelagic_renovation_and_props_v19', '灰琥珀龙涎香木桶', (v) => {
    v.cylinderY(8.5, 8.5, 2, 11, 5.2, 0, P.oakWarm);
    v.cylinderY(8.5, 8.5, 4, 5, 5.4, 4.0, P.ironMid, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 8, 9, 5.4, 4.0, P.brass, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 11, 4.3, 4.3, '#8b8378', MAT_GLOSSY_BROTH);
    // Marbled waxy grey-gold ambergris chunks mounded on top
    v.ellipsoid(7.5, 12.2, 9, 2.2, 1.6, 2.0, '#a89f8d', MAT_GLOSSY_BROTH);
    v.ellipsoid(10, 12, 7.8, 1.9, 1.5, 1.8, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.set(8, 14, 9, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(10, 13, 8, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['pelagic_volcanic_pumice_block', 'pelagic_renovation_and_props_v19', '蜂窝多孔火山浮石', (v) => {
    v.box(3, 2, 4, 14, 4, 13, P.ironDark);
    v.ellipsoid(8.5, 8.2, 8.5, 5.4, 4.8, 4.9, '#b7afa4');
    v.ellipsoid(9.2, 9.0, 9.0, 4.2, 3.8, 3.8, '#cfc7bc');
    // Carved porous honeycomb vesicles across the pumice faces
    const pores = [[6, 8, 12], [9, 7, 13], [11, 9, 12], [8, 11, 11], [12, 8, 9], [10, 11, 7], [7, 12, 8], [13, 6, 8]];
    for (const [px, py, pz] of pores) {
      v.clearVoxel(px, py, pz);
      v.set(px, py - 1, pz - 1, P.stoneDark);
    }
  }],
  ['pelagic_astral_silver_string_spool', 'pelagic_renovation_and_props_v19', '星辉银弦线轴', (v) => {
    // Turned wooden spool flanges + gleaming coiled astral-silver luthier wire
    v.discY(8.5, 8.5, 2, 5.0, 5.0, P.oakDark);
    v.discY(8.5, 8.5, 3, 4.8, 4.8, P.oakWarm);
    v.cylinderY(8.5, 8.5, 4, 11, 3.6, 0, P.platinum, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 6, 7, 3.8, 2.5, P.mithril, MAT_EMISSIVE_GLOW);
    v.cylinderY(8.5, 8.5, 9, 10, 3.8, 2.5, P.steelEdge, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 12, 4.9, 4.9, P.oakWarm);
    v.discY(8.5, 8.5, 13, 4.5, 4.5, P.oakLight);
    v.clearBox(8, 11, 8, 9, 14, 9);
    // Loose silver filament curling out with starlight glint
    v.line3D(11, 8, 11, 15, 11, 13, 0.6, P.mithril, MAT_EMISSIVE_GLOW);
    v.set(15, 12, 13, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['pelagic_whalebone_bridge_blank', 'pelagic_renovation_and_props_v19', '鲸骨琴码坯', (v) => {
    // Velvet luthier pad + carved ivory whalebone violin/morin-khuur bridge with acoustic heart cutouts
    v.box(3, 2, 5, 14, 3, 13, P.berryCrimson);
    v.box(4, 3, 7, 6, 6, 10, P.boneIvory);
    v.box(11, 3, 7, 13, 6, 10, P.boneIvory);
    v.box(4, 6, 7, 13, 12, 10, P.boneIvory);
    v.box(5, 12, 7, 12, 13, 10, P.linenWhite);
    // Carved acoustic holes & top string notches
    v.clearBox(6, 8, 7, 7, 10, 11);
    v.clearBox(10, 8, 7, 11, 10, 11);
    v.clearBox(8, 4, 7, 9, 6, 11);
    v.set(6, 13, 9, P.gold, MAT_SPECULAR_METAL);
    v.set(9, 13, 9, P.gold, MAT_SPECULAR_METAL);
    v.set(11, 13, 9, P.gold, MAT_SPECULAR_METAL);
  }],
  ['mat_white_ash_ship_timber_log', 'pelagic_renovation_and_props_v19', '白蜡修船原木', (v) => {
    // Diagonal seasoned white-ash timber log with bark underside, pale sapwood rings & iron timber dog
    v.line3D(3, 4, 12, 14, 7, 5, 3.1, P.oakWarm);
    v.line3D(3, 4, 12, 14, 7, 5, 2.3, P.parchment);
    v.discY(4, 12, 4, 2.5, 2.5, P.parchment);
    v.set(4, 5, 12, P.oakWarm);
    v.line3D(8, 8, 9, 11, 8, 7, 0.7, P.ironMid, MAT_SPECULAR_METAL);
    v.box(6, 2, 6, 12, 3, 11, P.oakDark);
  }],
  ['mat_pine_resin_black_pitch_pail', 'pelagic_renovation_and_props_v19', '松脂黑沥青提桶', (v) => {
    v.coneY(8.5, 8.5, 2, 11, 4.2, 5.3, P.ironMid, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 10, 11, 5.4, 4.3, P.ironRim, MAT_SPECULAR_METAL);
    // Glossy jet-black pine-tar pitch meniscus + amber resin swirl + drip
    v.discY(8.5, 8.5, 10, 4.4, 4.4, '#1d2026', MAT_GLOSSY_BROTH);
    v.set(7, 11, 10, P.steelBright, MAT_GLOSSY_BROTH);
    v.set(10, 10, 8, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.line3D(6, 7, 13, 6, 10, 13, 0.65, '#1d2026', MAT_GLOSSY_BROTH);
    // Arching iron wire bail handle & caulking brush
    v.line3D(3, 11, 8.5, 8.5, 15, 8.5, 0.65, P.steel, MAT_SPECULAR_METAL);
    v.line3D(8.5, 15, 8.5, 14, 11, 8.5, 0.65, P.steel, MAT_SPECULAR_METAL);
    v.line3D(11, 10, 10, 15, 15, 12, 0.75, P.oakLight);
  }],
  ['mat_seasoned_oak_plank_bundle', 'pelagic_renovation_and_props_v19', '风干橡木板材捆', (v) => {
    // Three stacked courses of kiln-seasoned oak planks strapped with twin hemp ropes
    for (let layer = 0; layer < 3; layer++) {
      const y0 = 2 + layer * 3;
      const col = layer % 2 === 0 ? P.oakWarm : P.oakLight;
      v.box(3, y0, 4, 14, y0 + 2, 7, col);
      v.box(3, y0, 8, 14, y0 + 2, 10, mixHex(col, P.cuttingBoard, 0.4));
      v.box(3, y0, 11, 14, y0 + 2, 13, col);
    }
    // Twin rope bindings around lumber stack
    v.box(5, 2, 3, 6, 11, 14, P.rope);
    v.box(11, 2, 3, 12, 11, 14, P.rope);
    v.set(6, 11, 9, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['mat_chamfered_granite_ashlar_pallet', 'pelagic_renovation_and_props_v19', '切角花岗条石托盘', (v) => {
    // Sturdy timber mason pallet + 4 chamfered pale-granite ashlar blocks
    v.box(2, 2, 3, 15, 3, 14, P.oakWarm);
    v.box(3, 1, 4, 5, 2, 13, P.oakDark);
    v.box(12, 1, 4, 14, 2, 13, P.oakDark);
    v.box(3, 4, 4, 8, 8, 8, P.stoneLight);
    v.box(9, 4, 4, 14, 8, 8, P.stoneMid);
    v.box(3, 4, 9, 8, 8, 13, P.stoneMid);
    v.box(9, 4, 9, 14, 8, 13, P.stoneLight);
    // Top stacked dressed ashlar keystone
    v.box(5, 9, 6, 12, 13, 11, P.porcelain);
    v.box(6, 13, 7, 11, 13, 10, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['mat_kiln_blue_grey_roof_tile_stack', 'pelagic_renovation_and_props_v19', '青灰窑烧屋瓦摞', (v) => {
    v.box(3, 2, 4, 14, 3, 13, P.oakWarm);
    // Stacked scalloped waves of blue-grey glazed clay roof tiles
    for (let row = 0; row < 3; row++) {
      const z0 = 5 + row * 3;
      for (let tier = 0; tier < 4; tier++) {
        const y = 4 + tier * 2;
        const shade = tier % 2 === 0 ? '#607080' : '#7b8c9e';
        v.box(4, y, z0, 7, y + 1, z0 + 2, shade, MAT_GLOSSY_BROTH);
        v.box(8, y + 1, z0, 10, y + 1, z0 + 2, '#475462');
        v.box(10, y, z0, 13, y + 1, z0 + 2, shade, MAT_GLOSSY_BROTH);
      }
    }
  }],
  ['mat_retted_flax_tow_bundle', 'pelagic_renovation_and_props_v19', '亚麻长绒束', (v) => {
    // Silky combed flax tow sheaf tied at waist with royal-blue weaver's ribbon
    v.ellipsoid(8.5, 5.0, 8.5, 4.6, 3.2, 3.8, P.parchment);
    v.cylinderY(8.5, 8.5, 7, 10, 3.1, 0, P.parchmentAged);
    v.ellipsoid(8.5, 12.5, 8.5, 4.3, 2.8, 3.5, P.linenWhite);
    v.cylinderY(8.5, 8.5, 8, 9, 3.4, 2.2, P.sapphireBlue);
    v.box(8, 6, 12, 9, 8, 13, P.sapphireBright);
    v.line3D(6, 4, 11, 7, 14, 11, 0.55, P.goldBright);
    v.line3D(10, 4, 11, 10, 14, 11, 0.55, P.foamWhite);
  }],
  ['mat_tanned_deerskin_yak_hide_roll', 'pelagic_renovation_and_props_v19', '鞣制鹿皮与牦牛皮卷', (v) => {
    // Two stacked cylindrical tanned leather & fleece-lined yak hide rolls cinched with leather straps
    for (let x = 3; x <= 14; x++) {
      v.cylinderY(x, 7, 3, 7, 2.4, 0, P.leatherTan);
    }
    v.box(4, 3, 5, 13, 7, 9, P.leather);
    v.box(4, 7, 6, 13, 12, 11, P.leatherTan);
    v.box(5, 8, 11, 12, 11, 12, P.woolWhite);
    // Spiral rolled end-caps & rawhide buckle straps
    v.discY(4, 9, 9, 2.4, 2.4, P.woolWhite);
    v.set(4, 9, 9, P.leatherDark);
    v.box(6, 3, 5, 7, 12, 12, P.leatherDark);
    v.box(11, 3, 5, 12, 12, 12, P.leatherDark);
    v.set(6, 9, 12, P.brassBright, MAT_SPECULAR_METAL);
    v.set(11, 9, 12, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['mat_tarred_oakum_caulk_pack', 'pelagic_renovation_and_props_v19', '焦油麻絮补船板包', (v) => {
    v.box(3, 2, 5, 13, 9, 8, P.oakWarm);
    v.cylinderY(8, 11, 3, 7, 3.2, 1.5, P.rope);
    v.discY(8, 11, 7, 3.0, 3.0, '#2a2421', MAT_GLOSSY_BROTH);
    v.line3D(11, 3, 10, 15, 13, 6, 0.85, P.oakLight);
    v.box(13, 11, 4, 16, 14, 8, P.oakDark);
  }],
  ['mat_albatross_pinion_chalk_box', 'pelagic_renovation_and_props_v19', '白垩崖信天翁落羽与白垩匣', (v) => {
    v.box(3, 2, 6, 13, 6, 12, P.oakWarm);
    v.box(4, 6, 7, 8, 8, 11, P.linenWhite);
    v.box(9, 6, 7, 12, 9, 11, P.porcelain);
    // Sweeping snow-white albatross primary wing feather rising diagonally
    v.line3D(5, 6, 10, 15, 16, 4, 0.75, P.goldBright);
    v.line3D(6, 8, 11, 14, 15, 6, 1.55, P.foamWhite);
    v.line3D(7, 9, 12, 13, 14, 8, 1.1, P.glassTint);
  }],
  ['mat_ship_charter_wax_deed', 'pelagic_renovation_and_props_v19', '船坞封蜡航海船契卷', (v) => {
    sculptMusicScoreScroll3D(v, P.parchment, P.brassBright, P.sapphireBlue, P.rubyRed);
    // Miniature golden ship anchor emblem stamped on charter face
    v.line3D(8, 7, 10, 8, 11, 9, 0.65, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(6, 7, 10, 10, 7, 10, 0.65, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['mat_pelagic_bluefin_tuna', 'pelagic_renovation_and_props_v19', '远洋蓝鳍金枪鱼', (v) => {
    // Plump torpedo-bodied pelagic bluefin tuna with metallic navy back, silver belly & yellow finlets
    v.ellipsoid(8.5, 7.5, 8.5, 6.0, 3.1, 2.6, P.fishSilver, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 8.6, 8.5, 5.6, 2.0, 2.3, P.sapphireBlue, MAT_SPECULAR_METAL);
    v.ellipsoid(8.5, 6.3, 8.8, 5.0, 1.5, 2.1, P.fishBelly, MAT_SPECULAR_METAL);
    // Crescent lunate caudal fin & golden dorsal finlets
    v.line3D(2, 7, 8.5, 1, 12, 8.5, 0.85, P.sapphireBlue);
    v.line3D(2, 7, 8.5, 1, 3, 8.5, 0.85, P.sapphireBlue);
    v.box(7, 11, 8, 10, 13, 9, P.fishBlue);
    v.set(4, 10, 9, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(6, 10, 9, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(12, 8, 11, P.ironDark);
    v.set(13, 8, 11, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['mat_pelagic_silver_swordfish', 'pelagic_renovation_and_props_v19', '银吻长剑鱼', (v) => {
    v.ellipsoid(7.5, 7.5, 8.5, 4.8, 2.4, 2.1, P.steelBright, MAT_SPECULAR_METAL);
    v.ellipsoid(7.5, 8.4, 8.5, 4.5, 1.5, 1.9, P.fishBlue, MAT_SPECULAR_METAL);
    // Long rapier swordfish bill rostrum + tall crescent dorsal sail
    v.line3D(11, 7.8, 8.5, 16, 8.2, 8.5, 0.65, P.steelEdge, MAT_SPECULAR_METAL);
    v.line3D(7, 9, 8.5, 5, 14, 8.5, 0.95, P.sapphireBlue);
    v.line3D(2, 7.5, 8.5, 1, 11, 8.5, 0.75, P.fishBlue);
    v.line3D(2, 7.5, 8.5, 1, 4, 8.5, 0.75, P.fishBlue);
    v.set(10, 8, 10, P.ironDark);
  }],
  ['mat_tempered_skylight_glass_frame', 'pelagic_renovation_and_props_v19', '阳光花房钢化玻璃板与红铜框', (v) => {
    // Slanted red-copper skylight mullion frame enclosing translucent crystal panes with diagonal glare
    v.box(3, 2, 5, 14, 4, 13, P.bronzeDark);
    v.box(4, 4, 6, 13, 13, 10, P.orichalcum, MAT_SPECULAR_METAL);
    v.box(5, 5, 7, 8, 12, 11, P.glassTint, MAT_TRANSLUCENT_GLASS, 210);
    v.box(9, 5, 7, 12, 12, 11, P.iceCyan, MAT_TRANSLUCENT_GLASS, 210);
    v.box(8, 4, 7, 9, 13, 11, P.bronze, MAT_SPECULAR_METAL);
    v.line3D(5, 6, 11, 7, 11, 11, 0.55, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.line3D(10, 6, 11, 12, 11, 11, 0.55, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['mat_cedar_heartwood_beam_stack', 'pelagic_renovation_and_props_v19', '防虫香柏心材大梁垛', (v) => {
    v.box(2, 2, 5, 15, 5, 8, P.clayTerracotta);
    v.box(2, 2, 9, 15, 5, 12, P.oakWarm);
    v.box(3, 6, 7, 14, 10, 10, '#9e4f32');
    // Mortise & tenon joinery peg details
    v.box(14, 7, 8, 16, 9, 9, P.cuttingBoard);
    v.set(6, 10, 9, P.oakLight);
    v.set(11, 10, 9, P.oakLight);
  }],
  ['mat_black_iron_firebrick_crate', 'pelagic_renovation_and_props_v19', '高炉耐火砖与黄铜铆件箱', (v) => {
    v.box(3, 2, 4, 14, 8, 13, P.ironDark, MAT_SPECULAR_METAL);
    v.box(4, 8, 5, 8, 11, 9, P.clayTerracotta);
    v.box(9, 8, 5, 13, 11, 9, P.clayDark);
    v.box(5, 8, 10, 12, 10, 12, P.brassBright, MAT_SPECULAR_METAL);
    v.sphere(7, 11, 11, 1.1, P.goldBright, MAT_SPECULAR_METAL);
    v.sphere(10, 11, 11, 1.1, P.goldBright, MAT_SPECULAR_METAL);
  }],
  ['mat_hardwood_charcoal_sack', 'pelagic_renovation_and_props_v19', '硬木窑烧木炭包', (v) => {
    v.ellipsoid(8.5, 5.8, 8.5, 5.2, 4.0, 4.6, P.leatherTan);
    v.cylinderY(8.5, 8.5, 8, 10, 4.3, 3.2, P.rope);
    v.box(6, 9, 7, 9, 13, 10, '#22252b', MAT_SPECULAR_METAL);
    v.box(9, 9, 8, 12, 12, 11, '#2f333b', MAT_SPECULAR_METAL);
    v.set(8, 11, 11, P.flameMid, MAT_EMISSIVE_GLOW);
    v.set(9, 10, 11, P.flameOuter, MAT_EMISSIVE_GLOW);
  }],

  /* --- Wave 6~9 Specialized Shop Props, Shabby Cottage Clutter & Quest Heirlooms (28) --- */
  ['prop_gilded_auction_gavel_block', 'pelagic_renovation_and_props_v19', '鎏金拍卖小木槌与响木座', (v) => {
    // Crimson-velvet sound block + angled walnut & gold-banded gavel + ivory numbered paddle
    v.cylinderY(7.5, 9.5, 2, 4, 4.2, 0, P.oakDark);
    v.discY(7.5, 9.5, 5, 3.8, 3.8, P.rubyRed);
    v.cylinderY(7.5, 9.5, 4, 5, 4.0, 3.2, P.gold, MAT_SPECULAR_METAL);
    // Gavel head & diagonal handle poised above sound block
    v.line3D(5, 9, 11, 10, 12, 7, 2.0, P.oakWarm);
    v.line3D(5, 9, 11, 6, 10, 10, 2.15, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(9, 11, 8, 10, 12, 7, 2.15, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(8, 10, 9, 15, 5, 13, 0.85, P.oakLight);
    // Gilded bidder paddle behind
    v.discY(12.5, 6.0, 11, 2.4, 2.4, P.boneIvory);
    v.set(12, 12, 6, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['prop_royal_prison_iron_keyring', 'pelagic_renovation_and_props_v19', '王城牢狱铁钥匙串', (v) => {
    // Large forged-iron jailer ring suspending 3 distinct warded dungeon keys
    v.cylinderY(8.5, 8.5, 11, 13, 3.8, 2.3, P.ironRim, MAT_SPECULAR_METAL);
    // Central master iron key
    v.line3D(8.5, 10, 9, 8.5, 2, 10, 0.9, P.steel, MAT_SPECULAR_METAL);
    v.box(9, 2, 10, 11, 4, 11, P.steelBright, MAT_SPECULAR_METAL);
    // Left brass inquisitor key
    v.line3D(6, 10, 10, 4, 4, 12, 0.8, P.brassBright, MAT_SPECULAR_METAL);
    v.box(3, 3, 12, 5, 5, 13, P.gold, MAT_SPECULAR_METAL);
    // Right heavy cell key
    v.line3D(11, 10, 8, 13, 4, 7, 0.85, P.ironMid, MAT_SPECULAR_METAL);
    v.box(13, 3, 7, 15, 5, 8, P.steel, MAT_SPECULAR_METAL);
  }],
  ['prop_wanted_bounty_poster_scroll', 'pelagic_renovation_and_props_v19', '通缉悬赏令卷轴', (v) => {
    // Wooden notice backing + unfurled parchment bounty poster with silhouette portrait, iron dagger pin & crimson wax seal
    v.box(4, 2, 5, 13, 15, 7, P.oakDark);
    v.box(4, 3, 7, 13, 14, 9, P.parchment);
    v.box(6, 8, 9, 11, 12, 10, P.parchmentAged);
    v.sphere(8.5, 10.5, 10, 1.3, P.ironDark);
    v.box(7, 8, 10, 10, 9, 10, P.ironDark);
    // Crimson royal bounty wax seal & pinned iron nail
    v.sphere(11, 5, 10, 1.5, P.rubyRed, MAT_GLOSSY_BROTH);
    v.set(11, 5, 11, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(5, 13, 10, 5, 15, 12, 0.7, P.steelBright, MAT_SPECULAR_METAL);
  }],
  ['prop_tailor_dress_mannequin_stand', 'pelagic_renovation_and_props_v19', '立裁礼服小木人模特', (v) => {
    // Tripod turned walnut stand + linen tailor torso form + draped crimson-gold couture sash
    v.line3D(8.5, 4, 8.5, 5, 1, 11, 0.8, P.oakDark);
    v.line3D(8.5, 4, 8.5, 12, 1, 11, 0.8, P.oakDark);
    v.line3D(8.5, 4, 8.5, 8.5, 1, 5, 0.8, P.oakDark);
    v.line3D(8.5, 3, 8.5, 8.5, 15, 8.5, 0.85, P.oakWarm);
    // Sculpted hourglass dressmaker dummy torso
    v.ellipsoid(8.5, 8.0, 8.5, 3.1, 2.2, 2.3, P.linenWhite);
    v.cylinderY(8.5, 8.5, 9, 11, 2.2, 0, P.parchment);
    v.ellipsoid(8.5, 12.2, 8.5, 3.4, 2.0, 2.4, P.linenWhite);
    v.sphere(8.5, 15.2, 8.5, 1.15, P.brassBright, MAT_SPECULAR_METAL);
    // Draped royal crimson silk sash & yellow tailor measuring tape
    v.line3D(6, 13, 10, 11, 7, 10, 0.95, P.rubyRed);
    v.line3D(10, 13, 10, 10, 8, 11, 0.55, P.goldBright);
  }],
  ['prop_three_tier_cedar_flower_buckets', 'pelagic_renovation_and_props_v19', '三层鲜花杉木桶架', (v) => {
    // Stepped 3-tier florist cedar stand with 3 water buckets bursting with crimson, golden & violet blooms
    v.box(3, 2, 4, 14, 4, 13, P.oakDark);
    v.box(3, 4, 4, 14, 7, 9, P.oakWarm);
    // Tier 1 front-left crimson rose cedar tub
    v.cylinderY(6, 11, 3, 7, 2.4, 0, P.cuttingBoard);
    v.sphere(6, 8.5, 11, 2.1, P.leafFresh);
    v.sphere(5.5, 9.8, 11.5, 1.3, P.rubyRed);
    v.sphere(7, 9.5, 10.5, 1.2, P.rubyBright);
    // Tier 2 front-right golden marigold cedar tub
    v.cylinderY(11.5, 11, 3, 7, 2.4, 0, P.cuttingBoard);
    v.sphere(11.5, 8.5, 11, 2.1, P.leafFresh);
    v.sphere(11.5, 9.8, 11.2, 1.4, P.goldBright);
    v.set(12, 10, 12, P.flameMid);
    // Tier 3 upper-center amethyst lavender tub
    v.cylinderY(8.5, 6.5, 7, 11, 2.6, 0, P.oakLight);
    v.sphere(8.5, 12.5, 6.5, 2.3, P.leafDeep);
    v.sphere(7.5, 14, 7, 1.3, P.amethyst);
    v.sphere(9.5, 14, 6.5, 1.3, P.grapeLight);
  }],
  ['prop_two_tier_log_cat_climb_tower', 'pelagic_renovation_and_props_v19', '双层原木猫爬架', (v) => {
    // Bark-edged timber base + sisal rope scratching pillars + two plush cat perches + dangling feather ball
    v.discY(8.5, 8.5, 2, 5.6, 5.6, P.oakDark);
    v.discY(8.5, 8.5, 3, 5.2, 5.2, P.parchment);
    // Twin sisal-wrapped posts
    v.cylinderY(6, 9, 3, 9, 1.3, 0, P.rope);
    v.cylinderY(11, 7.5, 3, 13, 1.3, 0, P.rope);
    // Tier 1 cozy platform & cat house cubby
    v.box(3, 9, 6, 9, 10, 12, P.linenWhite);
    v.box(4, 10, 7, 8, 13, 11, P.oakWarm);
    v.clearBox(5, 10, 10, 7, 12, 12);
    // Tier 2 top lookout perch + dangling toy
    v.discY(11, 7.5, 14, 3.2, 3.2, P.crabCoral);
    v.line3D(13, 13, 9, 13, 9, 10, 0.45, P.rope);
    v.sphere(13, 8.5, 10, 1.1, P.slimeCyan, MAT_EMISSIVE_GLOW);
  }],
  ['prop_coarse_stoneware_pickle_jar', 'pelagic_renovation_and_props_v19', '粗陶咸菜坛', (v) => {
    // Classic water-collar brown-glazed stoneware pickle fermentation jar with red cloth seal
    v.cylinderY(8.5, 8.5, 2, 3, 3.8, 0, P.clayDark);
    v.ellipsoid(8.5, 6.8, 8.5, 5.4, 4.4, 5.4, '#704327', MAT_GLOSSY_BROTH);
    // Wide water-seal moat collar around neck
    v.cylinderY(8.5, 8.5, 10, 12, 4.3, 2.7, '#5c351e', MAT_GLOSSY_BROTH);
    v.discY(8.5, 8.5, 11, 3.8, 3.8, P.slimeCyan, MAT_GLOSSY_BROTH);
    // Red cloth cover & domed clay cap knob
    v.hemisphereBowl(8.5, 11.5, 8.5, 2.9, 2.4, 0, true, P.rubyRed);
    v.sphere(8.5, 14.2, 8.5, 1.1, '#704327', MAT_GLOSSY_BROTH);
    v.set(6, 8, 13, P.parchment, MAT_GLOSSY_BROTH);
  }],
  ['prop_patched_rough_wood_low_table', 'pelagic_renovation_and_props_v19', '补丁粗木矮桌', (v) => {
    // Uneven rustic cottage low table with chipped corner, pale pine patch plank & hemp-lashed leg
    v.box(4, 2, 5, 5, 7, 6, P.oakDark);
    v.box(12, 2, 5, 13, 7, 6, P.oakDark);
    v.box(4, 2, 11, 5, 7, 12, P.oakDark);
    v.box(12, 2, 11, 13, 7, 12, P.oakWarm);
    // Hemp rope lashing on repaired front leg
    v.box(12, 4, 11, 13, 5, 12, P.rope);
    // Rough tabletop with chipped notch & nailed pale wood patch
    v.box(3, 7, 4, 14, 9, 13, P.oakWarm);
    v.clearBox(13, 7, 4, 14, 9, 5);
    v.box(7, 9, 8, 11, 9, 11, P.parchment);
    v.set(7, 9, 8, P.ironDark, MAT_SPECULAR_METAL);
    v.set(11, 9, 11, P.ironDark, MAT_SPECULAR_METAL);
  }],
  ['prop_folding_artisan_codex_album', 'pelagic_renovation_and_props_v19', '折叠工坊秘籍画册', (v) => {
    // Standing zig-zag accordion-folded concertina craft codex with indigo brocade covers & gilded blueprint diagrams
    v.box(2, 3, 7, 5, 13, 11, P.sapphireBlue);
    v.box(5, 3, 6, 8, 13, 10, P.parchment);
    v.box(8, 3, 8, 11, 13, 12, P.linenWhite);
    v.box(11, 3, 6, 15, 13, 10, P.parchment);
    v.box(14, 3, 6, 15, 13, 10, P.gold, MAT_SPECULAR_METAL);
    // Blueprint diagrams & red seal stamps across accordion pages
    v.line3D(6, 6, 10, 7, 10, 10, 0.55, P.sapphireBlue);
    v.sphere(9.5, 8.5, 12, 1.1, P.goldBright, MAT_EMISSIVE_GLOW);
    v.set(12, 5, 10, P.rubyRed);
  }],
  ['prop_tailor_36_color_dye_chest', 'pelagic_renovation_and_props_v19', '三十六色织物固色染匣', (v) => {
    // Open partitioned walnut dye master's chest with 6 vivid glazed pigment jars & hinged lid
    v.box(3, 2, 6, 14, 7, 13, P.oakDark);
    v.box(3, 7, 5, 14, 13, 6, P.oakWarm);
    const jars = [
      [5, 9, P.rubyRed],
      [8.5, 9, P.goldBright],
      [12, 9, P.sapphireBlue],
      [5, 11.5, P.emeraldGreen],
      [8.5, 11.5, P.amethyst],
      [12, 11.5, P.crabCoral]
    ];
    for (const [jx, jz, col] of jars) {
      v.cylinderY(jx, jz, 5, 8, 1.25, 0, col, MAT_GLOSSY_BROTH);
      v.set(Math.round(jx), 9, Math.round(jz), P.oakLight);
    }
  }],
  ['prop_stone_indigo_dye_vat', 'pelagic_renovation_and_props_v19', '青石草木染布大染缸', (v) => {
    v.cylinderY(8.5, 8.5, 2, 10, 5.6, 4.1, P.stoneMid);
    v.cylinderY(8.5, 8.5, 9, 10, 5.9, 4.2, P.stoneLight);
    v.discY(8.5, 8.5, 9, 4.4, 4.4, '#1e3f7a', MAT_GLOSSY_BROTH);
    // Wooden cross-roller pole & newly dyed indigo silk cloth dripping over rim
    v.line3D(2, 12, 8.5, 15, 12, 8.5, 0.85, P.oakWarm);
    v.box(6, 7, 9, 11, 13, 13, P.sapphireBlue);
    v.box(7, 8, 12, 10, 13, 14, P.sapphireBright);
  }],
  ['prop_blast_bellows_smelting_furnace', 'pelagic_renovation_and_props_v19', '青石鼓风炼矿高炉', (v) => {
    v.cylinderY(8, 8, 2, 11, 5.0, 0, P.stoneDark);
    v.coneY(8, 8, 11, 15, 4.6, 2.4, P.stoneMid);
    v.discY(8, 8, 15, 1.8, 1.8, P.flameMid, MAT_EMISSIVE_GLOW);
    // Glowing molten furnace mouth & side leather bellows
    v.box(6, 3, 12, 10, 7, 13, P.ironDark, MAT_SPECULAR_METAL);
    v.box(7, 4, 12, 9, 6, 13, P.flameCore, MAT_EMISSIVE_GLOW);
    v.box(12, 3, 7, 16, 7, 11, P.leather);
    v.box(12, 7, 7, 16, 8, 11, P.oakLight);
  }],
  ['prop_oak_hall_coat_hat_rack', 'pelagic_renovation_and_props_v19', '玄关橡木铜钩衣帽架', (v) => {
    v.line3D(8.5, 3, 8.5, 5, 1, 12, 0.85, P.oakDark);
    v.line3D(8.5, 3, 8.5, 12, 1, 12, 0.85, P.oakDark);
    v.line3D(8.5, 3, 8.5, 8.5, 1, 4, 0.85, P.oakDark);
    v.line3D(8.5, 2, 8.5, 8.5, 15, 8.5, 1.0, P.oakWarm);
    v.line3D(5, 12, 8.5, 12, 12, 8.5, 0.75, P.brassBright, MAT_SPECULAR_METAL);
    // Hung cavalier hat on top & crimson travel scarf on side hook
    v.discY(8.5, 8.5, 15, 3.0, 3.0, P.leather);
    v.sphere(8.5, 16, 8.5, 1.6, P.leatherDark);
    v.box(5, 6, 9, 7, 12, 11, P.rubyRed);
  }],
  ['prop_brass_armillary_lectern', 'pelagic_renovation_and_props_v19', '黄铜浑天仪观星阅书台', (v) => {
    v.box(5, 2, 6, 12, 3, 11, P.oakDark);
    v.cylinderY(8.5, 8.5, 3, 8, 1.8, 0, P.oakWarm);
    v.box(4, 8, 6, 13, 10, 12, P.oakLight);
    // Brass armillary rings & glowing astral core above lectern
    v.cylinderY(8.5, 8.5, 12, 13, 3.8, 2.8, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(6, 10, 6, 11, 16, 11, 0.75, P.gold, MAT_SPECULAR_METAL);
    v.sphere(8.5, 13, 8.5, 1.4, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['prop_pulley_drafting_workbench', 'pelagic_renovation_and_props_v19', '考工滑轮升降绘图大书案', (v) => {
    v.box(3, 2, 5, 5, 9, 12, P.oakDark);
    v.box(12, 2, 5, 14, 9, 12, P.oakDark);
    // Tilted architect drafting board + blue blueprint sheet + brass gear & T-square
    for (let s = 0; s <= 6; s++) {
      v.box(3, 8 + Math.floor(s * 0.6), 12 - s, 14, 9 + Math.floor(s * 0.6), 13 - s, P.oakLight);
      if (s >= 1 && s <= 5) {
        v.box(5, 9 + Math.floor(s * 0.6), 12 - s, 12, 9 + Math.floor(s * 0.6), 12 - s, P.sapphireBlue);
      }
    }
    v.line3D(6, 10, 11, 11, 12, 8, 0.55, P.foamWhite, MAT_EMISSIVE_GLOW);
    v.discY(14.5, 9, 9, 1.8, 1.8, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['prop_clockwork_hurdy_gurdy', 'pelagic_renovation_and_props_v19', '发条齿轮多声部手摇风琴', (v) => {
    v.ellipsoid(7.5, 7.0, 8.5, 4.6, 2.8, 3.6, P.oakWarm);
    v.box(6, 8, 7, 13, 11, 10, P.oakLight);
    v.discY(7, 8.5, 10, 2.4, 2.4, P.brassBright, MAT_SPECULAR_METAL);
    // Brass S-shaped hand crank at tail
    v.line3D(2, 7, 8.5, 4, 7, 8.5, 0.75, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(2, 7, 8.5, 2, 10, 11, 0.75, P.goldBright, MAT_SPECULAR_METAL);
    v.box(9, 11, 8, 13, 12, 9, P.boneIvory);
  }],
  ['prop_brass_hammer_dulcimer', 'pelagic_renovation_and_props_v19', '铜砧黄铜共鸣扬琴', (v) => {
    // Trapezoidal hammered dulcimer soundbox with golden bridges & crossed mallets
    for (let z = 5; z <= 13; z++) {
      const pad = Math.floor((13 - z) * 0.35);
      v.box(3 + pad, 4, z, 14 - pad, 7, z, P.oakDark);
      v.box(4 + pad, 7, z, 13 - pad, 7, z, P.cuttingBoard);
    }
    v.line3D(6, 8, 6, 7, 8, 12, 0.6, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(11, 8, 6, 10, 8, 12, 0.6, P.brassBright, MAT_SPECULAR_METAL);
    v.line3D(5, 9, 12, 12, 11, 7, 0.55, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['prop_leaky_roof_old_wooden_tub', 'pelagic_renovation_and_props_v19', '接屋顶漏雨旧木盆', (v) => {
    v.coneY(8.5, 8.5, 2, 8, 4.6, 5.8, P.oakWarm);
    v.cylinderY(8.5, 8.5, 5, 6, 5.5, 4.5, P.ironMid, MAT_SPECULAR_METAL);
    v.discY(8.5, 8.5, 7, 4.8, 4.8, P.slimeCyan, MAT_GLOSSY_BROTH);
    v.cylinderY(8.5, 8.5, 7, 7, 2.8, 1.8, P.foamWhite, MAT_GLOSSY_BROTH);
    // Falling raindrop above tub center
    v.sphere(8.5, 13, 8.5, 1.1, P.iceCyan, MAT_EMISSIVE_GLOW);
    v.set(8, 15, 8, P.foamWhite, MAT_EMISSIVE_GLOW);
  }],
  ['prop_cracked_mud_hearth_stove', 'pelagic_renovation_and_props_v19', '裂纹陶瓦泥炉灶', (v) => {
    v.box(3, 2, 5, 14, 9, 13, P.parchmentAged);
    v.box(6, 3, 12, 10, 6, 14, P.ironDark);
    v.box(7, 3, 12, 9, 5, 13, P.flameMid, MAT_EMISSIVE_GLOW);
    v.discY(8.5, 8.5, 9, 3.6, 3.6, P.ironDark, MAT_SPECULAR_METAL);
    v.hemisphereBowl(8.5, 10, 8.5, 3.2, 2.4, 0, true, P.ironMid, MAT_SPECULAR_METAL);
    v.addSteamWisps(8, 13, 8, 2);
  }],
  ['prop_drying_corn_chili_rack', 'pelagic_renovation_and_props_v19', '挂玉米辣椒串木架', (v) => {
    v.line3D(3, 2, 11, 5, 14, 8, 0.8, P.oakDark);
    v.line3D(14, 2, 11, 12, 14, 8, 0.8, P.oakDark);
    v.line3D(4, 13, 8, 13, 13, 8, 0.85, P.oakWarm);
    // Hanging golden corn cobs & bright red chili strings
    v.line3D(6, 12, 9, 6, 6, 10, 1.15, P.goldBright);
    v.line3D(8.5, 12, 9, 8.5, 5, 10, 1.1, P.chiliRed);
    v.line3D(11, 12, 9, 11, 6, 10, 1.15, P.chiliRed);
    v.set(6, 12, 9, P.leafFresh);
    v.set(11, 12, 9, P.leafFresh);
  }],
  ['prop_straw_burlap_sleeping_mat', 'pelagic_renovation_and_props_v19', '稻草麻布地铺草垫', (v) => {
    v.box(2, 2, 5, 15, 4, 13, P.wicker);
    v.box(4, 4, 6, 12, 5, 12, P.parchmentAged);
    v.box(7, 5, 8, 10, 5, 11, P.leatherTan);
    // Rolled linen pillow bolster at head of mat
    for (let z = 6; z <= 12; z++) {
      v.sphere(13, 5.5, z, 1.6, P.linenWhite);
    }
  }],
  ['prop_iron_manacles_shackle_set', 'pelagic_renovation_and_props_v19', '治安官精铁缉拿手铐', (v) => {
    v.cylinderY(5.5, 9.5, 4, 7, 3.0, 1.6, P.ironRim, MAT_SPECULAR_METAL);
    v.cylinderY(12, 7.5, 4, 7, 3.0, 1.6, P.ironRim, MAT_SPECULAR_METAL);
    v.line3D(7.5, 6, 9, 10, 8, 8, 0.95, P.steel, MAT_SPECULAR_METAL);
    v.set(5, 7, 12, P.steelEdge, MAT_SPECULAR_METAL);
    v.set(12, 7, 10, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['prop_stagecoach_express_ticket', 'pelagic_renovation_and_props_v19', '四方驿车班次通行客票', (v) => {
    v.box(3, 4, 7, 14, 12, 10, P.parchment);
    v.box(3, 11, 7, 14, 12, 10, P.gold, MAT_SPECULAR_METAL);
    v.box(3, 4, 7, 14, 5, 10, P.gold, MAT_SPECULAR_METAL);
    v.cylinderY(7.5, 10, 7, 9, 2.2, 1.0, P.oakDark);
    v.sphere(12, 7, 10.5, 1.4, P.rubyRed, MAT_GLOSSY_BROTH);
  }],
  ['prop_crimson_brocade_floor_rug', 'pelagic_renovation_and_props_v19', '绯金几何织锦大地毯', (v) => {
    v.box(2, 2, 4, 15, 4, 13, P.gold);
    v.box(3, 4, 5, 14, 5, 12, P.rubyRed);
    v.discY(8.5, 8.5, 5, 3.2, 2.4, P.goldBright);
    v.discY(8.5, 8.5, 5, 1.6, 1.2, P.sapphireBlue);
    // Ivory fringe tassels along both ends
    for (let z = 5; z <= 12; z += 2) {
      v.set(1, 2, z, P.linenWhite);
      v.set(16, 2, z, P.linenWhite);
    }
  }],
  ['prop_carved_cedar_folding_screen', 'pelagic_renovation_and_props_v19', '透雕松鹤四折木屏风', (v) => {
    const cols = [[3, 6, 8], [6, 8, 6], [9, 11, 8], [12, 14, 6]];
    for (const [x0, x1, z] of cols) {
      v.box(x0, 2, z, x1, 15, z + 1, P.oakDark);
      v.box(x0 + 1, 4, z, x1, 13, z + 1, P.parchment);
      v.set(x0 + 1, 10, z + 1, P.leafDeep);
    }
  }],
  ['prop_terracotta_fern_bonsai_pot', 'pelagic_renovation_and_props_v19', '红陶盆栽翠蕨常青树', (v) => {
    v.coneY(8.5, 8.5, 2, 7, 3.2, 4.6, P.clayTerracotta);
    v.cylinderY(8.5, 8.5, 7, 8, 4.9, 3.8, P.clayDark);
    v.discY(8.5, 8.5, 7, 4.0, 4.0, P.soilDark);
    v.line3D(8.5, 7, 8.5, 7, 12, 9, 1.1, P.oakDark);
    v.ellipsoid(7, 13, 9, 3.6, 2.0, 3.2, P.leafFresh);
    v.ellipsoid(10.5, 11.5, 7.5, 2.8, 1.8, 2.6, P.leafBright);
  }],
  ['prop_wrought_iron_wall_chandelier', 'pelagic_renovation_and_props_v19', '锻铁琥珀吊灯与壁灯', (v) => {
    v.line3D(8.5, 11, 8.5, 8.5, 16, 8.5, 0.75, P.ironMid, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 7, 9, 5.2, 3.9, P.ironDark, MAT_SPECULAR_METAL);
    const candles = [[4, 8.5], [13, 8.5], [8.5, 4], [8.5, 13]];
    for (const [cx, cz] of candles) {
      v.box(Math.round(cx), 9, Math.round(cz), Math.round(cx), 11, Math.round(cz), P.linenWhite);
      v.set(Math.round(cx), 12, Math.round(cz), P.flameCore, MAT_EMISSIVE_GLOW);
    }
  }],
  ['prop_mounted_dragon_horn_trophy', 'pelagic_renovation_and_props_v19', '壁挂炎龙角猎奇勋牌', (v) => {
    v.box(4, 3, 5, 13, 13, 7, P.oakDark);
    v.box(5, 4, 7, 12, 12, 8, P.gold, MAT_SPECULAR_METAL);
    v.line3D(7, 8, 8, 3, 15, 12, 1.25, P.crabRed);
    v.line3D(10, 8, 8, 14, 15, 12, 1.25, P.crabRed);
    v.set(3, 15, 12, P.boneIvory);
    v.set(14, 15, 12, P.boneIvory);
  }],

  /* --- Additional Distinct Weapons, Tools, Relics, Pelts/Feathers & Culinary Ingredients (26) --- */
  ['wpn_dwarven_flintlock_arquebus', 'pelagic_renovation_and_props_v19', '燧发火铳与海狼短铳', (v) => {
    // Carved walnut stock + octagonal cold-iron barrel + brass flintlock hammer & trigger guard
    v.line3D(3, 3, 13, 7, 7, 10, 1.6, P.oakWarm);
    v.line3D(7, 7, 10, 15, 14, 3, 1.15, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(7, 8, 10, 15, 15, 3, 0.65, P.steelBright, MAT_SPECULAR_METAL);
    v.box(7, 8, 10, 9, 10, 11, P.brassBright, MAT_SPECULAR_METAL);
    v.set(8, 10, 11, P.flameCore, MAT_EMISSIVE_GLOW);
  }],
  ['wpn_chef_mithril_cleaver', 'pelagic_renovation_and_props_v19', '秘银庖丁宽刃厨刀', (v) => {
    v.line3D(3, 4, 13, 6, 7, 10, 1.05, P.oakDark);
    v.box(6, 7, 5, 14, 14, 10, P.steelBright, MAT_SPECULAR_METAL);
    v.box(7, 7, 10, 14, 9, 11, P.mithril, MAT_EMISSIVE_GLOW);
    v.clearVoxel(12, 12, 7);
    v.clearVoxel(12, 12, 8);
  }],
  ['wpn_scythe_polearm_reaper', 'pelagic_renovation_and_props_v19', '沉钟冥魂夺魄战镰', (v) => {
    v.line3D(3, 2, 13, 12, 14, 5, 0.9, P.oakDark);
    v.line3D(12, 14, 5, 16, 11, 9, 1.15, P.mithril, MAT_SPECULAR_METAL);
    v.line3D(16, 11, 9, 13, 7, 13, 0.85, P.steelEdge, MAT_EMISSIVE_GLOW);
  }],
  ['tool_two_man_felling_saw', 'pelagic_renovation_and_props_v19', '双人伐木长锯', (v) => {
    v.line3D(3, 6, 12, 3, 12, 12, 0.9, P.oakWarm);
    v.line3D(14, 6, 5, 14, 12, 5, 0.9, P.oakWarm);
    v.line3D(4, 8, 11, 13, 8, 6, 1.35, P.steelBright, MAT_SPECULAR_METAL);
    for (let i = 0; i < 5; i++) {
      v.set(5 + i * 2, 6, 11 - i, P.steelEdge, MAT_SPECULAR_METAL);
    }
  }],
  ['tool_curved_harvest_sickle', 'pelagic_renovation_and_props_v19', '弯月钢刃收割镰刀', (v) => {
    v.line3D(4, 3, 12, 7, 6, 10, 1.05, P.oakWarm);
    v.line3D(7, 6, 10, 13, 10, 6, 1.1, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(13, 10, 6, 10, 14, 10, 1.0, P.steelEdge, MAT_SPECULAR_METAL);
    v.line3D(10, 14, 10, 6, 13, 12, 0.75, P.steelEdge, MAT_EMISSIVE_GLOW);
  }],
  ['tool_iron_wool_shears', 'pelagic_renovation_and_props_v19', '双簧精钢剪毛铁剪', (v) => {
    v.cylinderY(5, 11, 4, 6, 2.0, 0.9, P.ironMid, MAT_SPECULAR_METAL);
    v.line3D(6, 6, 10, 14, 14, 5, 0.85, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(7, 5, 11, 15, 11, 7, 0.85, P.steelEdge, MAT_SPECULAR_METAL);
  }],
  ['tool_brass_merchant_abacus', 'pelagic_renovation_and_props_v19', '账房紫檀黄铜算盘', (v) => {
    v.box(2, 3, 6, 15, 13, 10, P.oakDark);
    v.box(3, 4, 7, 14, 12, 9, '#2a1c14');
    v.box(3, 9, 7, 14, 10, 10, P.oakWarm);
    for (let x = 4; x <= 13; x += 2) {
      v.set(x, 11, 10, P.goldBright, MAT_SPECULAR_METAL);
      v.set(x, 7, 10, P.brassBright, MAT_SPECULAR_METAL);
      v.set(x, 5, 10, P.gold, MAT_SPECULAR_METAL);
    }
  }],
  ['relic_crystal_music_box', 'pelagic_renovation_and_props_v19', '星空八音盒机芯', (v) => {
    v.box(3, 2, 6, 14, 7, 13, P.oakWarm);
    v.box(3, 7, 5, 14, 13, 6, P.glassTint, MAT_TRANSLUCENT_GLASS, 200);
    // Brass pinned cylinder drum & silver acoustic comb
    v.line3D(5, 8, 9, 10, 8, 9, 1.3, P.goldBright, MAT_SPECULAR_METAL);
    v.box(5, 7, 11, 11, 8, 12, P.steelBright, MAT_SPECULAR_METAL);
    v.sphere(12, 10, 10, 1.2, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['relic_golden_banquet_spoon', 'pelagic_renovation_and_props_v19', '黄金乡丰饶金汤匙', (v) => {
    v.ellipsoid(6, 5, 11, 2.8, 1.4, 2.2, P.goldBright, MAT_SPECULAR_METAL);
    v.line3D(8, 6, 9, 15, 14, 4, 0.85, P.gold, MAT_SPECULAR_METAL);
    v.sphere(15, 14, 4, 1.3, P.rubyRed, MAT_EMISSIVE_GLOW);
  }],
  ['relic_crimson_mage_eyepatch', 'pelagic_renovation_and_props_v19', '绯红咏唱独眼罩', (v) => {
    v.ellipsoid(8.5, 8.0, 9.5, 4.2, 3.6, 2.0, P.rubyRed);
    v.line3D(2, 11, 7, 15, 11, 7, 0.75, P.ironDark);
    v.box(8, 6, 11, 9, 10, 12, P.goldBright, MAT_EMISSIVE_GLOW);
    v.box(6, 8, 11, 11, 8, 12, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['relic_silver_ward_bell', 'pelagic_renovation_and_props_v19', '镇魂银铃与青铜母铃', (v) => {
    v.coneY(8.5, 8.5, 3, 11, 5.2, 2.4, P.steelBright, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 3, 4, 5.5, 4.2, P.gold, MAT_SPECULAR_METAL);
    v.cylinderY(8.5, 8.5, 11, 15, 1.3, 0, P.brassBright, MAT_SPECULAR_METAL);
    v.sphere(8.5, 2.5, 9.5, 1.35, P.goldBright, MAT_EMISSIVE_GLOW);
  }],
  ['relic_coldiron_tuning_fork', 'pelagic_renovation_and_props_v19', '共鸣调律音叉', (v) => {
    v.line3D(8.5, 2, 8.5, 8.5, 7, 8.5, 0.95, P.steel, MAT_SPECULAR_METAL);
    v.line3D(6, 7, 8.5, 11, 7, 8.5, 0.95, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(6, 7, 8.5, 6, 15, 8.5, 0.9, P.steelEdge, MAT_SPECULAR_METAL);
    v.line3D(11, 7, 8.5, 11, 15, 8.5, 0.9, P.steelEdge, MAT_SPECULAR_METAL);
    v.sphere(8.5, 12, 9.5, 1.2, P.mithril, MAT_EMISSIVE_GLOW);
  }],
  ['relic_leather_horse_saddle', 'pelagic_renovation_and_props_v19', '错金良驹与双峰驼鞍具', (v) => {
    v.box(4, 5, 5, 13, 8, 12, P.rubyRed);
    v.ellipsoid(8.5, 9.0, 8.5, 4.5, 2.0, 3.2, P.leather);
    v.box(4, 9, 6, 6, 13, 11, P.leatherDark);
    v.box(11, 9, 6, 13, 12, 11, P.leatherTan);
    v.box(5, 9, 7, 12, 9, 10, P.gold, MAT_SPECULAR_METAL);
    // Hanging brass stirrup iron
    v.line3D(8.5, 7, 12, 8.5, 3, 13, 0.65, P.leatherDark);
    v.cylinderY(8.5, 13, 2, 4, 1.6, 0.8, P.brassBright, MAT_SPECULAR_METAL);
  }],
  ['mat_plush_beast_pelt_fleece', 'pelagic_renovation_and_props_v19', '兽皮毛裘与雪云羊毛卷', (v) => {
    v.ellipsoid(8.5, 6.5, 8.5, 5.4, 3.2, 4.6, P.furHound);
    v.ellipsoid(8.5, 8.5, 8.8, 4.2, 2.8, 3.6, P.woolWhite);
    v.sphere(6.5, 9.5, 10, 1.8, P.linenWhite);
    v.sphere(10.5, 9.2, 9.5, 1.8, P.parchment);
    v.box(5, 4, 12, 12, 5, 13, P.leatherDark);
  }],
  ['mat_iridescent_bird_pinion', 'pelagic_renovation_and_props_v19', '飞禽长翎与风暴金羽', (v) => {
    v.line3D(3, 2, 13, 15, 15, 4, 0.7, P.boneIvory);
    v.line3D(5, 5, 12, 14, 14, 5, 1.8, P.goldBright);
    v.line3D(6, 7, 13, 13, 15, 7, 1.3, P.foamWhite);
    v.line3D(7, 5, 10, 14, 12, 4, 1.2, P.sapphireBright);
  }],
  ['mat_curved_horn_antler_tusk', 'pelagic_renovation_and_props_v19', '分叉鹿茸盘羊角与弯獠牙', (v) => {
    v.box(5, 2, 7, 12, 4, 11, P.leatherDark);
    // Branching antler & curved ivory tusk
    v.line3D(7, 4, 9, 4, 14, 7, 1.15, P.boneIvory);
    v.line3D(5, 9, 8, 8, 13, 11, 0.85, P.parchment);
    v.line3D(10, 4, 9, 14, 12, 11, 1.25, P.parchmentAged);
    v.line3D(14, 12, 11, 12, 15, 8, 0.9, P.boneIvory);
  }],
  ['seed_homestead_packet_pouch', 'pelagic_renovation_and_props_v19', '庄园良种纸袋与扦插苗包', (v) => {
    v.box(4, 3, 7, 13, 13, 10, P.parchment);
    v.box(4, 12, 7, 13, 14, 10, P.parchmentAged);
    // Green sprout emblem & spilling golden seeds in front
    v.sphere(8.5, 8.5, 10.5, 2.0, P.leafDeep);
    v.set(8, 10, 11, P.leafBright);
    v.set(9, 9, 11, P.leafBright);
    v.set(6, 2, 12, P.goldBright);
    v.set(8, 2, 13, P.honeyAmber);
    v.set(10, 2, 12, P.goldBright);
  }],
  ['ing_aged_puerh_tea_brick', 'pelagic_renovation_and_props_v19', '压制茶砖与花草茶青', (v) => {
    v.discY(8.5, 8.5, 3, 5.2, 5.2, '#4a2e1b');
    v.discY(8.5, 8.5, 5, 5.0, 5.0, '#5e3c24');
    v.box(7, 5, 7, 10, 6, 10, P.parchment);
    v.set(8, 6, 9, P.rubyRed);
    // Fresh emerald tea buds beside the pressed brick
    v.ellipsoid(12, 6, 11, 2.0, 1.2, 1.4, P.leafBright);
    v.ellipsoid(5.5, 6, 11, 1.8, 1.1, 1.3, P.leafFresh);
  }],
  ['ing_spring_water_tofu_plate', 'pelagic_renovation_and_props_v19', '泉水嫩豆腐与豆花方砖', (v) => {
    sculptRoundPlate(v, P.celadon, P.leafDeep, 3);
    v.box(5, 4, 6, 9, 8, 10, P.foamWhite);
    v.box(9, 4, 8, 13, 8, 12, P.linenWhite);
    v.set(7, 9, 8, P.leafBright);
    v.set(11, 9, 10, P.leafFresh);
    v.set(8, 9, 9, P.chiliRed);
  }],
  ['ing_golden_sweet_corn_cob', 'pelagic_renovation_and_props_v19', '金穗甜玉米棒', (v) => {
    v.line3D(4, 3, 12, 13, 13, 5, 2.3, P.goldBright);
    v.line3D(4, 3, 12, 10, 8, 9, 2.5, P.leafFresh);
    v.line3D(3, 4, 11, 7, 11, 9, 1.2, P.leafBright);
    v.set(11, 12, 7, P.honeyAmber);
    v.set(9, 10, 8, P.butterYellow);
  }],
  ['ing_citrus_yuzu_orange_basket', 'pelagic_renovation_and_props_v19', '蜜柑甜橙红柚果盘', (v) => {
    sculptWoodPlatter(v, P.wicker, P.oakWarm, 3);
    v.sphere(6.8, 6.8, 8.5, 2.7, P.carrotOrange);
    v.sphere(11.0, 6.5, 7.8, 2.5, P.goldBright);
    v.set(7, 10, 8, P.leafFresh);
    v.set(11, 9, 8, P.leafBright);
    v.discY(9.2, 11.2, 5, 2.0, 2.0, P.rubyBright, MAT_GLOSSY_BROTH);
  }],
  ['ing_ripe_peach_plum_apricot', 'pelagic_renovation_and_props_v19', '蜜桃青梅金杏鲜果', (v) => {
    sculptRoundPlate(v, P.porcelain, P.porcelainBlue, 3);
    v.sphere(7.2, 6.8, 9.0, 2.8, '#f48b94');
    v.set(7, 9, 9, '#ffd6dc');
    v.sphere(11.2, 6.0, 8.0, 2.2, P.bambooLight);
    v.sphere(9.5, 5.8, 11.2, 2.0, P.honeyAmber);
    v.box(6, 9, 8, 8, 10, 9, P.leafFresh);
  }],
  ['ing_roasted_chestnut_walnut_bowl', 'pelagic_renovation_and_props_v19', '板栗核桃坚果木钵', (v) => {
    sculptCeramicBowl(v, P.oakWarm, P.oakDark, P.parchmentAged);
    v.sphere(7, 9.2, 9.5, 1.9, P.leatherDark, MAT_GLOSSY_BROTH);
    v.set(7, 8, 11, P.parchment);
    v.sphere(10.5, 9.2, 8.5, 1.9, P.cuttingBoard);
    v.sphere(8.5, 10.2, 7.2, 1.7, P.leather, MAT_GLOSSY_BROTH);
  }],
  ['ing_golden_abalone_scallop_shell', 'pelagic_renovation_and_props_v19', '鲜甜扇贝瑶柱与金鲍鱼', (v) => {
    v.discY(8.5, 8.5, 3, 5.6, 4.8, P.crabCoral);
    v.discY(8.5, 8.5, 4, 4.8, 4.0, P.parchment);
    v.cylinderY(7.8, 8.8, 5, 7, 2.1, 0, P.foamWhite, MAT_GLOSSY_BROTH);
    v.ellipsoid(10.8, 6.0, 8.2, 2.0, 1.3, 1.5, P.honeyAmber, MAT_GLOSSY_BROTH);
    v.set(6, 5, 10, P.leafBright);
  }],
  ['ing_bamboo_shoot_asparagus_bundle', 'pelagic_renovation_and_props_v19', '春笋芦笋鲜嫩束', (v) => {
    v.coneY(6.5, 9.5, 2, 12, 3.2, 0.9, P.oakWarm);
    v.coneY(6.5, 9.5, 5, 13, 2.3, 0.7, P.parchment);
    // Bound bundle of crisp green asparagus spears
    v.line3D(10, 2, 7, 11, 14, 7, 0.9, P.leafFresh);
    v.line3D(12, 2, 8, 13, 13, 8, 0.9, P.leafBright);
    v.line3D(11, 2, 10, 12, 14, 9, 0.9, P.bamboo);
    v.box(10, 6, 7, 13, 7, 10, P.rope);
  }],
  ['furn_hundred_arms_weapon_rack', 'pelagic_renovation_and_props_v19', '百兵橡木立式挂架', (v) => {
    v.box(3, 2, 6, 14, 3, 11, P.oakDark);
    v.box(4, 3, 7, 5, 13, 9, P.oakWarm);
    v.box(12, 3, 7, 13, 13, 9, P.oakWarm);
    v.box(4, 10, 7, 13, 11, 9, P.oakLight);
    // Upright steel sword, spear & round iron buckler racked neatly
    v.line3D(7, 3, 9, 7, 15, 9, 0.75, P.steelBright, MAT_SPECULAR_METAL);
    v.line3D(10, 3, 9, 10, 16, 9, 0.7, P.oakLight);
    v.set(10, 16, 9, P.steelEdge, MAT_SPECULAR_METAL);
    v.discY(9, 11, 6, 2.5, 2.5, P.brass, MAT_SPECULAR_METAL);
  }]
];

export const VOXEL_ICON_CATEGORIES = [
  'food_hotpots',
  'food_roasts_seafood',
  'food_bakery_noodles_drinks',
  'ingredients_crops_monster',
  'ingredients_seafood_dairy',
  'weapons_arsenal',
  'armor_shields_relics',
  'tools_instruments',
  'consumables_coins_plaques',
  'furniture_workshop',
  'ships_nautical',
  'pets_and_hud_sigils',
  'tableware_dishes_beverages_v19',
  'fashion_wardrobe_7slot_v19',
  'natural_dyes_36_v19',
  'bardic_instruments_v19',
  'mining_metallurgy_alchemy_v19',
  'critter_drops_and_civic_v19',
  'pelagic_renovation_and_props_v19'
];

export const VOXEL_ICON_CATALOG = Object.create(null);
export const VOXEL_ICON_IDS = [];

for (const [id, category, nameZh, sculptFn] of RAW_CATALOG_SPECS) {
  VOXEL_ICON_CATALOG[id] = { id, category, nameZh, sculptFn };
  VOXEL_ICON_IDS.push(id);
}

const _volumeCache = new Map();

export function buildVoxelIconVolume(iconIdOrItem) {
  const canonicalId = resolveItemOrDishToVoxelIconId(iconIdOrItem);
  if (_volumeCache.has(canonicalId)) {
    return _volumeCache.get(canonicalId);
  }
  const spec = VOXEL_ICON_CATALOG[canonicalId] || VOXEL_ICON_CATALOG.food_scorpion_mushroom_hotpot;
  const vol = new VoxelVolume3D(18);
  spec.sculptFn(vol);
  _volumeCache.set(canonicalId, vol);
  return vol;
}

/* =============================================================================
 * SECTION 5: ISOMETRIC 2:1 DEPTH-SORTED 3-FACE SHADED + VOXEL AO RASTERIZER
 * ========================================================================== */

function pointInConvexQuad(px, py, q) {
  // Convex quad vertices q = [x0,y0, x1,y1, x2,y2, x3,y3] in clockwise or CCW order
  let pos = 0;
  let neg = 0;
  for (let i = 0; i < 4; i++) {
    const ax = q[i * 2];
    const ay = q[i * 2 + 1];
    const j = (i + 1) & 3;
    const bx = q[j * 2];
    const by = q[j * 2 + 1];
    const cross = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    if (cross > 1e-5) pos++;
    else if (cross < -1e-5) neg++;
    if (pos && neg) return false;
  }
  return true;
}

function blendPixel(buf, size, px, py, r, g, b, a) {
  if (px < 0 || px >= size || py < 0 || py >= size || a <= 0) return;
  const idx = (py * size + px) * 4;
  if (a >= 253 || buf[idx + 3] === 0) {
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = Math.max(buf[idx + 3], a);
    return;
  }
  const sa = a / 255;
  const da = buf[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 1e-5) return;
  buf[idx] = Math.round((r * sa + buf[idx] * da * (1 - sa)) / outA);
  buf[idx + 1] = Math.round((g * sa + buf[idx + 1] * da * (1 - sa)) / outA);
  buf[idx + 2] = Math.round((b * sa + buf[idx + 2] * da * (1 - sa)) / outA);
  buf[idx + 3] = clamp(Math.round(outA * 255), 0, 255);
}

function fillQuadFace(buf, size, q, r, g, b, a, bevelR, bevelG, bevelB) {
  const minX = Math.max(0, Math.floor(Math.min(q[0], q[2], q[4], q[6])));
  const maxX = Math.min(size - 1, Math.ceil(Math.max(q[0], q[2], q[4], q[6])));
  const minY = Math.max(0, Math.floor(Math.min(q[1], q[3], q[5], q[7])));
  const maxY = Math.min(size - 1, Math.ceil(Math.max(q[1], q[3], q[5], q[7])));
  for (let py = minY; py <= maxY; py++) {
    const cy = py + 0.5;
    for (let px = minX; px <= maxX; px++) {
      const cx = px + 0.5;
      if (pointInConvexQuad(cx, cy, q)) {
        const isRidge = py === minY && bevelR >= 0;
        blendPixel(
          buf,
          size,
          px,
          py,
          isRidge ? bevelR : r,
          isRidge ? bevelG : g,
          isRidge ? bevelB : b,
          a
        );
      }
    }
  }
}

function computeTopFaceAO(vol, x, y, z) {
  let occ = 0;
  if (vol.isOpaque(x - 1, y + 1, z)) occ++;
  if (vol.isOpaque(x, y + 1, z - 1)) occ++;
  if (vol.isOpaque(x + 1, y + 1, z)) occ++;
  if (vol.isOpaque(x, y + 1, z + 1)) occ++;
  if (vol.isOpaque(x - 1, y + 1, z - 1)) occ += 0.5;
  return 1 - Math.min(0.24, occ * 0.065);
}

function computeLeftFaceAO(vol, x, y, z) {
  let occ = 0;
  if (vol.isOpaque(x, y - 1, z + 1)) occ += 1.2;
  if (vol.isOpaque(x - 1, y, z + 1)) occ += 0.9;
  if (vol.isOpaque(x + 1, y, z + 1)) occ += 0.7;
  return 1 - Math.min(0.24, occ * 0.08);
}

function computeRightFaceAO(vol, x, y, z) {
  let occ = 0;
  if (vol.isOpaque(x + 1, y - 1, z)) occ += 1.2;
  if (vol.isOpaque(x + 1, y, z - 1)) occ += 0.9;
  if (vol.isOpaque(x + 1, y, z + 1)) occ += 0.7;
  return 1 - Math.min(0.25, occ * 0.085);
}

function shadeVoxelFace(v, faceType, aoFactor, exposeBevel) {
  let mulR = 1.0;
  let mulG = 1.0;
  let mulB = 1.0;

  if (faceType === 0) {
    // Top face (+Y): warm sky + key illumination (1.16x base warm bright + specular/glaze/liquid boost)
    let topBoost = 1.16;
    if (v.mat === MAT_GLOSSY_BROTH) topBoost = 1.25;
    else if (v.mat === MAT_SPECULAR_METAL) topBoost = 1.30;
    else if (v.mat === MAT_EMISSIVE_GLOW) topBoost = 1.38;
    else if (v.mat === MAT_TRANSLUCENT_GLASS) topBoost = 1.27;
    mulR = topBoost * 1.028;
    mulG = topBoost * 1.005;
    mulB = topBoost * 0.962;
  } else if (faceType === 1) {
    // Left lit face (+Z): crisp warm midtone (0.94x base brightness)
    let leftBoost = 0.94;
    if (v.mat === MAT_EMISSIVE_GLOW) leftBoost = 1.12;
    else if (v.mat === MAT_SPECULAR_METAL) leftBoost = 0.98;
    else if (v.mat === MAT_GLOSSY_BROTH || v.mat === MAT_TRANSLUCENT_GLASS) leftBoost = 0.96;
    mulR = leftBoost * 1.015;
    mulG = leftBoost * 0.998;
    mulB = leftBoost * 0.965;
  } else {
    // Right shadow face (+X): cool-shifted umbra shadow (0.66x base brightness)
    let rightBoost = 0.66;
    if (v.mat === MAT_EMISSIVE_GLOW) rightBoost = 0.88;
    else if (v.mat === MAT_SPECULAR_METAL) rightBoost = 0.68;
    mulR = rightBoost * 0.945;
    mulG = rightBoost * 0.995;
    mulB = rightBoost * 1.095;
  }

  // Subtle deterministic micro-voxel checkerboard grain so flat surfaces show tactile 3D cubes
  const parity = ((v.x + v.y * 3 + v.z * 5) & 1) ? 1.026 : 0.974;
  const k = aoFactor * parity;

  const r = clamp(Math.round(v.r * mulR * k), 0, 255);
  const g = clamp(Math.round(v.g * mulG * k), 0, 255);
  const b = clamp(Math.round(v.b * mulB * k), 0, 255);

  let br = -1;
  let bg = -1;
  let bb = -1;
  if (exposeBevel) {
    const isGlossyOrMetal =
      v.mat === MAT_SPECULAR_METAL ||
      v.mat === MAT_GLOSSY_BROTH ||
      v.mat === MAT_TRANSLUCENT_GLASS ||
      v.mat === MAT_EMISSIVE_GLOW;
    const gain = isGlossyOrMetal ? 1.14 : 1.09;
    const add = isGlossyOrMetal ? 20 : 11;
    br = clamp(Math.round(r * gain + add), 0, 255);
    bg = clamp(Math.round(g * gain + add - 1), 0, 255);
    bb = clamp(Math.round(b * (gain - 0.01) + add - 3), 0, 255);
  }
  return [r, g, b, br, bg, bb];
}

function renderPassAtScale(vol, stats, size, scale, midU, midV) {
  const solidBuf = new Uint8ClampedArray(size * size * 4);
  const steamBuf = new Uint8ClampedArray(size * size * 4);
  const outBuf = new Uint8ClampedArray(size * size * 4);

  const cx = size * 0.5 - midU * scale;
  const cy = size * 0.5 - midV * scale;

  const proj = (X, Y, Z) => [
    cx + (X - Z) * scale,
    cy + (X + Z) * 0.5 * scale - Y * scale
  ];

  // 1. Project ground contact shadow disc beneath occupied (x, z) columns
  const colSeen = new Set();
  const shadowY = stats.minY;
  for (const v of stats.voxels) {
    if (v.mat === MAT_STEAM_WISP) continue;
    const key = (v.x << 6) | v.z;
    if (colSeen.has(key)) continue;
    colSeen.add(key);
    const p0 = proj(v.x - 0.15, shadowY, v.z - 0.15);
    const p1 = proj(v.x + 1.15, shadowY, v.z - 0.15);
    const p2 = proj(v.x + 1.15, shadowY, v.z + 1.15);
    const p3 = proj(v.x - 0.15, shadowY, v.z + 1.15);
    fillQuadFace(
      outBuf,
      size,
      [p0[0], p0[1] + 1.5, p1[0], p1[1] + 1.5, p2[0], p2[1] + 1.5, p3[0], p3[1] + 1.5],
      14,
      10,
      8,
      78,
      -1,
      -1,
      -1
    );
  }

  // 2. Depth-sort occupied 3D voxels in exact back-to-front isometric painter's order
  const sorted = stats.voxels.slice().sort((a, b) => {
    const da = a.x + a.y + a.z;
    const db = b.x + b.y + b.z;
    if (da !== db) return da - db;
    if (a.y !== b.y) return a.y - b.y;
    return a.x + a.z - (b.x + b.z);
  });

  // 3. Rasterize visible Top (+Y), Left (+Z), and Right (+X) faces of every 3D voxel
  for (const v of sorted) {
    const target = v.mat === MAT_STEAM_WISP ? steamBuf : solidBuf;
    const isSteam = v.mat === MAT_STEAM_WISP;
    const visTop = isSteam || !vol.isOpaque(v.x, v.y + 1, v.z);
    const visLeft = isSteam || !vol.isOpaque(v.x, v.y, v.z + 1);
    const visRight = isSteam || !vol.isOpaque(v.x + 1, v.y, v.z);
    if (!visTop && !visLeft && !visRight) continue;

    const x = v.x;
    const y = v.y;
    const z = v.z;

    const tBack = proj(x, y + 1, z);
    const tRight = proj(x + 1, y + 1, z);
    const tFront = proj(x + 1, y + 1, z + 1);
    const tLeft = proj(x, y + 1, z + 1);
    const bRight = proj(x + 1, y, z);
    const bFront = proj(x + 1, y, z + 1);
    const bLeft = proj(x, y, z + 1);

    if (visLeft) {
      const ao = isSteam ? 1.0 : computeLeftFaceAO(vol, x, y, z);
      const c = shadeVoxelFace(v, 1, ao, visTop && !isSteam);
      fillQuadFace(
        target,
        size,
        [tLeft[0], tLeft[1], tFront[0], tFront[1], bFront[0], bFront[1], bLeft[0], bLeft[1]],
        c[0],
        c[1],
        c[2],
        v.a,
        c[3],
        c[4],
        c[5]
      );
    }

    if (visRight) {
      const ao = isSteam ? 1.0 : computeRightFaceAO(vol, x, y, z);
      const c = shadeVoxelFace(v, 2, ao, false);
      fillQuadFace(
        target,
        size,
        [tFront[0], tFront[1], tRight[0], tRight[1], bRight[0], bRight[1], bFront[0], bFront[1]],
        c[0],
        c[1],
        c[2],
        v.a,
        -1,
        -1,
        -1
      );
    }

    if (visTop) {
      const ao = isSteam ? 1.0 : computeTopFaceAO(vol, x, y, z);
      const c = shadeVoxelFace(v, 0, ao, (visLeft || visRight) && !isSteam);
      fillQuadFace(
        target,
        size,
        [tBack[0], tBack[1], tRight[0], tRight[1], tFront[0], tFront[1], tLeft[0], tLeft[1]],
        c[0],
        c[1],
        c[2],
        v.a,
        c[3],
        c[4],
        c[5]
      );
      // Crisp 1px specular catchlight micro-dot for metal blades, glazed tableware, potions & wine/broth liquids
      if (
        !isSteam &&
        (visLeft || visRight) &&
        (v.mat === MAT_SPECULAR_METAL || v.mat === MAT_GLOSSY_BROTH || v.mat === MAT_TRANSLUCENT_GLASS) &&
        ((x * 7 + y * 11 + z * 13) % 5 === 0)
      ) {
        const gx = Math.round((tLeft[0] + tFront[0]) * 0.5);
        const gy = Math.round((tLeft[1] + tFront[1]) * 0.5);
        blendPixel(
          target,
          size,
          gx,
          gy,
          clamp(c[0] + 54, 0, 255),
          clamp(c[1] + 52, 0, 255),
          clamp(c[2] + 46, 0, 255),
          248
        );
      }
    }
  }

  // 4. Composite 1px #1a1410 dark-brown-black pixel outline around the solid 3D silhouette
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = (py * size + px) * 4;
      if (solidBuf[idx + 3] >= 120) continue;
      let touchSolid = false;
      if (px > 0 && solidBuf[idx - 4 + 3] >= 120) touchSolid = true;
      else if (px + 1 < size && solidBuf[idx + 4 + 3] >= 120) touchSolid = true;
      else if (py > 0 && solidBuf[idx - size * 4 + 3] >= 120) touchSolid = true;
      else if (py + 1 < size && solidBuf[idx + size * 4 + 3] >= 120) touchSolid = true;
      if (touchSolid) {
        blendPixel(outBuf, size, px, py, OUTLINE_RGB[0], OUTLINE_RGB[1], OUTLINE_RGB[2], 255);
      }
    }
  }

  // 5. Composite shaded 3D object over shadow + outline, then airy steam wisps on top
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = (py * size + px) * 4;
      if (solidBuf[idx + 3] > 0) {
        blendPixel(outBuf, size, px, py, solidBuf[idx], solidBuf[idx + 1], solidBuf[idx + 2], solidBuf[idx + 3]);
      }
      if (steamBuf[idx + 3] > 0) {
        blendPixel(outBuf, size, px, py, steamBuf[idx], steamBuf[idx + 1], steamBuf[idx + 2], steamBuf[idx + 3]);
      }
    }
  }

  let nonTransparent = 0;
  for (let i = 3; i < outBuf.length; i += 4) {
    if (outBuf[i] > 0) nonTransparent++;
  }
  return { outBuf, nonTransparent, fillRatio: nonTransparent / (size * size) };
}

export function rasterizeVoxelVolumeRGBA(vol, size = 64, canonicalId = 'voxel_icon') {
  const targetSize = clamp(Math.round(Number(size) || 64), 16, 256);
  const stats = vol.getOccupiedStats();
  if (stats.count === 0) {
    const empty = new Uint8ClampedArray(targetSize * targetSize * 4);
    empty.data = empty;
    empty.width = targetSize;
    empty.height = targetSize;
    empty.iconId = canonicalId;
    empty.nonTransparentPixels = 0;
    empty.totalPixels = targetSize * targetSize;
    empty.fillRatio = 0;
    empty.luminanceLevels = 0;
    empty.voxelCount = 0;
    return empty;
  }

  // Compute exact 2D isometric unit envelope across all occupied 3D voxels
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (const v of stats.voxels) {
    const u0 = v.x - (v.z + 1);
    const u1 = v.x + 1 - v.z;
    const vTop = (v.x + v.z) * 0.5 - (v.y + 1);
    const vBot = (v.x + 1 + v.z + 1) * 0.5 - v.y;
    if (u0 < minU) minU = u0;
    if (u1 > maxU) maxU = u1;
    if (vTop < minV) minV = vTop;
    if (vBot > maxV) maxV = vBot;
  }

  const spanU = Math.max(2, maxU - minU);
  const spanV = Math.max(2, maxV - minV);
  const midU = (minU + maxU) * 0.5;
  const midV = (minV + maxV) * 0.5;

  const usableSpan = targetSize * 0.82;
  let scale = Math.min(usableSpan / spanU, usableSpan / spanV);
  let pass = renderPassAtScale(vol, stats, targetSize, scale, midU, midV);

  // Adaptive fullness framing for slender diagonal silhouettes (rapiers, wands, rods) or oversized blocks
  if (pass.fillRatio < 0.225) {
    const boost = clamp(Math.sqrt(0.28 / Math.max(0.05, pass.fillRatio)), 1.06, 1.38);
    pass = renderPassAtScale(vol, stats, targetSize, scale * boost, midU, midV);
  } else if (pass.fillRatio > 0.72) {
    const shrink = clamp(Math.sqrt(0.62 / pass.fillRatio), 0.72, 0.94);
    pass = renderPassAtScale(vol, stats, targetSize, scale * shrink, midU, midV);
  }

  const buf = pass.outBuf;
  const lumBuckets = new Set();
  for (let i = 0; i < buf.length; i += 4) {
    if (buf[i + 3] >= 40) {
      const lum = Math.round((buf[i] * 0.299 + buf[i + 1] * 0.587 + buf[i + 2] * 0.114) / 8);
      lumBuckets.add(lum);
    }
  }

  buf.data = buf;
  buf.width = targetSize;
  buf.height = targetSize;
  buf.iconId = canonicalId;
  buf.nonTransparentPixels = pass.nonTransparent;
  buf.totalPixels = targetSize * targetSize;
  buf.fillRatio = Number(pass.fillRatio.toFixed(4));
  buf.luminanceLevels = lumBuckets.size;
  buf.voxelCount = stats.count;
  return buf;
}

export function rasterizeVoxelIconRGBA(iconIdOrItem, size = 64) {
  const canonicalId = resolveItemOrDishToVoxelIconId(iconIdOrItem);
  const vol = buildVoxelIconVolume(canonicalId);
  return rasterizeVoxelIconFromVolumeCached(canonicalId, vol, size);
}

const _rgbaCache64 = new Map();

function rasterizeVoxelIconFromVolumeCached(canonicalId, vol, size = 64) {
  const s = clamp(Math.round(Number(size) || 64), 16, 256);
  if (s === 64 && _rgbaCache64.has(canonicalId)) {
    return _rgbaCache64.get(canonicalId);
  }
  const res = rasterizeVoxelVolumeRGBA(vol, s, canonicalId);
  if (s === 64) {
    _rgbaCache64.set(canonicalId, res);
  }
  return res;
}

export function inspectVoxelIconMetrics(iconIdOrItem, size = 64) {
  const rgba = rasterizeVoxelIconRGBA(iconIdOrItem, size);
  let hasNaN = false;
  for (let i = 0; i < rgba.length; i++) {
    if (Number.isNaN(rgba[i])) {
      hasNaN = true;
      break;
    }
  }
  return {
    iconId: rgba.iconId,
    category: VOXEL_ICON_CATALOG[rgba.iconId]?.category || 'misc',
    nameZh: VOXEL_ICON_CATALOG[rgba.iconId]?.nameZh || rgba.iconId,
    width: rgba.width,
    height: rgba.height,
    voxelCount: rgba.voxelCount,
    nonTransparentPixels: rgba.nonTransparentPixels,
    totalPixels: rgba.totalPixels,
    fillRatio: rgba.fillRatio,
    luminanceLevels: rgba.luminanceLevels,
    hasNaN
  };
}

/* =============================================================================
 * SECTION 6: DUAL BROWSER <CANVAS> & ZERO-DEPENDENCY PURE-JS PNG DATAURL BAKER
 * ========================================================================== */
const _CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32Bytes(bytes, start, end) {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) {
    c = _CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function writeU32BE(arr, offset, val) {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

const _B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function uint8ToBase64(bytes) {
  if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let out = '';
  const len = bytes.length;
  let i = 0;
  for (; i + 2 < len; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      _B64_CHARS[(n >>> 18) & 63] +
      _B64_CHARS[(n >>> 12) & 63] +
      _B64_CHARS[(n >>> 6) & 63] +
      _B64_CHARS[n & 63];
  }
  const rem = len - i;
  if (rem === 1) {
    const n = bytes[i] << 16;
    out += _B64_CHARS[(n >>> 18) & 63] + _B64_CHARS[(n >>> 12) & 63] + '==';
  } else if (rem === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += _B64_CHARS[(n >>> 18) & 63] + _B64_CHARS[(n >>> 12) & 63] + _B64_CHARS[(n >>> 6) & 63] + '=';
  }
  return out;
}

export function encodeRgbaToPngDataUrl(rgba, width = 64, height = 64) {
  const rowStride = width * 4 + 1;
  const rawLen = rowStride * height;
  const raw = new Uint8Array(rawLen);
  let s1 = 1;
  let s2 = 0;
  let ptr = 0;
  for (let y = 0; y < height; y++) {
    raw[ptr++] = 0; // PNG filter type 0 (None)
    s2 = (s2 + s1) % 65521;
    const rowOff = y * width * 4;
    for (let x = 0; x < width * 4; x++) {
      const b = rgba[rowOff + x];
      raw[ptr++] = b;
      s1 = (s1 + b) % 65521;
      s2 = (s2 + s1) % 65521;
    }
  }
  const adler = ((s2 << 16) | s1) >>> 0;

  // Uncompressed zlib stream: 2-byte header (0x78, 0x01) + stored deflate blocks + 4-byte Adler32
  const maxBlock = 65535;
  const numBlocks = Math.max(1, Math.ceil(rawLen / maxBlock));
  const zlibLen = 2 + numBlocks * 5 + rawLen + 4;
  // PNG layout: 8 sig + (12+13 IHDR) + (12+zlibLen IDAT) + (12+0 IEND)
  const totalPngLen = 8 + 25 + 12 + zlibLen + 12;
  const png = new Uint8Array(totalPngLen);

  // 1. PNG Signature
  png.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  let p = 8;

  // 2. IHDR Chunk
  writeU32BE(png, p, 13);
  png.set([73, 72, 68, 82], p + 4);
  writeU32BE(png, p + 8, width);
  writeU32BE(png, p + 12, height);
  png[p + 16] = 8; // 8-bit depth
  png[p + 17] = 6; // RGBA color type 6
  png[p + 18] = 0;
  png[p + 19] = 0;
  png[p + 20] = 0;
  writeU32BE(png, p + 21, crc32Bytes(png, p + 4, p + 21));
  p += 25;

  // 3. IDAT Chunk
  writeU32BE(png, p, zlibLen);
  const idatTypeStart = p + 4;
  png.set([73, 68, 65, 84], idatTypeStart);
  let zp = idatTypeStart + 4;
  png[zp++] = 0x78;
  png[zp++] = 0x01;
  let rem = rawLen;
  let roff = 0;
  for (let bi = 0; bi < numBlocks; bi++) {
    const blkLen = Math.min(maxBlock, rem);
    const isFinal = bi === numBlocks - 1 ? 1 : 0;
    png[zp++] = isFinal;
    png[zp++] = blkLen & 0xff;
    png[zp++] = (blkLen >>> 8) & 0xff;
    const nlen = (~blkLen) & 0xffff;
    png[zp++] = nlen & 0xff;
    png[zp++] = (nlen >>> 8) & 0xff;
    png.set(raw.subarray(roff, roff + blkLen), zp);
    zp += blkLen;
    roff += blkLen;
    rem -= blkLen;
  }
  writeU32BE(png, zp, adler);
  zp += 4;
  writeU32BE(png, zp, crc32Bytes(png, idatTypeStart, zp));
  p = zp + 4;

  // 4. IEND Chunk
  writeU32BE(png, p, 0);
  png.set([73, 69, 78, 68], p + 4);
  writeU32BE(png, p + 8, crc32Bytes(png, p + 4, p + 8));

  return 'data:image/png;base64,' + uint8ToBase64(png);
}

const _dataUrlCache = new Map();
let _sharedBakeCanvas = null;
const _TRANSPARENT_1PX_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const _runtimePolicy = {
  lifecyclePhase: 'IN_GAME',
  allowDevFallbackRasterize: false,
  atlasLoader: SHARED_ATLAS_MANIFEST_LOADER
};

const _runtimeStats = {
  bootRasterizations: 0,
  runtimeVoxelRasterizations: 0,
  atlasManifestResolutions: 0,
  blockedBootCalls: 0,
  blockedPrewarmCalls: 0
};

export function setVoxelIconRuntimePolicy(options = {}) {
  if (typeof options.lifecyclePhase === 'string' && options.lifecyclePhase.trim()) {
    _runtimePolicy.lifecyclePhase = options.lifecyclePhase.trim();
    if (_runtimePolicy.atlasLoader && typeof _runtimePolicy.atlasLoader.setLifecycleState === 'function') {
      _runtimePolicy.atlasLoader.setLifecycleState(_runtimePolicy.lifecyclePhase);
    }
  }
  if (typeof options.allowDevFallbackRasterize === 'boolean') {
    _runtimePolicy.allowDevFallbackRasterize = options.allowDevFallbackRasterize;
  }
  if (options.atlasLoader) {
    _runtimePolicy.atlasLoader = options.atlasLoader;
  }
  return getVoxelIconRuntimeStats();
}

export function getVoxelIconRuntimeStats() {
  return {
    ..._runtimeStats,
    lifecyclePhase: _runtimePolicy.lifecyclePhase,
    allowDevFallbackRasterize: _runtimePolicy.allowDevFallbackRasterize
  };
}

export function resetVoxelIconRuntimeStats() {
  _runtimeStats.bootRasterizations = 0;
  _runtimeStats.runtimeVoxelRasterizations = 0;
  _runtimeStats.atlasManifestResolutions = 0;
  _runtimeStats.blockedBootCalls = 0;
  _runtimeStats.blockedPrewarmCalls = 0;
  return getVoxelIconRuntimeStats();
}

function _isZeroRasterPhase(loader) {
  if (ZERO_RASTER_LIFECYCLE_STATES.includes(_runtimePolicy.lifecyclePhase)) {
    return true;
  }
  if (loader && typeof loader.isZeroRasterPhase === 'function' && loader.isZeroRasterPhase()) {
    return true;
  }
  return false;
}

function _extractGarmentRequest(iconIdOrItem, loader, options = {}) {
  if (!loader || typeof loader.isGarmentAsset !== 'function') return null;
  if (typeof iconIdOrItem === 'string') {
    const trimmed = iconIdOrItem.trim();
    if (loader.isGarmentAsset(trimmed)) {
      return {
        garmentId: trimmed,
        primaryHex: options.primaryHex || options.primaryDyeId || null,
        secondaryHex: options.secondaryHex || options.secondaryDyeId || options.accentHex || options.accentDyeId || null
      };
    }
    return null;
  }
  if (iconIdOrItem && typeof iconIdOrItem === 'object') {
    const rawRef = iconIdOrItem.rawSourceRef && typeof iconIdOrItem.rawSourceRef === 'object' ? iconIdOrItem.rawSourceRef : null;
    const candidateId = iconIdOrItem.garmentId || rawRef?.garmentId || iconIdOrItem.id;
    if (typeof candidateId === 'string' && loader.isGarmentAsset(candidateId.trim())) {
      return {
        garmentId: candidateId.trim(),
        primaryHex:
          iconIdOrItem.primaryHex ||
          iconIdOrItem.primaryDyeId ||
          rawRef?.primaryDyeId ||
          options.primaryHex ||
          options.primaryDyeId ||
          null,
        secondaryHex:
          iconIdOrItem.secondaryHex ||
          iconIdOrItem.accentHex ||
          iconIdOrItem.secondaryDyeId ||
          iconIdOrItem.accentDyeId ||
          rawRef?.accentDyeId ||
          options.secondaryHex ||
          options.secondaryDyeId ||
          null
      };
    }
  }
  return null;
}

export function getVoxelIconDataUrl(iconIdOrItem, size = 64, options = {}) {
  const loader = _runtimePolicy.atlasLoader || SHARED_ATLAS_MANIFEST_LOADER;
  const bakeSize = clamp(Math.round(Number(size) || 64), 16, 128);

  if (_isZeroRasterPhase(loader)) {
    if (typeof iconIdOrItem === 'string' && loader && typeof loader.resolveGlyph === 'function') {
      const glyph = loader.resolveGlyph(iconIdOrItem);
      if (glyph && glyph.source) {
        return `data:image/svg+xml;utf8,${encodeURIComponent(glyph.source)}`;
      }
    }
    _runtimeStats.blockedBootCalls += 1;
    return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
  }

  const garmentReq = _extractGarmentRequest(iconIdOrItem, loader, options);
  if (garmentReq) {
    const gUrl = loader.getTileDataUrlSync(garmentReq.garmentId, bakeSize, {
      primaryHex: garmentReq.primaryHex,
      secondaryHex: garmentReq.secondaryHex
    });
    if (gUrl) {
      _runtimeStats.atlasManifestResolutions += 1;
      return gUrl;
    }
  }

  const isExplicitUnmappedString =
    typeof iconIdOrItem === 'string' &&
    iconIdOrItem.trim().length > 0 &&
    !VOXEL_ICON_CATALOG[iconIdOrItem.trim()] &&
    !(loader && loader.resolveAssetEntry(iconIdOrItem.trim()));

  const canonicalId = resolveItemOrDishToVoxelIconId(iconIdOrItem);
  const cacheKey = `${canonicalId}@${bakeSize}`;
  if (!isExplicitUnmappedString && _dataUrlCache.has(cacheKey)) {
    _runtimeStats.atlasManifestResolutions += 1;
    return _dataUrlCache.get(cacheKey);
  }

  if (loader && typeof loader.getTileDataUrlSync === 'function') {
    const targetAtlasId =
      options.strictAssetLookup && typeof iconIdOrItem === 'string'
        ? iconIdOrItem.trim()
        : canonicalId;
    const atlasDataUrl = loader.getTileDataUrlSync(targetAtlasId, bakeSize);
    if (atlasDataUrl) {
      _dataUrlCache.set(cacheKey, atlasDataUrl);
      _runtimeStats.atlasManifestResolutions += 1;
      return atlasDataUrl;
    }
  }

  const allowDevRaster =
    Boolean(options.devFallbackRasterize) || Boolean(_runtimePolicy.allowDevFallbackRasterize);
  if (!allowDevRaster) {
    return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
  }

  _runtimeStats.runtimeVoxelRasterizations += 1;
  const rgba = rasterizeVoxelIconRGBA(canonicalId, bakeSize);
  let dataUrl = '';

  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    try {
      if (!_sharedBakeCanvas) {
        _sharedBakeCanvas = document.createElement('canvas');
      }
      _sharedBakeCanvas.width = bakeSize;
      _sharedBakeCanvas.height = bakeSize;
      const ctx = _sharedBakeCanvas.getContext('2d');
      if (ctx && typeof ctx.createImageData === 'function') {
        ctx.imageSmoothingEnabled = false;
        const imgData = ctx.createImageData(bakeSize, bakeSize);
        imgData.data.set(rgba);
        ctx.putImageData(imgData, 0, 0);
        const candidate = _sharedBakeCanvas.toDataURL('image/png');
        if (typeof candidate === 'string' && candidate.startsWith('data:image/png;base64,') && candidate.length > 64) {
          dataUrl = candidate;
        }
      }
    } catch (_err) {
      dataUrl = '';
    }
  }

  if (!dataUrl) {
    dataUrl = encodeRgbaToPngDataUrl(rgba, bakeSize, bakeSize);
  }

  _dataUrlCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function renderVoxelIconCanvas(iconIdOrItem, sizePx = 64, options = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const loader = _runtimePolicy.atlasLoader || SHARED_ATLAS_MANIFEST_LOADER;
  if (_isZeroRasterPhase(loader)) {
    _runtimeStats.blockedBootCalls += 1;
    return null;
  }
  const s = clamp(Math.round(Number(sizePx) || 64), 16, 128);
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;

  const allowDevRaster =
    Boolean(options.devFallbackRasterize) || Boolean(_runtimePolicy.allowDevFallbackRasterize);
  if (!allowDevRaster) {
    return canvas;
  }

  _runtimeStats.runtimeVoxelRasterizations += 1;
  const rgba = rasterizeVoxelIconRGBA(iconIdOrItem, s);
  const ctx = canvas.getContext('2d');
  if (ctx && typeof ctx.createImageData === 'function') {
    ctx.imageSmoothingEnabled = false;
    const imgData = ctx.createImageData(s, s);
    imgData.data.set(rgba);
    ctx.putImageData(imgData, 0, 0);
  }
  return canvas;
}

export function renderVoxelIconImgHtml(iconIdOrItem, sizePx = 32, extraClass = '', extraAttrs = '') {
  const loader = _runtimePolicy.atlasLoader || SHARED_ATLAS_MANIFEST_LOADER;
  const px = clamp(Math.round(Number(sizePx) || 32), 12, 160);
  const cls = extraClass ? ` ${String(extraClass).trim()}` : '';
  const attrs = extraAttrs ? ` ${String(extraAttrs).trim()}` : '';

  if (_isZeroRasterPhase(loader)) {
    _runtimeStats.blockedBootCalls += 1;
    return `<img class="voxel-iso-icon${cls}" data-voxel-icon="boot_deferred" src="${TRANSPARENT_GLYPH_PLACEHOLDER_SVG}" width="${px}" height="${px}" style="width:${px}px;height:${px}px;vertical-align:middle;flex-shrink:0;" alt="" decoding="async"${attrs} />`;
  }

  const garmentReq = _extractGarmentRequest(iconIdOrItem, loader);
  if (garmentReq) {
    const sprite = loader.resolveGarmentAtlasSprite(
      garmentReq.garmentId,
      garmentReq.primaryHex,
      garmentReq.secondaryHex,
      { displaySizePx: px, compositeSync: Boolean(garmentReq.primaryHex || garmentReq.secondaryHex) }
    );
    _runtimeStats.atlasManifestResolutions += 1;
    if (sprite.tintedDataUrl) {
      return `<img class="voxel-iso-icon${cls}" data-voxel-icon="${sprite.garmentId}" data-atlas-page="${sprite.pageId}" data-atlas-rect="${sprite.rect.join(',')}" src="${sprite.tintedDataUrl}" width="${px}" height="${px}" style="width:${px}px;height:${px}px;image-rendering:pixelated;object-fit:contain;vertical-align:middle;flex-shrink:0;" alt="" decoding="async"${attrs} />`;
    }
    return `<img class="voxel-iso-icon${cls}" data-voxel-icon="${sprite.garmentId}" data-atlas-page="${sprite.pageId}" data-atlas-rect="${sprite.rect.join(',')}" src="${_TRANSPARENT_1PX_GIF}" width="${px}" height="${px}" style="${sprite.cssStyle}vertical-align:middle;flex-shrink:0;" alt="" decoding="async"${attrs} />`;
  }

  const canonicalId = resolveItemOrDishToVoxelIconId(iconIdOrItem);
  const sprite = loader.resolveItemAtlasSprite(canonicalId, { displaySizePx: px });
  _runtimeStats.atlasManifestResolutions += 1;
  return `<img class="voxel-iso-icon${cls}" data-voxel-icon="${canonicalId}" data-atlas-page="${sprite.pageId}" data-atlas-rect="${sprite.rect.join(',')}" src="${_TRANSPARENT_1PX_GIF}" width="${px}" height="${px}" style="${sprite.cssStyle}vertical-align:middle;flex-shrink:0;" alt="" decoding="async"${attrs} />`;
}

export function prewarmVoxelIconCache(_iconIds = VOXEL_ICON_IDS, _size = 64, options = {}) {
  if (options && options.forceOfflineBuildPrewarm === true && !_isZeroRasterPhase(_runtimePolicy.atlasLoader)) {
    let baked = 0;
    for (const id of _iconIds) {
      getVoxelIconDataUrl(id, _size, { devFallbackRasterize: true });
      baked += 1;
    }
    return baked;
  }
  _runtimeStats.blockedPrewarmCalls += 1;
  return 0;
}

export function clearVoxelIconCache(options = {}) {
  _dataUrlCache.clear();
  _rgbaCache64.clear();
  if (_runtimePolicy.atlasLoader) {
    if (options && options.evictPages === true && typeof _runtimePolicy.atlasLoader.clearCaches === 'function') {
      _runtimePolicy.atlasLoader.clearCaches();
    } else if (typeof _runtimePolicy.atlasLoader.clearTileCaches === 'function') {
      _runtimePolicy.atlasLoader.clearTileCaches();
    }
  }
}

/* =============================================================================
 * SECTION 7: INTELLIGENT SEMANTIC ROUTER (100% ZERO-FALLBACK-GAP MAPPING)
 * ========================================================================== */
const EXACT_ALIAS_MAP = Object.assign(Object.create(null), {
  // Dungeon Meshi & Guild Kitchen signature recipes (dm_recipe_* / dish_*)
  dm_recipe_01_scorpion_walking_mushroom_slime_hotpot: 'food_scorpion_mushroom_hotpot',
  dish_01_scorpion_walking_mushroom_hotpot: 'food_scorpion_mushroom_hotpot',
  icon_tripod_iron_hotpot: 'food_scorpion_mushroom_hotpot',
  dm_recipe_02_boiled_mimic_crab_legs_garlic_butter: 'food_boiled_mimic_claw_platter',
  dish_06_boiled_mimic_claw_platter: 'food_boiled_mimic_claw_platter',
  icon_dish_boiled_mimic_claw: 'food_boiled_mimic_claw_platter',
  dm_recipe_03_garlic_flash_fried_living_armor_mollusk: 'food_living_armor_garlic_stirfry',
  dish_05_steamed_living_armor_stir_fry: 'food_living_armor_garlic_stirfry',
  dm_recipe_04_mandrake_cockatrice_thick_stew: 'food_mandrake_cockatrice_stew',
  dm_recipe_05_barometz_roast_chop_golden_apple_jam: 'food_barometz_lamb_chop',
  dish_20_barometz_spiced_lamb_chop: 'food_barometz_lamb_chop',
  dm_recipe_06_abyssal_red_dragon_roast_feast_dwarven_ale: 'food_roast_red_dragon_steak',
  dish_12_red_dragon_roast_steak: 'food_roast_red_dragon_steak',
  icon_dish_roast_dragon_steak: 'food_roast_red_dragon_steak',
  dm_recipe_07_chilled_slime_jelly_honey_nectar: 'food_chilled_slime_nectar_goblet',
  dish_09_exorcism_ectoplasm_sorbet: 'food_shaved_ice_honey_parfait',
  dm_recipe_08_monster_offal_sausage_platter_dungeon_pancake: 'food_monster_sausage_pancake',
  dm_recipe_09_exorcism_holy_spice_wraith_ward_veggie_soup: 'food_wraith_exorcism_herb_soup',
  dm_recipe_10_mandrake_giant_bat_crispy_tempura: 'food_mandrake_bat_tempura',
  dish_04_mandrake_and_bat_tempura: 'food_mandrake_bat_tempura',
  dm_recipe_11_golem_garden_cabbage_stir_fried_mushroom_feet: 'food_butter_shroom_foot_pot',
  dish_f2_butter_walking_shroom_foot_pot: 'food_butter_shroom_foot_pot',
  dm_recipe_12_treasure_bug_coin_roe_blini_platter: 'food_treasure_bug_roe_blini',
  dish_08_treasure_bug_pearl_snacks: 'food_treasure_bug_roe_blini',
  dm_recipe_13_dryad_flower_bud_orc_cheese_gratin: 'food_dryad_cheese_gratin',
  dish_14_dryad_pumpkin_potage: 'food_dryad_pumpkin_potage',
  dm_recipe_14_kabayaki_giant_parasite_wild_rice_don: 'food_kabayaki_eel_rice_don',
  dish_18_kraken_parasite_kabayaki: 'food_kabayaki_eel_rice_don',
  dish_25_abyssal_eel_claypot_rice: 'food_abyssal_eel_claypot_rice',
  dm_recipe_15_kelpie_kelp_mane_simmered_brisket_pot: 'food_kelpie_brisket_kelp_pot',
  dish_17_kelpie_grilled_skewers: 'food_kelpie_meat_skewers',
  dm_recipe_16_almiraj_herb_cutlet_golden_curry: 'food_golden_curry_cutlet_plate',
  dm_recipe_17_hippogriff_keel_dumpling_clear_broth: 'food_hippogriff_dumpling_broth',
  dish_19_hippogriff_griffon_dumpling_soup: 'food_hippogriff_dumpling_broth',
  dm_recipe_18_griffon_marbled_sirloin_berry_reduction: 'food_griffon_marbled_sirloin',
  dm_recipe_19_minotaur_milk_golden_apple_bread_pudding: 'food_minotaur_apple_bread_pudding',
  dish_26_almiraj_honey_custard_pudding: 'food_almiraj_caramel_pudding',
  dm_recipe_20_basilisk_double_yolk_thick_tamagoyaki: 'food_basilisk_thick_tamagoyaki',
  dish_03_roast_basilisk_with_mandrake: 'food_roast_basilisk_drumstick',
  dm_recipe_21_salamander_fat_garlic_focaccia_toast: 'food_salamander_garlic_focaccia',
  dm_recipe_22_ice_golem_shaved_ice_beetle_honey_parfait: 'food_shaved_ice_honey_parfait',
  dish_22_minotaur_butter_ice_cream: 'food_shaved_ice_honey_parfait',
  dm_recipe_23_orc_aged_cheese_monster_meat_hearth_pizza: 'food_orc_cheese_hearth_pizza',
  dm_recipe_24_undine_mana_spring_kraken_sucker_stew: 'food_undine_tentacle_ragout',
  dish_10_undine_stewed_tentacle_ragout: 'food_undine_tentacle_ragout',
  dm_recipe_25_harpy_giant_egg_stone_oven_souffle: 'food_harpy_oven_souffle',
  dish_16_harpy_omelette_souffle: 'food_harpy_oven_souffle',
  dish_02_man_eating_plant_tart: 'food_man_eating_plant_tart',
  dish_07_golem_garden_herb_salad: 'food_golem_garden_herb_salad',
  dish_11_giant_frog_cutlet_pasta: 'food_giant_frog_cutlet_pasta',
  dish_13_red_dragon_cheese_risotto: 'food_red_dragon_cheese_risotto',
  dish_15_cockatrice_stone_ward_oyakodon: 'food_cockatrice_oyakodon',
  dish_21_nightmare_clam_chowder: 'food_nightmare_clam_chowder',
  dish_23_salamander_blizzard_chili_pot: 'food_salamander_chili_pot',
  dish_24_wyvern_highland_travel_pie: 'food_wyvern_highland_meat_pie',
  dish_27_orc_miso_dungeon_ramen: 'food_orc_miso_dungeon_ramen',
  dish_28_golden_country_hundred_monster_feast: 'food_hundred_monster_royal_feast',
  dish_f4_blue_cheese_monster_fondue: 'food_blue_cheese_fondue',
  dish_charred_indescribable_stew: 'food_charred_mystery_stew',

  // UI & HUD Polychrome / Baked Oil Sigil aliases
  icon_sword: 'wpn_longsword',
  blade: 'wpn_longsword',
  basic_melee: 'hud_attack_crossed_swords',
  melee_slash: 'hud_attack_crossed_swords',
  cleave: 'wpn_greatsword',
  cleave_strike: 'wpn_greatsword',
  icon_bow: 'wpn_longbow',
  bow: 'wpn_longbow',
  basic_ranged: 'wpn_longbow',
  ranged_bow: 'wpn_longbow',
  icon_shield: 'arm_heraldic_iron_round_shield',
  shield_bash: 'hud_defend_aegis_shield',
  icon_adamantine_wok_shield: 'arm_adamantine_wok_shield',
  icon_silver_mirror_aegis_shield: 'arm_silver_mirror_aegis',
  icon_beeswax_earmuffs: 'arm_muffled_plush_earmuffs',
  icon_true_eye_appraisal_orb: 'arm_true_eye_gold_monocle',
  icon_chilchuck_piton_lockpicks: 'tool_lockpick_piton_kit',
  icon_hoshino_silver_pocketwatch: 'tool_silver_pocketwatch',
  icon_dimensional_storage_pouch: 'item_dimensional_bag',
  icon_hexagram_summoning_array: 'item_hexagram_mana_core',
  icon_wormwood_incense_censer: 'ing_wormwood_incense_bundle',
  icon_anvil: 'furn_blacksmith_iron_anvil',
  anvil: 'furn_blacksmith_iron_anvil',
  icon_bobber: 'tool_fishing_bobber',
  fishing_rod: 'tool_bamboo_fishing_rod',
  icon_book: 'wpn_grimoire_tome',
  book: 'wpn_grimoire_tome',
  codex: 'hud_chronicle_codex',
  sys_chronicle_tome: 'hud_chronicle_codex',
  icon_boot: 'hud_boot_sprint_dash',
  dash: 'hud_boot_sprint_dash',
  act_dash: 'hud_boot_sprint_dash',
  dash_action: 'hud_boot_sprint_dash',
  icon_shove: 'hud_gauntlet_shove',
  act_shove: 'hud_gauntlet_shove',
  gauntlet_shove: 'hud_gauntlet_shove',
  act_hide: 'hud_stealth_cloak_shadow',
  icon_boss_throne_door: 'hud_boss_throne_doors',
  icon_caravan_wagon: 'furn_caravan_covered_wagon',
  icon_coin: 'item_gold_coin_pouch',
  coin: 'item_gold_coin_pouch',
  bag: 'hud_backpack_knapsack',
  sys_treasure_chest: 'furn_ironbound_treasure_chest',
  icon_crown: 'hud_crown_sovereign',
  icon_crown_size: 'hud_crown_sovereign',
  icon_sao_boss_crown: 'hud_crown_sovereign',
  icon_d20: 'item_d20_icosahedron_die',
  icon_deduction: 'hud_astrolabe_deduction',
  deduction: 'hud_astrolabe_deduction',
  astrolabe: 'hud_astrolabe_deduction',
  icon_eye: 'hud_eye_perception',
  icon_fertilizer_warmstone: 'item_warmstone_fertilizer',
  icon_fish_trout: 'ing_emerald_rainbow_trout',
  sys_golden_fish: 'ing_golden_imperial_koi',
  icon_gear: 'hud_gear_settings',
  icon_hourglass: 'tool_hourglass_timer',
  sys_turn_hourglass: 'tool_hourglass_timer',
  icon_livestock_cow: 'pet_dairy_cow',
  fauna_dairy_cow: 'pet_dairy_cow',
  fauna_pasture_sheep: 'pet_fluffy_sheep',
  icon_map: 'hud_world_map_scroll',
  sys_world_compass: 'tool_brass_compass',
  compass: 'tool_brass_compass',
  icon_medal: 'item_guild_plaque_c',
  icon_leaderboard: 'item_guild_plaque_s',
  icon_guild_metal_dogtag_set: 'item_guild_plaque_a',
  icon_guild_rank_f: 'item_guild_plaque_f',
  icon_guild_rank_e: 'item_guild_plaque_e',
  icon_guild_rank_d: 'item_guild_plaque_d',
  icon_guild_rank_c: 'item_guild_plaque_c',
  icon_guild_rank_b: 'item_guild_plaque_b',
  icon_guild_rank_a: 'item_guild_plaque_a',
  icon_guild_rank_s: 'item_guild_plaque_s',
  icon_guild_rank_ss: 'item_guild_plaque_ss',
  icon_guild_rank_sss: 'item_guild_plaque_sss',
  icon_runestone: 'item_hexagram_mana_core',
  sys_rune_stone: 'item_hexagram_mana_core',
  icon_save: 'hud_save_wax_tablet',
  icon_scroll: 'item_wax_sealed_scroll',
  sys_guild_scroll: 'item_wax_sealed_scroll',
  sys_overskill_scroll: 'item_wax_sealed_scroll',
  icon_watering_can: 'tool_watering_can',
  icon_wax_seal: 'item_wax_sealed_scroll',
  icon_wax_seal_gold: 'item_wax_sealed_scroll',
  campfire_rest: 'hud_campfire_rest',
  camp: 'hud_campfire_rest',
  sys_camp_tent: 'tool_camping_tent',
  cooking_cauldron: 'food_scorpion_mushroom_hotpot',
  cauldron: 'food_scorpion_mushroom_hotpot',
  cooking: 'food_scorpion_mushroom_hotpot',
  sys_banquet_platter: 'food_hundred_monster_royal_feast',
  banquet: 'food_hundred_monster_royal_feast',
  labyrinth_portal: 'hud_labyrinth_stone_gate',
  mount_griffon_call: 'pet_royal_griffon',
  mount_royal_griffon: 'pet_royal_griffon',
  mount_armored_warhorse: 'pet_armored_warhorse',
  mount_crimson_wyvern: 'pet_crimson_wyvern',
  mount_golden_chocobo: 'pet_golden_chocobo',
  spell_lightning: 'hud_spell_lightning',
  call_lightning: 'hud_spell_lightning',
  chain_lightning: 'hud_spell_lightning',
  spell_fireball: 'hud_spell_fireball',
  fire_bolt: 'hud_spell_fireball',
  burning_hands: 'hud_spell_fireball',
  flame_cleave: 'hud_spell_fireball',
  cone_of_cold: 'hud_spell_ice_crystal',
  armor_of_agathys: 'hud_spell_ice_crystal',
  spell_healing_lotus: 'hud_spell_healing_lotus',
  cure_wounds: 'hud_spell_healing_lotus',
  healing_potion: 'item_potion_ruby_red',
  spell_entangle: 'hud_spell_nature_vines',
  entangle: 'hud_spell_nature_vines',
  divine_smite: 'hud_spell_divine_smite',
  spell_eldritch_blast: 'hud_spell_arcane_burst',
  eldritch_blast: 'hud_spell_arcane_burst',
  spell_arcane_shield: 'hud_defend_aegis_shield',
  alchemist_bomb: 'item_alchemist_fire_bomb',
  alchemist_fire: 'item_alchemist_fire_bomb',
  alchemist_fire_flask: 'item_alchemist_fire_bomb',
  sys_alchemy_flask: 'item_potion_emerald_green',
  alchemy: 'furn_alchemy_distiller_table',
  sys_homestead_barn: 'furn_homestead_red_barn',
  barn: 'furn_homestead_red_barn',
  farm: 'furn_homestead_red_barn',
  sys_mercenary_banner: 'hud_party_banner',
  sys_seasons_wheel: 'hud_seasons_sun_wheel',
  sys_trade_scales: 'tool_merchant_balance_scales',
  icon_monster_walking_mushroom: 'ing_walking_mushroom',
  icon_monster_screaming_mandrake: 'ing_screaming_mandrake_root',
  icon_monster_azure_core_slime: 'ing_slime_jelly_core',
  icon_monster_hermit_mimic: 'ing_mimic_giant_crab_claw',
  icon_monster_abyssal_red_dragon: 'pet_crimson_wyvern',

  // --- V19 Wave 5: 12 Musical Instruments & 4 Song Score Categories ---
  oak_lute: 'inst_oak_lute',
  elven_gilded_harp: 'inst_elven_gilded_harp',
  bamboo_transverse_flute: 'inst_bamboo_transverse_flute',
  highland_plaid_bagpipe: 'inst_highland_plaid_bagpipe',
  steppe_morin_khuur: 'inst_steppe_morin_khuur',
  tavern_spruce_fiddle: 'inst_tavern_spruce_fiddle',
  sailor_button_accordion: 'inst_sailor_button_accordion',
  pearwood_pipa: 'inst_pearwood_pipa',
  brass_hunting_horn: 'inst_brass_hunting_horn',
  sheepskin_tambourine: 'inst_sheepskin_tambourine',
  pocket_silver_harmonica: 'inst_pocket_silver_harmonica',
  crystal_glockenspiel: 'inst_crystal_glockenspiel',
  tavern_folk_joy: 'score_tavern_folk_scroll',
  maritime_sea_shanties: 'score_maritime_shanty_scroll',
  four_realms_pastoral_ballads: 'score_pastoral_ballad_scroll',
  labyrinth_and_ancient_epics: 'score_ancient_epic_tome_score',

  // --- V19 Wave 5: 24 Mineral Veins, Pickaxes, Smelting & Alchemy Stations ---
  vein_cuprite_copper: 'ore_cuprite_copper',
  vein_cassiterite_tin: 'ore_cassiterite_tin',
  vein_hematite_iron: 'ore_hematite_iron',
  vein_galena_sphalerite: 'ore_galena_sphalerite',
  vein_native_silver: 'ore_native_silver',
  vein_auriferous_quartz_gold: 'ore_gold_quartz',
  vein_deepwell_mithril: 'ore_deepwell_mithril',
  vein_mantle_orichalcum: 'ore_mantle_orichalcum',
  vein_anthracite_coal: 'fuel_anthracite_coal',
  vein_limestone_flux: 'flux_limestone_chunk',
  vein_quartz_silica_sand: 'mineral_quartz_silica_sand',
  vein_native_brimstone_sulfur: 'mineral_native_sulfur',
  vein_cavern_saltpeter_frost: 'mineral_saltpeter_frost',
  vein_halite_rock_salt: 'mineral_halite_rock_salt',
  vein_obsidian_glass_seam: 'mineral_obsidian_shard',
  vein_borax_evaporite: 'flux_borax_crystal',
  vein_malachite_green: 'pigment_ore_malachite',
  vein_lapis_lazuli_blue: 'pigment_ore_lapis_lazuli',
  vein_cinnabar_vermilion: 'pigment_ore_cinnabar',
  vein_ochre_nodule: 'pigment_ore_red_ochre',
  vein_amethyst_geode: 'gem_amethyst_crystal',
  vein_fluorite_noctilucent: 'gem_fluorite_glow',
  vein_imperial_topaz: 'gem_topaz_amber',
  vein_chalk_calcite: 'pigment_ore_white_chalk',
  bronze_pickaxe: 'pick_bronze_pickaxe',
  iron_pickaxe: 'tool_iron_pickaxe',
  steel_pickaxe: 'pick_steel_pickaxe',
  mithril_pickaxe: 'pick_mithril_pickaxe',
  bellows_crucible: 'forge_bellows_crucible',
  alembic_retort: 'alch_swan_neck_alembic_retort',

  // --- V19 Wave 5: 20 Medical & Exploration Potions + 12 Tactical Blade Oils/Charges ---
  potion_styptic_healing_draught: 'alch_styptic_healing_draught',
  potion_greater_herbal_restorative: 'alch_herbal_restorative_dew',
  potion_antidote_miasma_draught: 'alch_antidote_miasma_draught',
  potion_nightvision_glow_eyedrops: 'alch_nightvision_glow_eyedrops',
  potion_frostward_warming_decoction: 'alch_frostward_warming_decoction',
  potion_underwater_breath_pill: 'alch_underwater_breath_pills',
  potion_insect_beast_repellent_balm: 'alch_repellent_beeswax_balm',
  potion_peppermint_wakeful_smelling_salts: 'alch_peppermint_smelling_salts',
  potion_soothing_burn_unguent: 'alch_soothing_burn_unguent',
  potion_featherfall_wind_draught: 'alch_featherfall_wind_draught',
  potion_steadfast_stomach_digestif: 'alch_antidote_miasma_draught',
  potion_stonefoot_traction_resin: 'alch_repellent_beeswax_balm',
  potion_calm_spore_incense_drop: 'alch_underwater_breath_pills',
  potion_coagulant_field_powder: 'alch_coagulant_golden_powder',
  potion_labyrinth_damp_ward_tea: 'alch_frostward_warming_decoction',
  potion_keen_ear_owl_tincture: 'alch_nightvision_glow_eyedrops',
  potion_sea_sickness_ginger_lozenge: 'alch_coagulant_golden_powder',
  potion_throat_clear_singer_syrup: 'alch_herbal_restorative_dew',
  potion_muscle_relief_arnica_liniment: 'alch_soothing_burn_unguent',
  potion_pet_wound_gentle_balm: 'alch_soothing_burn_unguent',
  tactical_silver_exorcism_blade_oil: 'alch_silver_exorcism_blade_oil',
  tactical_antirust_honing_oil: 'alch_antirust_honing_oil',
  tactical_pine_resin_fire_flask: 'alch_pine_resin_fire_flask',
  tactical_deepwell_black_powder_charge: 'alch_black_powder_sapper_charge',
  tactical_magnesium_signal_flare: 'alch_magnesium_signal_flare',
  tactical_smoke_escape_pellet: 'alch_smoke_escape_pellet',
  tactical_toad_venom_edge_coating: 'alch_toad_venom_edge_paste',
  tactical_chalk_grip_climber_pouch: 'alch_climber_chalk_pouch',
  tactical_sticky_pitch_caltrop_pot: 'alch_pine_resin_fire_flask',
  tactical_corrosive_rust_solvent: 'alch_antidote_miasma_draught',
  tactical_waterproof_beeswax_bowstring: 'alch_repellent_beeswax_balm',
  tactical_phosphor_trail_chalk: 'gem_fluorite_glow',

  // --- V19 Wave 5: 34 Alchemy Reagents, Botanicals, Solvents & Vessels ---
  herb_yarrow_styptic: 'ing_moonpetal_healing_herb',
  herb_silverleaf_sprig: 'ing_moonpetal_healing_herb',
  herb_frostbloom_edelweiss: 'florist_blush_camellia_bouquet',
  herb_peppermint_leaf: 'ing_moonpetal_healing_herb',
  herb_wormwood_sprig: 'ing_wormwood_incense_bundle',
  herb_kelp_bladderwrack: 'crop_cloudpeak_tea_leaves',
  herb_ginger_rhizome: 'drop_alpine_snow_ginseng_root',
  herb_pine_resin_amber: 'drop_amber_midge_resin_drop',
  flower_madder_root: 'crop_dye_madder_woad_basket',
  flower_woad_indigo: 'crop_dye_madder_woad_basket',
  flower_royal_cornflower: 'florist_amethyst_violet_bouquet',
  flower_wild_rose_petal: 'florist_crimson_rose_bouquet',
  flower_sakura_blossom: 'florist_blush_camellia_bouquet',
  flower_saffron_crocus: 'florist_coral_tulip_bouquet',
  flower_weld_sunflower: 'florist_golden_marigold_bouquet',
  flower_marigold_orange: 'florist_golden_marigold_bouquet',
  flower_chamomile_white: 'florist_blush_camellia_bouquet',
  flower_lavender_spike: 'florist_lavender_herb_bundle',
  flower_purple_thistle: 'florist_amethyst_violet_bouquet',
  flower_lilac_cluster: 'florist_amethyst_violet_bouquet',
  berry_mulberry_grape: 'ing_purple_grape_cluster',
  bark_walnut_oak_gall: 'civic_timber_stone_material_yard',
  fungus_myconid_violet_gill: 'ing_walking_mushroom',
  fauna_honeybee_beeswax: 'drop_wild_honeycomb_beeswax',
  fauna_poison_toad_gland: 'drop_marsh_toad_antidote_dew',
  fauna_firefly_light_sac: 'drop_firefly_dew_vial',
  solvent_mountain_spring_water: 'item_potion_sapphire_blue',
  solvent_distilled_grain_spirit: 'vessel_red_clay_sealed_wine_jar_and_bowl',
  solvent_linseed_oil: 'alch_antirust_honing_oil',
  solvent_beeswax_salve_base: 'drop_wild_honeycomb_beeswax',
  fuel_charcoal: 'fuel_anthracite_coal',
  fuel_mana_ember_core: 'drop_warm_fire_flint_core',
  empty_glass_vial: 'glass_clear_apothecary_vials',
  ceramic_dye_jar: 'dye_madder_crimson',

  // --- V19 Wave 5: 42 Small-Critter Harvest Drops & 28 Small Critters ---
  firefly_dew_vial: 'drop_firefly_dew_vial',
  wild_forest_honey_jar: 'ing_amber_honey_jar',
  pure_golden_beeswax: 'drop_wild_honeycomb_beeswax',
  rare_sunbloom_flower_seed: 'ing_ancient_sunflower_head',
  shiny_lucky_copper_coins: 'item_gold_coin_pouch',
  auspicious_brocade_koi_scale: 'drop_brocade_koi_gold_scale',
  shed_calico_whisker_charm: 'drop_calico_whisker_lucky_charm',
  granary_rescued_grain_pouch: 'ing_flour_linen_sack',
  wave_polished_nacre_shell: 'drop_wave_polished_nacre_shell',
  soft_lambswool_tuft: 'crop_cloud_cotton_boll',
  iridescent_wing_scale_dust: 'drop_iridescent_wing_scale_dust',
  wayfinder_luminescent_resin: 'drop_firefly_dew_vial',
  marsh_toad_antidote_dew: 'drop_marsh_toad_antidote_dew',
  shed_lizard_medicinal_tail: 'drop_shed_lizard_medicinal_tail',
  spiral_tidal_conch_shell: 'drop_spiral_tidal_conch_shell',
  sweet_crab_claw_meat: 'drop_coconut_crab_giant_claw',
  oak_stag_chitin_horn: 'drop_oak_stag_beetle_horn',
  fermented_oak_amber_sap: 'drop_amber_midge_resin_drop',
  sweet_blind_river_shrimp: 'drop_blind_river_white_shrimp',
  wild_hazelnut_and_truffle_crumb: 'ing_starfall_black_truffle',
  shed_painted_terrapin_scute: 'drop_painted_terrapin_scute',
  alpine_snow_ginseng_rootlet: 'drop_alpine_snow_ginseng_root',
  golden_sea_urchin_roe: 'drop_golden_sea_urchin_roe',
  calcified_reef_star_mineral: 'drop_calcified_reef_starfish',
  gnawed_stolen_grain_sacklet: 'ing_wild_fragrant_rice_sack',
  coarse_rat_pelt_scrap: 'item_pet_taming_jerky',
  rat_incisor_bone_needle: 'tool_lockpick_piton_kit',
  resilient_bramble_heartwood_core: 'wpn_druid_living_staff',
  bitter_thorn_hemostatic_sap: 'alch_styptic_healing_draught',
  filched_copper_coin_pouch: 'item_gold_coin_pouch',
  lockpick_bent_iron_wire: 'tool_lockpick_piton_kit',
  high_purity_iron_ore_sand: 'ore_hematite_iron',
  ferric_chitin_carapace: 'drop_ferric_chitin_carapace',
  miasma_midge_amber_resin_drop: 'drop_amber_midge_resin_drop',
  bog_reed_pollen_dust: 'alch_coagulant_golden_powder',
  redtail_scorpion_venom_sac: 'drop_redtail_scorpion_venom_sac',
  crimson_scorpion_pincer_shell: 'ing_mimic_giant_crab_claw',
  purified_ancient_bone_meal: 'alch_climber_chalk_pouch',
  tarnished_grave_copper_obol: 'item_gold_coin_pouch',
  prime_plump_coconut_crab_meat: 'drop_coconut_crab_giant_claw',
  heavy_coconut_crab_carapace: 'drop_coconut_crab_giant_claw',
  warm_fire_flint_crystal_core: 'drop_warm_fire_flint_core',

  summer_firefly_cluster: 'drop_firefly_dew_vial',
  wild_honeybee_and_tree_hive: 'drop_wild_honeycomb_beeswax',
  acorn_striped_chipmunk: 'pet_crimson_fox',
  courtyard_pond_koi: 'ing_golden_imperial_koi',
  tavern_hearth_calico_cat: 'pet_tabby_cat',
  granary_mouser_black_cat: 'pet_tabby_cat',
  pier_fish_begging_gull: 'pet_hunting_falcon',
  pasture_white_lamb: 'pet_fluffy_sheep',
  azure_morpho_butterfly_flutter: 'drop_iridescent_wing_scale_dust',
  cavern_lantern_glow_beetle: 'drop_firefly_dew_vial',
  reed_marsh_toad: 'drop_marsh_toad_antidote_dew',
  sunbathing_rock_lizard: 'drop_shed_lizard_medicinal_tail',
  tidal_shell_hermit_crab: 'drop_spiral_tidal_conch_shell',
  oak_stag_beetle: 'drop_oak_stag_beetle_horn',
  subterranean_albino_shrimp: 'drop_blind_river_white_shrimp',
  hollow_stump_dormouse: 'pet_river_otter',
  streamside_painted_terrapin: 'pet_moss_rock_turtle',
  alpine_whistling_marmot: 'pet_river_otter',
  reef_starfish_and_urchin: 'drop_golden_sea_urchin_roe',
  granary_gray_rat_pack: 'pet_river_otter',
  bramble_thorn_twigling: 'hud_spell_nature_vines',
  back_alley_goblin_cutpurse: 'item_gold_coin_pouch',
  mine_shaft_rust_mite: 'drop_ferric_chitin_carapace',
  mire_blood_midge_swarm: 'drop_amber_midge_resin_drop',
  cavern_redtail_scorpion_juvenile: 'drop_redtail_scorpion_venom_sac',
  crypt_rattling_skull_imp: 'hud_spell_necromancy_skull',
  atoll_giant_coconut_crab: 'drop_coconut_crab_giant_claw',
  volcanic_cinder_wisp: 'drop_warm_fire_flint_core',

  // --- V19 Wave 5: 12 Civic Buildings, 7 Homestead Facilities & New Crops/Livestock ---
  royal_bastion_prison_dungeon: 'civic_royal_prison_iron_gate',
  grand_domed_auction_house: 'civic_auction_golden_gavel',
  silk_brocade_fashion_boutique: 'civic_fashion_boutique_mannequin',
  master_luthier_instrument_conservatory: 'civic_luthier_conservatory_crest',
  grand_three_story_banquet_restaurant: 'civic_banquet_three_story_tower',
  weapon_and_armory_guild_shop: 'furn_blacksmith_iron_anvil',
  timber_stone_building_material_yard: 'civic_timber_stone_material_yard',
  blooming_florist_and_herb_garden_shop: 'civic_florist_garden_flower_cart',
  companion_pet_and_feed_emporium: 'pet_hound_dog',
  artisan_furniture_carpentry_hall: 'furn_oak_shop_counter',
  regional_coaching_post_and_stables: 'civic_coaching_post_stables',
  rustic_village_barter_stall_and_well: 'civic_village_well_barter_stall',

  windmill_grist_tower: 'fac_windmill_grist_tower',
  wrought_iron_glass_greenhouse: 'fac_wrought_iron_glass_greenhouse',
  apiary_grapevine_pergola: 'fac_apiary_grapevine_pergola',
  stone_cheese_wine_cellar: 'fac_stone_cheese_wine_cellar',
  espalier_orchard_cider_press: 'fac_orchard_oak_cider_press',
  artisan_hearth_bakehouse: 'furn_cooking_iron_hearth',
  homestead_stable_fodder_paddock: 'civic_coaching_post_stables',

  crop_cabernet_wine_grape: 'ing_purple_grape_cluster',
  crop_riesling_ice_grape: 'ing_purple_grape_cluster',
  crop_brewers_two_row_barley: 'ing_golden_wheat_sheaf',
  crop_silverstream_flax: 'crop_silverstream_flax_bundle',
  crop_sunlit_cloud_cotton: 'crop_cloud_cotton_boll',
  crop_crimson_madder_dye: 'crop_dye_madder_woad_basket',
  crop_indigo_woad_dye: 'crop_dye_madder_woad_basket',
  crop_marigold_gold_dye: 'florist_golden_marigold_bouquet',
  crop_lavender_violet_dye: 'florist_lavender_herb_bundle',
  crop_cloudpeak_mist_tea: 'crop_cloudpeak_tea_leaves',
  crop_astragalus_clover_legume: 'ing_moonpetal_healing_herb',
  crop_emerald_sweet_pea: 'ing_emerald_sweet_cabbage',
  crop_emerald_crisp_cabbage: 'ing_emerald_sweet_cabbage',
  livestock_alpine_dairy_goat: 'pet_alpine_dairy_goat',
  livestock_golden_hen: 'pet_golden_laying_hen',
  iron_hoe: 'tool_iron_pickaxe',
  compost_fork: 'wpn_trident',
  copper_watering_can: 'tool_watering_can',
  fine_gauze_bug_net: 'tool_bug_catching_net',
  curved_harvest_sickle: 'wpn_scimitar',
  wooden_grooming_brush: 'tool_whetstone_block',
  wooden_milk_pail: 'ing_ceramic_milk_jug',
  iron_wool_shears: 'wpn_dagger_twin',
  honey_extractor_knife: 'drop_wild_honeycomb_beeswax',
  egg_wicker_basket: 'ing_wicker_egg_basket',
  fert_compost_mulch: 'item_warmstone_fertilizer',
  fert_golden_bone_meal: 'alch_climber_chalk_pouch',
  fert_magic_warmstone: 'item_warmstone_fertilizer',
  fert_astral_dew_elixir: 'alch_herbal_restorative_dew',
  artisan_ferment_aged_cheese: 'food_aged_cheese_platter',
  artisan_stone_mill_flour: 'ing_flour_linen_sack',
  artisan_brew_homestead_ale: 'drink_golden_wheat_witbier_tankard',
  artisan_craft_mount_taming_fodder: 'ing_muddy_carrot_bunch',
  artisan_craft_seabuckthorn_camel_fodder: 'ing_golden_wheat_sheaf',
  artisan_brew_luminescent_mana_berry_cordial: 'drink_wild_berry_sour_flute',

  // --- V19 Wave 5: All 140 7-Slot Boutique Fashion Garments ---
  hat_sunspire_velvet_cavalier: 'fash_hat_plumed_cavalier',
  hat_sunspire_auric_laurel_coronet: 'fash_hat_elven_silverleaf_wreath',
  hat_sunspire_chamberlain_beret: 'fash_hat_plumed_cavalier',
  hat_elven_silverleaf_wreath: 'fash_hat_elven_silverleaf_wreath',
  hat_elven_canopy_stalker_hood: 'fash_hat_astrolabe_spire_hat',
  hat_elven_reed_mist_kasa: 'fash_hat_bamboo_rain_kasa',
  hat_dwarf_runebrass_guild_cap: 'fash_hat_plumed_cavalier',
  hat_dwarf_feast_horned_coronet: 'fash_hat_elven_silverleaf_wreath',
  hat_maritime_admiral_tricorn: 'fash_hat_admiral_tricorn',
  hat_maritime_storm_bosun_tricorn: 'fash_hat_admiral_tricorn',
  hat_maritime_sailor_striped_cap: 'fash_hat_plumed_cavalier',
  hat_nomad_sable_ushanka: 'fash_hat_nomad_sable_ushanka',
  hat_nomad_snowfox_winter_cap: 'fash_hat_nomad_sable_ushanka',
  hat_troupe_plumage_cavalier: 'fash_hat_plumed_cavalier',
  hat_troupe_harlequin_velvet_cap: 'fash_hat_plumed_cavalier',
  hat_academy_astrolabe_spire_hat: 'fash_hat_astrolabe_spire_hat',
  hat_academy_novice_cowl: 'fash_hat_astrolabe_spire_hat',
  hat_common_bamboo_rain_kasa: 'fash_hat_bamboo_rain_kasa',
  hat_common_patched_linen_hood: 'fash_hat_astrolabe_spire_hat',
  hat_common_baker_flat_cap: 'fash_hat_plumed_cavalier',
  face_sunspire_noble_gold_monocle: 'fash_face_noble_gold_monocle',
  face_sunspire_opera_gilded_mask: 'fash_face_velvet_opera_mask',
  face_sunspire_ruby_drop_earring: 'fash_face_noble_gold_monocle',
  face_elven_dewdrop_leaf_earring: 'fash_face_noble_gold_monocle',
  face_elven_mist_silk_veil: 'fash_face_embroidered_silk_veil',
  face_dwarf_furnace_brass_goggles: 'fash_face_brass_furnace_goggles',
  face_dwarf_appraiser_loupe_monocle: 'fash_face_noble_gold_monocle',
  face_maritime_squall_salt_goggles: 'fash_face_brass_furnace_goggles',
  face_maritime_pearl_compass_earring: 'fash_face_noble_gold_monocle',
  face_nomad_sandstorm_veil: 'fash_face_embroidered_silk_veil',
  face_nomad_falconer_turquoise_earring: 'fash_face_noble_gold_monocle',
  face_nomad_glacier_snow_goggles: 'fash_face_brass_furnace_goggles',
  face_troupe_phantom_velvet_mask: 'fash_face_velvet_opera_mask',
  face_troupe_rose_lace_veil: 'fash_face_embroidered_silk_veil',
  face_academy_silver_round_glasses: 'fash_face_scholar_round_glasses',
  face_academy_astrolabe_monocle: 'fash_face_noble_gold_monocle',
  face_academy_alchemist_fume_goggles: 'fash_face_brass_furnace_goggles',
  face_common_tortoiseshell_glasses: 'fash_face_scholar_round_glasses',
  face_common_linen_dust_kerchief: 'fash_face_embroidered_silk_veil',
  face_common_copper_hoop_earring: 'fash_face_noble_gold_monocle',
  upper_sunspire_velvet_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_sunspire_duelist_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_sunspire_crimson_court_vest: 'fash_upper_tavern_bartender_vest',
  upper_elven_leafvein_embroidered_tunic: 'fash_upper_elven_leafvein_tunic',
  upper_elven_warden_capelet_coat: 'fash_upper_elven_leafvein_tunic',
  upper_dwarf_master_smith_apron: 'fash_upper_blacksmith_leather_apron',
  upper_dwarf_guildhall_banquet_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_maritime_captain_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_maritime_sailor_striped_shirt: 'fash_upper_sailor_striped_shirt',
  upper_maritime_squall_capelet_reefer: 'fash_upper_sailor_striped_shirt',
  upper_nomad_sable_collar_deel: 'fash_upper_nomad_sable_deel',
  upper_nomad_steppe_falconer_jacket: 'fash_upper_nomad_sable_deel',
  upper_troupe_troubadour_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_troupe_acrobat_slashed_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_academy_star_uniform_tunic: 'fash_upper_elven_leafvein_tunic',
  upper_academy_herbology_capelet_smock: 'fash_upper_elven_leafvein_tunic',
  upper_common_tavern_bartender_vest: 'fash_upper_tavern_bartender_vest',
  upper_common_patchwork_hemp_smock: 'fash_upper_blacksmith_leather_apron',
  upper_common_ranger_leather_capelet: 'fash_upper_elven_leafvein_tunic',
  upper_common_weathered_ronin_tunic: 'fash_upper_elven_leafvein_tunic',
  lower_sunspire_court_riding_breeches: 'fash_lower_royal_riding_breeches',
  lower_sunspire_velvet_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_elven_glade_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_elven_strider_breeches: 'fash_lower_royal_riding_breeches',
  lower_elven_lily_wrap_culottes: 'fash_lower_velvet_pleated_skirt',
  lower_dwarf_forge_kneepad_trousers: 'fash_lower_forge_kneepad_trousers',
  lower_dwarf_thane_pleated_kilt: 'fash_lower_dwarf_plaid_kilt',
  lower_maritime_sailor_wide_pants: 'fash_lower_forge_kneepad_trousers',
  lower_maritime_captain_breeches: 'fash_lower_royal_riding_breeches',
  lower_maritime_dockwright_kneepad_pants: 'fash_lower_forge_kneepad_trousers',
  lower_nomad_suede_riding_chaps: 'fash_lower_royal_riding_breeches',
  lower_nomad_festival_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_troupe_stage_striped_breeches: 'fash_lower_royal_riding_breeches',
  lower_troupe_dancer_layered_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_academy_pleated_uniform_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_academy_scholar_tailored_slacks: 'fash_lower_royal_riding_breeches',
  lower_common_patched_rolled_hemp_pants: 'fash_lower_forge_kneepad_trousers',
  lower_common_carpenter_kneepad_pants: 'fash_lower_forge_kneepad_trousers',
  lower_common_country_linen_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_common_mudstained_wayfarer_pants: 'fash_lower_forge_kneepad_trousers',
  shoe_sunspire_cavalier_riding_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_sunspire_court_buckle_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_elven_deerskin_leaf_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_elven_vine_woven_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_dwarf_steeltoe_riveted_boots: 'fash_shoe_steeltoe_riveted_boots',
  shoe_dwarf_guildmaster_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_maritime_captain_cuffed_sea_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_maritime_deckhand_rope_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_maritime_harbor_riveted_waders: 'fash_shoe_steeltoe_riveted_boots',
  shoe_nomad_felt_lined_riding_boots: 'fash_shoe_nomad_cloudtip_boots',
  shoe_nomad_steppe_suede_ankle_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_troupe_velvet_ribbon_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_troupe_fencer_cuffed_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_academy_silver_buckle_loafers: 'fash_shoe_court_buckle_brogues',
  shoe_academy_field_expedition_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_common_straw_wayfarer_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_common_deerskin_walker_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_common_mason_hobnail_boots: 'fash_shoe_steeltoe_riveted_boots',
  shoe_common_patched_canvas_shoes: 'fash_shoe_straw_woven_sandals',
  shoe_common_merchant_clean_brogues: 'fash_shoe_court_buckle_brogues',
  cloak_sunspire_heraldic_swallowtail: 'fash_upper_royal_velvet_tailcoat',
  cloak_sunspire_ermine_winter_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_elven_leaf_mantle_short_cloak: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_elven_apothecary_herb_basket: 'fash_cloak_herbalist_bamboo_basket',
  cloak_elven_moonlight_swallowtail: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_dwarf_bearfur_thane_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_dwarf_prospector_ore_basket: 'fash_cloak_prospector_ore_creel',
  cloak_maritime_admiral_storm_cape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_maritime_watch_short_oilcape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_nomad_wolffur_blizzard_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_nomad_horseman_short_mantle: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_troupe_bard_lute_shawl: 'fash_cloak_bard_lute_cape',
  cloak_troupe_ballad_crimson_lute_cape: 'fash_cloak_bard_lute_cape',
  cloak_academy_stargazer_swallowtail: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_academy_prefect_short_cape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_herbalist_bamboo_creel: 'fash_cloak_herbalist_bamboo_basket',
  cloak_common_wayfarer_short_cloak: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_patchwork_rain_poncho: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_shepherd_fleece_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_common_street_busker_lute_wrap: 'fash_cloak_bard_lute_cape',
  waist_sunspire_heraldic_brass_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_sunspire_royal_jade_tassel: 'fash_waist_jade_sword_tassel',
  waist_elven_fragrant_herb_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_elven_celadon_jade_pendant: 'fash_waist_jade_sword_tassel',
  waist_dwarf_master_tool_holster: 'fash_waist_alchemist_vial_holster',
  waist_dwarf_darkale_pewter_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_dwarf_gold_abacus_ledger_belt: 'fash_waist_brass_abacus_pendant',
  waist_maritime_anchor_buckle_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_maritime_rum_hip_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_nomad_kumis_silver_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_nomad_steppe_spice_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_troupe_rose_perfume_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_troupe_duelist_sword_tassel: 'fash_waist_jade_sword_tassel',
  waist_academy_astrolabe_scroll_belt: 'fash_waist_jade_sword_tassel',
  waist_academy_alchemist_vial_holster: 'fash_waist_alchemist_vial_holster',
  waist_common_shopkeeper_abacus_pendant: 'fash_waist_brass_abacus_pendant',
  waist_common_brass_buckle_leather_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_common_mugwort_mosquito_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_common_wayfarer_tin_water_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_common_carpenter_plier_holster: 'fash_waist_alchemist_vial_holster',

  // --- V19 Wave 6~9: Pelagic 8-Island Curios, Shipyard & Renovation Materials ---
  pelagic_wind_seasoned_spruce_soundboard: 'pelagic_spruce_soundboard_plank',
  salvaged_unidentified_pelagic_relic: 'pelagic_barnacle_shipwreck_coffer',
  maritime_smuggler_ambergris_cask: 'pelagic_ambergris_oak_cask',
  mat_ocean_ambergris_drift: 'pelagic_ambergris_oak_cask',
  volcanic_natural_pumice_stone: 'pelagic_volcanic_pumice_block',
  elven_astral_silver_string_filament: 'pelagic_astral_silver_string_spool',
  seasoned_whalebone_bridge_blank: 'pelagic_whalebone_bridge_blank',
  white_ash_shipwright_timber_log: 'mat_white_ash_ship_timber_log',
  ash_ship_timber_log: 'mat_white_ash_ship_timber_log',
  seasoned_ash: 'mat_white_ash_ship_timber_log',
  waterproof_pine_resin_pitch: 'mat_pine_resin_black_pitch_pail',
  hemp_cordage_and_pitch_cask: 'mat_pine_resin_black_pitch_pail',
  shipwright_pitch_caulking_kit: 'mat_pine_resin_black_pitch_pail',
  tactical_sticky_pitch_caltrop_pot: 'mat_pine_resin_black_pitch_pail',
  seasoned_oak_plank_bundle: 'mat_seasoned_oak_plank_bundle',
  oak_timber: 'mat_seasoned_oak_plank_bundle',
  raw_timber_logs: 'mat_seasoned_oak_plank_bundle',
  comm_waterwheel_oak_timber: 'mat_seasoned_oak_plank_bundle',
  eb_seasoned_cedar_heartwood_beams: 'mat_cedar_heartwood_beam_stack',
  it_frost_seasoned_larch_and_slate: 'mat_cedar_heartwood_beam_stack',
  cut_ashlar_granite_pallet: 'mat_chamfered_granite_ashlar_pallet',
  cut_ashlar_stone: 'mat_chamfered_granite_ashlar_pallet',
  ms_dressed_limestone_ashlar_pack: 'mat_chamfered_granite_ashlar_pallet',
  building_supply_chamfered_ashlar_sample_bench: 'mat_chamfered_granite_ashlar_pallet',
  blue_grey_clay_tiles: 'mat_kiln_blue_grey_roof_tile_stack',
  kiln_slate_roof_tile_crate: 'mat_kiln_blue_grey_roof_tile_stack',
  kiln_roof_tiles: 'mat_kiln_blue_grey_roof_tile_stack',
  fiber_retted_flax_tow: 'mat_retted_flax_tow_bundle',
  cured_hide: 'mat_tanned_deerskin_yak_hide_roll',
  cured_oxhide: 'mat_tanned_deerskin_yak_hide_roll',
  tarred_oakum_hull_patch: 'mat_tarred_oakum_caulk_pack',
  gh_shipwright_teak_and_tar_oakum_pack: 'mat_tarred_oakum_caulk_pack',
  pelagic_albatross_wind_pinion: 'mat_albatross_pinion_chalk_box',
  vessel_charter_coastal_wooden_skiff: 'mat_ship_charter_wax_deed',
  vessel_charter_lateen_merchant_cutter: 'mat_ship_charter_wax_deed',
  vessel_charter_twin_mast_armed_caravel: 'mat_ship_charter_wax_deed',
  vessel_charter_dwarven_steam_paddle_barge: 'mat_ship_charter_wax_deed',
  pelagic_bluefin_tuna: 'mat_pelagic_bluefin_tuna',
  pelagic_silver_swordfish: 'mat_pelagic_silver_swordfish',
  cw_tempered_skylight_glass_and_brass: 'mat_tempered_skylight_glass_frame',
  ca_black_iron_furnace_fitting_crate: 'mat_black_iron_firebrick_crate',
  fuel_charcoal: 'mat_hardwood_charcoal_sack',

  // --- V19 Wave 6~9: Specialized Shop Furnishings, Shabby Cottage Clutter & Heirlooms ---
  royal_auction_velvet_gavel_rostrum: 'prop_gilded_auction_gavel_block',
  auction_bidder_ivory_paddle: 'prop_gilded_auction_gavel_block',
  itm_inquisitor_shackle_key: 'prop_royal_prison_iron_keyring',
  lost_brass_key: 'prop_royal_prison_iron_keyring',
  bounty_manacles_iron_set: 'prop_iron_manacles_shackle_set',
  citadel_jail_wall_shackle_rack: 'prop_iron_manacles_shackle_set',
  unappraised_relic_iron_collar_shackle: 'prop_iron_manacles_shackle_set',
  mat_cinder_cult_obsidian_collar: 'prop_iron_manacles_shackle_set',
  it_frontier_deserter_manhunt_writ: 'prop_wanted_bounty_poster_scroll',
  gh_corsair_bounty_letter_of_marque: 'prop_wanted_bounty_poster_scroll',
  ca_runic_shackle_bounty_seal: 'prop_wanted_bounty_poster_scroll',
  ms_royal_pardon_writ: 'prop_wanted_bounty_poster_scroll',
  clue_lead_seal_writ: 'prop_wanted_bounty_poster_scroll',
  tailor_dress_mannequin: 'prop_tailor_dress_mannequin_stand',
  tailor_draped_wooden_dress_mannequin: 'prop_tailor_dress_mannequin_stand',
  five_color_flower_barrel: 'prop_three_tier_cedar_flower_buckets',
  florist_three_tier_cedar_flower_bucket_rack: 'prop_three_tier_cedar_flower_buckets',
  gh_tropical_hibiscus_plumeria_tub: 'prop_three_tier_cedar_flower_buckets',
  it_snowdrop_edelweiss_pot: 'prop_three_tier_cedar_flower_buckets',
  tulip_camellia_gift_basket: 'florist_blush_camellia_bouquet',
  eb_moonlight_orchid_camellia_basket: 'florist_blush_camellia_bouquet',
  golden_marigold_dye_bundle: 'florist_golden_marigold_bouquet',
  pet_shop_two_tier_log_cat_climb_tower: 'prop_two_tier_log_cat_climb_tower',
  two_tier_cat_tree_and_ceramic_twin_bowls: 'prop_two_tier_log_cat_climb_tower',
  sisal_cat_scratching_post_nest: 'prop_two_tier_log_cat_climb_tower',
  coarse_stoneware_pickled_vegetable_jar: 'prop_coarse_stoneware_pickle_jar',
  chipped_patched_rough_wood_low_table: 'prop_patched_rough_wood_low_table',
  hemp_lashed_broken_leg_wooden_stool: 'prop_patched_rough_wood_low_table',
  mud_rut_plank_duckboards: 'prop_patched_rough_wood_low_table',
  scroll_heroes_feast_recipe_codex: 'prop_folding_artisan_codex_album',
  scroll_isekai_spatial_expansion_stitch: 'prop_folding_artisan_codex_album',
  scroll_isekai_weapon_core_inlay_manual: 'prop_folding_artisan_codex_album',
  scroll_isekai_true_sight_appraisal_tome: 'prop_folding_artisan_codex_album',
  clue_mimic_camphor_shell_blueprint: 'prop_folding_artisan_codex_album',
  clue_vivian_beeswax_earmuff_pattern: 'prop_folding_artisan_codex_album',
  tailor_36_color_dye_kit: 'prop_tailor_36_color_dye_chest',
  mf_ghost_orchid_indigo_dye_paste: 'prop_tailor_36_color_dye_chest',
  stone_indigo_dye_vat: 'prop_stone_indigo_dye_vat',
  blast_bellows_smelting_furnace: 'prop_blast_bellows_smelting_furnace',
  oak_hall_coat_rack: 'prop_oak_hall_coat_hat_rack',
  as_brass_armillary_study_lectern: 'prop_brass_armillary_lectern',
  unappraised_relic_mad_mage_armillary: 'prop_brass_armillary_lectern',
  relic_mad_archmage_dungeon_core_orrery: 'prop_brass_armillary_lectern',
  identified_astral_astrolabe_relic: 'prop_brass_armillary_lectern',
  cw_pulley_drafting_workbench: 'prop_pulley_drafting_workbench',
  captain_brass_divider_sea_chart_table: 'prop_pulley_drafting_workbench',
  gh_captain_mahogany_chart_desk: 'prop_pulley_drafting_workbench',
  cw_clockwork_polyphonic_hurdy_gurdy: 'prop_clockwork_hurdy_gurdy',
  ca_brass_resonator_hammer_dulcimer: 'prop_brass_hammer_dulcimer',
  roof_leak_catching_old_wooden_tub: 'prop_leaky_roof_old_wooden_tub',
  chipped_leaky_hooped_barrel: 'prop_leaky_roof_old_wooden_tub',
  steaming_blacksmith_quench_tub: 'prop_leaky_roof_old_wooden_tub',
  cracked_clay_tile_mud_hearth_stove: 'prop_cracked_mud_hearth_stove',
  crooked_drying_corn_and_chili_wooden_rack: 'prop_drying_corn_chili_rack',
  straw_burlap_floor_sleeping_mat: 'prop_straw_burlap_sleeping_mat',
  patched_burlap_doorway_curtain: 'prop_straw_burlap_sleeping_mat',
  intercity_stagecoach_day_ticket: 'prop_stagecoach_express_ticket',
  ms_royal_highway_express_pass: 'prop_stagecoach_express_ticket',
  ca_mountain_cog_wagon_ticket: 'prop_stagecoach_express_ticket',
  eb_stag_light_carriage_voucher: 'prop_stagecoach_express_ticket',
  it_armored_sleigh_coach_pass: 'prop_stagecoach_express_ticket',
  gh_coastal_port_express_coach_ticket: 'prop_stagecoach_express_ticket',
  sk_steppe_fast_relay_horse_token: 'prop_stagecoach_express_ticket',
  prod_guild_caravan_charter: 'prop_stagecoach_express_ticket',
  crimson_gold_brocade_floor_rug: 'prop_crimson_brocade_floor_rug',
  handwoven_geometric_wool_warm_rug: 'prop_crimson_brocade_floor_rug',
  carved_cedar_folding_screen: 'prop_carved_cedar_folding_screen',
  terracotta_potted_fern_bonsai: 'prop_terracotta_fern_bonsai_pot',
  ca_ember_lichen_stone_bonsai: 'prop_terracotta_fern_bonsai_pot',
  wagon_wheel_candle_chandelier: 'prop_wrought_iron_wall_chandelier',
  wrought_iron_amber_wall_sconce: 'prop_wrought_iron_wall_chandelier',
  bedside_warm_glow_brass_candlestick: 'prop_wrought_iron_wall_chandelier',
  mounted_red_dragon_horn_trophy: 'prop_mounted_dragon_horn_trophy',
  hundred_arms_oak_weapon_rack: 'furn_hundred_arms_weapon_rack',
  luthier_multi_instrument_wall_rack: 'inst_oak_lute',
  carved_walnut_sheet_music_stand: 'score_ancient_epic_tome_score',
  brass_merchant_abacus: 'tool_brass_merchant_abacus',
  brass_twin_pan_scale_and_abacus: 'tool_brass_merchant_abacus',
  two_man_felling_saw: 'tool_two_man_felling_saw',
  cabinetmaker_long_planing_bench_with_curls: 'tool_two_man_felling_saw',
  curved_reaping_sickle: 'tool_curved_harvest_sickle',
  curved_harvest_sickle: 'tool_curved_harvest_sickle',
  iron_wool_shears: 'tool_iron_wool_shears',
  dwarven_flintlock_arquebus: 'wpn_dwarven_flintlock_arquebus',
  greyharbor_duelist_flintlock: 'wpn_dwarven_flintlock_arquebus',
  senshi_mithril_chef_cleaver: 'wpn_chef_mithril_cleaver',
  honey_extractor_knife: 'wpn_chef_mithril_cleaver',
  wpn_trophy_sunken_soulreaper_scythe: 'wpn_scythe_polearm_reaper',
  unappraised_relic_crystal_music_box: 'relic_crystal_music_box',
  relic_isekai_hometown_lullaby_musicbox: 'relic_crystal_music_box',
  as_celestial_glass_harmonica_lute: 'relic_crystal_music_box',
  unappraised_relic_tarnished_golden_spoon: 'relic_golden_banquet_spoon',
  relic_golden_kingdom_everfull_spoon: 'relic_golden_banquet_spoon',
  unappraised_relic_cracked_crimson_eyepatch: 'relic_crimson_mage_eyepatch',
  relic_crimson_demon_explosion_eyepatch: 'relic_crimson_mage_eyepatch',
  unappraised_relic_silent_silver_bell: 'relic_silver_ward_bell',
  relic_elf_archmage_grimoire_bell: 'relic_silver_ward_bell',
  relic_snowball_golden_carrot_mother_bell: 'relic_silver_ward_bell',
  stormproof_mast_bronze_ship_bell: 'relic_silver_ward_bell',
  mimic_detection_tuning_fork: 'relic_coldiron_tuning_fork',
  itm_coldiron_tuning_fork: 'relic_coldiron_tuning_fork',
  relic_gith_silver_tuning_shard: 'relic_coldiron_tuning_fork',
  sk_golden_eagle_khan_saddle: 'relic_leather_horse_saddle',
  bactrian_camel_heavy_saddle_deed: 'relic_leather_horse_saddle',
  tack_light_gale_travel_saddle: 'relic_leather_horse_saddle',
  tack_donkey_reinforced_leather_panniers: 'relic_leather_horse_saddle',
  tack_morningstar_mithral_barding: 'relic_leather_horse_saddle',
  tack_royal_griffon_windrider_gold_saddle: 'relic_leather_horse_saddle',
  heirloom_steppe_golden_camel_bridle: 'relic_leather_horse_saddle',
  pack_donkey: 'relic_leather_horse_saddle',
  post_station_saddle_and_fodder_rack: 'relic_leather_horse_saddle'
});

const KEYWORD_RULES = [
  // -1. V19 Wave 6~9 High-Specificity Pelagic Curios, Renovation Materials, Specialized Shop Props, Relics & Ingredients
  [/spruce_soundboard|音板木/, 'pelagic_spruce_soundboard_plank'],
  [/salvaged_unidentified_pelagic|沉船古遗物/, 'pelagic_barnacle_shipwreck_coffer'],
  [/ambergris|龙涎香/, 'pelagic_ambergris_oak_cask'],
  [/pumice|多孔浮石|火山浮石/, 'pelagic_volcanic_pumice_block'],
  [/string_filament|银弦/, 'pelagic_astral_silver_string_spool'],
  [/whalebone_bridge|鲸骨琴码/, 'pelagic_whalebone_bridge_blank'],
  [/shipwright_timber|ship_timber|seasoned_ash|白蜡.*木/, 'mat_white_ash_ship_timber_log'],
  [/resin_pitch|pitch_cask|pitch_caulk|沥青桶|沥青修补|防水沥青/, 'mat_pine_resin_black_pitch_pail'],
  [/oak_plank_bundle|oak_timber|raw_timber_logs|板材捆|栋梁原木|硬木原木捆/, 'mat_seasoned_oak_plank_bundle'],
  [/cedar_heartwood_beam|larch_and_slate|大梁垛|落叶松原木/, 'mat_cedar_heartwood_beam_stack'],
  [/ashlar|granite_pallet|花岗条石|条石垛|隅石条块|石砖样板/, 'mat_chamfered_granite_ashlar_pallet'],
  [/roof_tile|clay_tiles|屋瓦|陶瓦垛|屋面瓦/, 'mat_kiln_blue_grey_roof_tile_stack'],
  [/flax_tow|silverstream_flax|亚麻长绒/, 'mat_retted_flax_tow_bundle'],
  [/cured_hide|cured_oxhide|stag_hide|bristle_hide|bear_hide|ox_hide|鞣.*兽皮|鞣.*牛皮|赤鹿整皮|刚毛猪皮|棕熊皮|耕牛皮/, 'mat_tanned_deerskin_yak_hide_roll'],
  [/oakum|麻絮.*补船/, 'mat_tarred_oakum_caulk_pack'],
  [/albatross_wind_pinion|信天翁落羽/, 'mat_albatross_pinion_chalk_box'],
  [/vessel_charter|船契/, 'mat_ship_charter_wax_deed'],
  [/bluefin_tuna|金枪鱼/, 'mat_pelagic_bluefin_tuna'],
  [/swordfish|剑鱼/, 'mat_pelagic_silver_swordfish'],
  [/skylight_glass|钢化玻璃板/, 'mat_tempered_skylight_glass_frame'],
  [/furnace_fitting_crate|耐火砖/, 'mat_black_iron_firebrick_crate'],
  [/fuel_charcoal|窑烧木炭/, 'mat_hardwood_charcoal_sack'],

  [/gavel|ivory_paddle|拍卖.*木槌|竞拍.*号牌/, 'prop_gilded_auction_gavel_block'],
  [/shackle_key|钥匙串/, 'prop_royal_prison_iron_keyring'],
  [/manacles|shackle_rack|iron_collar_shackle|obsidian_collar|手铐|铁镣|锁魔项圈|封魔项圈/, 'prop_iron_manacles_shackle_set'],
  [/manhunt_writ|letter_of_marque|bounty_seal|pardon_writ|lead_seal_writ|悬赏.*令|缉拿状|缉拿铁契|特赦令/, 'prop_wanted_bounty_poster_scroll'],
  [/dress_mannequin|木人模特|木人台/, 'prop_tailor_dress_mannequin_stand'],
  [/flower_barrel|flower_bucket|plumeria_tub|edelweiss_pot|鲜花.*木桶|花桶/, 'prop_three_tier_cedar_flower_buckets'],
  [/cat_climb|cat_tree|cat_scratching|猫爬架|猫抓柱/, 'prop_two_tier_log_cat_climb_tower'],
  [/pickled_vegetable_jar|咸菜坛/, 'prop_coarse_stoneware_pickle_jar'],
  [/rough_wood_low_table|broken_leg_wooden_stool|粗木矮桌|断腿木凳/, 'prop_patched_rough_wood_low_table'],
  [/recipe_codex|expansion_stitch|inlay_manual|appraisal_tome|blueprint|earmuff_pattern|秘籍|图谱|锻卷|奥义书/, 'prop_folding_artisan_codex_album'],
  [/36_color_dye|三十六色.*染匣|三十六色母膏/, 'prop_tailor_36_color_dye_chest'],
  [/indigo_dye_vat|大染缸/, 'prop_stone_indigo_dye_vat'],
  [/smelting_furnace|炼矿高炉/, 'prop_blast_bellows_smelting_furnace'],
  [/coat_rack|衣帽架/, 'prop_oak_hall_coat_hat_rack'],
  [/armillary|orrery|astrolabe_relic|浑天仪|星象仪|浑天星盘/, 'prop_brass_armillary_lectern'],
  [/drafting_workbench|chart_desk|chart_table|绘图大书案|海图.*大书案|海图圆规桌/, 'prop_pulley_drafting_workbench'],
  [/hurdy_gurdy|手摇风琴/, 'prop_clockwork_hurdy_gurdy'],
  [/hammer_dulcimer|扬琴/, 'prop_brass_hammer_dulcimer'],
  [/wooden_tub|leaky_hooped_barrel|quench_tub|接屋顶漏雨|漏水箍铁|淬火.*水桶/, 'prop_leaky_roof_old_wooden_tub'],
  [/mud_hearth_stove|泥炉灶/, 'prop_cracked_mud_hearth_stove'],
  [/corn_and_chili|玉米辣椒串/, 'prop_drying_corn_chili_rack'],
  [/sleeping_mat|doorway_curtain|地铺草垫|麻布门帘/, 'prop_straw_burlap_sleeping_mat'],
  [/stagecoach.*ticket|express_pass|wagon_ticket|carriage_voucher|coach_pass|coach_ticket|relay_horse_token|caravan_charter|驿马车.*票|驿车.*票|通行叶签|换乘铜牌|通关契印/, 'prop_stagecoach_express_ticket'],
  [/floor_rug|warm_rug|大地毯|暖地毯/, 'prop_crimson_brocade_floor_rug'],
  [/folding_screen|木屏风/, 'prop_carved_cedar_folding_screen'],
  [/bonsai|盆栽|盆景/, 'prop_terracotta_fern_bonsai_pot'],
  [/chandelier|wall_sconce|candlestick|吊灯|壁灯|铜烛台/, 'prop_wrought_iron_wall_chandelier'],
  [/dragon_horn_trophy|勋牌/, 'prop_mounted_dragon_horn_trophy'],
  [/weapon_rack|百兵.*挂架|兵刃架/, 'furn_hundred_arms_weapon_rack'],

  [/flintlock|arquebus|火铳/, 'wpn_dwarven_flintlock_arquebus'],
  [/chef_cleaver|extractor_knife|庖丁.*厨刀|摇蜜刀/, 'wpn_chef_mithril_cleaver'],
  [/soulreaper_scythe|夺魄镰|战镰/, 'wpn_scythe_polearm_reaper'],
  [/felling_saw|planing_bench|伐木锯|木工长刨/, 'tool_two_man_felling_saw'],
  [/reaping_sickle|harvest_sickle|弯镰|镰刀/, 'tool_curved_harvest_sickle'],
  [/wool_shears|剪毛铁剪/, 'tool_iron_wool_shears'],
  [/merchant_abacus|scale_and_abacus|算盘/, 'tool_brass_merchant_abacus'],
  [/music_box|musicbox|八音盒|八音琴匣/, 'relic_crystal_music_box'],
  [/golden_spoon|everfull_spoon|金汤匙|丰饶餐勺/, 'relic_golden_banquet_spoon'],
  [/eyepatch|独眼罩|咏唱眼罩/, 'relic_crimson_mage_eyepatch'],
  [/silver_bell|grimoire_bell|mother_bell|ship_bell|银铃|母铃|铜钟/, 'relic_silver_ward_bell'],
  [/tuning_fork|tuning_shard|音叉|调律残片/, 'relic_coldiron_tuning_fork'],
  [/saddle|barding|panniers|camel_bridle|halter|马鞍|驼鞍|鞍具|鞍契|马铠|皮货篓|缰绳/, 'relic_leather_horse_saddle'],
  [/seed_|_seed|籽包|籽袋|良种包|宿根包|扦插苗|矮丛苗|种袋|花种/, 'seed_homestead_packet_pouch'],
  [/wool|fleece|pelt|underfur| snow_leopard_fur|velvet_fur|tail_fur|羊毛|金绒|云绒|毛皮|厚裘|绒皮|内衬毛|防风毡|底绒|绒毛/, 'mat_plush_beast_pelt_fleece'],
  [/pinion|plume|feather|wing_feather|飞羽|长翎|尾翎|鸭翎|剑翎|火鸦翎|天鹅翎|绒羽|白羽|翼羽/, 'mat_iridescent_bird_pinion'],
  [/antler|tusk|great_horn|saiga_horn|spiral_horn|mammoth_ivory|quill|wolf_fang|bone_fang|crimson_fang|stinger|鹿茸|獠牙|巨角|羚角|兔角|象牙|硬刺|尖牙|毒牙|尾刺/, 'mat_curved_horn_antler_tusk'],
  [/puerh|brick_tea|tea_leaves|tea_buds|mist_tea|茶砖|普洱|茶青|茶芽|云雾茶/, 'ing_aged_puerh_tea_brick'],
  [/tofu|fermented_curd|豆腐|南乳/, 'ing_spring_water_tofu_plate'],
  [/sweet_corn|玉米/, 'ing_golden_sweet_corn_cob'],
  [/yuzu|sweet_orange|pomelo|lemon_zest|lime_wedge|citrus_peel|orange_peel|tangerine_peel|甜橙|红柚|蜜柑|陈皮|橙皮|柠檬/, 'ing_citrus_yuzu_orange_basket'],
  [/ripe_peach|golden_apricot|green_plum|smoked_plum|plum_sauce|orchard_pear|ripe_figs|ripe_mango|ripe_avocado|ripe_banana|jujube|longan|pomegranate|hawthorn|蜜桃|金杏|青梅|乌梅|香梨|无花果|芒果|牛油果|香蕉|红枣|桂圆|石榴|山楂/, 'ing_ripe_peach_plum_apricot'],
  [/chestnut|walnut|pine_nut|pistachio|peanut|hazelnut|nutmeg|板栗|栗子|核桃|松子|开心果|花生|坚果|豆蔻/, 'ing_roasted_chestnut_walnut_bowl'],
  [/abalone|scallop|鲍鱼|扇贝|瑶柱/, 'ing_golden_abalone_scallop_shell'],
  [/bamboo_shoot|asparagus|春笋|竹笋|芦笋/, 'ing_bamboo_shoot_asparagus_bundle'],
  [/lute_stage|驻唱琴师木台/, 'inst_oak_lute'],
  [/duckboards|垫路旧木板/, 'prop_patched_rough_wood_low_table'],
  [/snare_trap|trap_spring|捕兽夹|齿轮簧/, 'tool_blacksmith_tongs_hammer'],
  [/sailcloth|补帆布/, 'item_linen_bandage_roll'],
  [/sealed_astrolabe|escapement_gear|星轨残盘|擒纵齿轮/, 'hud_astrolabe_deduction'],
  [/saffron_bale|saffron_threads|藏红花/, 'ing_spice_salt_cellar'],
  [/violet_gill|紫伞菌褶/, 'ing_walking_mushroom'],
  [/toad_gland|venom_frill|petrifying_gland|耳后腺|颈褶膜|凝视腺体/, 'drop_marsh_toad_antidote_dew'],
  [/honing_oil|antirust_honing|磨刃油|防锈剑油/, 'alch_antirust_honing_oil'],
  [/black_powder|sapper_charge|黑火药包/, 'alch_black_powder_sapper_charge'],
  [/signal_flare|照明信号弹/, 'alch_magnesium_signal_flare'],
  [/smoke_escape|烟雾脱身弹/, 'alch_smoke_escape_pellet'],
  [/chalk_grip|climber_pouch|bone_meal|攀岩粉袋|古墓骨粉/, 'alch_climber_chalk_pouch'],
  [/pitch_caltrop|焦油迟滞罐/, 'mat_pine_resin_black_pitch_pail'],
  [/rust_solvent|bog_witch_tonic|蚀锁酸液|解石化草露/, 'alch_antidote_miasma_draught'],
  [/produce_stand|果蔬摊架/, 'furn_stocked_wooden_shelf'],
  [/luminescent_resin|微光脂/, 'drop_firefly_dew_vial'],
  [/bone_needle|门齿骨针/, 'tool_lockpick_piton_kit'],
  [/pollen_dust|coagulant|芦苇花粉|止血金疮/, 'alch_coagulant_golden_powder'],
  [/pincer_shell|小钳壳/, 'ing_mimic_giant_crab_claw'],
  [/copper_obol|绿锈旧铜币/, 'item_gold_coin_pouch'],
  [/star_chart|nautical_star|古海图|羊皮海图/, 'hud_world_map_scroll'],
  [/guano_sack|oak_humus|灵肥麻袋|腐殖木屑/, 'item_warmstone_fertilizer'],
  [/tarred_cordage|大麻缆绳/, 'tool_grappling_hook_rope'],
  [/marigold_dye|金盏花.*染材/, 'florist_golden_marigold_bouquet'],
  [/elder_heartwood|ironwood_branch|wildshape_totem|古橡心木|铁木水坝枝|荒野图腾/, 'wpn_druid_living_staff'],
  [/refraction_lens|chain_shard|复眼晶状体|余烬炉特授信物/, 'item_hexagram_mana_core'],
  [/sea_scute|古盾片/, 'drop_painted_terrapin_scute'],
  [/ginger_root|wasabi_root/, 'ing_ravencrown_potato_sack'],
  [/aged_brandy/, 'drink_xo_amber_cognac_snifter'],
  [/aged_rum/, 'drink_south_seas_dark_rum_flask'],
  [/golden_sea_urchin/, 'drop_golden_sea_urchin_roe'],
  [/aged_cheddar/, 'food_aged_cheese_platter'],
  [/roasted_millet|red_sorghum/, 'ing_golden_wheat_sheaf'],
  [/vanilla_bean|roasted_coffee_bean/, 'ing_spice_salt_cellar'],
  [/black_cherry|juniper_berries/, 'ing_dawn_strawberry_basket'],
  [/lavender|薰衣草/, 'florist_lavender_herb_bundle'],
  [/sweetfish|silverfish|flatfish|whitefish|香鱼|银鱼|比目鱼/, 'ing_silver_scale_bass'],
  [/rabbit_meat|crocodile|tail_steak|兔肉|尾排/, 'ing_dragon_marbled_raw_meat'],
  [/kelp_mane|海藻/, 'ing_moonpetal_healing_herb'],
  [/ogre_marrow|marrow|骨髓/, 'mat_curved_horn_antler_tusk'],

  // 0. V19 Wave 5 High-Precision Gourmet Plated Dishes, Beverages, Vessels, Fashion, Dyes, Instruments, Ores, Ingots & Drops
  [/suckling_pig|烤乳猪|脆皮五花烧肉/, 'dish_roast_suckling_pig_board'],
  [/tbone|tomahawk|kalbi|short_ribs|t骨牛排|战斧牛排|牛仔骨|牛肋/, 'dish_sizzling_tbone_skillet'],
  [/rack_of_lamb|lamb_ribs|烤羊排|羊排骨/, 'dish_rosemary_lamb_rack_skillet'],
  [/roast_duck|roast_goose|duck_breast|turkey_roulade|烤鸭|烧鹅|鸭胸|火鸡卷/, 'dish_applewood_roast_duck_plate'],
  [/pork_knuckle|glazed_ham|lamb_shank|烤猪肘|烤火腿|羊膝/, 'dish_pork_knuckle_sauerkraut_board'],
  [/beef_wellington|tournedos|filet|惠灵顿|鹅肝牛排|芦笋牛柳/, 'dish_beef_wellington_pastry_plate'],
  [/braised_brisket|venison_stew|wild_hare_casserole|红酒慢炖牛腩|炖鹿肉|焖野兔/, 'dish_red_wine_braised_brisket_pot'],
  [/hand_pulled_mutton|roast_lamb_leg|手把羊肉|炙羊腿/, 'dish_steppe_hand_pulled_mutton_board'],
  [/boar_skewers|lamb_skewers|enoki.*skewers|野猪肉串|羊肉串/, 'dish_charcoal_boar_skewers_board'],
  [/steamed_lobster|garlic.*lobster|gambas|king_prawns|蒸大龙虾|大明虾|油浸大虾/, 'dish_garlic_steamed_giant_lobster'],
  [/urchin_sashimi|surf_clam_boat|刺身船|海胆刺身/, 'dish_hinoki_sea_urchin_sashimi_boat'],
  [/mud_crab|soft_shell_crab|清蒸膏蟹|大肉蟹|软壳蟹/, 'dish_steamed_roe_mud_crab_plate'],
  [/paella|藏红花烩饭/, 'dish_seafood_saffron_paella_pan'],
  [/scallops|焗海湾扇贝|扇贝/, 'dish_brandy_gratin_scallops_plate'],
  [/garlic_oysters|生蚝/, 'dish_charcoal_garlic_oysters_board'],
  [/sour_spicy_fish|blind_whitefish|酸辣鱼片|盲眼白鱼/, 'dish_golden_sour_spicy_fish_pot'],
  [/steamed_river_eel|粉蒸河鳗/, 'dish_lotus_steamed_river_eel_basket'],
  [/calamari_rings|onion_rings|fries_basket|鱿鱼圈|洋葱圈|薯条篮/, 'dish_crispy_calamari_rings_basket'],
  [/chargrilled_octopus|braised_octopus|炭烤章鱼|八爪鱼/, 'dish_chargrilled_octopus_pesto_plate'],
  [/abalone_sauce_rice|鲍鱼捞饭/, 'dish_stone_pot_abalone_rice'],
  [/butter_clams|stir_fried_clams|baked_mussels|煮蛤蜊|辣炒花蛤|青口贝/, 'dish_white_wine_butter_clams_pot'],
  [/spicy_tallow_copper_hotpot|麻辣牛油火锅/, 'dish_copper_charcoal_spicy_hotpot'],
  [/clear_broth_mutton_hotpot|copper_pot|铜锅涮羊肉|紫铜热锅/, 'dish_steppe_clear_copper_mutton_pot'],
  [/xiaolongbao|char_siu_buns|小笼蒸饺|小笼包|叉烧包/, 'dish_bamboo_double_steamer_xiaolongbao'],
  [/shumai|烧麦/, 'dish_bamboo_steamer_jade_shumai'],
  [/tonkotsu_ramen|豚骨叉烧拉面/, 'dish_black_garlic_tonkotsu_ramen'],
  [/hand_pulled_beef_ramen|beef_vermicelli|牛肉拉面|酸辣粉/, 'dish_blue_white_beef_ramen_bowl'],
  [/margherita_pizza|quattro_formaggi|玛格丽特|四重芝士薄饼/, 'dish_stone_oven_margherita_pizza'],
  [/bibimbap|soybean_stew|石锅.*拌饭|石锅海鲜/, 'dish_sizzling_granite_bibimbap'],
  [/squid_ink|墨鱼汁意面/, 'dish_squid_ink_seafood_spaghetti'],
  [/lotus_leaf.*sticky_rice|荷叶腊味糯米鸡/, 'dish_lotus_leaf_sticky_rice_chicken'],
  [/pan_fried_buns|chive_egg_pockets|生煎|韭菜鸡蛋盒子/, 'dish_crispy_pan_fried_shengjian_buns'],
  [/three_tier|afternoon_tea|tea_assortment|profiterole_tower|下午茶|泡芙塔/, 'dish_three_tier_silver_afternoon_tea'],
  [/charcuterie|prosciutto|parma_ham|brie_cheese|sausage_gherkin|冷切拼盘|火腿冷盘|无花果火腿/, 'dish_walnut_cheese_prosciutto_board'],
  [/mille_feuille|千层酥/, 'dish_strawberry_cream_mille_feuille'],
  [/molten_dark_chocolate|brownie|ganache_tart|熔岩黑巧|布朗尼|黑巧甘纳许/, 'dish_molten_chocolate_lava_cake'],
  [/matcha_azuki|crepe_cake|抹茶红豆千层/, 'dish_matcha_azuki_crepe_cake'],
  [/macaron|马卡龙/, 'dish_pistachio_raspberry_macarons'],
  [/black_forest|tiramisu|cheesecake|mont_blanc|黑森林|提拉米苏|重芝士蛋糕|蒙布朗/, 'dish_black_forest_cherry_cake'],
  [/pomelo_mango|mango_coconut_sago|杨枝甘露|西米露/, 'dish_chilled_mango_pomelo_sago_bowl'],
  [/spring_rolls|mozzarella_sticks|milk_bricks|春卷|芝士条|鲜奶炸方砖/, 'dish_crispy_golden_spring_rolls'],

  // Beverages, Wines, Spirits & Teas
  [/rye_stout|smoked_porter|imperial_stout|doppelbock|milk_stout|世涛|波特黑啤|博克黑啤/, 'drink_stout_dark_oak_tankard'],
  [/witbier|pilsner|summer_ale|fresh_draft_ale|ginger_ale|小麦白啤|皮尔森|鲜酿生啤|姜汁麦酒/, 'drink_golden_wheat_witbier_tankard'],
  [/pale_ale|keller_lager|double_ipa|琥珀艾尔|拉格|双倍ipa/, 'drink_amber_hop_ipa_tankard'],
  [/abbey_caramel_dubbel|abbey_golden_tripel|修道院双料|修道院.*三料/, 'drink_abbey_dubbel_silver_chalice'],
  [/sour_wheat_ale|blueberry_wine|raspberry_pomegranate|hawthorn_ruby|野莓酸小麦|蓝莓.*果酒|石榴.*甜酒|山楂.*果酒/, 'drink_wild_berry_sour_flute'],
  [/cabernet|pinot_noir|shiraz|fortified_port|black_cherry_velvet|赤霞珠|黑皮诺|西拉|波特加强|黑樱桃.*利口/, 'drink_cabernet_red_silver_goblet'],
  [/noble_rot|chardonnay|sauvignon_blanc|riesling|icewine|oloroso_sherry|apricot_wine|贵腐甜白|霞多丽|长相思|雷司令|冰白酿|雪莉|甜杏.*果酒/, 'drink_glacier_icewine_gold_flute'],
  [/sparkling_brut|moscato_fizz|poire_cider|桃红起泡|莫斯卡托|微醺气泡|香槟/, 'drink_rose_sparkling_champagne_flute'],
  [/green_plum|bamboo_leaf_herbal|青梅果酒|竹叶青/, 'drink_green_plum_orchard_celadon_cup'],
  [/apple_cider|苹果西打/, 'drink_crisp_apple_cider_mug'],
  [/mulled_wine|spiced_pear|热红酒|红酒炖香梨/, 'drink_spiced_mulled_wine_cinnamon_cup'],
  [/mulberry_amethyst|myconid_tonic|桑葚紫晶|灵蕈药酒/, 'drink_mulberry_amethyst_decanter'],
  [/wildflower_mead|royal_mead|cellar_mead|蜂蜜酒|蜂王蜜酿|皇室蜜酒/, 'drink_amber_mead_horn_goblet'],
  [/single_malt|bourbon_whiskey|fire_spirit|麦芽威士忌|波本威士忌|七十度火酒/, 'drink_dwarven_peated_malt_pewter_cup'],
  [/spiced_rum|dark_rum|island_rum|朗姆/, 'drink_south_seas_dark_rum_flask'],
  [/grape_brandy|xo_amber_cognac|tequila|tonic_wine|白兰地|干邑|龙舌兰|枸杞养生/, 'drink_xo_amber_cognac_snifter'],
  [/mare_kumis|arkhi_spirit|马奶酒|阿日黑奶酒/, 'drink_steppe_kumis_oxhorn_cup'],
  [/ginjo_sake|nigori_sake|daiginjo_sake|dry_gin|吟酿|清酒|干琴酒/, 'drink_sakura_ginjo_celadon_sake_set'],
  [/sorghum_firewater|huadiao|shaoxing_wine|烧刀子|花雕|陈年黄酒/, 'drink_red_clay_sorghum_sealed_jar'],
  [/absinthe|peppermint_schnapps|hunter_schnapps|苦艾茴香|薄荷冰川|松针树脂/, 'drink_emerald_absinthe_sugar_goblet'],
  [/chili_vodka|rose_dew_spirit|辣椒烈伏特加|玫瑰露/, 'drink_dragonbreath_chili_fire_shot'],
  [/coffee_cocoa_liqueur|cream_whiskey|可可力娇|奶油威士忌/, 'drink_velvet_cream_whiskey_liqueur'],
  [/cloud_mist_green_tea|silver_needle_tea|longjing|明前春茶|茉莉银针|金桂龙井/, 'drink_alpine_green_tea_zisha_set'],
  [/rock_oolong|ripe_puerh|lapsang_souchong|岩韵乌龙|普洱熟茶|正山松烟/, 'drink_wuyi_rock_oolong_gaiwan'],
  [/honey_lemon_sparkler|blood_orange_nectar|mint_lime_mojito|crystal_dew|柠檬冰爽|甜橙果露|莫吉托|薄荷晶露/, 'drink_iced_honey_lemon_sparkler'],
  [/cinnamon_apple_tea|ginger_jujube_tea|rose_hibiscus|citron_yuzu|snow_pear_lily|肉桂苹果茶|老姜红枣|玫瑰洛神|柚子热茶|雪梨百合/, 'drink_spiced_cinnamon_apple_hot_tea'],
  [/pasture_warm_milk|yogurt_smoothie|coconut_cooling_milk|醇香热牛奶|酸奶昔|清补凉/, 'drink_fresh_pasture_warm_milk_pitcher'],
  [/velvet_hot_cocoa|棉花糖热可可/, 'drink_marshmallow_velvet_hot_cocoa'],
  [/matcha_velvet_latte|抹茶鲜奶拿铁/, 'drink_uji_matcha_velvet_latte_chawan'],
  [/cafe_latte|black_coffee|拿铁热咖啡|冷萃庄园黑咖啡/, 'drink_charcoal_latte_coffee_cup'],
  [/butter_milk_tea|milk_tea_roasted_millet|酥油砖奶茶|奶茶泡炒米/, 'drink_steppe_butter_milk_tea_bowl'],
  [/smoked_plum_brew|酸梅汤/, 'drink_chilled_plum_osmanthus_pitcher'],

  // 7-Slot Fashion Garments & Florist Bouquets
  [/tricorn|三角帽/, 'fash_hat_admiral_tricorn'],
  [/velvet_cavalier|plumage_cavalier|chamberlain_beret|harlequin|sailor_striped_cap|baker_flat_cap|runebrass_guild_cap|骑士宽檐帽|孔雀翎.*帽|贝雷|扁绒帽|报童扁帽|软皮帽/, 'fash_hat_plumed_cavalier'],
  [/rain_kasa|mist_kasa|斗笠|遮雨笠/, 'fash_hat_bamboo_rain_kasa'],
  [/silverleaf_wreath|laurel_coronet|horned_coronet|花环冠|桂冠细环|麦穗额冠/, 'fash_hat_elven_silverleaf_wreath'],
  [/sable_ushanka|snowfox_winter_cap|暖耳冬帽|雪狐绒顶/, 'fash_hat_nomad_sable_ushanka'],
  [/astrolabe_spire_hat|stalker_hood|novice_cowl|patched_linen_hood|观星导师.*尖顶帽|尖兜帽|静思风帽|补丁兜帽/, 'fash_hat_astrolabe_spire_hat'],
  [/gold_monocle|loupe_monocle|astrolabe_monocle|drop_earring|leaf_earring|compass_earring|turquoise_earring|hoop_earring|垂链单片镜|放大单片镜|单片金镜|耳坠|耳环/, 'fash_face_noble_gold_monocle'],
  [/round_glasses|tortoiseshell_glasses|圆框眼镜|圆眼镜/, 'fash_face_scholar_round_glasses'],
  [/brass_goggles|salt_goggles|snow_goggles|fume_goggles|护目镜|风镜|细缝护镜|琉璃护镜/, 'fash_face_brass_furnace_goggles'],
  [/opera_gilded_mask|phantom_velvet_mask|半面具|戏剧面具/, 'fash_face_velvet_opera_mask'],
  [/silk_veil|sandstorm_veil|rose_lace_veil|dust_kerchief|轻纱护颜|刺绣面纱|薄纱面帘|防尘粗麻面巾/, 'fash_face_embroidered_silk_veil'],
  [/velvet_tailcoat|captain_tailcoat|troubadour_tailcoat|duelist_doublet|banquet_doublet|slashed_doublet|燕尾礼服|航海礼服|燕尾华服|礼袄|灯笼袖短袄/, 'fash_upper_royal_velvet_tailcoat'],
  [/leafvein_embroidered_tunic|warden_capelet|star_uniform_tunic|herbology_capelet|ranger_leather_capelet|ronin_tunic|叶脉银线|守林人|学徒银星立领|温室披肩|猎户防雨|浪人.*麻衣/, 'fash_upper_elven_leafvein_tunic'],
  [/sailor_striped_shirt|capelet_reefer|海魂短衫|甲板防风油布/, 'fash_upper_sailor_striped_shirt'],
  [/master_smith_apron|patchwork_hemp_smock|铁匠围裙|双补丁短褐/, 'fash_upper_blacksmith_leather_apron'],
  [/sable_collar_deel|falconer_jacket|骑射袍|训鹰人/, 'fash_upper_nomad_sable_deel'],
  [/bartender_vest|crimson_court_vest|酒保.*马甲|贵族马甲/, 'fash_upper_tavern_bartender_vest'],
  [/pleated_skirt|layered_skirt|uniform_skirt|linen_skirt|culottes|百褶长裙|千褶长裙|百褶制服裙|亚麻长裙|裙裤|旋舞百褶裙/, 'fash_lower_velvet_pleated_skirt'],
  [/riding_breeches|strider_breeches|captain_breeches|riding_chaps|striped_breeches|tailored_slacks|修身马裤|鹿绒猎裤|礼装马裤|骑射靴裤|修身长裤/, 'fash_lower_royal_riding_breeches'],
  [/kneepad_trousers|wide_pants|kneepad_pants|rolled_hemp_pants|wayfarer_pants|工装裤|宽腿裤|帆布裤|粗麻裤|行脚裤/, 'fash_lower_forge_kneepad_trousers'],
  [/pleated_kilt|百褶战裙/, 'fash_lower_dwarf_plaid_kilt'],
  [/cavalier_riding_boots|cuffed_sea_boots|fencer_cuffed_boots|deerskin_leaf_boots|walker_boots|expedition_boots|ankle_boots|长筒马靴|高筒靴|轻骑长靴|鹿皮短靴|防滑短靴|羊皮系带短靴/, 'fash_shoe_cavalier_cuffed_boots'],
  [/woven_sandals|rope_sandals|wayfarer_sandals|canvas_shoes|凉鞋|甲板鞋|粗麻便鞋/, 'fash_shoe_straw_woven_sandals'],
  [/steeltoe_riveted_boots|riveted_waders|hobnail_boots|工匠重靴|厚油皮短靴|耐摩重工靴/, 'fash_shoe_steeltoe_riveted_boots'],
  [/buckle_brogues|guildmaster_brogues|ribbon_brogues|buckle_loafers|clean_brogues|漆皮礼鞋|厚底礼鞋|舞台舞鞋|制服礼鞋|体面皮鞋/, 'fash_shoe_court_buckle_brogues'],
  [/felt_lined_riding_boots|云头翘尖马靴/, 'fash_shoe_nomad_cloudtip_boots'],
  [/herb_basket|bamboo_creel|采药背篓|青竹背篓/, 'fash_cloak_herbalist_bamboo_basket'],
  [/bard_lute_shawl|crimson_lute_cape|busker_lute_wrap|鲁特琴囊|琴囊半边披风|旧木琴粗麻披肩/, 'fash_cloak_bard_lute_cape'],
  [/winter_greatcape|thane_greatcape|blizzard_greatcape|fleece_greatcape|御寒.*大氅|行军大氅|御寒披氅/, 'fash_cloak_ermine_winter_greatcape'],
  [/prospector_ore_basket|矿石背篓/, 'fash_cloak_prospector_ore_creel'],
  [/heraldic_swallowtail|moonlight_swallowtail|stargazer_swallowtail|storm_cape|short_cloak|short_oilcape|short_mantle|short_cape|rain_poncho|燕尾.*披风|燕尾斗篷|挡风披风|短斗篷|短披风|短披肩|油布披风/, 'fash_cloak_swallowtail_heraldic_cape'],
  [/abacus_ledger|abacus_pendant|小算盘/, 'fash_waist_brass_abacus_pendant'],
  [/herb_sachet|spice_sachet|perfume_sachet|mosquito_sachet|香囊|荷包/, 'fash_waist_embroidered_herb_sachet'],
  [/jade_tassel|jade_pendant|sword_tassel|astrolabe_scroll_belt|礼剑佩饰|流苏腰佩|玉佩腰绶|典籍挂带/, 'fash_waist_jade_sword_tassel'],
  [/pewter_flask|hip_flask|silver_flask|tin_water_flask|brass_belt|buckle_belt|leather_belt|酒壶挂带|扁壶.*腰带|挂锡水壶|宽皮腰带|宽皮带|日常腰带/, 'fash_waist_rum_pewter_flask_belt'],
  [/vial_holster|tool_holster|plier_holster|试剂皮挂带|工具腰带|挂锤皮套/, 'fash_waist_alchemist_vial_holster'],
  [/rose_bouquet|玫瑰花束/, 'florist_crimson_rose_bouquet'],
  [/violet_bouquet|hydrangea.*bouquet|紫罗兰.*花束|蓝绣球花束/, 'florist_amethyst_violet_bouquet'],
  [/marigold_bouquet|万寿菊.*花束/, 'florist_golden_marigold_bouquet'],
  [/tulip_bouquet|郁金香花束/, 'florist_coral_tulip_bouquet'],
  [/camellia_bouquet|山茶.*花束/, 'florist_blush_camellia_bouquet'],
  [/lavender.*bundle|薰衣草.*花束/, 'florist_lavender_herb_bundle'],

  // Musical Instruments & Song Scrolls
  [/morin_khuur|马头琴/, 'inst_steppe_morin_khuur'],
  [/bagpipe|风笛/, 'inst_highland_plaid_bagpipe'],
  [/spruce_fiddle|violin|fiddle|小提琴|提琴/, 'inst_tavern_spruce_fiddle'],
  [/button_accordion|accordion|手风琴/, 'inst_sailor_button_accordion'],
  [/pearwood_pipa|pipa|琵琶/, 'inst_pearwood_pipa'],
  [/hunting_horn|猎号|圆号/, 'inst_brass_hunting_horn'],
  [/tambourine|铜钹手鼓|手鼓/, 'inst_sheepskin_tambourine'],
  [/harmonica|银口琴|口琴/, 'inst_pocket_silver_harmonica'],
  [/glockenspiel|星晶钟琴|钟琴/, 'inst_crystal_glockenspiel'],
  [/gilded_harp|harp|小竖琴|竖琴/, 'inst_elven_gilded_harp'],
  [/transverse_flute|bamboo.*flute|竹横笛|横笛|长笛/, 'inst_bamboo_transverse_flute'],
  [/oak_lute|lute|鲁特琴/, 'inst_oak_lute'],
  [/sea_shant|shanty|水手号子/, 'score_maritime_shanty_scroll'],
  [/pastoral_ballad|牧歌/, 'score_pastoral_ballad_scroll'],
  [/ancient_epic|古史诗.*谱/, 'score_ancient_epic_tome_score'],
  [/folk_joy|song_score|曲谱/, 'score_tavern_folk_scroll'],

  // Ores, Ingots, Alchemy & Critter Drops
  [/cuprite|赤铜矿/, 'ore_cuprite_copper'],
  [/cassiterite|锡石矿/, 'ore_cassiterite_tin'],
  [/hematite|赤铁矿|铁矿砂/, 'ore_hematite_iron'],
  [/galena|sphalerite|方铅|闪锌矿/, 'ore_galena_sphalerite'],
  [/native_silver|辉银矿|自然白银/, 'ore_native_silver'],
  [/gold_quartz|auriferous|狗头金|砂金/, 'ore_gold_quartz'],
  [/deepwell_mithril.*ore|vein_deepwell_mithril|秘银晶脉|秘银原矿/, 'ore_deepwell_mithril'],
  [/mantle_orichalcum.*ore|vein_mantle_orichalcum|山铜原石/, 'ore_mantle_orichalcum'],
  [/anthracite|无烟煤/, 'fuel_anthracite_coal'],
  [/limestone|石灰石/, 'flux_limestone_chunk'],
  [/silica_sand|石英硅砂/, 'mineral_quartz_silica_sand'],
  [/brimstone|native_sulfur|硫磺晶/, 'mineral_native_sulfur'],
  [/saltpeter|硝石霜/, 'mineral_saltpeter_frost'],
  [/halite|rock_salt|岩盐晶/, 'mineral_halite_rock_salt'],
  [/obsidian_shard|obsidian_glass|黑曜石岩/, 'mineral_obsidian_shard'],
  [/borax|硼砂/, 'flux_borax_crystal'],
  [/pigment_ore_malachite|vein_malachite|孔雀石颜料矿/, 'pigment_ore_malachite'],
  [/pigment_ore_lapis|vein_lapis|青金石颜料矿/, 'pigment_ore_lapis_lazuli'],
  [/cinnabar|朱砂|辰砂/, 'pigment_ore_cinnabar'],
  [/red_ochre|ochre_nodule|赭石颜料/, 'pigment_ore_red_ochre'],
  [/amethyst_geode|amethyst_crystal|紫水晶簇/, 'gem_amethyst_crystal'],
  [/fluorite|萤石夜光/, 'gem_fluorite_glow'],
  [/imperial_topaz|topaz_amber|黄玉晶/, 'gem_topaz_amber'],
  [/white_chalk|chalk_calcite|白垩石/, 'pigment_ore_white_chalk'],
  [/ingot_tin_pewter|白锡锭/, 'ingot_tin_pewter'],
  [/ingot_red_copper|紫铜锭/, 'ingot_red_copper'],
  [/ingot_tin_bronze|青铜锭/, 'ingot_tin_bronze'],
  [/ingot_naval_brass|黄铜锭/, 'ingot_naval_brass'],
  [/ingot_sterling_silver|纯银锭/, 'ingot_sterling_silver'],
  [/ingot_fine_gold|黄金锭|足赤金锭/, 'ingot_fine_gold'],
  [/ingot_cast_pig_iron|cold_iron_ingot|生铁锭|寒铁锭/, 'ingot_cast_pig_iron'],
  [/damascus_pattern_steel|大马士革.*钢锭/, 'ingot_damascus_pattern_steel'],
  [/ingot_folded_fine_steel|精钢锭/, 'ingot_folded_fine_steel'],
  [/ingot_deepwell_mithril|秘银合金锭|秘银锭/, 'ingot_deepwell_mithril_alloy'],
  [/ingot_mantle_orichalcum|山铜锭/, 'ingot_mantle_orichalcum'],
  [/sword.*blank|blank_fine_steel_sword|剑坯/, 'blank_fine_steel_sword'],
  [/ship_rivets|船钉|铆钉/, 'hardware_bronze_ship_rivets'],
  [/horseshoe|马蹄铁/, 'hardware_forged_horseshoes'],
  [/blank_silver_gilded_tableware|礼器银坯/, 'blank_silver_gilded_tableware'],
  [/apothecary_vials|empty_glass_vial|空玻璃药瓶/, 'glass_clear_apothecary_vials'],
  [/crucible|坩埚/, 'forge_bellows_crucible'],
  [/alembic|retort|曲颈.*蒸馏/, 'alch_swan_neck_alembic_retort'],
  [/firefly_dew|流萤.*露/, 'drop_firefly_dew_vial'],
  [/beeswax|蜂蜡/, 'drop_wild_honeycomb_beeswax'],
  [/urchin_roe|海胆黄/, 'drop_golden_sea_urchin_roe'],
  [/coconut_crab|椰子蟹/, 'drop_coconut_crab_giant_claw'],
  [/blind_river_shrimp|albino_shrimp|盲虾|盲眼河虾/, 'drop_blind_river_white_shrimp'],
  [/toad_antidote|marsh_toad|蟾酥|青蟾/, 'drop_marsh_toad_antidote_dew'],
  [/wing_scale_dust|morpho_butterfly|闪蝶|鳞粉/, 'drop_iridescent_wing_scale_dust'],
  [/stag_chitin_horn|stag_beetle|锹甲/, 'drop_oak_stag_beetle_horn'],
  [/tidal_conch|海螺壳/, 'drop_spiral_tidal_conch_shell'],
  [/nacre_shell|珍珠母贝/, 'drop_wave_polished_nacre_shell'],
  [/terrapin_scute|泽龟.*甲/, 'drop_painted_terrapin_scute'],
  [/snow_ginseng|雪参/, 'drop_alpine_snow_ginseng_root'],
  [/koi_scale|锦鲤.*鳞/, 'drop_brocade_koi_gold_scale'],
  [/scorpion_venom_sac|沙蝎.*毒囊/, 'drop_redtail_scorpion_venom_sac'],
  [/lizard_medicinal_tail|蜥蜴.*尾/, 'drop_shed_lizard_medicinal_tail'],
  [/amber_resin_drop|amber_sap|虫珀|琥珀树脂/, 'drop_amber_midge_resin_drop'],
  [/reef_star|海星/, 'drop_calcified_reef_starfish'],
  [/fire_flint_crystal|cinder_wisp|火燧晶核/, 'drop_warm_fire_flint_core'],
  [/ferric_chitin|rust_mite|噬铁.*甲/, 'drop_ferric_chitin_carapace'],
  [/whisker_charm|猫胡须.*御守/, 'drop_calico_whisker_lucky_charm'],

  // 1. Foods & Cooked Dishes
  [/sashimi|刺身|生鱼片|寿司/, 'food_salmon_sashimi_platter'],
  [/ramen|noodle|拉面|宽面|汤面|乌冬/, 'food_orc_miso_dungeon_ramen'],
  [/pasta|spaghetti|意面|肉酱面/, 'food_giant_frog_cutlet_pasta'],
  [/(?:^|[^a-z])(?:tankard|ale|beer|mead)(?:$|[^a-z])|麦酒|扎啤|啤酒|矮人酒/, 'food_oak_ale_tankard'],
  [/nectar|goblet|wine|cocktail|蜜露|果酒|高脚.*杯|玻璃杯|圣水饮/, 'food_chilled_slime_nectar_goblet'],
  [/parfait|sorbet|ice_cream|shaved_ice|刨冰|芭菲|冰淇淋|雪葩/, 'food_shaved_ice_honey_parfait'],
  [/pancake|松饼|薄饼塔/, 'food_honey_butter_pancakes'],
  [/sandwich|burger|三明治|夹心面包/, 'food_layered_wheat_sandwich'],
  [/pizza|披萨|窑烤饼/, 'food_orc_cheese_hearth_pizza'],
  [/focaccia|toast|佛卡夏|蒜香烤片|吐司/, 'food_salamander_garlic_focaccia'],
  [/bread_pudding|面包布丁/, 'food_minotaur_apple_bread_pudding'],
  [/pudding|custard|布丁|焦糖奶冻/, 'food_almiraj_caramel_pudding'],
  [/souffle|舒芙蕾|蛋奶酥/, 'food_harpy_oven_souffle'],
  [/tart|蛋挞|果挞/, 'food_man_eating_plant_tart'],
  [/(?:^|[^a-z])(?:pie|pasty)(?:$|[^a-z])|肉派|酥皮派/, 'food_wyvern_highland_meat_pie'],
  [/bread|loaf|baguette|面包|欧包/, 'food_artisan_crusty_bread_loaf'],
  [/fondue|芝士火锅|奶酪锅/, 'food_blue_cheese_fondue'],
  [/gratin|焗烤|奶酪焗/, 'food_dryad_cheese_gratin'],
  [/cheese|奶酪|芝士|干酪/, 'food_aged_cheese_platter'],
  [/curry|咖喱/, 'food_golden_curry_cutlet_plate'],
  [/risotto|烩饭/, 'food_red_dragon_cheese_risotto'],
  [/claypot_rice|煲仔饭|砂锅饭/, 'food_abyssal_eel_claypot_rice'],
  [/kabayaki|unagi|蒲烧|鳗鱼饭/, 'food_kabayaki_eel_rice_don'],
  [/oyakodon|donburi|亲子丼|盖饭/, 'food_cockatrice_oyakodon'],
  [/tamagoyaki|omelette|玉子烧|厚蛋烧|煎蛋卷/, 'food_basilisk_thick_tamagoyaki'],
  [/tempura|天妇罗|酥炸虾/, 'food_mandrake_bat_tempura'],
  [/dumpling|wonton|水饺|馄饨|饺子/, 'food_hippogriff_dumpling_broth'],
  [/chowder|面包碗|蛤蜊浓汤/, 'food_nightmare_clam_chowder'],
  [/pumpkin.*potage|pumpkin.*soup|南瓜汤|南瓜盅/, 'food_dryad_pumpkin_potage'],
  [/mimic.*claw|boiled.*crab|水煮宝箱|蟹钳盘/, 'food_boiled_mimic_claw_platter'],
  [/living_armor|活动铠甲.*炒|蒜爆贝/, 'food_living_armor_garlic_stirfry'],
  [/whole_chicken|roast_turkey|roast_fowl|烤全鸡|烤鸡/, 'food_crispy_roast_whole_chicken'],
  [/drumstick|basilisk.*roast|烤鸡腿|蛇鸡腿/, 'food_roast_basilisk_drumstick'],
  [/lamb_chop|barometz.*chop|羊排/, 'food_barometz_lamb_chop'],
  [/sirloin|ribeye|西冷|菲力/, 'food_griffon_marbled_sirloin'],
  [/dragon.*steak|roast.*steak|meat_roast|龙排|烤肉排|炙烤兽腿|牛排/, 'food_roast_red_dragon_steak'],
  [/fish_skewer|grilled_fish|烤鱼/, 'food_grilled_fish_skewer'],
  [/skewer|kebab|肉串|烤串/, 'food_kelpie_meat_skewers'],
  [/sausage|肉肠|香肠/, 'food_monster_sausage_pancake'],
  [/blini|roe|caviar|鱼籽/, 'food_treasure_bug_roe_blini'],
  [/salad|沙拉|凉拌鲜蔬/, 'food_golem_garden_herb_salad'],
  [/tentacle.*ragout|sucker_stew|触手汤|炖章鱼/, 'food_undine_tentacle_ragout'],
  [/chili_pot|spicy_pot|辣油锅|麻辣锅/, 'food_salamander_chili_pot'],
  [/wraith.*soup|exorcism.*soup|驱魔汤|净灵汤/, 'food_wraith_exorcism_herb_soup'],
  [/feast|banquet|百魔宴|皇家宴/, 'food_hundred_monster_royal_feast'],
  [/charred|indescribable|黑暗料理|焦黑炖/, 'food_charred_mystery_stew'],
  [/hotpot|stew|soup|potage|broth|火锅|炖锅|浓汤|砂锅/, 'food_scorpion_mushroom_hotpot'],

  // 2. Fresh Ingredients, Crops, Seafood & Dairy
  [/walking_mushroom|走路菇|步行蕈/, 'ing_walking_mushroom'],
  [/truffle|morel|黑松露|羊肚菌/, 'ing_starfall_black_truffle'],
  [/mushroom|toadstool|shroom|蘑菇|红伞菌|香菇/, 'ing_red_cap_toadstool'],
  [/mandrake|曼德拉/, 'ing_screaming_mandrake_root'],
  [/carrot|胡萝卜/, 'ing_muddy_carrot_bunch'],
  [/golden.*apple|sun_apple|ambrosia|金苹果/, 'ing_golden_sun_apple'],
  [/apple|苹果/, 'ing_homestead_red_apple'],
  [/grape|葡萄/, 'ing_purple_grape_cluster'],
  [/wheat|oat|barley|grain|麦捆|小麦|燕麦|麦穗/, 'ing_golden_wheat_sheaf'],
  [/cabbage|lettuce|卷心菜|白菜|甘蓝/, 'ing_emerald_sweet_cabbage'],
  [/pumpkin|squash|南瓜/, 'ing_harvest_honey_pumpkin'],
  [/tomato|番茄|西红柿/, 'ing_crimson_tomato_cluster'],
  [/potato|tuber|马铃薯|土豆|块茎/, 'ing_ravencrown_potato_sack'],
  [/garlic|onion|leek|大蒜|洋葱|葱/, 'ing_windmill_garlic_onion'],
  [/chili|pepper|辣椒|火椒/, 'ing_salamander_fire_chili'],
  [/strawberry|berry|草莓|浆果/, 'ing_dawn_strawberry_basket'],
  [/wormwood|incense|艾草|熏香/, 'ing_wormwood_incense_bundle'],
  [/herb|mint|rosemary|flower|药草|薄荷|迷迭香/, 'ing_moonpetal_healing_herb'],
  [/sunflower|hops|向日葵|啤酒花/, 'ing_ancient_sunflower_head'],
  [/melon|甜瓜|蜜瓜/, 'ing_barometz_melon_pod'],
  [/rice|稻米|香米/, 'ing_wild_fragrant_rice_sack'],
  [/slime|jelly|史莱姆凝核|史莱姆胶/, 'ing_slime_jelly_core'],
  [/lobster|crayfish|龙虾/, 'ing_abyssal_crimson_lobster'],
  [/mimic.*claw|蟹钳/, 'ing_mimic_giant_crab_claw'],
  [/crab|螃蟹|雪蟹|膏蟹/, 'ing_heavy_armor_golden_crab'],
  [/prawn|shrimp|明虾|河虾|鲜虾/, 'ing_blue_estuary_prawn'],
  [/(?:^|[^a-z])eel(?:$|[^a-z])|海鳗|河鳗|鳗鱼/, 'ing_abyssal_eel_raw'],
  [/clam|oyster|mussel|nautilus|蛤蜊|海蚌|珍珠贝|鹦鹉螺/, 'ing_pearl_clam_shell'],
  [/tentacle|kraken|squid|octopus|触手|鱿鱼|章鱼/, 'ing_kraken_tentacle_cut'],
  [/koi|goldfish|锦鲤|金鱼/, 'ing_golden_imperial_koi'],
  [/(?:^|[^a-z])(?:trout|salmon|char|taimen)(?:$|[^a-z])|虹鳟|鲑鱼|三文鱼|哲罗鲑|银鳟/, 'ing_emerald_rainbow_trout'],
  [/bird_perch|鸟栖/, 'pet_hunting_falcon'],
  [/(?:^|[^a-z])(?:fish|bass|carp|cod|snapper|perch|pike|barracuda|flounder|catfish)(?:$|[^a-z])|鲈鱼|鲤鱼|鳕鱼|鲜鱼/, 'ing_silver_scale_bass'],
  [/egg|鸡蛋|禽蛋|鸟蛋/, 'ing_wicker_egg_basket'],
  [/milk|cream|牛奶|鲜奶|羊奶/, 'ing_ceramic_milk_jug'],
  [/honey|syrup|蜂蜜|琥珀蜜/, 'ing_amber_honey_jar'],
  [/butter|黄油/, 'ing_aged_butter_wheel'],
  [/flour|面粉/, 'ing_flour_linen_sack'],
  [/salt|spice|海盐|香料/, 'ing_spice_salt_cellar'],
  [/poultry|raw_chicken|生鸡肉|生禽/, 'ing_cockatrice_plump_poultry'],
  [/raw_meat|beef|pork|venison|生肉|兽肉|生龙肉/, 'ing_dragon_marbled_raw_meat'],

  // 3. Weapons, Armor, Shields & Relics
  [/greatsword|claymore|zweihander|大剑|巨剑|双手剑/, 'wpn_greatsword'],
  [/rapier|estoc|foil|刺剑|细剑/, 'wpn_rapier'],
  [/scimitar|sabre|falchion|弯刀|马刀/, 'wpn_scimitar'],
  [/katana|nodachi|太刀|打刀/, 'wpn_katana'],
  [/dagger|knife|stiletto|匕首|短刀/, 'wpn_dagger_twin'],
  [/sword|blade|长剑|直剑/, 'wpn_longsword'],
  [/handaxe|hatchet|手斧|投斧/, 'wpn_handaxe'],
  [/battleaxe|greataxe|战斧|重斧/, 'wpn_battleaxe'],
  [/maul|sledge|巨锤|双手锤/, 'wpn_maul'],
  [/warhammer|hammer|战锤|铁锤/, 'wpn_warhammer'],
  [/flail|morningstar|链枷|流星锤/, 'wpn_flail'],
  [/censer|香炉锤/, 'wpn_holy_censer_mace'],
  [/mace|club|钉头锤|权杖/, 'wpn_mace_flanged'],
  [/halberd|pollaxe|长柄戟|战戟/, 'wpn_halberd'],
  [/glaive|guandao|斩马刀|偃月刀/, 'wpn_glaive'],
  [/trident|三叉戟/, 'wpn_trident'],
  [/spear|pike|lance|长枪|长矛|骑枪/, 'wpn_spear'],
  [/quarterstaff|bo_staff|武僧棍|长棍/, 'wpn_quarterstaff'],
  [/hand_crossbow|手弩|单手弩/, 'wpn_hand_crossbow'],
  [/crossbow|arbalest|十字弩|重弩/, 'wpn_heavy_crossbow'],
  [/shortbow|短弓/, 'wpn_shortbow'],
  [/(?:^|[^a-z])(?:quiver|arrow|arrows|bolt|bolts)(?:$|[^a-z])|箭袋|羽箭/, 'wpn_quiver_arrows'],
  [/bow|长弓|猎弓/, 'wpn_longbow'],
  [/druid.*staff|nature.*staff|德鲁伊杖|藤木杖/, 'wpn_druid_living_staff'],
  [/(?:^|[^a-z])(?:staff|scepter|khakkhara)(?:$|[^a-z])|法杖|魔杖|禅杖|战杖/, 'wpn_archmage_staff'],
  [/wand|短魔杖|星杖/, 'wpn_arcane_wand'],
  [/lute|harp|flute|鲁特琴|竖琴|乐器/, 'wpn_lute_instrument'],
  [/grimoire|spellbook|tome|魔导书|法术书/, 'wpn_grimoire_tome'],

  [/wok_shield|铁锅盾/, 'arm_adamantine_wok_shield'],
  [/mirror.*shield|aegis|镜盾|圣盾/, 'arm_silver_mirror_aegis'],
  [/buckler|wood.*shield|木.*盾|小圆盾/, 'arm_wooden_buckler'],
  [/tower_shield|kite_shield|塔盾|鸢盾/, 'arm_tower_kite_shield'],
  [/shield|圆盾|纹章盾|盾牌/, 'arm_heraldic_iron_round_shield'],
  [/earmuff|耳罩|防噪耳包|隔音.*耳/, 'arm_muffled_plush_earmuffs'],
  [/monocle|appraisal_eye|true_eye|单片.*镜|真眼|鉴定.*镜|鉴定水晶/, 'arm_true_eye_gold_monocle'],
  [/chainmail|hauberk|mail|锁子甲|链甲/, 'arm_chainmail_hauberk'],
  [/leather_armor|brigandine|jerkin|皮甲|猎装/, 'arm_leather_brigandine'],
  [/robe|vestment|法师袍|长袍/, 'arm_archmage_robe'],
  [/plate|cuirass|breastplate|armor|板甲|胸铠|重甲/, 'arm_plate_cuirass'],
  [/wizard_hat|pointed_hat|巫师帽|尖顶帽/, 'arm_wizard_pointed_hat'],
  [/hood|cowl|兜帽/, 'arm_ranger_hood'],
  [/helm|helmet|头盔|铁盔/, 'arm_knight_greathelm'],
  [/greave|iron_boot|铁靴|重战靴/, 'arm_iron_greaves_boots'],
  [/boot|shoe|皮靴|旅靴/, 'arm_traveler_leather_boots'],
  [/gauntlet|glove|bracer|铁手套|护手/, 'arm_gauntlet_gloves'],
  [/(?:^|[^a-z])ring(?:$|[^a-z])|戒指|指环|铜戒|冥火戒/, 'arm_signet_ruby_ring'],
  [/amulet|necklace|talisman|护符|项链/, 'arm_amulet_sun_medallion'],
  [/(?:^|[^a-z])(?:cloak|cape|mantle|greatcloak)(?:$|[^a-z])|披风|斗篷|大氅|羽织|风羽氅/, 'arm_travel_cloak_brooch'],

  // 4. Tools, Consumables, Guild Plaques
  [/(?:^|[^a-z])(?:pickaxe|pick)(?:$|[^a-z])|矿镐|铁镐|鹤嘴锄/, 'tool_iron_pickaxe'],
  [/lumber_axe|wood_axe|伐木斧/, 'tool_lumber_axe'],
  [/bobber|float|浮漂|浮标/, 'tool_fishing_bobber'],
  [/fishing_rod|angler|鱼竿|钓竿|竹竿/, 'tool_bamboo_fishing_rod'],
  [/bug_net|butterfly_net|捕虫网|纱网/, 'tool_bug_catching_net'],
  [/grappling|hook.*rope|piton|钩爪|飞爪|盘绳/, 'tool_grappling_hook_rope'],
  [/spyglass|telescope|望远镜|单筒.*镜/, 'tool_brass_spyglass'],
  [/sextant|六分仪/, 'tool_nautical_sextant'],
  [/compass|指南针|罗盘/, 'tool_brass_compass'],
  [/whetstone|grindstone|磨刀石|油石/, 'tool_whetstone_block'],
  [/watering_can|洒水壶|浇水壶/, 'tool_watering_can'],
  [/lockpick|thieves_tools|开锁器|撬锁/, 'tool_lockpick_piton_kit'],
  [/tongs|铁匠钳/, 'tool_blacksmith_tongs_hammer'],
  [/torch|火把|火炬/, 'tool_torch_lit'],
  [/lantern|lamp|油灯|提灯|防风灯/, 'tool_storm_oil_lantern'],
  [/tent|bedroll|帐篷/, 'tool_camping_tent'],
  [/mortar|研钵|捣药/, 'tool_alchemy_mortar_pestle'],
  [/scale|arbitrage|天平|商秤/, 'tool_merchant_balance_scales'],
  [/hourglass|沙漏/, 'tool_hourglass_timer'],
  [/pocketwatch|clock|怀表|时计/, 'tool_silver_pocketwatch'],

  [/mana_potion|blue_potion|ether|蓝药水|魔力药水/, 'item_potion_sapphire_blue'],
  [/antidote|stamina_potion|green_potion|poison_vial|绿药水|解毒药|耐力药/, 'item_potion_emerald_green'],
  [/bomb|grenade|alchemist_fire|火瓶|炸弹/, 'item_alchemist_fire_bomb'],
  [/potion|elixir|flask|vial|红药水|生命药水|药剂/, 'item_potion_ruby_red'],
  [/bandage|gauze|绷带|止血布/, 'item_linen_bandage_roll'],
  [/jerky|pet_treat|bait|捕宠肉干|肉干|诱饵/, 'item_pet_taming_jerky'],
  [/key|钥匙/, 'item_ornate_brass_key'],
  [/rank_sss|sss阶|星冕铭牌/, 'item_guild_plaque_sss'],
  [/rank_ss|orichalcum_plaque|ss阶|山铜铭牌/, 'item_guild_plaque_ss'],
  [/rank_s|adamantine_plaque|s阶|精金铭牌/, 'item_guild_plaque_s'],
  [/rank_a|mithril_plaque|a阶|秘银铭牌/, 'item_guild_plaque_a'],
  [/rank_b|platinum_plaque|b阶|白金铭牌/, 'item_guild_plaque_b'],
  [/rank_c|gold_plaque|c阶|黄金铭牌/, 'item_guild_plaque_c'],
  [/rank_d|silver_plaque|d阶|白银铭牌/, 'item_guild_plaque_d'],
  [/rank_e|bronze_plaque|e阶|青铜铭牌/, 'item_guild_plaque_e'],
  [/rank_f|iron_plaque|dogtag|plaque|公会铭牌|铁铭牌/, 'item_guild_plaque_f'],
  [/mana_core|hexagram|crystal|gem|runestone|魔核|六芒晶|符石|宝石/, 'item_hexagram_mana_core'],
  [/fertilizer|compost|肥料/, 'item_warmstone_fertilizer'],
  [/dimensional.*pouch|storage_bag|次元袋|储物袋/, 'item_dimensional_bag'],
  [/coin|gold_pouch|purse|money|金币袋|钱袋|银币/, 'item_gold_coin_pouch'],
  [/scroll|letter|deed|contract|卷轴|契约|地契/, 'item_wax_sealed_scroll'],
  [/d20|dice|检定骰|骰子/, 'item_d20_icosahedron_die'],

  // 5. Furniture, Ships, Pets & HUD
  [/counter|bar_desk|柜台|收银台/, 'furn_oak_shop_counter'],
  [/bookshelf|library|书架|藏书柜/, 'furn_bookshelf_library'],
  [/shelf|rack_goods|货架|陈列架/, 'furn_stocked_wooden_shelf'],
  [/anvil|forge|铁砧|打铁台/, 'furn_blacksmith_iron_anvil'],
  [/bed|bunk|木床|睡床/, 'furn_cozy_wooden_bed'],
  [/table|chair|desk|餐桌|木椅/, 'furn_dining_table_chair'],
  [/chest|coffer|strongbox|宝箱|储物箱/, 'furn_ironbound_treasure_chest'],
  [/for_rent|signpost|billboard|招租|木牌|招牌|告示牌/, 'furn_for_rent_wooden_sign'],
  [/fireplace|hearth|壁炉/, 'furn_stone_hearth_fireplace'],
  [/distiller|alchemy_table|炼金台|蒸馏台/, 'furn_alchemy_distiller_table'],
  [/barrel|cask|keg|酒桶|木桶/, 'furn_oak_ale_barrel'],
  [/crate|cargo_box|货运木箱|木箱/, 'furn_wooden_crate_cargo'],
  [/drying_rack|晒鱼架|腊肉架/, 'furn_drying_meat_fish_rack'],
  [/stove|kitchen_hearth|灶台|厨灶/, 'furn_cooking_iron_hearth'],
  [/(?:^|[^a-z])(?:barn|farmhouse)(?:$|[^a-z])|谷仓|农舍/, 'furn_homestead_red_barn'],
  [/wagon|carriage|cart|马车|商车/, 'furn_caravan_covered_wagon'],

  [/paddlewheel|steamer|steamship|蒸汽船|明轮船/, 'ship_steam_paddlewheeler'],
  [/galleon|brigantine|frigate|caravel|双桅.*帆船|大帆船|战舰/, 'ship_brigantine_galleon'],
  [/longship|drakkar|龙头船|维京船/, 'ship_drakkar_longship'],
  [/rowboat|skiff|canoe|舢板|小木船|渡船/, 'ship_river_rowboat'],
  [/sloop|sailboat|yacht|ship|boat|三角.*帆船|单桅.*船|帆船|船只/, 'ship_lateen_sloop'],
  [/anchor|船锚|铁锚/, 'ship_iron_anchor'],
  [/helm|ship_wheel|rudder|船舵|舵轮/, 'ship_wooden_helm_wheel'],
  [/lighthouse|beacon|灯塔/, 'ship_harbor_lighthouse'],
  [/cannon|artillery|舰炮|火炮/, 'ship_cannon_broadside'],
  [/cargo_bale|吊网货包/, 'ship_cargo_bale_net'],

  [/hound|dog|wolfhound|puppy|猎犬|小狗|牧羊犬/, 'pet_hound_dog'],
  [/cat|tabby|kitten|feline|虎斑猫|猫咪|橘猫/, 'pet_tabby_cat'],
  [/fox|vulpine|赤狐|灵狐/, 'pet_crimson_fox'],
  [/falcon|hawk|eagle|owl|猎隼|游隼|苍鹰/, 'pet_hunting_falcon'],
  [/turtle|tortoise|岩龟|小乌龟|陆龟/, 'pet_moss_rock_turtle'],
  [/otter|beaver|水獭|海獭/, 'pet_river_otter'],
  [/griffon|hippogriff|狮鹫|骏鹰/, 'pet_royal_griffon'],
  [/horse|steed|stallion|pony|donkey|camel|战马|追风驹|驮驴|骆驼/, 'pet_armored_warhorse'],
  [/wyvern|dragon|drake|飞龙|巨龙|幼龙/, 'pet_crimson_wyvern'],
  [/chocobo|strider|reedhorn|苇角鹿/, 'pet_golden_chocobo'],
  [/cow|ox|cattle|bison|奶牛|耕牛/, 'pet_dairy_cow'],
  [/sheep|lamb|goat|绵羊|山羊/, 'pet_fluffy_sheep'],

  // Additional Full-Catalog Semantic Rules (Zero Hash-Fallback Coverage across all 2,124 items + 233 props)
  [/monster_core|mana_stone|golem_core|furnace_core|ectoplasm_core|heartstone|aether_crystal|starfall_shard|mithril_geode|魔核|魔晶|魔石|魂火核|晶核|碎晶/, 'item_hexagram_mana_core'],
  [/spatial_storage|curio_pouch|收纳皮囊|次元行囊|万象秘袋|古物布袋/, 'item_dimensional_bag'],
  [/wpn_axe|greataxe|broadaxe|斩斧|巨斧|巨钺|轻斧/, 'wpn_battleaxe'],
  [/wpn_polearm|halberd|khakkhara|关刀|长戟|重枪|钩镰戟/, 'wpn_halberd'],
  [/goosequill_saber|cutlass|雁翎.*刀|护镖刀/, 'wpn_scimitar'],
  [/dirk|daggers|blowpipe_dirk|短剑|双匕|短匕|蛇牙匕|双短刃|猎刃/, 'wpn_dagger_twin'],
  [/sling|投石索/, 'tool_grappling_hook_rope'],
  [/hoe|农锄/, 'tool_iron_pickaxe'],
  [/compost_fork|铁叉/, 'wpn_trident'],
  [/grooming_brush|梳毛刷/, 'tool_whetstone_block'],
  [/spinner|旋转亮片|蕈饵|普通饵|面团/, 'tool_fishing_bobber'],
  [/fodder|马料|驼料|草料/, 'ing_golden_wheat_sheaf'],
  [/halfplate|brigandine|greatcoat|forge_master_coat|evening_gown|court_doublet|deel_robe|胸甲|全身甲|全身铠|重甲|重铠|游侠甲|风衣甲|猎甲|皮铠|征讨铠|镶钉甲|礼裙|宫廷礼服|礼袍|军礼大衣|锦袍/, 'arm_plate_cuirass'],
  [/teacup|dew_chalice|白瓷茶盏|白瓷盏/, 'drink_alpine_green_tea_zisha_set'],
  [/whisky|malt_whisky|烈酒/, 'drink_dwarven_peated_malt_pewter_cup'],
  [/moonwell_dew|spring_water|gorge_spring|undine_spring|highland_spring|sparkling_spring|ice_water|灵泉|甘泉水|净水|月露凝香瓶|以太露滴/, 'item_potion_sapphire_blue'],
  [/dye_paste|dye_cake|dye_vial|ochre_dye|flower_dew_dye|indigo_dye|染膏|染粉|染砖|染液/, 'dye_madder_crimson'],
  [/dye_petal|dye_leaf|染花|染草/, 'crop_dye_madder_woad_basket'],
  [/cotton_boll|云朵棉花/, 'crop_cloud_cotton_boll'],
  [/sweet_pea|edamame|broad_beans|mung_bean|azuki_bean|coriander|mustard_seed|fennel_seed|sesame|cocoa|matcha|peppercorn|clove|cinnamon|pandan|hibiscus|jasmine|osmanthus|sakura_petal|rose_petals|bamboo_leaves|pine_needles|lotus_leaf|scallion|chives|capers|gherkin|olives|cucumber|garden_greens|kelp_frond|seaweed|water_chestnut|snow_fungus|wood_ear|chanterelle|yam|cane_sugar|rock_sugar|brown_sugar|candy_sugar|molasses|olive_oil|sesame_oil|cooking_oil|satay_paste|sesame_paste|lotus_seed_paste|fermented_soy|malt|yeast|koji|oak_aging|cedar_aging|solera_oak|limousin_oak|highland_peat|wood_smoke|agave|tapioca|vermicelli|豌豆|毛豆|蚕豆|绿豆|红豆|芝麻|桂皮|木耳|银耳|鸡油菌|昆布|紫菜|海苔|山药|竹叶|荷叶|水芹/, 'ing_spice_salt_cellar'],
  [/venison|boar_ribs|hare_leg|hare_haunch|pheasant|fowl_thigh|bison_brisket|tenderloin|bacon|mutton|toro|frog_leg|game_cut|beef_brisket|moose_roast|mammoth_prime_rib|ox_tongue|pork_cutlet|owlbear_breast|breast_cut|scorpion_white_meat|bat_wing|belly_fat|offal|smoked_ham|poultry|里脊|肋排|兔腿|胸肉|牛腩|培根|小排|大腹|田鸡腿|肉排|火腿|腰肉/, 'ing_dragon_marbled_raw_meat'],
  [/sturgeon|pomfret|herring|saury|mackerel|剑鲟|银鲳|海鲱|秋刀鱼|马鲛鱼/, 'ing_silver_scale_bass'],
  [/yak_ghee|酥油/, 'ing_aged_butter_wheel'],
  [/gelatin|mucus|ectoplasm|胶质冻|粘液|胶原|残质/, 'ing_slime_jelly_core'],
  [/rime_crystal|雾凇碎冰/, 'hud_spell_ice_crystal'],
  [/surf_and_turf|venison_steak|ox_tongue|pork_cutlet|beef_brisket|mackerel|铁板烧|厚排|牛舌|炸猪排|牛胸肉|香煎/, 'dish_sizzling_tbone_skillet'],
  [/dragon_cauldron|farm_chicken|佛跳墙|土鸡煲/, 'dish_red_wine_braised_brisket_pot'],
  [/pilaf|soba|tangyuan|手抓羊肉饭|荞麦面|汤圆碗/, 'dish_blue_white_beef_ramen_bowl'],
  [/cold_dish|stinky_tofu|biscotti|duck_tongues|chicken_feet|ciba|mung_bean_cakes|crepe|floss_puff|layered_cake|hardtack|佐酒碟|臭豆腐|脆饼|鸡爪|糍粑|绿豆冰糕|可丽饼|奶油小贝|双色糕|航海干粮/, 'dish_three_tier_silver_afternoon_tea'],
  [/iron_ingot|sanctified_silver|orichalcum_star_ingot|darksteel_ingot|silver_ingot|熟铁锭|祝圣银锭|星铁精锭|黑钢锭/, 'ingot_folded_fine_steel'],
  [/brooch|rosary|true_seal|golden_seal|customs_seal|transfer_seal|ledger_seal|insignia|adventurer|trophy|whistle|胸针|骨珠|真印|金印|铜铃契|证物|徽记|勋章|铜哨/, 'arm_amulet_sun_medallion'],
  [/mirror|镜盾|凹面水银/, 'arm_silver_mirror_aegis'],
  [/blasting_charge|blast_satchel|炸药包/, 'alch_black_powder_sapper_charge'],
  [/salve|phial|blood_sample|药膏/, 'item_potion_emerald_green'],
  [/message_tube|rubbing|ledger|writ|deed|charter|契书|铁券|地契|金契/, 'item_wax_sealed_scroll'],
  [/hound_cushion|badger_burrow|wolfhound_kennel|turtle_shallow_pond|dog_bed|bird_perch|owl_falcon|falconry_hood|otter_shell_hammock|犬木屋|暖窝|软垫窝|狗窝|栖木|水獭贝壳吊床|石盆窝/, 'furn_cozy_wooden_bed'],
  [/awning_stall|barter_stall|集市货摊/, 'civic_village_well_barter_stall'],
  [/waystone|milestone|mounting_block|shrine|gravestone|sarcophagus|stained_rose|里程碑|踏步墩|小神祠|墓碑|石棺|拱门|风灯柱/, 'hud_labyrinth_stone_gate'],
  [/well_with_winch|well_bucket|fountain_basin|水井|泥井|喷泉池/, 'civic_village_well_barter_stall'],
  [/brazier|firewood_holder|火盆|劈柴铜架/, 'hud_campfire_rest'],
  [/cargo_crane|ballista|barricade|fence_section|wheelbarrow|ladder|aframe|hawser_bollard|crab_trap|shoulder_pole|chalkboard_sign|rocking_chair|吊机|弩炮|拒马|木篱笆|独轮木推车|旧木梯|三角架|缆绳桩|捕蟹竹笼|货郎挑担|木立牌|摇椅/, 'furn_wooden_crate_cargo'],
  [/banner_standard|pennant_cloth|双旗立柱|幌子布/, 'hud_party_banner'],
  [/river_pebble|amphora_shards|鹅卵石|碎陶罐/, 'flux_limestone_chunk'],
  [/river_moon_pearl|river_pearl|珍珠/, 'ing_pearl_clam_shell'],

  // HUD / Tactical fallback keywords
  [/fire|flame|ember|inferno|烈焰|火焰|灼烧/, 'hud_spell_fireball'],
  [/lightning|thunder|shock|storm|闪电|雷霆/, 'hud_spell_lightning'],
  [/frost|cold|ice|blizzard|寒冰|冰霜/, 'hud_spell_ice_crystal'],
  [/heal|cure|restore|bless|aid|治疗|治愈|祝福/, 'hud_spell_healing_lotus'],
  [/smite|radiant|holy|divine|至圣|圣光/, 'hud_spell_divine_smite'],
  [/necrotic|skull|undead|bane|curse|死灵|诅咒|暗蚀/, 'hud_spell_necromancy_skull'],
  [/vine|thorn|nature|druid|荆棘|自然/, 'hud_spell_nature_vines'],
  [/spell|arcane|magic|orb|法术|奥术|秘法/, 'hud_spell_arcane_burst'],
  [/defend|guard|parry|ward|防御|格挡|护盾/, 'hud_defend_aegis_shield'],
  [/attack|strike|slash|melee|攻击|斩击/, 'hud_attack_crossed_swords'],
  [/camp|rest|营火|休息/, 'hud_campfire_rest'],
  [/labyrinth|dungeon|portal|迷宫|地下城/, 'hud_labyrinth_stone_gate'],
  [/map|atlas|舆图|地图/, 'hud_world_map_scroll'],
  [/pack|inventory|bag|背包|行囊/, 'hud_backpack_knapsack']
];

function deterministicHashIndex(str, mod) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % mod;
}

export function resolveItemOrDishToVoxelIconId(itemOrDishOrKey) {
  if (!itemOrDishOrKey) return 'food_scorpion_mushroom_hotpot';

  if (typeof itemOrDishOrKey === 'string') {
    const raw = itemOrDishOrKey.trim();
    if (!raw) return 'food_scorpion_mushroom_hotpot';
    if (VOXEL_ICON_CATALOG[raw]) return raw;
    const low = raw.toLowerCase();
    if (VOXEL_ICON_CATALOG[low]) return low;
    if (EXACT_ALIAS_MAP[raw]) return EXACT_ALIAS_MAP[raw];
    if (EXACT_ALIAS_MAP[low]) return EXACT_ALIAS_MAP[low];

    for (const [regex, targetId] of KEYWORD_RULES) {
      if (regex.test(low)) return targetId;
    }

    // V19 stripped prefix exact lookup (concentrated_ore_*, seed_*, spore_*, sapling_*)
    if (low.startsWith('concentrated_')) {
      const baseOre = low.slice('concentrated_'.length);
      if (VOXEL_ICON_CATALOG[baseOre]) return baseOre;
      if (EXACT_ALIAS_MAP[baseOre]) return EXACT_ALIAS_MAP[baseOre];
    }
    if (low.startsWith('seed_') || low.startsWith('spore_') || low.startsWith('sapling_')) {
      const cropBase = 'crop_' + low.replace(/^(?:seed_|spore_|sapling_)/, '');
      if (VOXEL_ICON_CATALOG[cropBase]) return cropBase;
      if (EXACT_ALIAS_MAP[cropBase]) return EXACT_ALIAS_MAP[cropBase];
    }
    if (low.startsWith('song_')) {
      const scorePool = ['score_tavern_folk_scroll', 'score_maritime_shanty_scroll', 'score_pastoral_ballad_scroll', 'score_ancient_epic_tome_score'];
      return scorePool[deterministicHashIndex(low, scorePool.length)];
    }
    if (low.startsWith('dye_')) {
      const dyePool = VOXEL_ICON_IDS.filter((k) => k.startsWith('dye_'));
      return dyePool[deterministicHashIndex(low, dyePool.length)];
    }
    if (low.startsWith('v19_beer_') || low.startsWith('v19_wine_') || low.startsWith('v19_spirit_') || low.startsWith('v19_tea_')) {
      const drinkPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('drink_'));
      return drinkPool[deterministicHashIndex(low, drinkPool.length)];
    }
    if (low.startsWith('v19_meat_') || low.startsWith('v19_sea_') || low.startsWith('v19_staple_') || low.startsWith('v19_snack_')) {
      const dishPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('dish_') || k.startsWith('food_'));
      return dishPool[deterministicHashIndex(low, dishPool.length)];
    }

    // Prefix-aware deterministic 3D voxel fallback so every unknown future ID still maps to a fitting 3D category
    if (low.startsWith('dm_recipe_') || low.startsWith('dish_') || low.startsWith('recipe_') || low.startsWith('food_')) {
      const foodPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('food_'));
      return foodPool[deterministicHashIndex(low, foodPool.length)];
    }
    if (low.startsWith('crop_') || low.startsWith('fish_') || low.startsWith('ing_')) {
      const ingPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('ing_'));
      return ingPool[deterministicHashIndex(low, ingPool.length)];
    }
    if (low.startsWith('wpn_') || low.startsWith('weapon_')) {
      const wpnPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('wpn_'));
      return wpnPool[deterministicHashIndex(low, wpnPool.length)];
    }
    if (low.startsWith('arm_') || low.startsWith('armor_') || low.startsWith('relic_')) {
      const armPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('arm_'));
      return armPool[deterministicHashIndex(low, armPool.length)];
    }
    if (low.startsWith('furn_')) {
      const furnPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('furn_'));
      return furnPool[deterministicHashIndex(low, furnPool.length)];
    }
    if (low.startsWith('ship_')) {
      const shipPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('ship_'));
      return shipPool[deterministicHashIndex(low, shipPool.length)];
    }
    if (low.startsWith('pet_') || low.startsWith('mount_')) {
      const petPool = VOXEL_ICON_IDS.filter((k) => k.startsWith('pet_'));
      return petPool[deterministicHashIndex(low, petPool.length)];
    }
    return VOXEL_ICON_IDS[deterministicHashIndex(low, VOXEL_ICON_IDS.length)];
  }

  if (typeof itemOrDishOrKey === 'object') {
    const obj = itemOrDishOrKey;
    const rawRef = obj.rawSourceRef && typeof obj.rawSourceRef === 'object' ? obj.rawSourceRef : null;
    const directCandidates = [
      obj.voxelIconId,
      rawRef?.voxelIconId,
      obj.garmentId,
      rawRef?.garmentId,
      obj.dyeId,
      rawRef?.dyeId,
      obj.instrumentId,
      rawRef?.instrumentId,
      obj.primaryOreId,
      obj.oreId,
      obj.veinId,
      obj.dishId,
      rawRef?.dishId,
      obj.recipeId,
      rawRef?.recipeId,
      obj.itemId,
      obj.dropId,
      obj.buildingId,
      obj.facilityId,
      obj.id,
      obj.key,
      obj.iconId,
      obj.icon
    ];
    for (const c of directCandidates) {
      if (typeof c === 'string' && c.trim()) {
        const k = c.trim();
        const kl = k.toLowerCase();
        if (VOXEL_ICON_CATALOG[k]) return k;
        if (VOXEL_ICON_CATALOG[kl]) return kl;
        if (EXACT_ALIAS_MAP[k]) return EXACT_ALIAS_MAP[k];
        if (EXACT_ALIAS_MAP[kl]) return EXACT_ALIAS_MAP[kl];
      }
    }

    // Guild rank object shortcut
    if (obj.guildRank || obj.rankCode) {
      const rk = String(obj.guildRank || obj.rankCode).trim().toLowerCase();
      const plaqueKey = `item_guild_plaque_${rk}`;
      if (VOXEL_ICON_CATALOG[plaqueKey]) return plaqueKey;
    }

    // Combined rich text probe across id + Chinese title + category + weapon family + slot + tags
    const vesselCandidate =
      obj.vesselId || obj.defaultVesselId || rawRef?.vesselId || rawRef?.defaultVesselId;

    const composite = [
      obj.id,
      obj.dishId,
      obj.recipeId,
      obj.itemId,
      obj.nameZh,
      obj.titleZh,
      obj.labelZh,
      obj.name,
      rawRef?.name,
      rawRef?.nameZh,
      obj.weaponFamily,
      rawRef?.weaponFamily,
      obj.weaponType,
      rawRef?.weaponType,
      obj.domainCategory,
      obj.primarySubsystem,
      obj.subCategory,
      rawRef?.subCategory,
      obj.category,
      rawRef?.category,
      obj.slot,
      rawRef?.slot,
      obj.type,
      Array.isArray(obj.tags) ? obj.tags.join(' ') : '',
      obj.icon
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (composite) {
      for (const [regex, targetId] of KEYWORD_RULES) {
        if (regex.test(composite)) return targetId;
      }
    }
    if (typeof vesselCandidate === 'string' && VOXEL_ICON_CATALOG[vesselCandidate]) {
      return vesselCandidate;
    }
    if (composite) {
      return resolveItemOrDishToVoxelIconId(composite);
    }
  }

  return 'food_scorpion_mushroom_hotpot';
}

export default {
  VOXEL_ICON_CATEGORIES,
  VOXEL_ICON_CATALOG,
  VOXEL_ICON_IDS,
  VoxelVolume3D,
  buildVoxelIconVolume,
  rasterizeVoxelVolumeRGBA,
  rasterizeVoxelIconRGBA,
  inspectVoxelIconMetrics,
  encodeRgbaToPngDataUrl,
  getVoxelIconDataUrl,
  renderVoxelIconCanvas,
  renderVoxelIconImgHtml,
  prewarmVoxelIconCache,
  clearVoxelIconCache,
  resolveItemOrDishToVoxelIconId,
  setVoxelIconRuntimePolicy,
  getVoxelIconRuntimeStats,
  resetVoxelIconRuntimeStats
};
