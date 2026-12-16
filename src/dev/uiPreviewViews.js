// Lightweight per-view preview registry and race-safe controller.
// Keeps the initial title screen free of DiegeticHudController, minimap, dialogue,
// glyph sprite sheet, and Three.js imports. Strictly ES2020 / Safari 14 (no TLA).
import {
  renderStandardTitleMenuHtml,
  resolveTitleMenuState,
} from '../ui/hud/TitleMenuView.js';

export const PREVIEW_VIEWS = Object.freeze([
  'title',
  'creator',
  'hud',
  'combat',
  'journal',
  'roster',
  'estate',
  'coop',
  'dialogue',
  'guild',
  'fishing',
  'cooking',
  'trade',
]);

export const PREVIEW_TITLE_CONFIG = Object.freeze({
  hasSave: true,
  enableMultiplayer: true,
  hideExitButton: true,
  rosterSummary: Object.freeze({
    characterCount: 3,
    worldCount: 2,
    activeCharacterName: '索林·铜砧',
  }),
});

export const PREVIEW_DIALOGUE_NPC = Object.freeze({
  npcId: 'dockmaster_hawke',
  nameZh: '老霍克',
  occupationId: 'harbor_dockmaster',
});

export const PREVIEW_DIALOGUE_CONTEXT = Object.freeze({
  hourOfDay: 14,
  weather: 'clear',
});

const DELEGATED_TITLE_ACTIONS = new Set([
  'new_game',
  'load_save',
  'open_settings',
  'multiplayer',
]);

const HUD_ONLY_VIEWS = new Set([
  'creator',
  'coop',
  'guild',
  'cooking',
  'fishing',
  'trade',
]);

const WAVE8_VIEWS = new Set([
  'journal',
  'roster',
  'estate',
]);

const PREVIEW_VIEW_SET = new Set(PREVIEW_VIEWS);
const DEFAULT_VIEW_LOADER_KEYS = new Map();
for (let i = 0; i < PREVIEW_VIEWS.length; i += 1) {
  const viewId = PREVIEW_VIEWS[i];
  if (viewId === 'title') {
    DEFAULT_VIEW_LOADER_KEYS.set(viewId, Object.freeze([]));
  } else if (viewId === 'dialogue') {
    DEFAULT_VIEW_LOADER_KEYS.set(viewId, Object.freeze(['dialogue']));
  } else if (viewId === 'hud' || viewId === 'combat') {
    DEFAULT_VIEW_LOADER_KEYS.set(viewId, Object.freeze(['glyphs', 'hud', 'minimap', 'realmPolicy']));
  } else if (HUD_ONLY_VIEWS.has(viewId)) {
    DEFAULT_VIEW_LOADER_KEYS.set(viewId, Object.freeze(['glyphs', 'hud']));
  } else if (WAVE8_VIEWS.has(viewId)) {
    DEFAULT_VIEW_LOADER_KEYS.set(
      viewId,
      Object.freeze(['glyphs', 'hud', 'realmPolicy', 'discoveryJournal', 'hiddenLuck'])
    );
  }
}

const hasOwn = Object.prototype.hasOwnProperty;

function safeCall(fn) {
  if (typeof fn !== 'function') return;
  try {
    fn();
  } catch (_err) {
    // Cleanup continues across remaining resources.
  }
}

function safeDispose(instance) {
  if (!instance || typeof instance !== 'object') return;
  if (typeof instance.destroy === 'function') {
    safeCall(function () { instance.destroy(); });
    return;
  }
  if (typeof instance.dispose === 'function') {
    safeCall(function () { instance.dispose(); });
  }
}

function removeNode(node) {
  if (!node) return;
  if (typeof node.remove === 'function') {
    safeCall(function () { node.remove(); });
  } else if (node.parentNode && typeof node.parentNode.removeChild === 'function') {
    safeCall(function () { node.parentNode.removeChild(node); });
  }
}

function removeUiLayer(root) {
  if (!root || typeof root.querySelector !== 'function') return;
  removeNode(root.querySelector('#crpg-ui-layer'));
}

