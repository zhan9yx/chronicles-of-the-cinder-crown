/**
 * @file src/ui/maps/PortraitProvider.js
 * WP-04-07 Deterministic, Lazy, Bounded-LRU Character & NPC Portrait Provider.
 *
 * Design guarantees:
 *   1. Zero cold-start batch pre-rendering (coldStartPreRenders === 0 at module import,
 *      provider instantiation, and TITLE_SCREEN idle).
 *   2. Deterministic cache key derived from canonical CharacterRecord (raceId, subraceId,
 *      classId, subclassId, appearanceMorph, equipped garments & dyes) or NPC seed + sizeTier.
 *   3. O(1) bounded LRU lookup on repeated requests for the same actor appearance.
 *   4. Surgical per-actor cache invalidation when dye, headwear, face accessory, outfit,
 *      or appearanceMorph changes, without flushing unrelated actors.
 *   5. Strictly zero Unicode emojis, zero spaced middle-dots, and zero CSS blur-filter usage.
 */

export const PORTRAIT_SIZE_TIERS = Object.freeze({
  xs: 32,
  sm: 48,
  md: 64,
  lg: 96,
  xl: 128,
});

const RACE_VISUAL_PALETTES = Object.freeze({
  human: Object.freeze({ skin: '#dfb18b', shadow: '#9c6c49', ear: 'round', horn: 'none', crest: '#c89b4b' }),
  elf: Object.freeze({ skin: '#edd0b4', shadow: '#ab8464', ear: 'long_pointed', horn: 'none', crest: '#5bb381' }),
  dwarf: Object.freeze({ skin: '#d49b72', shadow: '#8f5b38', ear: 'round', horn: 'none', beard: 'braided', crest: '#d4883a' }),
  tiefling: Object.freeze({ skin: '#b83b3b', shadow: '#6e1b22', ear: 'pointed', horn: 'swept', crest: '#f0a83c' }),
  dragonborn: Object.freeze({ skin: '#a84a32', shadow: '#632617', ear: 'crest', horn: 'draconic', crest: '#e2b24a' }),
  half_orc: Object.freeze({ skin: '#748c62', shadow: '#455738', ear: 'pointed', horn: 'tusks', crest: '#c46d3b' }),
  halfling: Object.freeze({ skin: '#e4b792', shadow: '#9f7250', ear: 'small_pointed', horn: 'none', crest: '#7fb053' }),
  gnome: Object.freeze({ skin: '#e8bea0', shadow: '#a37758', ear: 'gnomish', horn: 'none', crest: '#5aa9d6' }),
  half_elf: Object.freeze({ skin: '#e8c09d', shadow: '#a47958', ear: 'pointed', horn: 'none', crest: '#57a89a' }),
  githyanki: Object.freeze({ skin: '#a5ab63', shadow: '#676d34', ear: 'serrated', horn: 'none', crest: '#d6c24b' }),
  aasimar: Object.freeze({ skin: '#f3dfc6', shadow: '#b39878', ear: 'round', horn: 'halo', crest: '#f5d76e' }),
  goliath: Object.freeze({ skin: '#94a3b8', shadow: '#576578', ear: 'round', horn: 'none', crest: '#6fb3d2' }),
  beastkin_silverwolf_vanguard: Object.freeze({ skin: '#ebd2b9', shadow: '#a58970', ear: 'wolf', horn: 'none', crest: '#8ab4d8' }),
  beastkin_ambercat_scout: Object.freeze({ skin: '#f0d4b8', shadow: '#aa8b6e', ear: 'cat', horn: 'none', crest: '#e0a243' }),
  half_elf_leyline_scholar: Object.freeze({ skin: '#f1d9c2', shadow: '#ab8f76', ear: 'long_pointed', horn: 'none', crest: '#4ecdc4' }),
  hearth_dwarf_gourmet_smith: Object.freeze({ skin: '#d2976e', shadow: '#8c5835', ear: 'round', horn: 'none', beard: 'braided', crest: '#e07a3c' }),
  otherworld_star_traveler: Object.freeze({ skin: '#ecd0b7', shadow: '#a6876d', ear: 'round', horn: 'none', crest: '#7aa2d4' }),
});

