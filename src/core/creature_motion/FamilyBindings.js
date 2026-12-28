/**
 * @file src/core/creature_motion/FamilyBindings.js
 * Pure-data, deeply frozen production body-binding definitions for all 8
 * locomotor archetypes and all 51 creature families (30 legacy + 21 expansion,
 * keyed by world registry card ID).
 *
 * Passed as the default input to `compileBodyBindings(familyBindings)` in
 * `FamilyVisuals` / `FamilyRuntime` (explicit caller injection takes priority).
 * Contains zero runtime imports, zero side effects, zero top-level builds, and
 * zero ID regex capability grants; every slot, chain, variant, and capability
 * remains strictly gated against the actual instantiated skeleton and host
 * authority at resolve/sample time.
 */

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) {
      deepFreeze(value[keys[i]]);
    }
    Object.freeze(value);
  }
  return value;
}

const STANDARD_AXES = deepFreeze({
  forward: [0, 0, 1],
  up: [0, 1, 0],
  right: [1, 0, 0],
});

const MUZZLE_ALIASES = deepFreeze({
  snout: 'muzzle',
  snout_tip: 'muzzle',
  muzzle_tip: 'muzzle',
  nose_tip: 'muzzle',
  mouth: 'muzzle',
  mouth_origin: 'muzzle',
  mouth_front: 'muzzle',
});

const BEAK_ALIASES = deepFreeze({
  beak: 'muzzle',
  beak_tip: 'muzzle',
  mouth: 'muzzle',
});

const BOW_SLOT = deepFreeze({
  sockets: ['bow', 'hand.L', 'grip.L', 'weapon_l', 'hand_l', 'hand.R', 'grip.R', 'weapon_r', 'hand_r'],
  requiredParentBones: ['arm_L_lower', 'arm_R_lower', 'hand_L', 'hand_R'],
  allowedClasses: ['bow'],
  side: 'both',
  vocabularyAliases: ['bow', 'hand_l', 'hand_r', 'weapon_r'],
});

const SHIELD_SLOT = deepFreeze({
  sockets: ['shield', 'shield.L', 'shield_l', 'offhand', 'hand.L', 'grip.L', 'hand_l'],
  requiredChain: 'arm_L',
  requiredParentBones: ['arm_L_lower', 'hand_L'],
  allowedClasses: ['shield'],
  side: 'L',
  vocabularyAliases: ['shield', 'shield_l', 'offhand', 'hand_l'],
});

const HORN_SLOT = deepFreeze({
  sockets: ['horn', 'hand.R', 'grip.R', 'hand.L', 'grip.L', 'weapon_r', 'hand_r', 'hand_l', 'tool'],
  requiredParentBones: ['arm_R_lower', 'arm_L_lower', 'hand_R', 'hand_L'],
  allowedClasses: ['horn'],
  side: 'both',
  vocabularyAliases: ['horn', 'hand_r', 'tool'],
});

const MOUNT_SLOT = deepFreeze({
  sockets: ['saddle.mount', 'mount.saddle', 'rider.seat'],
  requiredChain: 'torso',
  side: 'center',
});

const BRIDLE_SLOT = deepFreeze({
  sockets: ['bridle.head', 'head'],
  requiredChain: 'head',
  side: 'center',
});

const CORE_SLOT = deepFreeze({
  sockets: ['core', 'core.inclusion'],
  requiredParentBones: ['torso', 'core', 'core_0', 'body'],
  side: 'center',
});

function campBiped(familyId, { bow = false, shield = false, horn = false, weaponClasses, orientedTorso = false }) {
  const equipmentSlots = {};
  if (bow) equipmentSlots.bow = BOW_SLOT;
  if (shield) equipmentSlots.shield = SHIELD_SLOT;
  if (horn) equipmentSlots.horn = HORN_SLOT;
  const classes = horn && !weaponClasses.includes('horn') ? [...weaponClasses, 'horn'] : [...weaponClasses];
  const capabilities = { weaponClasses: classes };
  if (orientedTorso) capabilities.orientedTorso = true;
  const def = {
    id: `fam_${familyId}`,
    familyId,
    archetype: 'biped',
    priority: 10,
    capabilities,
  };
  if (Object.keys(equipmentSlots).length > 0) def.equipmentSlots = equipmentSlots;
  return def;
}

function familyDef(familyId, archetype, { weaponClasses, hearing, orientedTorso, equipmentSlots, anchorAliases } = {}) {
  const capabilities = {};
  if (weaponClasses !== undefined) capabilities.weaponClasses = [...weaponClasses];
  if (hearing !== undefined) capabilities.hearing = hearing;
  if (orientedTorso !== undefined) capabilities.orientedTorso = orientedTorso;
  const def = {
    id: `fam_${familyId}`,
    familyId,
    archetype,
    priority: 10,
    capabilities,
  };
  if (equipmentSlots) def.equipmentSlots = equipmentSlots;
  if (anchorAliases) def.anchorAliases = anchorAliases;
  return def;
}