export function composeSampleWave8ViewData(deps) {
  const resolveZoneRealmPolicy = deps.resolveZoneRealmPolicy;
  const buildPersonalTravelJournalView = deps.buildPersonalTravelJournalView;
  const getPublicFortuneView = deps.getPublicFortuneView;

  const worlds = [
    {
      worldId: 'world_std01_chronicle',
      worldName: '官方精选大陆（第一纪元）',
      worldMode: 'official_standard',
      presetId: 'standard_01',
      worldSeed: 'CINDER-STD-01-CHRONICLE',
    },
    {
      worldId: 'world_free_birch_9a3f',
      worldName: '翠环白桦自由星海',
      worldMode: 'free_random',
      presetId: null,
      worldSeed: 'BIRCH-FREE-9A3F',
    },
  ];

  const emberBladeProvenance = {
    instanceId: 'inst_cinder_blade_01',
    rewardDefinitionId: 'relic_ember_oath_blade',
    itemNameZh: '烬誓古剑',
    originWorldId: 'world_std01_chronicle',
    originWorldName: '官方精选大陆',
    originSeedDigest: 'STD1',
    acquiredGameDay: 27,
    acquiredAt: '2026-12-14T08:15:00Z',
    originalOwnerPassportId: 'pass_thorin_01',
    originalOwnerName: '索林·铜砧',
    provenanceClass: 'world_unique',
    itemQuality: 'mythic',
    encounterTier: 'T4',
    acquisitionContextZh: '灰帆深井第30层守卫战后亲手锻成',
    issuerSignature: 'sig_std1_ember_oath',
    transferHistory: [],
  };

  const shuttleProvenance = {
    instanceId: 'inst_birch_shuttle_02',
    rewardDefinitionId: 'relic_old_tailor_shuttle',
    itemNameZh: '古黄杨织梭',
    originWorldId: 'world_free_birch_9a3f',
    originWorldName: '翠环白桦自由星海',
    originSeedDigest: '9A3F',
    acquiredGameDay: 31,
    acquiredAt: '2026-12-14T09:00:00Z',
    originalOwnerPassportId: 'pass_elira_02',
    originalOwnerName: '艾琳·银叶',
    provenanceClass: 'world_unique',
    itemQuality: 'legendary',
    encounterTier: 'T3',
    acquisitionContextZh: '白桦裁缝老铺暗格奇遇赠礼',
    issuerSignature: 'sig_9a3f_tailor_shuttle',
    transferHistory: [{ fromName: '艾琳·银叶', toName: '索林·铜砧', transferredAt: '2026-12-14T09:05:00Z' }],
  };

  const passports = [
    {
      passportId: 'pass_thorin_01',
      identity: {
        name: '索林·铜砧',
        raceId: 'dwarf',
        raceNameZh: '盾矮人',
        classId: 'fighter',
        classNameZh: '战士',
      },
      progression: { level: 8 },
      lifeProfessions: { smithing: { level: 4 }, brewing: { level: 3 } },
      homeWorldId: 'world_std01_chronicle',
      currentWorldId: 'world_std01_chronicle',
      travelState: 'at_home',
      claimBox: [
        {
          claimEntryId: 'claim_01',
          status: 'pending',
          reason: 'bag_full',
          rewardNameZh: '霜纹古锻锤',
          itemInstance: {
            instanceId: 'inst_frost_hammer_03',
            name: '霜纹古锻锤',
            nameZh: '霜纹古锻锤',
            rarityTier: 'T3',
          },
        },
      ],
      possessions: {
        inventory: [
          {
            instanceId: 'inst_cinder_blade_01',
            name: '烬誓古剑',
            nameZh: '烬誓古剑',
            category: 'weapon',
            rarityTier: 'T4',
            provenance: emberBladeProvenance,
          },
          {
            instanceId: 'inst_birch_shuttle_02',
            name: '古黄杨织梭',
            nameZh: '古黄杨织梭',
            category: 'life_masterwork',
            rarityTier: 'T3',
            provenance: shuttleProvenance,
          },
        ],
        packedBlueprints: [
          {
            blueprintId: 'bp_harbor_bakery_01',
            nameZh: '灰帆石窑麦香工坊',
            plotWidthM: 16,
            plotDepthM: 14,
            tier: 2,
          },
        ],
      },
      ownedPlotRefs: [{ plotId: 'plot_freeport_01', nameZh: '海角橡木庄园', tier: 2 }],
    },
    {
      passportId: 'pass_elira_02',
      identity: {
        name: '艾琳·银叶',
        raceId: 'elf',
        raceNameZh: '林地精灵',
        classId: 'ranger',
        classNameZh: '游侠',
      },
      progression: { level: 6 },
      lifeProfessions: { herbalism: { level: 4 }, tailoring: { level: 3 } },
      homeWorldId: 'world_free_birch_9a3f',
      currentWorldId: 'world_std01_chronicle',
      travelState: 'visiting_other_world',
      claimBox: [],
      possessions: { inventory: [], packedBlueprints: [] },
      ownedPlotRefs: [],
    },
    {
      passportId: 'pass_kael_03',
      identity: {
        name: '凯尔·悬渡',
        raceId: 'human',
        raceNameZh: '海湾人类',
        classId: 'bard',
        classNameZh: '诗人',
      },
      progression: { level: 5 },
      lifeProfessions: { fishing: { level: 3 }, cooking: { level: 4 } },
      homeWorldId: 'world_std01_chronicle',
      currentWorldId: 'world_std01_chronicle',
      travelState: 'at_home',
      claimBox: [],
      possessions: { inventory: [], packedBlueprints: [] },
      ownedPlotRefs: [],
    },
  ];

  const rawEntries = [
    {
      entryId: 'disc_mill_dispute',
      category: 'encounter',
      titleZh: '灰帆灯塔夜雾潮钟',
      summaryZh: '在云泊栈桥协助老司索校准雾钟，获知外海暗礁古航道海图。',
      noteZh: '在云泊栈桥协助老司索校准雾钟，获知外海暗礁古航道海图。',
      worldId: 'world_std01_chronicle',
      worldLabelZh: '官方精选大陆',
      firstWitnessedAt: '2026-12-14T08:40:00Z',
      witnessPassportId: 'pass_thorin_01',
    },
    {
      entryId: 'disc_tailor_shuttle',
      category: 'artisan',
      titleZh: '御工街老裁缝无损裁绒法',
      summaryZh: '以传世铜剪顺织纹斜裁，珍稀云锦损耗率降至零。',
      noteZh: '以传世铜剪顺织纹斜裁，珍稀云锦损耗率降至零。',
      worldId: 'world_free_birch_9a3f',
      worldLabelZh: '翠环白桦自由星海',
      firstWitnessedAt: '2026-12-14T09:10:00Z',
      witnessPassportId: 'pass_thorin_01',
    },
    {
      entryId: 'disc_saltpan_tracks',
      category: 'ecology',
      titleZh: '盐滩潮汐巨螯蟹迁徙痕',
      summaryZh: '满月退潮时在礁湾北侧拾得完整的蓝晶甲壳蜕皮。',
      noteZh: '满月退潮时在礁湾北侧拾得完整的蓝晶甲壳蜕皮。',
      worldId: 'world_std01_chronicle',
      worldLabelZh: '官方精选大陆',
      firstWitnessedAt: '2026-12-14T09:20:00Z',
      witnessPassportId: 'pass_thorin_01',
    },
  ];

  const worldNameById = {};
  for (let i = 0; i < worlds.length; i += 1) {
    worldNameById[worlds[i].worldId] = worlds[i].worldName;
  }

  const entriesById = {};
  for (let i = 0; i < rawEntries.length; i += 1) {
    entriesById[rawEntries[i].entryId] = rawEntries[i];
  }

  const personalTravelJournal = buildPersonalTravelJournalView(rawEntries, {
    worldNameById: worldNameById,
  });

  const activeRealmPolicy = resolveZoneRealmPolicy({
    hubId: 'hub_grand_freeport',
    topologyLayer: 'L0_fixed_core',
    networkOnline: true,
  });

  const publicFortuneView = getPublicFortuneView(
    { baseLuck: 0.72, karmaEcho: 0.18, pityCounters: { T3: 2, T4: 1 } },
    { sourceTone: 'fortune_teller' }
  );

  return {
    profileId: 'prof_local_preview',
    profile: {
      profileId: 'prof_local_preview',
      displayName: '灰帆远行者名册',
      activePassportId: 'pass_thorin_01',
      passportIds: passports.map(function (p) { return p.passportId; }),
      worldIds: worlds.map(function (w) { return w.worldId; }),
    },
    activePassportId: 'pass_thorin_01',
    activePassport: passports[0],
    passport: passports[0],
    passports: passports,
    worlds: worlds,
    activeWorldId: 'world_std01_chronicle',
    activeWorldMode: 'official_standard',
    activeRealmPolicy: activeRealmPolicy,
    heirloomStash: {
      stashId: 'stash_account_shared',
      capacity: 64,
      items: [
        { instanceId: 'inst_heir_01', nameZh: '银月星灯徽章', rarityTier: 'T3', category: 'relic' },
        { instanceId: 'inst_heir_02', nameZh: '赤铜秘酿橡木桶', rarityTier: 'T2', category: 'life_masterwork' },
        { instanceId: 'inst_heir_03', nameZh: '海湾丝绒礼披', rarityTier: 'T3', category: 'garment' },
      ],
      revision: 3,
    },
    selectedCarryMode: 'level_sync',
    discoveryCodex: {
      entriesById: entriesById,
    },
    personalTravelJournal: personalTravelJournal,
    claimBox: passports[0].claimBox,
    publicFortuneView: publicFortuneView,
    omenSourceTone: 'fortune_teller',
    inspectedInstanceId: 'inst_cinder_blade_01',
    inspectedProvenance: emberBladeProvenance,
    estateTier: 2,
    ownedPlots: passports[0].ownedPlotRefs,
    packedBlueprints: passports[0].possessions.packedBlueprints,
    visitorPermissions: {
      visit: true,
      interact: true,
      harvest: false,
      build: false,
      manage: false,
    },
    allowOfflineSnapshotVisit: true,
    friendEstates: [
      {
        plotId: 'plot_friend_birch',
        ownerNameZh: '林溪·白桦',
        estateNameZh: '银月茶亭别苑',
        online: true,
        tier: 3,
      },
    ],
  };
}

