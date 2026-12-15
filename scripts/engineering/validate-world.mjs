#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { worldRegistry } from '../../src/content/world_registry/index.js';
import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { loadQuestCatalog } from './lib/quest-catalog.mjs';
import { auditWorld } from './lib/world-catalog.mjs';
import { storyCatalog } from './lib/story-world.mjs';

const {values} = parseArgs({options:{find:{type:'string'},stories:{type:'boolean'}}});
if (values.find) {
  console.log(JSON.stringify(worldRegistry.trace(values.find),null,2));
} else {
  const stories=storyCatalog();
  for (const row of stories) console.log(row.file,row.total,'汉字',row.path,'单线',row.scale);
  if (!values.stories) {
    const {packs,refs}=await loadQuestCatalog();
    console.log('PASS',auditWorld({quests:registerQuestPacks(packs,refs),assets:refs,stories}));
  }
}