const ARCHETYPE_BASELINES = [
  {
    id: 'arch_biped',
    archetype: 'biped',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: MUZZLE_ALIASES,
    equipmentSlots: {
      main_hand: {
        sockets: ['hand.R', 'grip.R', 'weapon_r', 'hand_r'],
        requiredChain: 'arm_R',
        side: 'R',
        vocabularyAliases: ['hand_r', 'weapon_r'],
      },
      off_hand: {
        sockets: ['hand.L', 'grip.L', 'weapon_l', 'hand_l'],
        requiredChain: 'arm_L',
        side: 'L',
        vocabularyAliases: ['hand_l', 'weapon_l'],
      },
      back: {
        sockets: ['back.high', 'back.pack', 'back', 'back.low'],
        side: 'center',
      },
      head: {
        sockets: ['head', 'head.crown'],
        requiredChain: 'head',
        side: 'center',
      },
      belt: {
        sockets: ['torso.belt', 'belt.L', 'belt.R'],
        side: 'center',
      },
    },
    capabilities: {
      implementations: ['base', 'social', 'habit', 'equipment', 'hand_action', 'posture_cycle'],
    },
  },
  {
    id: 'arch_quadruped',
    archetype: 'quadruped',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: MUZZLE_ALIASES,
    equipmentSlots: {
      head: {
        sockets: ['head', 'head.crown'],
        requiredChain: 'head',
        side: 'center',
      },
      collar: {
        sockets: ['neck.collar'],
        requiredChain: 'neck',
        side: 'center',
      },
      back: {
        sockets: ['back.high', 'back.pack', 'back.ribbon', 'back'],
        side: 'center',
      },
    },
    capabilities: {
      implementations: ['base', 'social', 'habit', 'hearing', 'fitted_motion'],
    },
  },
  {
    id: 'arch_avian_winged',
    archetype: 'avian_winged',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: BEAK_ALIASES,
    capabilities: {
      implementations: ['base', 'social', 'habit', 'driver_idle'],
    },
  },
  {
    id: 'arch_aquatic',
    archetype: 'aquatic',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: { snout: 'muzzle', mouth: 'muzzle' },
    capabilities: {
      implementations: ['base', 'social', 'habit'],
      orientedTorso: true,
    },
  },
  {
    id: 'arch_crustacean_arachnid',
    archetype: 'crustacean_arachnid',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: { mouth: 'muzzle', mouth_front: 'muzzle' },
    capabilities: {
      implementations: ['base', 'social', 'habit'],
      orientedTorso: true,
    },
  },
  {
    id: 'arch_serpentine',
    archetype: 'serpentine',
    priority: 0,
    axes: STANDARD_AXES,
    anchorAliases: { snout: 'muzzle', mouth: 'muzzle', mouth_front: 'muzzle', spore_mouth: 'muzzle' },
    capabilities: {
      implementations: ['base', 'social', 'habit'],
      orientedTorso: true,
    },
  },
  {
    id: 'arch_floating_ethereal',
    archetype: 'floating_ethereal',
    priority: 0,
    axes: STANDARD_AXES,
    equipmentSlots: { core: CORE_SLOT },
    capabilities: {
      implementations: ['base', 'social', 'habit'],
      orientedTorso: true,
    },
  },
  {
    id: 'arch_colossal_boss',
    archetype: 'colossal_boss',
    priority: 0,
    axes: STANDARD_AXES,
    capabilities: {
      implementations: ['base', 'social', 'habit'],
    },
  },
];

