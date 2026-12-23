import seamTable from '../../../data/characters/hero_motion_seams_v1.json' with { type: 'json' };
import { applyHeroMotionSeams } from './HeroFit.js';
import { createPiece, createTailor, depthAt, mix, swatch, unit, voxelKey } from './HeroTailor.js';

const SIDES = ['L', 'R'];
const GOLD = swatch('brass', 0xcd9c50, 'metal', 0.1);
const GOLD_LIGHT = swatch('brass', 0xe7b96b, 'metal', 0.08);
const GOLD_DARK = swatch('brass', 0x8f642f, 'metal', 0.09);
const LINEN = swatch('fabric', 0xcabc97);
const NAVY = swatch('silk', 0x254365);
const NAVY_INK = swatch('silk', 0x182f4a);
const NAVY_BROCADE = swatch('silk', 0x385573);
const NAVY_SEAM = swatch('silk', 0x526986);
const CRIMSON = swatch('silk', 0xa42f3f);
const CRIMSON_LIGHT = swatch('silk', 0xc34650);
const CRIMSON_SHADOW = swatch('silk', 0x661c30);
const OLIVE = swatch('fabric', 0x53603e);
const OLIVE_LIGHT = swatch('fabric', 0x79815c);
const OLIVE_DARK = swatch('fabric', 0x364630);
const DEEP_GREEN = swatch('fabric', 0x2c3933);
const TEAL = swatch('fabric', 0x245356);
const TEAL_LIGHT = swatch('fabric', 0x316769);
const TEAL_DARK = swatch('fabric', 0x18373d);
const BLACK_LEATHER = swatch('leather', 0x272426, 'metal');
const BLACK_LEATHER_LIGHT = swatch('leather', 0x41383a, 'metal');
const BROWN_LEATHER = swatch('leather', 0x5d3c2b, 'metal');
const BROWN_LEATHER_LIGHT = swatch('leather', 0x865939, 'metal');
const BROWN_LEATHER_DARK = swatch('leather', 0x3e2c26, 'metal');
const GEM = swatch('glaze', 0x149271, 'glaze', 0.08);
const ARROW_WOOD = swatch('timber', 0x9c7c52, 'timber');
const ARROW_FEATHER = swatch('feather', 0xc6bfb0, 'feather');
const ARROW_STRIPE = swatch('feather', 0x677c57, 'feather');

// A rampant lion, worked in raised gold bullion on the back of the royal mantle.
// Read from the top of its crown; dark gold and light stitches model the mane.
const LION_DEVICE = [
  '       L L       ',
  '       LLL       ',
  '       GGG       ',
  '     GGGGLG    G ',
  '  L GGGGGGG   GG ',
  ' LG SGGGGLG  GG  ',
  'GGG SSGGG   GGS  ',
  ' GGG SGGS  GGS   ',
  '  GGGSGGS GGG    ',
  '   GGGGGGGGG     ',
  '     GGGGS       ',
  ' LL SGGGGG       ',
  ' GGGGGGGGGG      ',
  '  GGGGGGGGGG     ',
  '    SGGGGGGG     ',
  '     GGGGSGG     ',
  '   GGGG   GG     ',
  '  GGG     GGG    ',
  ' LGG       GGG   ',
  'LLGL      LGLG   ',
];

function heraldicInk(letter) {
  if (letter === 'L') return GOLD_LIGHT;
  if (letter === 'G') return GOLD;
  if (letter === 'S') return GOLD_DARK;
  return null;
}

const WARDROBE = {
  lion: [
    ['circlet', '绿玉王冠', 'crown', 'headwear_hat', 2, lionCirclet],
    ['doublet', '午夜蓝织锦紧身衣', 'outer_top', 'upper_outfit', 2, (t, p) => upper(t, p, true)],
    ['leggings', '金边分摆下装', 'outer_bottom', 'lower_outfit', 2, (t, p) => lower(t, p, true)],
    ['belt', '狮徽扣带', 'belt', 'waist_ornament', 3, (t, p) => belt(t, p, true)],
    ['mantle', '绯狮斗篷', 'cape', 'cloak_backpiece', 4, (t, p) => cloak(t, p, true)],
    ['boots', '黑皮铆接长靴', 'footwear', 'footwear_shoes', 3, (t, p) => boots(t, p, true)],
    ['bracer', '鎏金右护臂', 'bracer.R', 'gloves', 3, lionBracer],
  ],
  ranger: [
    ['hood', '穿耳巡林兜帽', 'hat', 'headwear_hat', 2, rangerHood],
    ['tunic', '橄榄绿巡林上衣', 'outer_top', 'upper_outfit', 2, (t, p) => upper(t, p, false)],
    ['leggings', '猎装分摆与马裤', 'outer_bottom', 'lower_outfit', 2, (t, p) => lower(t, p, false)],
    ['belt', '皮革双囊腰带', 'belt', 'waist_ornament', 3, (t, p) => belt(t, p, false)],
    ['cape', '深翡翠长斗篷', 'cape', 'cloak_backpiece', 4, (t, p) => cloak(t, p, false)],
    ['boots', '绑绳猎靴', 'footwear', 'footwear_shoes', 3, (t, p) => boots(t, p, false)],
    ['quiver', '斜挎硬皮箭筒', 'back_accessory', 'cloak_backpiece', 4, rangerQuiver],
  ],
};

