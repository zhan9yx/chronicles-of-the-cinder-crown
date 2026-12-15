import { paint } from '../VoxelV3SurfaceCraft.js';

const record = (value, keys) => value && Object.getPrototypeOf(value) === Object.prototype &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const corner = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(Number.isSafeInteger);

/**
 * Inclusive local corners, low to high. finish is {kind, base} with a 24-bit RGB base.
 * Return the bearing face centre as a raw grid anchor for a later resolveAnchors call.
 */
export function stampJoinery(frame, part) {
  if (!record(part, ['kind', 'from', 'to', 'finish', 'materialKey']))
    throw TypeError('Invalid joinery declaration');
  const { kind, from, to, finish, materialKey } = part;
  if (!corner(from) || !corner(to) || from.some((n, i) => n > to[i]))
    throw RangeError('Invalid joinery corners');
  frame.cell(...from);
  frame.cell(...to);
  const [x, y, z] = from, [a, b, c] = to;
  const post = kind === 'post' && b > y;
  const rail = kind === 'rail' && (a > x || c > z);
  const hook = kind === 'hook' && b > y && c - z >= 2;
  if (!post && !rail && !hook)
    throw RangeError('Invalid post, rail or hook span');
  if (!record(finish, ['kind', 'base']) || typeof finish.kind !== 'string' ||
      !Number.isInteger(finish.base) || finish.base < 0 || finish.base > 0xffffff ||
      typeof materialKey !== 'string' || !materialKey || materialKey.trim() !== materialKey)
    throw TypeError('Invalid joinery finish or material');
  const color = paint(finish.kind, finish.base);
  color(...from); // SurfaceCraft checks the surface name on first sampling.

  const top = hook ? y : b;
  const contact = frame.anchor((x + a) / 2, top + .5, (z + c) / 2);
  frame.box(x, y, z, a, top, c, color, materialKey);
  if (hook) {
    // Raised back against the support and a shorter retaining lip towards local +Z.
    frame.box(x, y + 1, z, a, b, z, color, materialKey);
    frame.box(x, y + 1, c, a, y + Math.ceil((b - y) / 2), c, color, materialKey);
  }
  return { anchors: [contact] };
}
