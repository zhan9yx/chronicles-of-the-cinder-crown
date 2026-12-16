import { compileSceneReading } from '../domain/quests/scenes/SceneReading.js';
import { projectSceneReading } from '../domain/quests/scenes/SceneProjection.js';
import { worldSight } from './WorldSight.js';

// Authored supplements ship alongside the validated quest packs. Only a JSON
// manifest or an array of reading rows crosses this boundary, never callbacks.
const storyFiles = import.meta.env ?
  import.meta.glob('../content/quest_packs/storyline_*.json',{eager:true,import:'default'}) : {};
const sceneFiles = import.meta.env ?
  import.meta.glob('../content/quest_packs/scene_reading_*.json',{eager:true,import:'default'}) : {};
export const storylines = Object.values(storyFiles);
export const sceneReadings = Object.values(sceneFiles).flat();

export function createSceneReader(game,blueprints,rows) {
  if (Array.isArray(rows) && !rows.length) return null;
  const plan = compileSceneReading(rows,blueprints);
  return (run,ctx,when,confirmed=false) => {
    if (!run || !ctx?.position || game.multiplayerRuntime?.session?.roomId) return null;
    const {q,instance,stage} = run;
    const current = q.stages.find(s => s.id === stage);
    const scene = q.scenes.find(s => s.id === current.scene);
    const privateScene = ['private_trail','glade'].includes(scene.anchor);
    if (privateScene ? !ctx.privateWorld : ctx.regionId !== run.region) return null;
    const at = run.anchors[current.scene];
    if (!at) return null;
    const {x,z} = at;
    const y = game.worldDirector.getWalkableY(x,z);
    const p = ctx.position;
    const visible = Math.hypot(x-p.x,z-p.z) < (current.combat ? 9 : 4) && Math.abs(y-p.y) < 2.2 &&
      worldSight(game,p,{x,y,z});
    return projectSceneReading(plan,{questId:q.id,instance,stageId:stage,when,visible,confirmed});
  };
}
