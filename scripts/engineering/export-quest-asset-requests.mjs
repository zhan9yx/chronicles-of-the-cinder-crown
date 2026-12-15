#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { collectQuestRequests } from '../../src/domain/quests/seed/QuestAssets.js';
import { auditWorld } from './lib/world-catalog.mjs';
import { loadQuestCatalog } from './lib/quest-catalog.mjs';

const {packs, refs} = await loadQuestCatalog();
const quests = registerQuestPacks(packs,refs);
auditWorld({quests,assets:refs});
const requests = collectQuestRequests(quests, refs);
const pending = requests.filter(r => r.status === 'pending').length;
const summary = {total:requests.length, pending, fulfilled:requests.length-pending};
const dir = new URL('../../docs/voxel_v3/', import.meta.url);
mkdirSync(dir, {recursive:true});
writeFileSync(new URL('QUEST_CUSTOM_ASSET_REQUESTS.json', dir),
  JSON.stringify({version:1, summary, requests}, null, 2)+'\n');
console.log('PASS', packs.length, 'packs', summary);