export function buildHeroOutfit(id, body, { motionSeams = true } = {}) {
  if (!Object.hasOwn(WARDROBE, id)) throw new RangeError(`Unknown hero outfit: ${id}`);
  if (body?.cage?.id !== 'body_cage_8head_v1' || !Array.isArray(body.voxels)) {
    throw new TypeError('Hero outfits require the 8-head hero cage and its bind voxels');
  }
  const tailor = createTailor(body);
  const worn = new Set();
  const garments = WARDROBE[id].map(([suffix, name, mountSlot, hostSlot, layer, sculpt]) => {
    const spec = { id: `hero_${id}_${suffix}`, name, mountSlot, hostSlot, layer };
    if (mountSlot === 'cape') spec.clothPanel = { pinnedEdge: 'top', minClearanceM: 0.025 };
    if (mountSlot === 'crown' || mountSlot === 'hat') {
      const socket = body.cage.sockets.find(s => s.id === 'head.crown');
      if (!socket) throw new TypeError('Hero headwear requires the head.crown socket');
      spec.fit = { socketId: socket.id, referencePositionM: [...socket.position], referenceHeightM: body.cage.heightM };
      spec.exclusions = ['feline_ears'];
      if (mountSlot === 'hat') spec.accommodations = ['feline_ears'];
    }
    const piece = createPiece(tailor, spec, worn);
    sculpt(tailor, piece);
    return piece.finish();
  });
  const corrections = seamTable.outfits[id]?.corrections;
  return motionSeams && corrections ? applyHeroMotionSeams(garments, corrections) : garments;
}

function shirtAt(x, y, z, dx, dz, royal) {
  const front = z >= 0;
  const width = Math.abs(x + 0.5);
  const texture = Math.cos(x * 0.81 + Math.sin(y * 0.14) + z * 0.19);
  if (royal) {
    if (front && width <= 2 && y >= 142) return LINEN(x, y, z, 0.94 + texture * 0.09);
    if (front && width <= 1 && y > 110) return GOLD_DARK(x, y, z);
    if (front && width < 8 && [116, 123, 130, 137].some(r => Math.abs(y - r) <= (width < 6 ? 0 : 1))) {
      return (width > 5 ? GOLD_LIGHT : GOLD)(x, y, z);
    }
    const seamX = 9 + Math.round((y - 110) * 0.12);
    if (front && Math.abs(width - seamX) < 0.6 && Math.abs(dz) > Math.abs(dx)) return GOLD_DARK(x, y, z);
    const petal = Math.abs(Math.cos(x * 0.45 + z * 0.2) * Math.sin(y * 0.6));
    const foliage = front && width > 3 && petal > 0.7;
    return (foliage ? NAVY_BROCADE : NAVY)(x, y, z, 1 + 0.09 * texture);
  }
  const vNeck = 138 + width * 0.9;
  if (front && width < 7.5 && Math.abs(y - vNeck) < 1.35) return OLIVE_LIGHT(x, y, z);
  if (front && width < 2 && y >= 127 && y < 138 && (y + x + 60) % 3 === 0) return LINEN(x, y, z);
  const reinforced = front && Math.abs(width - (10 + Math.sin(y * 0.13))) < 1;
  return (reinforced ? OLIVE_DARK : OLIVE)(x, y, z, 0.97 + 0.09 * texture);
}