export function renderHudView(hud, combat, wild, deps) {
  const resolveZoneRealmPolicy = deps.resolveZoneRealmPolicy;
  const LiveWorldMinimapWidget = deps.LiveWorldMinimapWidget;

  const sampleParty = [
    {
      id: 'p1',
      name: '索林·铜砧',
      raceId: 'dwarf',
      classId: 'fighter',
      className: '战士',
      level: 8,
      hp: 62,
      maxHp: 74,
      ac: 18,
      actionLeft: 1,
      bonusLeft: 1,
      moveLeft: 9,
      maxMove: 9,
      abilities: [
        { id: 'melee_strike', name: '重锤挥击', icon: 'weapon.greatsword', cost: 'action', range: 2 },
        { id: 'shield_bash', name: '盾击震退', icon: 'armor.shield', cost: 'bonus', range: 2 },
        { id: 'second_wind', name: '回气稳心', icon: 'spell.heal', cost: 'bonus', range: 0 },
        { id: 'cleave_arc', name: '横扫裂甲', icon: 'combat.slash', cost: 'action', range: 2.5 },
        { id: 'campfire_rest', name: '扎营休整', icon: 'craft.cooking', cost: 'free', range: 0 },
      ],
    },
    {
      id: 'p2',
      name: '艾琳·银叶',
      raceId: 'elf',
      classId: 'ranger',
      className: '游侠',
      level: 6,
      hp: 46,
      maxHp: 46,
      ac: 15,
      abilities: [],
    },
    {
      id: 'p3',
      name: '凯尔·悬渡',
      raceId: 'human',
      classId: 'bard',
      className: '诗人',
      level: 5,
      hp: 38,
      maxHp: 42,
      ac: 14,
      abilities: [],
    },
  ];

  hud.renderPartyRail(sampleParty, 'p1', 'p1');
  const battle = combat ? { active: true, currentActorId: 'p1', round: 2, order: sampleParty } : null;
  hud.renderActionDeck(sampleParty[0], battle);
  const place = wild ? '白桦林·盐风小径' : '灰帆自由港·钟楼大道';
  hud.updateCompassYaw(0.42, place);
  hud.updateSeasonWeatherBadge({
    seasonId: 'spring',
    seasonNameZh: '初春',
    weatherNameZh: '晴朗微风',
    phaseZh: '晨间',
    clockText: '09:20',
  });
  hud.updateRealmBadge(resolveZoneRealmPolicy(wild
    ? { topologyLayer: 'L1', networkOnline: false }
    : { hubId: 'hub_grand_freeport', topologyLayer: 'L0_fixed_core', networkOnline: true }));
  hud.updateRegionalEcologyBriefing({ regionNameZh: place, folded: true });
  return new LiveWorldMinimapWidget({
    parent: hud.els.uiLayer,
    initialState: { playerPos: { x: 124, z: 713 }, cameraYaw: 0.42, seed: 'CINDER-PREVIEW' },
  });
}