const CLASS_GARMENT_THEMES = Object.freeze({
  fighter: Object.freeze({ bgTop: '#243042', bgBot: '#121822', tunic: '#3b4d66', trim: '#d4a64a' }),
  wizard: Object.freeze({ bgTop: '#232044', bgBot: '#110f24', tunic: '#37307a', trim: '#e6be5a' }),
  ranger: Object.freeze({ bgTop: '#1d3326', bgBot: '#0f1c14', tunic: '#2d543b', trim: '#c7a456' }),
  cleric: Object.freeze({ bgTop: '#332d22', bgBot: '#1a1610', tunic: '#574d38', trim: '#f0cc6b' }),
  rogue: Object.freeze({ bgTop: '#24222c', bgBot: '#111017', tunic: '#383446', trim: '#a89258' }),
  warlock: Object.freeze({ bgTop: '#2e1c38', bgBot: '#160d1c', tunic: '#4e2a63', trim: '#d687f0' }),
  paladin: Object.freeze({ bgTop: '#332c1e', bgBot: '#1a150e', tunic: '#4e4837', trim: '#f5d167' }),
  barbarian: Object.freeze({ bgTop: '#38201c', bgBot: '#1c0f0d', tunic: '#633229', trim: '#d6984b' }),
  bard: Object.freeze({ bgTop: '#342230', bgBot: '#1a1018', tunic: '#613352', trim: '#eab85c' }),
  druid: Object.freeze({ bgTop: '#1f3322', bgBot: '#101b12', tunic: '#355c38', trim: '#9fd47b' }),
  monk: Object.freeze({ bgTop: '#33281d', bgBot: '#1b140e', tunic: '#694f32', trim: '#e0b760' }),
  sorcerer: Object.freeze({ bgTop: '#361d2a', bgBot: '#1a0d14', tunic: '#682b47', trim: '#f09c67' }),
});

const SKIN_TONE_HEX_BY_ID = Object.freeze({
  skin_01_porcelain: '#f1d5c1',
  skin_02_ivory_peach: '#e8c1a4',
  skin_03_warm_wheat: '#d6a47f',
  skin_04_sunlit_bronze: '#b57c54',
  skin_05_deep_chestnut: '#7c4d33',
  skin_06_dwarven_granite: '#c38a6d',
  skin_07_drow_slate: '#5a586e',
  skin_08_moon_alabaster: '#e3e2ec',
  skin_09_dragon_brass: '#9d4837',
  skin_10_orcish_moss: '#7b8c63',
});

const HAIR_COLOR_HEX_BY_ID = Object.freeze({
  hair_col_01_raven: '#201e24',
  hair_col_02_chestnut: '#4f3222',
  hair_col_03_walnut: '#6c4932',
  hair_col_04_wheat_gold: '#d8b468',
  hair_col_05_flaxen: '#c8b68e',
  hair_col_06_copper: '#9c4428',
  hair_col_07_cinnabar: '#b8362a',
  hair_col_08_moon_silver: '#d5dbe5',
  hair_col_09_wolf_ash: '#808894',
  hair_col_10_starleaf: '#2f6d52',
  hair_col_11_lapis: '#2c4f86',
  hair_col_12_amethyst: '#5e437c',
  hair_col_13_obsidian_indigo: '#1e2738',
  hair_col_14_honey_amber: '#b77933',
  hair_col_15_snow_ivory: '#eae5da',
  hair_col_16_malachite: '#296b6d',
});

const EMOJI_STRIP_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu;