function upper(t, p, royal) {
  for (let y = 100; y <= 150; y++) {
    const section = t.row('torso', y) ?? t.row('NECK', y);
    t.shell(section, y >= 145 ? 0 : 1, 3, ({ x, z, dx, dz }) => {
      if (y >= 144 && z >= 0 && Math.abs(x + 0.5) < 2.5 && !royal) return;
      // The armscye leaves room for the upper arm to swing through each axilla.
      const left = x < 0;
      const arm = t.row(left ? 'arm.L' : 'arm.R', y);
      const medial = arm && (left ? x <= arm.maxX + 1 : x >= arm.minX - 1);
      const moves = y >= 121 && y < 140 && arm && z >= arm.minZ - 2 && z <= arm.maxZ + 2;
      if (medial && moves) return;
      const bone = y < 116 ? 'spine' : 'chest';
      const region = y < 116 ? 'ABDOMEN' : z < -1 ? 'BACK' : 'CHEST';
      p.put(x, y, z, bone, region, shirtAt(x, y, z, dx, dz, royal));
    });
  }
  for (const side of SIDES) for (let y = 94; y <= 145; y++) {
    const upperArm = y >= 113;
    const bone = `${y >= 141 ? 'shoulder' : upperArm ? 'upperArm' : 'forearm'}.${side}`;
    const region = `${upperArm ? 'UPPER_ARM' : 'FOREARM'}_${side}`;
    const section = t.row(`arm.${side}`, y);
    const torso = t.row('torso', y);
    const fabric = royal ? NAVY : OLIVE;
    const elbow = Math.abs(y - 112) <= 2;
    const welt = y === 97 || y === (royal ? 100 : 108);
    const sleeveRadius = y >= 143 || elbow ? 2 : welt || (royal && y >= 132) ? 4 : 3;
    t.shell(section, elbow || y >= 139 ? 0 : 1, sleeveRadius, ({ x, z, dx, dz }, row) => {
      if (torso && y >= 124 && y <= 140) {
        const edge = side === 'L' ? torso.minX : torso.maxX;
        const medial = side === 'L' ? x > edge - 2 : x < edge + 2;
        if (medial && z >= torso.minZ - 2 && z <= torso.maxZ + 2) return;
      }
      if (royal && side === 'R' && y >= 101 && y <= 107 && dx * dx + dz * dz >= 8) return;
      const front = z >= (row.minZ + row.maxZ) / 2;
      const gathered = Math.sin((x - row.minX) * 1.1 + z * 0.65) * 0.10;
      const cuff = royal ? y < 100 : y < 107;
      const piping = royal && (y === 132 || y === 140) && front;
      let ink = fabric;
      if (piping || (royal && cuff)) ink = welt ? GOLD_LIGHT : GOLD;
      if (!royal && cuff) ink = welt || (front && (x + y + 50) % 6 < 2) ? BROWN_LEATHER_LIGHT : BROWN_LEATHER;
      if (!royal && (y === 111 || y === 126) && front) ink = OLIVE_LIGHT;
      p.put(x, y, z, bone, region, ink(x, y, z, 1 + gathered));
    });
  }
}

function lower(t, p, royal) {
  const trousers = royal ? NAVY_INK : DEEP_GREEN;
  const wool = royal ? NAVY : OLIVE;
  for (let y = royal ? 39 : 35; y <= 101; y++) {
    if (y >= 88) {
      t.shell(t.row('seat', y), 0, y <= 94 ? 4 : 2, ({ x, z, dz, distance2 }) => {
        if (y <= 94 && z > 0 && Math.abs(x + 0.5) < 17 && z < 12) return;
        if (y <= 94 && dz < 2 && distance2 > 4) return;
        p.put(x, y, z, 'pelvis', 'PELVIS', trousers(x, y, z));
      });
    } else {
      for (const side of SIDES) {
        const thigh = y >= 45;
        const bone = `${thigh ? 'thigh' : 'shin'}.${side}`;
        const region = `${thigh ? 'THIGH' : 'SHIN'}_${side}`;
        t.shell(t.row(`leg.${side}`, y), 0, 2, ({ x, z, dx, dz }) => {
          if (y >= 82 && Math.abs(x + 0.5) < 2) return;
          if (y >= 43 && y <= 46 && z < -2) return;
          const seam = dx * (side === 'L' ? -1 : 1) > 0 && Math.abs(dz) <= 1;
          const light = seam ? 1.18 : 0.98 + 0.085 * Math.sin(x * 0.79 + z * 0.57 + y * 0.076);
          p.put(x, y, z, bone, region, trousers(x, y, z, light));
        });
      }
    }
  }
  // The split tail is open; the breeches underneath still have a closed gusset.
  for (let y = 84; y <= 91; y++) {
    const depth = y < 88 ? 13 : 12;
    const width = y < 86 ? 2 : 3;
    for (let x = -width; x < width; x++) for (let z = depth; z <= 14; z++) {
      p.put(x, y, z, 'pelvis', 'PELVIS', trousers(x, y, z, 0.94));
    }
  }

  // Each coat tail has a true gap at the center and follows its own thigh.
  // The seam joins above the hip and never bridges the two knees.
  for (let y = royal ? 57 : 79; y <= 101; y++) for (const side of SIDES) {
    const sign = side === 'L' ? -1 : 1;
    const row = y >= 90 ? t.row('seat', y) : t.row(`leg.${side}`, y);
    t.shell(row, 1, royal ? 5 : 4, ({ x, z, dx, dz, distance2 }) => {
      const across = (x + 0.5) * sign;
      const front = z > 0;
      const slit = y >= 97 ? 1 : royal ? 2 + 0.14 * (96 - y) : 2 + 0.2 * (96 - y);
      const lobe = royal ? Math.cos((across - 12) * 0.2) * 4 : Math.cos((across - 8) * 0.25) * 3;
      const hem = (royal ? (front ? 65 : 61) : (front ? 84 : 81)) - lobe;
      if (across < slit || y < hem) return;
      if (y < 92 && dx * sign < 0 && Math.abs(dz) <= 1) return;
      if (y >= 88 && y <= 94 && front && across < 17 && z < 12) return;
      const piped = y < hem + 2 || (across < slit + 1 && y < 99);
      const stitch = royal && !piped && y < hem + 5 && (Math.abs(x) + y) % 5 < 2;
      const cloth = piped ? (royal ? GOLD : OLIVE_LIGHT) : stitch ? GOLD_DARK : wool;
      const light = 1 + 0.12 * Math.sin(across * 1.04 + Math.sin(y * 0.22)) - 0.1 * (distance2 < 9);
      p.put(x, y, z, y >= 88 ? 'pelvis' : `thigh.${side}`, y >= 88 ? 'PELVIS' : `THIGH_${side}`, cloth(x, y, z, light));
    });
  }
}