// Legacy 30 families (7 camp, 13 wild, 10 domestic).
const LEGACY_FAMILIES = [
  campBiped('goblin', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  campBiped('skeleton', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  campBiped('lizardfolk', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff', 'tail', 'bite'],
  }),
  campBiped('orc', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'staff'],
  }),
  campBiped('kobold', {
    bow: true,
    shield: false,
    horn: true,
    weaponClasses: ['bite', 'dagger', 'spear', 'bow'],
  }),
  campBiped('zombie', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['bite'],
    orientedTorso: true,
  }),
  campBiped('ogre', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed'],
  }),

  familyDef('wolf', 'quadruped', { weaponClasses: ['bite'] }),
  familyDef('bear', 'quadruped', { weaponClasses: ['claw', 'bite'] }),
  familyDef('wild_boar', 'quadruped', { weaponClasses: ['unarmed'] }),
  familyDef('deer', 'quadruped', { weaponClasses: [], hearing: 'deer' }),
  familyDef('hare', 'quadruped', { weaponClasses: [], hearing: 'hare' }),
  familyDef('red_fox', 'quadruped', { weaponClasses: ['bite'] }),
  familyDef('sparrow', 'avian_winged', { weaponClasses: [] }),
  familyDef('frog', 'quadruped', { weaponClasses: [], orientedTorso: true }),
  familyDef('brook_fish', 'aquatic', { weaponClasses: [], orientedTorso: true }),
  familyDef('sand_crab', 'crustacean_arachnid', { weaponClasses: [], orientedTorso: true }),
  familyDef('slime', 'floating_ethereal', {
    weaponClasses: ['unarmed'],
    orientedTorso: true,
    equipmentSlots: { core: CORE_SLOT },
  }),
  familyDef('cave_spider', 'crustacean_arachnid', { weaponClasses: ['bite'], orientedTorso: true }),
  familyDef('giant_bat', 'avian_winged', { weaponClasses: ['bite'] }),

  familyDef('hound', 'quadruped', { weaponClasses: [], hearing: 'hound' }),
  familyDef('cat', 'quadruped', { weaponClasses: [], hearing: 'cat' }),
  familyDef('horse', 'quadruped', {
    weaponClasses: [],
    equipmentSlots: {
      mount: MOUNT_SLOT,
      bridle: BRIDLE_SLOT,
      back: { sockets: ['back.pack', 'back.high', 'saddlebag.L', 'saddlebag.R'], side: 'center' },
    },
  }),
  familyDef('donkey', 'quadruped', {
    weaponClasses: [],
    equipmentSlots: {
      mount: MOUNT_SLOT,
      bridle: BRIDLE_SLOT,
      back: { sockets: ['back.pack', 'back.high', 'saddlebag.L', 'saddlebag.R'], side: 'center' },
    },
  }),
  familyDef('cattle', 'quadruped', {
    weaponClasses: [],
    equipmentSlots: {
      mount: { sockets: ['yoke', 'saddle.mount', 'mount.saddle', 'back.high'], requiredChain: 'torso', side: 'center' },
      bridle: BRIDLE_SLOT,
    },
  }),
  familyDef('sheep', 'quadruped', { weaponClasses: [] }),
  familyDef('goat', 'quadruped', { weaponClasses: [] }),
  familyDef('pig', 'quadruped', { weaponClasses: [] }),
  familyDef('chicken', 'avian_winged', { weaponClasses: [] }),
  familyDef('duck', 'avian_winged', {
    weaponClasses: [],
    anchorAliases: { bill: 'muzzle', beak: 'muzzle', beak_tip: 'muzzle' },
  }),
];

// Expansion 21 families (5 camp, 16 wild).
// Note: dragonkin never infers wings from horns; griffin wings are verified
// strictly from instantiated wing_L/wing_R bones; harpy and man_eating_plant
// never bind handheld slots onto wing/vine/foot bones.
const EXPANSION_FAMILIES = [
  campBiped('antfolk', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed', 'bite', 'spear', 'dagger'],
  }),
  campBiped('bandit', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  campBiped('boarfolk', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  familyDef('crow', 'avian_winged', { weaponClasses: ['bite'] }),
  campBiped('dragonkin', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  campBiped('dryad', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed', 'staff'],
  }),
  familyDef('fire_elemental', 'floating_ethereal', {
    weaponClasses: ['unarmed'],
    orientedTorso: true,
    equipmentSlots: { core: CORE_SLOT },
  }),
  familyDef('ghost', 'floating_ethereal', {
    weaponClasses: ['unarmed'],
    orientedTorso: true,
    equipmentSlots: { core: CORE_SLOT },
  }),
  campBiped('ghoul', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed', 'claw', 'bite'],
  }),
  familyDef('giant_rat', 'quadruped', { weaponClasses: ['bite'] }),
  campBiped('goatman', {
    bow: true,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  }),
  familyDef('griffin', 'quadruped', {
    weaponClasses: ['claw', 'bite'],
    equipmentSlots: { mount: MOUNT_SLOT },
  }),
  familyDef('harpy', 'avian_winged', { weaponClasses: ['claw'] }),
  familyDef('ice_elemental', 'floating_ethereal', {
    weaponClasses: ['unarmed'],
    orientedTorso: true,
    equipmentSlots: { core: CORE_SLOT },
  }),
  familyDef('man_eating_plant', 'serpentine', { weaponClasses: ['bite'], orientedTorso: true }),
  familyDef('snow_leopard', 'quadruped', { weaponClasses: ['claw', 'bite'] }),
  campBiped('treant', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed'],
  }),
  campBiped('troll', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed', 'claw'],
  }),
  campBiped('vampire', {
    bow: false,
    shield: true,
    horn: true,
    weaponClasses: ['unarmed', 'shield', 'sword', 'dagger', 'bite'],
  }),
  campBiped('werewolf', {
    bow: false,
    shield: false,
    horn: false,
    weaponClasses: ['unarmed', 'claw', 'bite'],
  }),
  familyDef('wind_sprite', 'floating_ethereal', {
    weaponClasses: ['unarmed'],
    orientedTorso: true,
    equipmentSlots: { core: CORE_SLOT },
  }),
];

/**
 * Frozen pure-data array of production body-binding definitions consumed by
 * `compileBodyBindings(familyBindings)` (8 archetypes + 51 families).
 *
 * @type {ReadonlyArray<Readonly<object>>}
 */
export const familyBindings = deepFreeze([
  ...ARCHETYPE_BASELINES,
  ...LEGACY_FAMILIES,
  ...EXPANSION_FAMILIES,
]);