export function buildPreviewTitleConfig(navigate, getHud) {
  return {
    hasSave: PREVIEW_TITLE_CONFIG.hasSave,
    enableMultiplayer: PREVIEW_TITLE_CONFIG.enableMultiplayer,
    hideExitButton: PREVIEW_TITLE_CONFIG.hideExitButton,
    rosterSummary: {
      characterCount: PREVIEW_TITLE_CONFIG.rosterSummary.characterCount,
      worldCount: PREVIEW_TITLE_CONFIG.rosterSummary.worldCount,
      activeCharacterName: PREVIEW_TITLE_CONFIG.rosterSummary.activeCharacterName,
    },
    onContinueGame: function () { navigate('hud'); },
    onCreateCharacter: function () { navigate('hud'); },
    onOpenMultiplayerCoop: function () {
      const hud = typeof getHud === 'function' ? getHud() : null;
      if (hud && hud.v11Panels) {
        hud.v11Panels.openMultiplayerCoopLobbyModal({ connectionState: 'DISCONNECTED' });
      }
    },
  };
}

export function createDefaultPreviewLoaders() {
  return {
    glyphs: function () { return import('../ui/glyphs/index.js'); },
    hud: function () { return import('../ui/DiegeticHudController.js'); },
    minimap: function () { return import('../ui/CartographicAtlasAndPortraits.js'); },
    dialogue: function () { return import('../ui/InteractiveDialogueModalUI.js'); },
    realmPolicy: function () { return import('../core/RealmVisibilityPolicy.js'); },
    discoveryJournal: function () { return import('../core/DiscoveryJournalRules.js'); },
    hiddenLuck: function () { return import('../core/HiddenLuckService.js'); },
  };
}