function belt(t, p, royal) {
  const leather = royal ? BLACK_LEATHER : BROWN_LEATHER;
  for (let y = 101; y <= 107; y++) {
    const section = t.row('torso', y);
    const edge = y === 101 || y === 107;
    t.shell(section, 2, edge ? 5 : 6, ({ x, z, distance2 }) => {
      const light = edge ? 1.25 : 1 - (107 - y) * 0.032;
      const studs = (y === 103 || y === 105) && z < -5 && Math.abs(x + 0.5) > 4 && x % 4 === 0 && distance2 >= 24;
      p.put(x, y, z, 'spine', 'ABDOMEN', (studs ? GOLD_DARK : leather)(x, y, z, light));
    });
  }
  const zBuckle = depthAt(t.row('torso', 104), 0, true) + 6;
  for (let y = 101; y <= 108; y++) for (let x = -5; x < 5; x++) {
    const ax = Math.abs(x + 0.5);
    const ay = Math.abs(y - 104.5);
    if (ax === 4.5 && ay === 3.5) continue;
    const rim = ax >= 3.5 || ay >= 2.5;
    if (rim || ax <= 0.5 || (royal && ay < 1.5)) for (let z = zBuckle; z <= zBuckle + (rim ? 2 : 1); z++) {
      p.put(x, y, z, 'spine', 'ABDOMEN', (ay > 1 || ax > 2 ? GOLD : GOLD_LIGHT)(x, y, z));
    }
  }
  if (royal) {
    for (let y = 97; y <= 104; y++) for (let x = 8; x <= 10; x++) {
      const z = depthAt(t.row('torso', y), x, true) + 6;
      p.put(x, y, z, 'spine', 'ABDOMEN', (y === 97 ? GOLD : BLACK_LEATHER_LIGHT)(x, y, z));
    }
    return;
  }
  for (const sign of [-1, 1]) {
    const center = sign === -1 ? 13 : 11;
    const low = sign === -1 ? 96 : 97;
    for (let y = low; y <= 105; y++) for (let i = -4; i <= 4; i++) {
      const x = sign * (center + i) - (sign < 0 ? 1 : 0);
      const z0 = depthAt(t.row('torso', y), x, true) + 5;
      if (Math.abs(i) > 3 && y <= low + 1) continue;
      const flap = y > low + 5;
      for (let z = z0; z <= z0 + (flap || i === 0 ? 4 : 3); z++) {
        const stud = flap && y === low + 6 && i === 0 && z === z0 + 4;
        const lining = !flap && (Math.abs(i) === 4 || y === low);
        p.put(x, y, z, 'spine', 'ABDOMEN', (stud ? GOLD : flap ? BROWN_LEATHER_LIGHT : lining ? BROWN_LEATHER_DARK : BROWN_LEATHER)(x, y, z));
      }
    }
  }
}

