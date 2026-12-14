/**
 * src/dev/uiPreviewApp.js
 * Lightweight 0-3D-world standalone showcase for verifying L9/L10 CRPG tactile UI screens.
 */
import '../ui/SvgIconsAndTheme.css';
import { applyRootDesignTokens } from '../ui/design/index.js';
import { mountGlyphSpriteSheet } from '../ui/glyphs/index.js';
import {
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
} from '../ui/hud/TitleMenuView.js';
import {
  renderCreatorWizardHtml,
  getCreatorWizardStylesCss,
} from '../ui/hud/CreatorWizardView.js';
import {
  injectWave8PanelsStyles,
  renderWave8RosterCodexEstateModalHtml,
} from '../ui/panels/index.js';
import { DiegeticHudController } from '../ui/DiegeticHudController.js';
import { renderMultiplayerCoopLobbyModal } from '../ui/V11ExpansionPanelsUI.js';
import { resolveZoneRealmPolicy } from '../core/RealmVisibilityPolicy.js';
import { buildPersonalTravelJournalView } from '../core/DiscoveryJournalRules.js';
import { getPublicFortuneView } from '../core/HiddenLuckService.js';

function injectStyleTag(id, css) {
  if (!css || document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}

function buildSampleWave8ViewData() {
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
      witnessPassportId: 'pass_elira_02',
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
      witnessPassportId: 'pass_kael_03',
    },
  ];

  const personalTravelJournal = buildPersonalTravelJournalView(rawEntries, {
    worldNameById: Object.fromEntries(worlds.map((w) => [w.worldId, w.worldName])),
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
      passportIds: passports.map((p) => p.passportId),
      worldIds: worlds.map((w) => w.worldId),
    },
    activePassportId: 'pass_thorin_01',
    activePassport: passports[0],
    passport: passports[0],
    passports,
    worlds,
    activeWorldId: 'world_std01_chronicle',
    activeWorldMode: 'official_standard',
    activeRealmPolicy,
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
      entriesById: Object.fromEntries(rawEntries.map((e) => [e.entryId, e])),
    },
    personalTravelJournal,
    claimBox: passports[0].claimBox,
    publicFortuneView,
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

function renderTitleView(root) {
  injectStyleTag('preview-title-css', getTitleMenuStylesCss());
  root.innerHTML = renderStandardTitleMenuHtml({
    hasSave: true,
    versionLabel: 'v1.0',
    rosterSummary: { characterCount: 3, worldCount: 2, activeCharacterName: '索林·铜砧' },
  });
}

function renderCreatorView(root) {
  injectStyleTag('preview-creator-css', getCreatorWizardStylesCss());
  root.innerHTML = renderCreatorWizardHtml({
    stepIndex: 3,
    activeDraft: {
      name: '索林·铜砧',
      raceId: 'dwarf',
      originId: 'copperanvil_smith',
      classId: 'fighter',
      homelandId: 'copperanvil_ironvein',
      birthMode: 'homeland_recommended',
      worldMode: 'free_random',
      characterSourceMode: 'create_new_character',
      difficultyMode: 'balanced',
      seed: 'CINDER-7042-GORGE',
    },
    races: [
      { id: 'human', name: '晨星人类', summary: '均衡适应' },
      { id: 'elf', name: '林地精灵', summary: '林境敏捷' },
      { id: 'dwarf', name: '铜砧盾矮人', summary: '坚毅锻造' },
    ],
    classes: [
      { id: 'fighter', name: '铁壁战士', role: '前锋守御' },
      { id: 'ranger', name: '巡林游侠', role: '远程狩猎' },
      { id: 'wizard', name: '奥术学者', role: '元素施法' },
    ],
    origins: [
      { id: 'copperanvil_smith', name: '铜砧炉匠', summary: '铁脉赤砧王都出身' },
    ],
  });
}

function renderHudView(root) {
  const hud = new DiegeticHudController({ rootEl: root });
  hud.hideTitleScreen();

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
  hud.renderActionDeck(sampleParty[0], null);
  hud.updateCompassYaw(0.42, '灰帆自由港 (124, 713)');
  hud.updateSeasonWeatherBadge({
    seasonId: 'spring',
    seasonNameZh: '初春',
    weatherNameZh: '晴朗微风',
    phaseZh: '晨间',
    clockText: '09:20',
  });
  hud.updateRealmBadge(
    resolveZoneRealmPolicy({
      hubId: 'hub_grand_freeport',
      topologyLayer: 'L0_fixed_core',
      networkOnline: true,
    })
  );

  // Set bottom-left location ribbon text if present
  const locEl = root.querySelector('[data-hook="locationBannerText"], .crpg-location-ribbon-plaque span');
  if (locEl) locEl.textContent = '灰帆自由港·钟楼大道';
}

function renderWave8TabView(root, tabId) {
  injectWave8PanelsStyles(document);
  const data = buildSampleWave8ViewData();
  const modalHtml = renderWave8RosterCodexEstateModalHtml(tabId, data);
  root.innerHTML = `<section class="v10-fullscreen-modal v20-wave8-panels-modal" role="dialog">${modalHtml}</section>`;
}

function renderCoopView(root) {
  const html = renderMultiplayerCoopLobbyModal({
    connectionState: 'CONNECTED',
    roomCode: 'FREEPORT-07',
    role: 'host',
    activeRealmScope: 'shared_hub_public',
    verifiedPeers: [
      { peerId: 'peer_elira', displayName: '艾琳·银叶', connected: true, roleZh: '巡林游侠' },
      { peerId: 'peer_kael', displayName: '凯尔·悬渡', connected: true, roleZh: '吟游诗人' },
    ],
  });
  root.innerHTML = `<section class="v10-fullscreen-modal" role="dialog">${html}</section>`;
}

function boot() {
  applyRootDesignTokens?.();
  mountGlyphSpriteSheet?.();

  const params = new URLSearchParams(window.location.search);
  const view = params.get('view') || 'journal';
  const hideChrome = params.get('chrome') === '0';

  const switcher = document.getElementById('preview-switcher');
  if (switcher) {
    if (hideChrome) switcher.classList.add('is-hidden');
    switcher.querySelectorAll('a[data-view]').forEach((a) => {
      a.classList.toggle('active', a.dataset.view === view);
    });
  }

  const root = document.getElementById('preview-root');
  if (!root) return;

  if (view === 'title') renderTitleView(root);
  else if (view === 'creator') renderCreatorView(root);
  else if (view === 'hud') renderHudView(root);
  else if (view === 'roster') renderWave8TabView(root, 'roster');
  else if (view === 'coop') renderCoopView(root);
  else renderWave8TabView(root, 'codex');

  window.__UI_PREVIEW_READY__ = view;
}

boot();
