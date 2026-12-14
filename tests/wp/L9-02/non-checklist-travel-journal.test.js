/**
 * @file tests/wp/L9-02/non-checklist-travel-journal.test.js
 * L9-02 Pure Personal Travel Journal (Eliminating Lit/Unlit Checklist Encyclopedia Mechanics).
 *
 * Run with:
 *   node --test tests/wp/L9-02/*.test.js tests/wp/A8-03/*.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  JOURNAL_CATEGORY_LABELS_ZH,
  JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS,
  PERSONAL_JOURNAL_POLICY,
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
} from '../../../src/core/DiscoveryJournalRules.js';
import {
  ProfileRosterStore,
  createMemoryIndexedDbFactory,
  createProfileRosterStore,
} from '../../../src/save/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * 1. Policy, Literary Category Labels & Empty Journal Behavior
 * ========================================================================== */

test('L9-02.1 PERSONAL_JOURNAL_POLICY & JOURNAL_CATEGORY_LABELS_ZH enforce pure non-checklist rules', () => {
  assert.deepEqual(PERSONAL_JOURNAL_POLICY, {
    allowChecklistCounts: false,
    allowUnlitSlots: false,
    allowCompletionPercent: false,
    allowTotalCatalogLeak: false,
    recordOnlyExperienced: true,
  });
  assert.equal(Object.isFrozen(PERSONAL_JOURNAL_POLICY), true);

  assert.deepEqual(JOURNAL_CATEGORY_LABELS_ZH, {
    encounter: '奇遇',
    ecology: '生灵',
    flora_craft: '风物',
    cuisine: '佳肴',
    artisan: '手作',
    landmark: '名胜',
    relic: '器物',
  });
  assert.equal(Object.isFrozen(JOURNAL_CATEGORY_LABELS_ZH), true);
  assert.ok(Array.isArray(JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS));
  assert.ok(JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS.length >= 8);

  // Empty journal emits calm literary prompt and ZERO empty category tabs
  const emptyView = buildPersonalTravelJournalView([]);
  assert.equal(emptyView.mode, 'personal_experienced_journal');
  assert.deepEqual(emptyView.policy, PERSONAL_JOURNAL_POLICY);
  assert.deepEqual(emptyView.entries, []);
  assert.deepEqual(emptyView.presentCategories, []);
  assert.equal(emptyView.isEmpty, true);
  assert.equal(emptyView.emptyPromptZh, '行旅伊始，尚未落笔。');

  const leakCheck = assertNoChecklistLeak(emptyView);
  assert.equal(leakCheck.ok, true, `Unexpected checklist leak: ${leakCheck.violations.join('; ')}`);
  assert.equal(assertNoChecklistLeak(JSON.stringify(emptyView)).ok, true);
});

/* ============================================================================
 * 2. buildPersonalTravelJournalView: Strict Filtering, Field Stripping & Ordering
 * ========================================================================== */