function boots(t, p, royal) {
  const top = royal ? 42 : 38;
  const boot = royal ? BLACK_LEATHER : BROWN_LEATHER;
  const panel = royal ? BLACK_LEATHER_LIGHT : BROWN_LEATHER_LIGHT;
  for (const side of SIDES) for (let y = 0; y <= top + 1; y++) {
    const section = t.row(`leg.${side}`, y);
    const foot = y <= 10;
    const bone = `${foot ? 'foot' : 'shin'}.${side}`;
    const region = `${foot ? 'FOOT' : 'SHIN'}_${side}`;
    const welt = y <= 2 || y >= top - 4;
    const ankleStrap = y >= 15 && y <= 17;
    const sole = y < 2;
    const radius = welt ? 4 : ankleStrap || (royal && y >= 23 && y <= 29) ? 3 : 2;
    t.shell(section, y >= top - 3 ? 2 : 0, radius, ({ x, z, dx, dz, distance2 }, row) => {
      const cx = (row.minX + row.maxX) * 0.5;
      const cz = (row.minZ + row.maxZ) * 0.5;
      const xOffset = Math.abs(x - cx);
      const front = z > cz;
      const toe = z >= 10 && y < 9;
      const heel = z < -7 && y <= 3;
      if ((heel || toe) && sole && xOffset > 4.4 && (x + z + 120) % 4 === 0) return;
      if ((y === 11 || y === 12) && z < -5 || y >= 41 && z < -4) return;
      let ink = boot;
      if (sole) ink = BROWN_LEATHER_DARK;
      else if (welt || (toe && z < 14)) ink = panel;
      else if (royal && y >= 19 && front && xOffset < 3.6 && (y + 4) % 7 < 5) ink = panel;
      if (royal && ((ankleStrap && dx !== 0) || y === top - 2 && front)) ink = GOLD_DARK;
      if (!royal && front && xOffset <= 3 && y > 13 && y < top - 4) {
        if (xOffset > 2 && y % 5 === 0) ink = GOLD_DARK;
        else if (xOffset < 2.6 && (y + Math.sign(x - cx) * xOffset) % 5 < 1.7) ink = BROWN_LEATHER_LIGHT;
      }
      const taper = 1 + 0.023 * dz + (distance2 < 4 ? 0 : 0.04);
      p.put(x, y, z, bone, region, ink(x, y, z, taper));
    });
    if (y >= 6 && y <= 10 && section) {
      for (let x = section.minX + 1; x < section.maxX; x++) {
        const bare = section.front.get(x);
        for (let z = bare + 1; z < bare + 3; z++) {
          const light = 0.9 + (x - section.minX) * 0.023;
          p.put(x, y, z, bone, region, panel(x, y, z, light));
        }
      }
    }
  }
}

function lionBracer(t, p) {
  for (let y = 101; y <= 109; y++) {
    const border = y === 101 || y === 109;
    t.shell(t.row('arm.R', y), 2, border ? 5 : 4, ({ x, z, dz }, row) => {
      const crest = Math.abs(x - (row.minX + row.maxX) * 0.5) < 2.5 && dz >= 2;
      const gilded = crest && (y < 104 || y > 106 || Math.abs(x - 28) === 1);
      const ink = border || gilded ? GOLD : crest ? BLACK_LEATHER_LIGHT : BLACK_LEATHER;
      p.put(x, y, z, 'forearm.R', 'FOREARM_R', ink(x, y, z));
    });
  }
}

function lionCirclet(t, p) {
  for (let y = 170; y <= 179; y++) {
    const row = t.row('headContour', y);
    t.shell(row, 0, 2, ({ x, z, dz }) => {
      const forehead = z > 3 && dz > 0;
      const width = Math.abs(x + 0.5);
      const bottom = forehead ? 171 + Math.floor(width * 0.18) : 173;
      const tip = forehead ? Math.max(174, 179 - width * 1.2, 177.5 - Math.abs(width - 5) * 1.3) : 175;
      if (y < bottom || y > tip) return;
      const edge = y === bottom || y === Math.floor(tip);
      const hammered = edge ? GOLD_LIGHT : width > 6 ? GOLD_DARK : GOLD;
      p.put(x, y, z, 'head', 'HEAD', hammered(x, y, z));
    });
  }
  for (let y = 172; y <= 176; y++) for (let x = -2; x <= 1; x++) {
    const z = depthAt(t.row('headContour', y), x, true) + 2;
    const center = (y >= 173 && y <= 175) && (x >= -1 && x <= 0 || y === 174);
    p.put(x, y, z, 'head', 'HEAD', center ? GEM(x, y, z) : GOLD_DARK(x, y, z));
    if (center) p.put(x, y, z + 1, 'head', 'HEAD', GEM(x, y, z + 1, y === 175 ? 1.2 : 0.94));
  }
}