export function syncPreviewSwitcher(nav, view, params) {
  if (!nav) return;
  nav.hidden = Boolean(params && params.get('chrome') === '0');
  const activeView = PREVIEW_VIEW_SET.has(view) ? view : null;
  const links = typeof nav.querySelectorAll === 'function' ? nav.querySelectorAll('a[data-view]') : [];
  for (let i = 0; i < links.length; i += 1) {
    const link = links[i];
    const linkView = link.dataset ? link.dataset.view : (link.getAttribute && link.getAttribute('data-view'));
    if (activeView && linkView === activeView) {
      if (typeof link.setAttribute === 'function') link.setAttribute('aria-current', 'page');
    } else if (typeof link.removeAttribute === 'function') {
      link.removeAttribute('aria-current');
    }
  }
}

export function getViewLoaderKeys(view) {
  if (!PREVIEW_VIEW_SET.has(view)) return [];
  const keys = DEFAULT_VIEW_LOADER_KEYS.get(view);
  return keys ? keys.slice() : [];
}

function invokeTitleHudAction(hud, action, navigate) {
  if (action === 'new_game') {
    hud.openCharacterCreationWizard({
      step: 1,
      onConfirm: function () { navigate('hud'); },
    });
    return;
  }
  if (action === 'load_save') {
    hud.openCodex('saves');
    return;
  }
  if (action === 'open_settings') {
    hud.openSettingsPopover({ allowOnTitle: true });
    return;
  }
  if (action === 'multiplayer') {
    hud.v11Panels.openMultiplayerCoopLobbyModal({ connectionState: 'DISCONNECTED' });
  }
}

function createNavigationFn(win, params, override) {
  if (typeof override === 'function') {
    return function (next) { override(next, params); };
  }
  return function (next) {
    const nextParams = new URLSearchParams(params ? params.toString() : '');
    nextParams.set('view', next);
    if (win && win.location) {
      win.location.search = nextParams.toString();
    }
  };
}