test('L9-02.2 buildPersonalTravelJournalView strips locked/unlit/placeholder items, drops checklist counts, sorts newest first, and hides empty categories', () => {
  const mixedRawEntries = [
    // Unexperienced entries that MUST all be dropped
    { discoveryId: 'drop_undiscovered', category: 'ecology', titleZh: '隐林雾鹿', discovered: false },
    { discoveryId: 'drop_not_unlocked', category: 'relic', titleZh: '古王印章', unlocked: false },
    { discoveryId: 'drop_unlit', category: 'landmark', titleZh: '海雾灯塔', lit: false },
    { discoveryId: 'drop_locked', category: 'artisan', titleZh: '失传织纹', locked: true },
    { discoveryId: 'drop_placeholder', category: 'flora_craft', titleZh: '未知剪影', placeholder: true },
    { discoveryId: 'drop_meta_locked', category: 'ecology', titleZh: '深林白狐', metadata: { locked: true } },
    { discoveryId: 'drop_zero_occ', category: 'relic', titleZh: '零次见闻', occurrenceCount: 0 },

    // Experienced entries carrying contaminated checklist/total-catalog fields that MUST be stripped
    {
      discoveryId: 'enc_mill_accord',
      category: 'rare_encounter',
      titleZh: '水车磨坊争水调停',
      noteZh: '在晨雾未散的碎石峡谷里，帮磨坊老匠与渠长重新商定了水闸时辰。',
      originLabelZh: '碎石水车峡谷驿',
      firstDiscoveredAtUtc: '2026-05-01T08:30:00.000Z',
      worldLabelZh: '官方精选大陆·第一纪元',
      firstDiscoveredByPassportId: 'pass_eve_01',
      totalInCatalog: 120,
      catalogTotal: 120,
      remainingCount: 118,
      lockedCount: 118,
      completionPercent: 1.67,
      litCount: 2,
      unlitCount: 118,
      unlitSlots: 118,
    },
    {
      discoveryId: 'dish_birch_stew',
      category: 'culinary',
      titleZh: '白桦松茸炖鹿肉',
      noteZh: '雨夜归来时在炉火旅店喝到的一碗热炖肉，带着林间松茸的清香。',
      originLabelZh: '白桦炉火旅店',
      firstDiscoveredAtUtc: '2026-05-03T19:15:00.000Z',
      worldLabelZh: '自由随机大陆·7F3A',
      firstDiscoveredByPassportId: 'pass_ron_02',
      totalInCatalog: 32,
      remainingToUnlock: 31,
      lockedSlots: 31,
    },
    {
      discoveryId: 'flora_amber_pear',
      category: 'flora_craft',
      titleZh: '琥珀霜梨母株',
      noteZh: '霜降前枝头结出的第一批甘梨，果皮透着淡淡琥珀光。',
      firstDiscoveredAtUtc: '2026-05-02T11:00:00.000Z',
      worldLabelZh: '官方精选大陆·第一纪元',
      firstDiscoveredByPassportId: 'pass_eve_01',
      completionPercent: 4.2,
    },
  ];

  const view = buildPersonalTravelJournalView(mixedRawEntries);
  assert.equal(view.mode, 'personal_experienced_journal');
  assert.equal(view.isEmpty, false);
  assert.equal(view.emptyPromptZh, '行旅伊始，尚未落笔。');

  // Only the 3 experienced entries survive, sorted newest first
  assert.equal(view.entries.length, 3);
  assert.deepEqual(
    view.entries.map((e) => e.entryId),
    ['dish_birch_stew', 'flora_amber_pear', 'enc_mill_accord']
  );

  // Exact schema verification & zero checklist fields on every entry
  const expectedKeys = [
    'entryId',
    'category',
    'categoryLabelZh',
    'titleZh',
    'noteZh',
    'originLabelZh',
    'firstWitnessedAt',
    'worldLabelZh',
    'witnessPassportId',
  ].sort();

  for (const entry of view.entries) {
    assert.deepEqual(Object.keys(entry).sort(), expectedKeys);
  }
  assert.equal(view.entries[0].category, 'cuisine');
  assert.equal(view.entries[0].categoryLabelZh, '佳肴');
  assert.equal(view.entries[0].witnessPassportId, 'pass_ron_02');
  assert.equal(view.entries[1].category, 'flora_craft');
  assert.equal(view.entries[1].categoryLabelZh, '风物');
  assert.equal(view.entries[2].category, 'encounter');
  assert.equal(view.entries[2].categoryLabelZh, '奇遇');

  // ONLY categories with >= 1 experienced entry are present (no ecology/artisan/landmark/relic!)
  assert.deepEqual(
    view.presentCategories.map((c) => c.category),
    ['encounter', 'flora_craft', 'cuisine']
  );
  assert.deepEqual(
    view.presentCategories.map((c) => c.labelZh),
    ['奇遇', '风物', '佳肴']
  );

  // Category filter works for both canonical key and legacy alias
  const cuisineView = buildPersonalTravelJournalView(mixedRawEntries, { category: 'cuisine' });
  assert.equal(cuisineView.entries.length, 1);
  assert.equal(cuisineView.entries[0].entryId, 'dish_birch_stew');
  assert.equal(cuisineView.isEmpty, false);

  const aliasView = buildPersonalTravelJournalView(mixedRawEntries, { category: 'culinary' });
  assert.equal(aliasView.entries.length, 1);
  assert.equal(aliasView.entries[0].entryId, 'dish_birch_stew');

  // Filtering a category with 0 experienced entries returns empty prompt and never leaks that category into presentCategories
  const unexperiencedCatView = buildPersonalTravelJournalView(mixedRawEntries, { category: 'relic' });
  assert.equal(unexperiencedCatView.isEmpty, true);
  assert.deepEqual(unexperiencedCatView.entries, []);
  assert.equal(unexperiencedCatView.emptyPromptZh, '行旅伊始，尚未落笔。');
  assert.equal(
    unexperiencedCatView.presentCategories.some((c) => c.category === 'relic'),
    false
  );

  // When ALL inputs are locked/unlit/placeholder, result is completely empty with prompt
  const allLockedView = buildPersonalTravelJournalView(mixedRawEntries.slice(0, 7));
  assert.equal(allLockedView.isEmpty, true);
  assert.deepEqual(allLockedView.entries, []);
  assert.deepEqual(allLockedView.presentCategories, []);
  assert.equal(allLockedView.emptyPromptZh, '行旅伊始，尚未落笔。');

  // Strict zero-checklist-leak guarantee on the entire view and its JSON serialization
  assert.equal(assertNoChecklistLeak(view).ok, true);
  assert.equal(assertNoChecklistLeak(JSON.stringify(view)).ok, true);
  assert.equal(assertNoChecklistLeak(cuisineView).ok, true);
  assert.equal(assertNoChecklistLeak(allLockedView).ok, true);
});