function rangerHood(t, p) {
  const earHoles = new Set();
  const rolledEarEdges = new Set();
  for (const { x, y, z } of t.ears) {
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) {
      const distance = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
      const key = voxelKey(x + dx, y + dy, z + dz);
      if (distance <= 1) earHoles.add(key);
      else if (distance <= 3) rolledEarEdges.add(key);
    }
  }
  let top = 190;
  while (!t.row('headContour', top) && top > 177) top--;
  for (let y = 152; y <= top; y++) {
    const section = t.row('headContour', Math.max(161, y));
    if (!section) continue;
    const drape = (179 - y) * 0.035;
    const rightDepth = 0.5 + Math.cos(y * 0.22) * 0.45;
    t.shell(section, y >= 177 ? 0 : 1, y < 159 ? 5 : 4, ({ x, z, dx, dz }) => {
      const ax = Math.abs(x + 0.5);
      const faceRim = 2 + Math.cos((y - 166) * 0.18) * 2 - drape + (x > 0 ? rightDepth : 0);
      const browRim = 175 + Math.floor(ax * 0.16);
      const opening = mix(5.1, 8.5, unit((y - 151) / 16));
      if (y < browRim && z > faceRim && ax < opening) return;
      const key = voxelKey(x, y, z);
      if (earHoles.has(key)) return;
      const edging = (y < browRim && z > faceRim - 1.6 && ax <= opening + 1.1) ||
        (y === browRim && z > 3) || rolledEarEdges.has(key);
      const fold = Math.sin(z * 0.94 + x * 0.72 + Math.cos(y * 0.22));
      const ink = edging ? BROWN_LEATHER_DARK : fold > 0.52 && z < -1 ? TEAL_LIGHT : TEAL;
      p.put(x, y, z, 'head', 'HEAD', ink(x, y, z, 0.96 + fold * 0.115 + (dx * dx + dz * dz < 5 ? -0.1 : 0)));
    });
  }
  // Lay two continuous cloth courses above the scalp. The local roof follows
  // each height column and leaves the ear channels open all the way through.
  const roof = new Map();
  for (let y = 175; y <= top; y++) for (const { x, z } of t.row('headContour', y)?.cells ?? []) {
    roof.set(`${x},${z}`, { x, y, z });
  }
  for (const { x, y, z } of roof.values()) for (let offset = 1; offset <= 3; offset++) {
    if (!earHoles.has(voxelKey(x, y + offset, z))) {
      p.put(x, y + offset, z, 'head', 'HEAD', TEAL(x, y + offset, z));
    }
  }
}

