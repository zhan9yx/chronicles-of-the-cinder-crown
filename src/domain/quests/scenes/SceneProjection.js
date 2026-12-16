const field = (row, key) => Object.getOwnPropertyDescriptor(row, key)?.value;

/**
 * The host supplies visibility for this viewer and this exact stage instance,
 * and confirmation from the completed transition. Reading is never an event:
 * skipping or re-reading consumes nothing and needs no save or session state.
 */
export function projectSceneReading(plan, context) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan) || !context || typeof context !== 'object' ||
      Array.isArray(context) || field(context, 'visible') !== true) return null;

  const when = field(context, 'when');
  if (when !== 'enter' && when !== 'resolve') return null;
  if (when === 'resolve' && field(context, 'confirmed') !== true) return null;

  const questId = field(context, 'questId'), stageId = field(context, 'stageId');
  const instance = field(context, 'instance');
  if (typeof questId !== 'string' || typeof stageId !== 'string' ||
      typeof instance !== 'string' || !/^\w[\w.:/#@-]*$/.test(instance)) return null;

  const textZh = field(plan, JSON.stringify([questId, stageId, when]));
  if (typeof textZh !== 'string' || !textZh) return null;
  return Object.freeze({key: JSON.stringify([questId, instance, stageId, when]), textZh});
}