/* ============================================================================
 * 3. ProfileRosterStore.getPersonalTravelJournal End-to-End Multi-Character & Multi-World
 * ========================================================================== */

test('L9-02.3 ProfileRosterStore.getPersonalTravelJournal works end-to-end across multiple characters and worlds and rejects unlit/locked placeholders', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const store = createProfileRosterStore({ idbFactory });

  const profRes = await store.createProfile({
    profileId: 'prof_travel_journal_l902',
    displayName: '山海行旅者',
  });
  assert.equal(profRes.ok, true);
  const profileId = profRes.profile.profileId;

  // Fresh profile starts with a clean empty travel journal
  const initialJournal = await store.getPersonalTravelJournal(profileId);
  assert.equal(initialJournal.ok, true);
  assert.equal(initialJournal.mode, 'personal_experienced_journal');
  assert.equal(initialJournal.isEmpty, true);
  assert.deepEqual(initialJournal.entries, []);
  assert.deepEqual(initialJournal.presentCategories, []);
  assert.equal(initialJournal.emptyPromptZh, '行旅伊始，尚未落笔。');
  assert.equal(assertNoChecklistLeak(initialJournal).ok, true);

  // Create 2 distinct characters and 2 distinct worlds (free_random + official_standard)
  const charA = await store.createCharacterPassport(profileId, {
    name: '伊芙·银桦',
    raceId: 'elf',
    classId: 'ranger',
  });
  const charB = await store.createCharacterPassport(profileId, {
    name: '罗恩·铁砧',
    raceId: 'dwarf',
    classId: 'fighter',
  });
  assert.equal(charA.ok, true);
  assert.equal(charB.ok, true);

  const worldStd = await store.createWorldInstance(profileId, {
    worldMode: 'official_standard',
    presetId: 'standard_01',
  });
  const worldFree = await store.createWorldInstance(profileId, {
    worldMode: 'free_random',
    worldName: '灰湾雾港自由世界',
    worldSeed: 'CINDER-L902-FREE',
  });
  assert.equal(worldStd.ok, true);
  assert.equal(worldFree.ok, true);

  // Attempt to record unlit / locked / placeholder entries -> MUST be rejected and NEVER persisted
  const rejectedInputs = [
    { discoveryId: 'bad_locked', category: 'encounter', titleZh: '未遇奇闻', locked: true },
    { discoveryId: 'bad_unlit', category: 'ecology', titleZh: '未见白鹿', lit: false },
    { discoveryId: 'bad_undisc', category: 'relic', titleZh: '沉海旧冠', discovered: false },
    { discoveryId: 'bad_unlocked_false', category: 'cuisine', titleZh: '未尝佳肴', unlocked: false },
    { discoveryId: 'bad_placeholder', category: 'landmark', titleZh: '占位地标', placeholder: true },
    { discoveryId: 'bad_meta_unlit', category: 'artisan', titleZh: '未学织谱', metadata: { lit: false } },
  ];
  for (const bad of rejectedInputs) {
    const res = await store.recordDiscovery(profileId, bad);
    assert.equal(res.ok, false, `Expected unexperienced entry "${bad.discoveryId}" to be rejected`);
    assert.equal(res.code, 'UNEXPERIENCED_DISCOVERY_REJECTED');
  }

  // Confirm nothing leaked into storage after rejected attempts
  const codexAfterReject = await store.getDiscoveryCodex(profileId);
  assert.equal(codexAfterReject.ok, true);
  assert.equal(codexAfterReject.codex.totalDiscoveries, 0);
  assert.deepEqual(Object.keys(codexAfterReject.codex.entriesById), []);

  // Record real experienced discoveries across both characters and both worlds
  const d1 = await store.recordDiscovery(profileId, {
    discoveryId: 'enc_tailor_marta',
    category: 'encounter',
    titleZh: '退隐裁缝玛塔的双层披风手艺',
    noteZh: '在白桦镇外的木屋里听玛塔讲完旧王都的防风暗针。',
    originLabelZh: '白桦镇南坡裁缝木屋',
    discoveredByPassportId: charA.passport.passportId,
    originWorldId: worldStd.worldInstance.worldId,
    discoveredAtUtc: '2026-06-01T09:00:00.000Z',
    metadata: {
      totalInCatalog: 99,
      completionPercent: 1,
      unlitSlots: 98,
      weatherZh: '晴朗微风',
    },
  });
  const d2 = await store.recordDiscovery(profileId, {
    discoveryId: 'dish_tide_chowder',
    category: 'cuisine',
    titleZh: '灰港潮汐贝浓汤',
    noteZh: '落潮后渔市刚起锅的鲜汤，撒了一把烘烤海茴香。',
    originLabelZh: '灰港石阶渔市',
    discoveredByPassportId: charB.passport.passportId,
    originWorldId: worldFree.worldInstance.worldId,
    discoveredAtUtc: '2026-06-03T18:45:00.000Z',
  });
  const d3 = await store.recordDiscovery(profileId, {
    discoveryId: 'craft_forge_lantern',
    category: 'artisan',
    titleZh: '锻铁挡风提灯',
    noteZh: '以厚铜网护住火芯，山道大风里也能照亮三步石阶。',
    discoveredByPassportId: charB.passport.passportId,
    originWorldId: worldStd.worldInstance.worldId,
    discoveredAtUtc: '2026-06-02T14:20:00.000Z',
  });
  assert.equal(d1.ok, true);
  assert.equal(d2.ok, true);
  assert.equal(d3.ok, true);

  // Verify smuggled checklist metadata keys were stripped before persistence
  assert.equal(d1.entry.metadata.totalInCatalog, undefined);
  assert.equal(d1.entry.metadata.completionPercent, undefined);
  assert.equal(d1.entry.metadata.unlitSlots, undefined);
  assert.equal(d1.entry.metadata.weatherZh, '晴朗微风');

  // Query account-wide personal travel journal
  const journalRes = await store.getPersonalTravelJournal(profileId);
  assert.equal(journalRes.ok, true);
  assert.equal(journalRes.mode, 'personal_experienced_journal');
  assert.equal(journalRes.isEmpty, false);
  assert.equal(journalRes.entries.length, 3);
  assert.deepEqual(journalRes.journal.entries, journalRes.entries);

  // Chronological newest-first order: d2 (Jun 3) -> d3 (Jun 2) -> d1 (Jun 1)
  assert.deepEqual(
    journalRes.entries.map((e) => e.entryId),
    ['dish_tide_chowder', 'craft_forge_lantern', 'enc_tailor_marta']
  );

  // Real world names resolved from ProfileRosterStore worlds
  assert.equal(journalRes.entries[0].worldLabelZh, '灰湾雾港自由世界');
  assert.equal(journalRes.entries[0].witnessPassportId, charB.passport.passportId);
  assert.equal(journalRes.entries[1].worldLabelZh, '官方精选大陆·第一纪元');
  assert.equal(journalRes.entries[2].worldLabelZh, '官方精选大陆·第一纪元');
  assert.equal(journalRes.entries[2].witnessPassportId, charA.passport.passportId);

  // Only categories actually experienced appear (encounter, cuisine, artisan)
  assert.deepEqual(
    journalRes.presentCategories.map((c) => c.category),
    ['encounter', 'cuisine', 'artisan']
  );

  // Filter by character passportId and by worldId
  const charAJournal = await store.getPersonalTravelJournal(profileId, {
    passportId: charA.passport.passportId,
  });
  assert.equal(charAJournal.ok, true);
  assert.deepEqual(
    charAJournal.entries.map((e) => e.entryId),
    ['enc_tailor_marta']
  );
  assert.deepEqual(
    charAJournal.presentCategories.map((c) => c.category),
    ['encounter']
  );

  const freeWorldJournal = await store.getPersonalTravelJournal(profileId, {
    worldId: worldFree.worldInstance.worldId,
  });
  assert.equal(freeWorldJournal.ok, true);
  assert.deepEqual(
    freeWorldJournal.entries.map((e) => e.entryId),
    ['dish_tide_chowder']
  );
  assert.deepEqual(
    freeWorldJournal.presentCategories.map((c) => c.category),
    ['cuisine']
  );

  // Filter by category
  const artisanJournal = await store.getPersonalTravelJournal(profileId, { category: 'artisan' });
  assert.equal(artisanJournal.ok, true);
  assert.deepEqual(
    artisanJournal.entries.map((e) => e.entryId),
    ['craft_forge_lantern']
  );

  // Zero checklist leaks anywhere in full responses or journal payloads
  assert.equal(assertNoChecklistLeak(journalRes).ok, true);
  assert.equal(assertNoChecklistLeak(journalRes.journal).ok, true);
  assert.equal(assertNoChecklistLeak(JSON.stringify(journalRes.journal)).ok, true);
  assert.equal(assertNoChecklistLeak(charAJournal).ok, true);
  assert.equal(assertNoChecklistLeak(freeWorldJournal).ok, true);

  // Backward compatibility: getDiscoveryCodex still returns exact stored codex
  const legacyCodex = await store.getDiscoveryCodex(profileId);
  assert.equal(legacyCodex.ok, true);
  assert.equal(legacyCodex.codex.totalDiscoveries, 3);
});