function cloak(t, p, royal) {
  const tint = royal ? CRIMSON : TEAL;
  const highlight = royal ? CRIMSON_LIGHT : TEAL_LIGHT;
  const lining = royal ? CRIMSON_SHADOW : TEAL_DARK;
  const edging = royal ? GOLD_DARK : BROWN_LEATHER_LIGHT;

  // The rigid neckband and swept shoulder yoke seat the top edge of the cloth.
  for (let y = 133; y <= (royal ? 150 : 153); y++) {
    const row = t.row('torso', y) ?? t.row('NECK', y);
    t.shell(row, 2, y >= 146 ? 6 : 8, ({ x, z, dx, dz }, section) => {
      const ax = Math.abs(x + 0.5);
      if (ax > 15.5 || (y > 149 && z > 3)) return;
      const front = z >= 0;
      const crease = Math.cos(x * 0.75 + z * 0.62 + y * 0.19);
      const low = front ? 134 + Math.floor((royal ? 0.20 : 0.33) * ax) : 135 + Math.floor(0.16 * ax);
      const high = (royal ? 151 : 153) - Math.floor(ax * 0.25);
      if (y < low || y > high) return;
      if (front && ax < (royal ? 3.2 : 3.7) && y < 145) return;
      const border = y <= low + 1 || y === high || (front && y <= 145 && ax < 5);
      const ink = border ? edging : crease > 0.48 ? highlight : tint;
      const rounded = 0.92 + 0.135 * crease + (section.minZ > z ? 0.04 : 0);
      p.put(x, y, z, 'chest', front ? 'CHEST' : 'BACK', ink(x, y, z, rounded));
      if (royal && y >= 138 && front && ax >= 8 && ax <= 16 && Math.abs(dz) > Math.abs(dx) && crease > 0.88) {
        p.put(x, y, z + 1, 'chest', 'CHEST', highlight(x, y, z + 1));
      }
    });
  }
  for (let y = 145; y <= (royal ? 154 : 155); y++) {
    t.shell(t.row('NECK', y), 2, royal ? 7 : 6, ({ x, z, dz }) => {
      const ax = Math.abs(x + 0.5);
      const front = z > 0;
      if (front && y > 149 - (royal ? 0 : 1) + ax * 0.57) return;
      const lip = y === (royal ? 154 : 155) || (front && y >= 149 + ax * 0.57);
      const fold = Math.cos(x * 0.85 + z * 0.7 + y * 0.25);
      const ink = lip ? edging : dz < 0 || fold > 0.42 ? highlight : tint;
      p.put(x, y, z, 'chest', front ? 'CHEST' : 'BACK', ink(x, y, z, 0.98 + fold * 0.14));
    });
  }
  const claspY = royal ? 141 : 140;
  const claspZ = depthAt(t.row('torso', claspY), 0, true) + 6;
  if (royal) {
    for (let x = -7; x <= 6; x++) for (let y = claspY - 5; y <= claspY + 5; y++) {
      const ax = Math.abs(x + 0.5);
      const zy = Math.abs(y - claspY);
      const radius = Math.hypot(ax, zy);
      if (radius > 5.7 && !(ax <= 7 && zy <= 1)) continue;
      for (let z = claspZ - 2; z <= claspZ + 1; z++) {
        const glyph = heraldicInk(LION_DEVICE[(claspY + 5 - y) * 2]?.[2 * (x + 4)]);
        const rim = radius >= 4.25;
        const ink = rim ? (y > claspY ? GOLD_LIGHT : GOLD) : glyph ?? CRIMSON_SHADOW;
        p.put(x, y, z, 'chest', 'CHEST', ink(x, y, z));
      }
    }
  } else {
    for (let x = -8; x < 8; x++) for (let y = claspY - 2; y <= claspY + 3; y++) {
      const ax = Math.abs(x + 0.5);
      const zy = Math.abs(y - (claspY + 0.5));
      if (ax > 4 && ax + zy >= 9 || ax < 4 && zy > 0.5) continue;
      const bridle = ax >= 5 ? GOLD : GOLD_DARK;
      for (let z = claspZ - 1; z <= claspZ + (ax >= 5 ? 1 : 0); z++) {
        p.put(x, y, z, 'chest', 'CHEST', (zy < 0.6 ? GOLD_LIGHT : bridle)(x, y, z));
      }
    }
  }

  const high = 137;
  const low = royal ? 93 : 37;
  for (let y = low; y <= high; y++) {
    const drop = (high - y) / (high - low);
    const width = Math.floor(mix(14, royal ? 20 : 24, unit(drop * 1.9)) + Math.sin(drop * 5) * 1.2);
    for (let x = -width; x < width; x++) {
      const rel = (x + 0.5) / width;
      const ax = Math.abs(rel);
      const hem = royal ? low + Math.round(10 * Math.max(0, 1 - ax * 2.7) + 8 * ax ** 5)
        : low + Math.round(8 * ax ** 2 + Math.sin(x * 0.51) * 1.3 + 2);
      if (y < hem) continue;
      const ripple = Math.cos(x * (royal ? 0.75 : 0.58) + drop * (royal ? 4.5 : 8));
      // Draw the short mantle back in under the shoulder blades. The long
      // panel needs more travel below the seat for the backwards stride.
      const depth = -21 + (royal ? 2.2 * drop : -5 * drop) + 2.2 * ax ** 2 - ripple * (1 + drop * 1.1);
      const rear = Math.round(depth);
      const border = y <= hem + 1 || Math.abs(x + 0.5) >= width - 1.5;
      const cast = 0.96 + ripple * 0.11 + Math.sin(x * 0.21 - drop * 5) * 0.07;
      const device = royal ? heraldicInk(LION_DEVICE[129 - y]?.[7 - x]) : null;
      for (let z = rear - 1; z <= rear + 1; z++) {
        const front = z > rear;
        const ink = front ? lining : border ? edging : ripple > 0.49 ? highlight : tint;
        p.put(x, y, z, 'chest', 'BACK', (device && !front ? device : ink)(x, y, z, cast), true);
      }
      if (device) p.put(x, y, rear - 2, 'chest', 'BACK', device(x, y, rear - 2), true);
      if (!royal && border && y % 3 === 0) p.put(x, y, rear - 2, 'chest', 'BACK', GOLD_DARK(x, y, rear - 2), true);
      if (y === high) for (let stemY = high + 1; stemY <= high + 3; stemY++) {
        const inner = Math.max(rear + 2, -12 - Math.floor((140 - stemY) / 2));
        for (let z = rear; z <= inner; z++) {
          const ink = ripple > 0.45 && z < rear + 3 ? highlight : tint;
          p.put(x, stemY, z, 'chest', 'BACK', ink(x, stemY, z));
        }
      }
    }
  }
}