export function createPreviewController(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const root = opts.root || null;
  const doc = opts.doc || (root && root.ownerDocument) || (typeof document !== 'undefined' ? document : null);
  const win = opts.win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
  const onError = typeof opts.onError === 'function' ? opts.onError : null;
  const onReadyChange = typeof opts.onReadyChange === 'function' ? opts.onReadyChange : null;

  const defaults = createDefaultPreviewLoaders();
  const loaders = Object.assign({}, defaults, opts.loaders || {});
  const promiseCache = Object.create(null);

  let disposed = false;
  let mountToken = 0;
  let actionToken = 0;
  let ownsReady = false;
  let active = null;
  let currentView = null;
  let currentNavigate = createNavigationFn(win, null, opts.navigate);
  let lastActionPromise = null;

  function loadModule(key) {
    if (hasOwn.call(promiseCache, key)) {
      return promiseCache[key];
    }
    const loader = loaders[key];
    if (typeof loader !== 'function') {
      return Promise.reject(new Error('Missing preview loader: ' + key));
    }
    let pending;
    try {
      pending = Promise.resolve(loader());
    } catch (err) {
      return Promise.reject(err);
    }
    const tracked = pending.then(
      function (mod) { return mod; },
      function (err) {
        if (promiseCache[key] === tracked) {
          delete promiseCache[key];
        }
        throw err;
      }
    );
    promiseCache[key] = tracked;
    return tracked;
  }

  function clearReady() {
    if (!ownsReady) return;
    ownsReady = false;
    if (win) {
      try {
        delete win.__UI_PREVIEW_READY__;
      } catch (_err) {
        win.__UI_PREVIEW_READY__ = undefined;
      }
    }
    if (onReadyChange) safeCall(function () { onReadyChange(null); });
  }

  function markReady(view) {
    if (win) {
      win.__UI_PREVIEW_READY__ = view;
      ownsReady = true;
    } else {
      ownsReady = true;
    }
    if (onReadyChange) safeCall(function () { onReadyChange(view); });
  }

  function reportError(err, detail) {
    if (onError) {
      safeCall(function () { onError(err, detail); });
    }
  }

  function unmountActive() {
    if (!active) return;
    const prev = active;
    active = null;
    safeCall(prev.dispose);
  }

  function ensureLayer(className) {
    let uiLayer = typeof root.querySelector === 'function' ? root.querySelector('#crpg-ui-layer') : null;
    if (!uiLayer) {
      uiLayer = doc.createElement('div');
      uiLayer.id = 'crpg-ui-layer';
      root.appendChild(uiLayer);
    }
    uiLayer.className = className;
    return uiLayer;
  }

  function mountLightweightTitle(token, navigate) {
    const uiLayer = ensureLayer('mode-title');
    uiLayer.innerHTML = '';
    const titleScreen = doc.createElement('section');
    titleScreen.className = 'crpg-title-screen';
    titleScreen.setAttribute('data-hook', 'titleScreen');
    titleScreen.setAttribute('aria-label', '烬冠之门主标题界面');
    const titleConfig = buildPreviewTitleConfig(navigate, function () { return null; });
    const menuState = resolveTitleMenuState(titleConfig);
    titleScreen.innerHTML = renderStandardTitleMenuHtml(titleConfig);
    uiLayer.appendChild(titleScreen);

    const bindings = [];
    const buttons = typeof titleScreen.querySelectorAll === 'function'
      ? titleScreen.querySelectorAll('[data-title-action]')
      : [];

    function detachListeners() {
      for (let i = 0; i < bindings.length; i += 1) {
        const pair = bindings[i];
        if (typeof pair.btn.removeEventListener === 'function') {
          pair.btn.removeEventListener('click', pair.fn);
        }
      }
      bindings.length = 0;
    }

    for (let i = 0; i < buttons.length; i += 1) {
      const btn = buttons[i];
      const fn = function () {
        if (disposed || mountToken !== token) return;
        const action = typeof btn.getAttribute === 'function'
          ? btn.getAttribute('data-title-action')
          : null;
        if (!action) return;
        if (action === 'continue_game') {
          if (menuState.continueEnabled) navigate('hud');
          return;
        }
        if (DELEGATED_TITLE_ACTIONS.has(action)) {
          lastActionPromise = triggerTitleAction(action);
        }
      };
      if (typeof btn.addEventListener === 'function') {
        btn.addEventListener('click', fn);
        bindings.push({ btn: btn, fn: fn });
      }
    }

    return {
      view: 'title',
      kind: 'light_title',
      hud: null,
      uiLayer: uiLayer,
      detachListeners: detachListeners,
      dispose: function () {
        detachListeners();
        removeNode(uiLayer);
      },
    };
  }

  function triggerTitleAction(action) {
    if (disposed) {
      return Promise.resolve({ ok: false, reason: 'disposed', action: action });
    }
    if (currentView !== 'title' || !active) {
      return Promise.resolve({ ok: false, reason: 'not_on_title', action: action });
    }
    if (action === 'continue_game') {
      currentNavigate('hud');
      return Promise.resolve({ ok: true, action: action, promoted: false });
    }
    if (!DELEGATED_TITLE_ACTIONS.has(action)) {
      return Promise.resolve({ ok: false, reason: 'unknown_title_action', action: action });
    }
    if (active.kind === 'hud' && active.hud) {
      try {
        invokeTitleHudAction(active.hud, action, currentNavigate);
        return Promise.resolve({ ok: true, action: action, promoted: false });
      } catch (err) {
        reportError(err, { view: 'title', action: action });
        return Promise.resolve({ ok: false, reason: 'action_failed', action: action, error: err });
      }
    }

    const myMountToken = mountToken;
    actionToken += 1;
    const myActionToken = actionToken;
    const layer = active.uiLayer;
    if (layer && typeof layer.setAttribute === 'function') {
      layer.setAttribute('data-preview-loading-action', action);
    }

    return Promise.all([loadModule('glyphs'), loadModule('hud')]).then(
      function (mods) {
        if (disposed || mountToken !== myMountToken || actionToken !== myActionToken) {
          return { ok: false, reason: 'stale_action', action: action };
        }
        const glyphsMod = mods[0];
        const hudMod = mods[1];
        const lightHandle = active;
        let hud = null;
        try {
          if (glyphsMod && typeof glyphsMod.mountGlyphSpriteSheet === 'function') {
            glyphsMod.mountGlyphSpriteSheet(doc);
          }
          const DiegeticHudController = hudMod.DiegeticHudController;
          hud = new DiegeticHudController({
            rootEl: root,
            titleConfig: buildPreviewTitleConfig(currentNavigate, function () { return hud; }),
          });
          hud.showTitleScreen();
          invokeTitleHudAction(hud, action, currentNavigate);
        } catch (err) {
          safeDispose(hud);
          removeUiLayer(root);
          if (lightHandle && typeof lightHandle.detachListeners === 'function') {
            safeCall(lightHandle.detachListeners);
          }
          if (!disposed && mountToken === myMountToken) {
            try {
              active = mountLightweightTitle(myMountToken, currentNavigate);
              markReady('title');
            } catch (_restoreErr) {
              active = null;
              clearReady();
            }
          }
          reportError(err, { view: 'title', action: action });
          return { ok: false, reason: 'action_mount_failed', action: action, error: err };
        }

        if (lightHandle && typeof lightHandle.detachListeners === 'function') {
          safeCall(lightHandle.detachListeners);
        }
        const mountedHud = hud;
        active = {
          view: 'title',
          kind: 'hud',
          hud: mountedHud,
          dispose: function () {
            safeDispose(mountedHud);
            removeUiLayer(root);
          },
        };
        if (mountedHud.els && mountedHud.els.uiLayer && typeof mountedHud.els.uiLayer.removeAttribute === 'function') {
          mountedHud.els.uiLayer.removeAttribute('data-preview-loading-action');
        }
        markReady('title');
        return { ok: true, action: action, promoted: true, hud: mountedHud };
      },
      function (err) {
        if (
          !disposed &&
          mountToken === myMountToken &&
          actionToken === myActionToken &&
          layer &&
          typeof layer.removeAttribute === 'function'
        ) {
          layer.removeAttribute('data-preview-loading-action');
        }
        if (!disposed && mountToken === myMountToken) {
          reportError(err, { view: 'title', action: action });
        }
        return {
          ok: false,
          reason: disposed || mountToken !== myMountToken ? 'stale_action' : 'action_load_failed',
          action: action,
          error: err,
        };
      }
    );
  }

  function mountResolvedView(view, params, mods, navigate) {
    if (view === 'dialogue') {
      const uiLayer = ensureLayer('mode-dialogue');
      uiLayer.innerHTML = '';
      let dialogue = null;
      try {
        const InteractiveDialogueModalUI = mods.dialogue.InteractiveDialogueModalUI;
        dialogue = new InteractiveDialogueModalUI({ mountParent: root });
        dialogue.openDialogue(
          {
            npcId: PREVIEW_DIALOGUE_NPC.npcId,
            nameZh: PREVIEW_DIALOGUE_NPC.nameZh,
            occupationId: PREVIEW_DIALOGUE_NPC.occupationId,
          },
          {
            hourOfDay: PREVIEW_DIALOGUE_CONTEXT.hourOfDay,
            weather: PREVIEW_DIALOGUE_CONTEXT.weather,
          }
        );
      } catch (err) {
        safeDispose(dialogue);
        removeNode(uiLayer);
        throw err;
      }
      const mountedDialogue = dialogue;
      return {
        view: view,
        kind: 'dialogue',
        hud: null,
        dialogue: mountedDialogue,
        dispose: function () {
          safeDispose(mountedDialogue);
          removeNode(uiLayer);
        },
      };
    }

    let hud = null;
    let minimap = null;
    try {
      if (mods.glyphs && typeof mods.glyphs.mountGlyphSpriteSheet === 'function') {
        mods.glyphs.mountGlyphSpriteSheet(doc);
      }
      const DiegeticHudController = mods.hud.DiegeticHudController;
      hud = new DiegeticHudController({
        rootEl: root,
        titleConfig: buildPreviewTitleConfig(navigate, function () { return hud; }),
      });

      if (view === 'creator') {
        hud.showTitleScreen();
        hud.openCharacterCreationWizard({
          step: Number(params.get('step')) || 4,
          raceId: 'dwarf',
          classId: 'fighter',
          name: '索林·铜砧',
          seed: 'CINDER-7042',
          onConfirm: function () { navigate('hud'); },
        });
      } else {
        hud.hideTitleScreen();
        if (view === 'hud' || view === 'combat') {
          minimap = renderHudView(hud, view === 'combat', params.get('realm') === 'wild', {
            resolveZoneRealmPolicy: mods.realmPolicy.resolveZoneRealmPolicy,
            LiveWorldMinimapWidget: mods.minimap.LiveWorldMinimapWidget,
          });
        } else if (view === 'coop') {
          hud.v11Panels.openMultiplayerCoopLobbyModal({ connectionState: 'DISCONNECTED' });
        } else if (view === 'guild') {
          hud.openGuildBoardModal({});
        } else if (view === 'cooking') {
          hud.openCookingModal({});
        } else if (view === 'fishing') {
          hud.openFishingOverlay({});
        } else if (view === 'trade') {
          hud.openRegionalTradeModal({ onSite: true, distanceM: 1.5, partyGold: 240 });
        } else if (WAVE8_VIEWS.has(view)) {
          const tab = view === 'estate' || view === 'roster' ? view : 'codex';
          const wave8Data = composeSampleWave8ViewData({
            resolveZoneRealmPolicy: mods.realmPolicy.resolveZoneRealmPolicy,
            buildPersonalTravelJournalView: mods.discoveryJournal.buildPersonalTravelJournalView,
            getPublicFortuneView: mods.hiddenLuck.getPublicFortuneView,
          });
          hud.openWave8RosterAndCodexModal(tab, wave8Data);
        } else {
          throw new Error('Unknown preview view: ' + String(view));
        }
      }
    } catch (err) {
      safeDispose(minimap);
      safeDispose(hud);
      removeUiLayer(root);
      throw err;
    }

    const mountedHud = hud;
    const mountedMinimap = minimap;
    return {
      view: view,
      kind: 'hud',
      hud: mountedHud,
      minimap: mountedMinimap,
      dispose: function () {
        safeDispose(mountedMinimap);
        safeDispose(mountedHud);
        removeUiLayer(root);
      },
    };
  }

  function show(viewName, rawParams) {
    const view = viewName === undefined || viewName === null || viewName === ''
      ? 'title'
      : (typeof viewName === 'string' ? viewName : null);
    if (disposed) {
      return Promise.resolve({ ok: false, reason: 'disposed', view: view !== null ? view : viewName });
    }
    if (!root || !doc) {
      return Promise.resolve({ ok: false, reason: 'missing_root', view: view !== null ? view : viewName });
    }
    if (!PREVIEW_VIEW_SET.has(view)) {
      return Promise.resolve({ ok: false, reason: 'unknown_view', view: viewName });
    }

    const params = rawParams instanceof URLSearchParams
      ? new URLSearchParams(rawParams.toString())
      : new URLSearchParams();
    const navigate = createNavigationFn(win, params, opts.navigate);

    mountToken += 1;
    actionToken += 1;
    const myToken = mountToken;
    currentView = view;
    currentNavigate = navigate;

    clearReady();
    unmountActive();

    if (view === 'title') {
      try {
        active = mountLightweightTitle(myToken, navigate);
      } catch (err) {
        removeUiLayer(root);
        active = null;
        clearReady();
        reportError(err, { view: view });
        return Promise.resolve({ ok: false, reason: 'mount_failed', view: view, error: err });
      }
      if (disposed || mountToken !== myToken) {
        unmountActive();
        clearReady();
        return Promise.resolve({ ok: false, reason: disposed ? 'disposed' : 'stale_transition', view: view });
      }
      markReady('title');
      return Promise.resolve({ ok: true, view: 'title', kind: 'light_title', handle: active });
    }

    const keys = getViewLoaderKeys(view);
    const pendingList = [];
    for (let i = 0; i < keys.length; i += 1) {
      pendingList.push(loadModule(keys[i]));
    }

    return Promise.all(pendingList).then(
      function (values) {
        if (disposed) {
          return { ok: false, reason: 'disposed', view: view };
        }
        if (mountToken !== myToken) {
          return { ok: false, reason: 'stale_transition', view: view };
        }
        const mods = Object.create(null);
        for (let i = 0; i < keys.length; i += 1) {
          mods[keys[i]] = values[i];
        }
        let handle;
        try {
          handle = mountResolvedView(view, params, mods, navigate);
        } catch (err) {
          removeUiLayer(root);
          active = null;
          clearReady();
          reportError(err, { view: view });
          return { ok: false, reason: 'mount_failed', view: view, error: err };
        }
        if (disposed || mountToken !== myToken) {
          safeCall(handle.dispose);
          return { ok: false, reason: disposed ? 'disposed' : 'stale_transition', view: view };
        }
        active = handle;
        markReady(view);
        return { ok: true, view: view, kind: handle.kind, handle: handle };
      },
      function (err) {
        if (disposed) {
          return { ok: false, reason: 'disposed', view: view, error: err };
        }
        if (mountToken !== myToken) {
          return { ok: false, reason: 'stale_transition', view: view, error: err };
        }
        clearReady();
        reportError(err, { view: view });
        return { ok: false, reason: 'load_failed', view: view, error: err };
      }
    );
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    mountToken += 1;
    actionToken += 1;
    currentView = null;
    clearReady();
    unmountActive();
    removeUiLayer(root);
  }

  return {
    show: show,
    triggerTitleAction: triggerTitleAction,
    dispose: dispose,
    getState: function () {
      return {
        disposed: disposed,
        view: currentView,
        activeKind: active ? active.kind : null,
        readyView: win && ownsReady ? win.__UI_PREVIEW_READY__ : undefined,
        mountToken: mountToken,
        lastActionPromise: lastActionPromise,
      };
    },
  };
}