/* ============================================================================
 * 4. assertNoChecklistLeak: Catches Synthetic Checklist Leaks & Passes Clean Views
 * ========================================================================== */

test('L9-02.4 assertNoChecklistLeak catches forbidden strings and checklist keys while passing clean journal views', () => {
  const syntheticForbiddenStrings = [
    '已点亮 3/50',
    '未解锁',
    '收集进度 12%',
    '未点亮条目',
    '待点亮：32',
    '点亮率 24%',
    '解锁进度 5/40',
    '图鉴进度 15%',
    '3/50 已点亮',
    '12 / 60 件收集',
    '未解锁剪影',
    '生态 (0)',
    '<section><h3>探索图鉴进度</h3><span>已点亮 3/50</span><span>收集进度 12%</span></section>',
  ];

  for (const badStr of syntheticForbiddenStrings) {
    const check = assertNoChecklistLeak(badStr);
    assert.equal(check.ok, false, `Expected assertNoChecklistLeak to catch: ${badStr}`);
    assert.ok(check.violations.length >= 1);
  }

  const forbiddenObjectPayloads = [
    { totalInCatalog: 50 },
    { unlitSlots: 47 },
    { lockedSlots: 12 },
    { completionPercent: 6 },
    { litCount: 3 },
    { unlitCount: 47 },
    { remainingToUnlock: 47 },
    { policy: { ...PERSONAL_JOURNAL_POLICY, allowUnlitSlots: true } },
    { entries: [{ entryId: 'e1', titleZh: '测试条目', locked: true }] },
    { entries: [{ entryId: 'e2', titleZh: '测试条目', lit: false }] },
  ];

  for (const payload of forbiddenObjectPayloads) {
    const check = assertNoChecklistLeak(payload);
    assert.equal(
      check.ok,
      false,
      `Expected assertNoChecklistLeak to catch payload: ${JSON.stringify(payload)}`
    );
    assert.ok(check.violations.length >= 1);
  }

  const cleanView = buildPersonalTravelJournalView([
    {
      entryId: 'landmark_canal_stele',
      category: 'landmark',
      titleZh: '旧运河石碑',
      noteZh: '石碑背面刻着三十年前疏浚水道的石匠姓氏。',
      originLabelZh: '旧运河渡口',
      firstWitnessedAt: '2026-06-10T07:30:00.000Z',
      worldLabelZh: '官方精选大陆·第一纪元',
      witnessPassportId: 'pass_clean_01',
    },
  ]);

  assert.deepEqual(assertNoChecklistLeak(cleanView), { ok: true, violations: [] });
  assert.deepEqual(assertNoChecklistLeak(JSON.stringify(cleanView)), { ok: true, violations: [] });

  const cleanHtml = `
    <section class="travel-journal">
      <h2>行旅手札</h2>
      <article>
        <h4>${cleanView.entries[0].titleZh}</h4>
        <p>${cleanView.entries[0].noteZh}</p>
        <span>${cleanView.entries[0].categoryLabelZh}</span>
        <span>${cleanView.entries[0].originLabelZh}</span>
      </article>
    </section>
  `;
  assert.deepEqual(assertNoChecklistLeak(cleanHtml), { ok: true, violations: [] });
});