function sanitizeText(raw) {
  return String(raw ?? '')
    .replace(EMOJI_STRIP_RE, '')
    .replace(/\s+\u00b7\s+/g, '-')
    .replace(/\u00b7/g, '-')
    .trim();
}

function escapeXml(raw) {
  return sanitizeText(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fnv1aHex(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i + 1) * 31;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function colorFromToken(token, fallbackHex) {
  if (!token) return fallbackHex;
  const s = String(token).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  const h = parseInt(fnv1aHex(s).slice(0, 6), 16);
  const r = 48 + ((h >> 16) & 0x9f);
  const g = 44 + ((h >> 8) & 0x9f);
  const b = 48 + (h & 0x9f);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function normalizePortraitSizePx(sizeTier = 'md') {
  if (typeof sizeTier === 'number' && Number.isFinite(sizeTier)) {
    return Math.max(24, Math.min(256, Math.round(sizeTier)));
  }
  const key = String(sizeTier || 'md').trim().toLowerCase();
  if (PORTRAIT_SIZE_TIERS[key]) return PORTRAIT_SIZE_TIERS[key];
  const parsed = Number(key.replace(/px$/, ''));
  if (Number.isFinite(parsed) && parsed >= 24) {
    return Math.max(24, Math.min(256, Math.round(parsed)));
  }
  return PORTRAIT_SIZE_TIERS.md;
}

function serializeEquippedSignature(actor) {
  const eq = actor?.equipped && typeof actor.equipped === 'object' ? actor.equipped : {};
  const wardrobe = actor?.fashionLoadout || actor?.wardrobeSlots || {};
  const readSlot = (slot) => {
    const v = eq[slot] ?? wardrobe[slot] ?? actor?.[slot] ?? null;
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object') {
      return [
        v.garmentId || v.id || '',
        v.primaryDyeId || v.primaryHex || '',
        v.accentDyeId || v.accentHex || '',
      ].join(':');
    }
    return String(v);
  };
  return [
    readSlot('headwear_hat') || String(actor?.headgear || ''),
    readSlot('face_accessory'),
    readSlot('upper_outfit') || readSlot('armor') || String(actor?.armorTint || ''),
    readSlot('cloak_backpiece'),
    readSlot('mainHand'),
    readSlot('offHand'),
    String(actor?.primaryDyeId || ''),
    String(actor?.accentDyeId || ''),
  ].join('|');
}

function serializeAppearanceSignature(actor) {
  const m = actor?.appearanceMorph || actor?.v19Appearance || actor?.faceMorphSpec || {};
  return [
    String(actor?.raceId || actor?.race || 'human').toLowerCase(),
    String(actor?.subraceId || '').toLowerCase(),
    String(actor?.classId || actor?.role || actor?.archetype || 'fighter').toLowerCase(),
    String(actor?.subclassId || '').toLowerCase(),
    String(m.faceShapeId || ''),
    String(m.hairstyleId || ''),
    String(m.hairColorId || actor?.hairColor || ''),
    String(m.eyeStyleId || ''),
    String(m.facialMarkId || ''),
    String(m.skinToneId || ''),
    String(m.bodyBuildId || m.bodyBuild || 'balanced'),
    m.heightScale !== undefined ? Number(m.heightScale).toFixed(3) : '1.000',
    String(m.earType || ''),
    String(m.hornType || ''),
    String(m.snoutType || ''),
    String(m.beardType || ''),
    String(m.auraType || ''),
    String(m.morphHash || ''),
    String(actor?.seed ?? actor?.npcSeed ?? ''),
    String(actor?.occupationId || actor?.occupation || ''),
    String(actor?.polityId || actor?.kingdomId || actor?.allegianceFactionId || ''),
    serializeEquippedSignature(actor),
  ].join('|');
}

export function extractActorIdentityKey(actorDescriptor) {
  if (typeof actorDescriptor === 'string') {
    return sanitizeText(actorDescriptor).toLowerCase() || 'anonymous_actor';
  }
  if (!actorDescriptor || typeof actorDescriptor !== 'object') {
    return 'anonymous_actor';
  }
  const id =
    actorDescriptor.id ||
    actorDescriptor.actorId ||
    actorDescriptor.npcId ||
    actorDescriptor.characterId ||
    actorDescriptor.portraitKey ||
    actorDescriptor.name ||
    actorDescriptor.nameZh ||
    '';
  const cleaned = sanitizeText(id).toLowerCase();
  if (cleaned) return cleaned;
  return `seed_${fnv1aHex(serializeAppearanceSignature(actorDescriptor)).slice(0, 12)}`;
}

/**
 * Synthesizes a crisp, zero-blur, zero-emoji vector chiaroscuro portrait SVG & data URI
 * reflecting race features (ears, horns, beard), hair/skin tones, headwear, and dye palette.
 */
function buildDeterministicVectorPortrait(actorInput, sizePx, cacheKey, appearanceDigest) {
  const actor =
    typeof actorInput === 'string'
      ? { id: actorInput, name: actorInput }
      : actorInput || {};
  const raceId = String(actor.raceId || actor.race || 'human').trim().toLowerCase();
  const classId = String(actor.classId || actor.role || actor.archetype || 'fighter').trim().toLowerCase();
  const morph = actor.appearanceMorph || actor.v19Appearance || {};
  const eq = actor.equipped || actor.fashionLoadout || {};

  const racePal = RACE_VISUAL_PALETTES[raceId] || RACE_VISUAL_PALETTES.human;
  const clsTheme = CLASS_GARMENT_THEMES[classId] || CLASS_GARMENT_THEMES.fighter;

  const skinHex = SKIN_TONE_HEX_BY_ID[morph.skinToneId] || racePal.skin;
  const hairHex =
    HAIR_COLOR_HEX_BY_ID[morph.hairColorId] ||
    (typeof actor.hairColor === 'string' && actor.hairColor.startsWith('#') ? actor.hairColor : '#3a2b22');

  const upperEntry = eq.upper_outfit || eq.armor || null;
  const primaryDyeToken =
    (typeof upperEntry === 'object' ? upperEntry?.primaryDyeId : null) ||
    actor.primaryDyeId ||
    actor.armorTint ||
    (typeof upperEntry === 'string' ? upperEntry : '');
  const accentDyeToken =
    (typeof upperEntry === 'object' ? upperEntry?.accentDyeId : null) ||
    actor.accentDyeId ||
    '';

  const tunicHex = primaryDyeToken ? colorFromToken(primaryDyeToken, clsTheme.tunic) : clsTheme.tunic;
  const trimHex = accentDyeToken ? colorFromToken(accentDyeToken, clsTheme.trim) : clsTheme.trim;

  const hatEntry = eq.headwear_hat || actor.headgear || null;
  const hatId = typeof hatEntry === 'string' ? hatEntry : hatEntry?.garmentId || hatEntry?.id || '';
  const faceAccEntry = eq.face_accessory || null;
  const faceAccId = typeof faceAccEntry === 'string' ? faceAccEntry : faceAccEntry?.garmentId || faceAccEntry?.id || '';

  const earKind = morph.earType || racePal.ear || 'round';
  const hornKind = morph.hornType || racePal.horn || 'none';
  const beardKind = morph.beardType || racePal.beard || (String(morph.facialMarkId || '').includes('beard') ? 'full' : 'none');

  const uid = appearanceDigest.slice(0, 10);
  const label = escapeXml(actor.name || actor.nameZh || actor.id || raceId);

  let earsSvg = `<rect x="36" y="54" width="6" height="12" rx="2" fill="${skinHex}"/><rect x="86" y="54" width="6" height="12" rx="2" fill="${skinHex}"/>`;
  if (earKind.includes('elf') || earKind.includes('pointed') || earKind.includes('serrated') || earKind.includes('gnomish')) {
    earsSvg = `<polygon points="38,54 22,47 38,66" fill="${skinHex}"/><polygon points="90,54 106,47 90,66" fill="${skinHex}"/>`;
  } else if (earKind.includes('wolf') || earKind.includes('cat')) {
    earsSvg = `<polygon points="40,38 32,18 52,32" fill="${hairHex}"/><polygon points="88,38 96,18 76,32" fill="${hairHex}"/>`;
  }

  let hornsSvg = '';
  if (hornKind && hornKind !== 'none') {
    if (hornKind === 'halo' || String(morph.auraType || '').includes('halo')) {
      hornsSvg = `<rect x="38" y="14" width="52" height="4" rx="2" fill="none" stroke="#f7e08a" stroke-width="2"/>`;
    } else if (hornKind === 'tusks') {
      hornsSvg = `<polygon points="52,78 55,70 58,78" fill="#efe6d5"/><polygon points="70,78 73,70 76,78" fill="#efe6d5"/>`;
    } else {
      hornsSvg = `<path d="M 44 36 L 30 18 L 38 38 Z" fill="#3a2c28" stroke="${trimHex}" stroke-width="1"/><path d="M 84 36 L 98 18 L 90 38 Z" fill="#3a2c28" stroke="${trimHex}" stroke-width="1"/>`;
    }
  }

  let beardSvg = '';
  if (beardKind && beardKind !== 'none') {
    beardSvg = `<path d="M 44 70 L 64 98 L 84 70 L 78 66 L 50 66 Z" fill="${hairHex}" stroke="#1a1412" stroke-width="1"/>`;
  }

  let headwearSvg = '';
  if (hatId && hatId !== 'none') {
    const hatColor = colorFromToken(hatId, tunicHex);
    headwearSvg = `<path d="M 28 38 L 64 14 L 100 38 Z" fill="${hatColor}" stroke="${trimHex}" stroke-width="1.6"/><rect x="24" y="36" width="80" height="5" rx="2" fill="${hatColor}" stroke="${trimHex}" stroke-width="1.2"/>`;
  }

  let faceAccSvg = '';
  if (faceAccId && faceAccId !== 'none') {
    faceAccSvg = `<rect x="45" y="51" width="15" height="9" rx="2" fill="none" stroke="${trimHex}" stroke-width="1.6"/><rect x="68" y="51" width="15" height="9" rx="2" fill="none" stroke="${trimHex}" stroke-width="1.6"/><line x1="60" y1="55" x2="68" y2="55" stroke="${trimHex}" stroke-width="1.5"/>`;
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="${sizePx}" height="${sizePx}" data-portrait-key="${escapeXml(cacheKey)}" role="img" aria-label="${label}">`,
    `<defs><linearGradient id="bg_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${clsTheme.bgTop}"/><stop offset="100%" stop-color="${clsTheme.bgBot}"/></linearGradient></defs>`,
    `<rect x="2" y="2" width="124" height="124" rx="8" fill="url(#bg_${uid})" stroke="${trimHex}" stroke-width="2.4"/>`,
    `<path d="M 22 124 L 30 88 L 64 80 L 98 88 L 106 124 Z" fill="${tunicHex}" stroke="${trimHex}" stroke-width="1.8"/>`,
    `<path d="M 52 82 L 64 104 L 76 82" fill="none" stroke="${trimHex}" stroke-width="2"/>`,
    earsSvg,
    `<rect x="56" y="74" width="16" height="14" fill="${racePal.shadow}"/>`,
    `<rect x="40" y="34" width="48" height="46" rx="14" fill="${skinHex}" stroke="${racePal.shadow}" stroke-width="1.4"/>`,
    `<path d="M 38 46 C 38 26, 90 26, 90 46 L 88 36 L 40 36 Z" fill="${hairHex}"/>`,
    `<rect x="49" y="53" width="7" height="4" rx="1" fill="#1e2430"/>`,
    `<rect x="72" y="53" width="7" height="4" rx="1" fill="#1e2430"/>`,
    `<line x1="56" y1="69" x2="72" y2="69" stroke="${racePal.shadow}" stroke-width="2" stroke-linecap="round"/>`,
    beardSvg,
    hornsSvg,
    faceAccSvg,
    headwearSvg,
    `<rect x="5.5" y="5.5" width="117" height="117" rx="5.5" fill="none" stroke="${racePal.crest}" stroke-opacity="0.45" stroke-width="1"/>`,
    `</svg>`,
  ].join('');

  const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return { svg, dataUrl, tunicHex, trimHex, hatId, faceAccId };
}

export class PortraitProvider {
  constructor(options = {}) {
    this.maxEntries = Math.max(2, Math.min(2048, Number(options.maxEntries) || 256));
    this._customRenderer = typeof options.renderer === 'function' ? options.renderer : null;
    this._lru = new Map();
    this._actorStateIndex = new Map(); // actorKey -> { appearanceDigest, cacheKeys: Set<string> }
    this._stats = {
      hits: 0,
      misses: 0,
      renders: 0,
      evictions: 0,
      invalidations: 0,
      coldStartPreRenders: 0,
    };
  }

  static computeCacheKey(actorDescriptor, sizeTier = 'md') {
    const actorKey = extractActorIdentityKey(actorDescriptor);
    const appearanceDigest = fnv1aHex(serializeAppearanceSignature(actorDescriptor));
    const sizePx = normalizePortraitSizePx(sizeTier);
    return {
      actorKey,
      appearanceDigest,
      sizePx,
      cacheKey: `portrait_v1:${actorKey}:${appearanceDigest}:${sizePx}`,
    };
  }

  computeCacheKey(actorDescriptor, sizeTier = 'md') {
    return PortraitProvider.computeCacheKey(actorDescriptor, sizeTier);
  }

  /**
   * Retrieves or lazily synthesizes a deterministic portrait record for an actor or CharacterRecord.
   * Automatically evicts stale cached sizes for the same actor when dye, headwear, or morph changes.
   */
  get(actorDescriptor, sizeTier = 'md', options = {}) {
    const { actorKey, appearanceDigest, sizePx, cacheKey } = PortraitProvider.computeCacheKey(
      actorDescriptor,
      sizeTier
    );

    // Detect appearance/dye/headwear change on a known actor and surgically invalidate only that actor
    const prevActorState = this._actorStateIndex.get(actorKey);
    if (prevActorState && prevActorState.appearanceDigest !== appearanceDigest) {
      this.invalidateActor(actorKey);
    }

    if (!options.forceRefresh && this._lru.has(cacheKey)) {
      const hitEntry = this._lru.get(cacheKey);
      // Refresh MRU order in O(1)
      this._lru.delete(cacheKey);
      this._lru.set(cacheKey, hitEntry);
      this._stats.hits += 1;
      return {
        ...hitEntry,
        fromCache: true,
      };
    }

    this._stats.misses += 1;
    this._stats.renders += 1;

    const rendered = this._customRenderer
      ? this._customRenderer(actorDescriptor, sizePx, cacheKey, appearanceDigest)
      : buildDeterministicVectorPortrait(actorDescriptor, sizePx, cacheKey, appearanceDigest);

    const record = Object.freeze({
      actorKey,
      cacheKey,
      appearanceDigest,
      sizePx,
      sizeTier: typeof sizeTier === 'string' ? sizeTier : `${sizePx}px`,
      svg: rendered.svg,
      dataUrl: rendered.dataUrl,
      tunicHex: rendered.tunicHex || null,
      trimHex: rendered.trimHex || null,
      hatId: rendered.hatId || '',
      faceAccId: rendered.faceAccId || '',
    });

    if (this._lru.has(cacheKey)) {
      this._lru.delete(cacheKey);
    } else if (this._lru.size >= this.maxEntries) {
      const oldestKey = this._lru.keys().next().value;
      if (oldestKey !== undefined) {
        const evicted = this._lru.get(oldestKey);
        this._lru.delete(oldestKey);
        this._stats.evictions += 1;
        if (evicted && this._actorStateIndex.has(evicted.actorKey)) {
          const st = this._actorStateIndex.get(evicted.actorKey);
          st.cacheKeys.delete(oldestKey);
          if (st.cacheKeys.size === 0) {
            this._actorStateIndex.delete(evicted.actorKey);
          }
        }
      }
    }

    this._lru.set(cacheKey, record);
    let actorIdx = this._actorStateIndex.get(actorKey);
    if (!actorIdx) {
      actorIdx = { appearanceDigest, cacheKeys: new Set() };
      this._actorStateIndex.set(actorKey, actorIdx);
    }
    actorIdx.appearanceDigest = appearanceDigest;
    actorIdx.cacheKeys.add(cacheKey);

    return {
      ...record,
      fromCache: false,
    };
  }

  /**
   * Surgically invalidates cached portrait entries for a single actor without touching other actors.
   */
  invalidateActor(actorIdOrDescriptor) {
    const actorKey =
      typeof actorIdOrDescriptor === 'string'
        ? sanitizeText(actorIdOrDescriptor).toLowerCase()
        : extractActorIdentityKey(actorIdOrDescriptor);
    const st = this._actorStateIndex.get(actorKey);
    if (!st) return 0;
    let removed = 0;
    for (const key of st.cacheKeys) {
      if (this._lru.delete(key)) {
        removed += 1;
      }
    }
    this._actorStateIndex.delete(actorKey);
    if (removed > 0) {
      this._stats.invalidations += 1;
    }
    return removed;
  }

  has(cacheKey) {
    return this._lru.has(cacheKey);
  }

  hasKey(cacheKey) {
    return this._lru.has(cacheKey);
  }

  clear() {
    this._lru.clear();
    this._actorStateIndex.clear();
  }

  getStats() {
    return {
      ...this._stats,
      size: this._lru.size,
      cacheSize: this._lru.size,
      trackedActors: this._actorStateIndex.size,
      maxEntries: this.maxEntries,
    };
  }

  // Static default provider facade (lazily instantiated on first call; 0 cold-start pre-renders)
  static _defaultInstance = null;

  static getDefaultProvider() {
    if (!PortraitProvider._defaultInstance) {
      PortraitProvider._defaultInstance = new PortraitProvider();
    }
    return PortraitProvider._defaultInstance;
  }

  static get(actorDescriptor, sizeTier = 'md', options = {}) {
    return PortraitProvider.getDefaultProvider().get(actorDescriptor, sizeTier, options);
  }

  static invalidateActor(actorIdOrDescriptor) {
    if (!PortraitProvider._defaultInstance) return 0;
    return PortraitProvider._defaultInstance.invalidateActor(actorIdOrDescriptor);
  }

  static resetDefaultProvider() {
    if (PortraitProvider._defaultInstance) {
      PortraitProvider._defaultInstance.clear();
      PortraitProvider._defaultInstance._stats = {
        hits: 0,
        misses: 0,
        renders: 0,
        evictions: 0,
        invalidations: 0,
        coldStartPreRenders: 0,
      };
    }
  }

  static getStats() {
    if (!PortraitProvider._defaultInstance) {
      return {
        hits: 0,
        misses: 0,
        renders: 0,
        evictions: 0,
        invalidations: 0,
        coldStartPreRenders: 0,
        size: 0,
        cacheSize: 0,
        trackedActors: 0,
        maxEntries: 256,
      };
    }
    return PortraitProvider._defaultInstance.getStats();
  }
}

export default PortraitProvider;
