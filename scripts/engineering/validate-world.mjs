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
  for (const row of stories) {
    const state=row.questIds.length?'已填移交任务':row.selected?'已录用':'待选稿';
    const scope=row.scale
      ? [row.selected?'玩法':'预估',row.scale,'抉择',row.choices,'挑战',row.challenges,'最长因果链',row.depth].join(' ')
      : '未评估玩法';
    console.log(row.file,state,scope,'| 全稿汉字',row.total,'选读汉字',row.path);
    if (values.stories) console.log('  sha256',row.sha256);
  }
  if (!values.stories) {
    const {packs,refs}=await loadQuestCatalog();
    console.log('PASS',auditWorld({quests:registerQuestPacks(packs,refs),assets:refs,stories}));
  }
}