/* ============================================================================
 * 5. Hygiene Invariants: Zero Emoji, Zero Spaced Middle-Dot, Zero Copy/IP Issues
 * ========================================================================== */

test('L9-02.5 Owned source files and journal outputs pass zero-emoji, zero-spaced-middle-dot, and copy/IP scans', () => {
  const ownedFiles = [
    'src/core/DiscoveryJournalRules.js',
    'src/save/ProfileRosterStore.js',
    'tests/wp/L9-02/non-checklist-travel-journal.test.js',
  ];

  for (const relPath of ownedFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const content = fs.readFileSync(absPath, 'utf8');
    const hygiene = validateTextHygiene(content, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failed for ${relPath}: ${JSON.stringify(hygiene.errors)}`
    );
    if (relPath.startsWith('src/')) {
      const copyIssues = scanSourceForCopyAndIp(content, relPath).filter(
        (issue) => issue.severity === 'error'
      );
      assert.equal(
        copyIssues.length,
        0,
        `Copy/IP errors found in ${relPath}: ${JSON.stringify(copyIssues)}`
      );
    }
  }

  // Also verify runtime view strings pass validateTextHygiene
  const sampleView = buildPersonalTravelJournalView([
    {
      entryId: 'relic_brass_astrolabe',
      category: 'relic',
      titleZh: '黄铜潮汐星盘',
      noteZh: '刻盘边缘保留着前任船长留下的航线刻痕。',
      firstWitnessedAt: '2026-06-11T16:00:00.000Z',
      worldLabelZh: '官方精选大陆·第一纪元',
      witnessPassportId: 'pass_sailor_01',
    },
  ]);
  assert.equal(validateTextHygiene(sampleView, 'sampleView').ok, true);
});