function rangerQuiver(t, p) {
  for (let y = 110; y <= 145; y++) {
    const center = Math.round(mix(-14, 12, (y - 110) / 35));
    const section = t.row('torso', y);
    for (let x = center - 2; x <= center + 2; x++) {
      const front = depthAt(section, x, true);
      const lift = y >= 135 ? 8 : Math.round(mix(3, 8, unit((y - 130) / 5)));
      const z = y >= 136 ? Math.max(front + lift, 15 - Math.floor((y - 137) * 0.2)) : front + lift;
      for (let near = z; near <= z + 2; near++) {
        const edge = Math.abs(x - center) === 2 && y % 3 === 0;
        const buckle = y >= 119 && y <= 124 && (Math.abs(x - center) === 2 || y === 119 || y === 124);
        p.put(x, y, near, 'chest', 'CHEST', (buckle ? GOLD : edge ? BROWN_LEATHER_LIGHT : BROWN_LEATHER_DARK)(x, y, near));
      }
    }
  }
  const shoulder = [[144, 15], [146, 11], [149, 7], [150, 3], [150, -7], [147, -12], [143, -16],
    [141, -21], [140, -24], [135, -31]];
  for (let i = 1; i < shoulder.length; i++) {
    const [y0, z0] = shoulder[i - 1];
    const [y1, z1] = shoulder[i];
    const length = Math.max(Math.abs(y0 - y1), Math.abs(z0 - z1));
    for (let s = 0; s <= length; s++) {
      const y = Math.round(mix(y0, y1, s / length));
      const z = Math.round(mix(z0, z1, s / length));
      const left = z < -23 ? 8 : 10;
      for (let x = left; x < left + 5; x++) for (let dy = 0; dy <= 1; dy++) for (let dz = 0; dz <= 1; dz++) {
        const ink = x === left && z % 3 === 0 ? BROWN_LEATHER_LIGHT : BROWN_LEATHER_DARK;
        p.put(x, y + dy, z + dz, 'chest', z < 0 ? 'BACK' : 'CHEST', ink(x, y + dy, z + dz));
      }
    }
  }

  // Tilted leather tube with a closed foot, reinforced lip and hollow mouth.
  // Local u runs along the shaft, v across its webbing, depth rearwards.
  const run = 0.575;
  const rise = 0.818;
  for (let y = 105; y <= 153; y++) for (let x = -18; x <= 25; x++) for (let z = -39; z <= -25; z++) {
    const u = (x + 11) * run + (y - 111) * rise;
    const v = (x + 11) * rise - (y - 111) * run;
    const rear = -32 + u * 0.026;
    const band = (u >= 5 && u < 8) || (u >= 33 && u <= 37);
    const radius = 4.3 + unit(u / 30) * 1.2 + (band ? 0.65 : 0);
    const r2 = v * v * 0.92 + (z - rear) ** 2 * 1.34;
    if (u < 0 || u > 37 || r2 > radius * radius || (r2 < 3.3 ** 2 && u >= 2)) continue;
    const stitching = v > 2 && z <= rear && Math.floor(u) % 5 <= 1;
    p.put(x, y, z, 'chest', 'BACK', (band ? BROWN_LEATHER_LIGHT : stitching ? GOLD_DARK : BROWN_LEATHER)(x, y, z, 0.94 - v * 0.021));
  }
  for (const [offset, z, length] of [[-2, -31, 45], [0, -33, 49], [2, -30, 46], [0, -29, 43]]) {
    for (let u = 1; u <= length; u++) {
      const x = -11 + Math.round(run * u + rise * offset);
      const y = 111 + Math.round(rise * u - run * offset);
      p.put(x, y, z, 'chest', 'BACK', ARROW_WOOD(x, y, z));
      p.put(x, y - 1, z, 'chest', 'BACK', ARROW_WOOD(x, y - 1, z));
      if (u >= length - 8 && u < length - 1) for (let wing = -1; wing <= 1; wing++) {
        p.put(x + Math.abs(wing), y, z, 'chest', 'BACK', ARROW_FEATHER(x, y, z));
        p.put(x + Math.abs(wing), y, z + wing, 'chest', 'BACK', (u > length - 5 ? ARROW_FEATHER : ARROW_STRIPE)(x, y, z + wing));
      }
    }
  }
}
