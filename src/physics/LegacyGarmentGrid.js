// Compatibility for the historical seven-slot wardrobe and its stepped reference rig.
export const LEGACY_SKELETON_VOXEL_M = 0.036;
const LEGACY_GARMENT_SOURCE_VOXEL_M = 0.030;

export function createLegacyGarmentLimbFit(targetPivot, slotId, bounds, skeletonVoxelSize) {
  const ratio = skeletonVoxelSize / LEGACY_GARMENT_SOURCE_VOXEL_M;
  if (slotId === 'upper_outfit' && (targetPivot === 'leftArmPivot' || targetPivot === 'rightArmPivot')) {
    return { mapY: (y) => y < 0 ? y * ratio : y, followsArmBend: true };
  }
  if (targetPivot !== 'leftLegPivot' && targetPivot !== 'rightLegPivot') return null;

  const sourceMinY = bounds?.min.y ?? -19 * LEGACY_SKELETON_VOXEL_M;
  if (slotId === 'lower_outfit') {
    const sourceSpan = Math.max(LEGACY_GARMENT_SOURCE_VOXEL_M, (bounds?.max.y ?? 0) - sourceMinY);
    const targetTopY = 0.015;
    const targetBottomY = Math.max(-18.2 * skeletonVoxelSize, targetTopY - sourceSpan * ratio);
    return {
      mapY(y) {
        const t = Math.min(1, Math.max(0, (y - sourceMinY) / sourceSpan));
        return targetBottomY + t * (targetTopY - targetBottomY);
      },
    };
  }
  if (slotId === 'footwear_shoes') {
    const soleY = -19 * skeletonVoxelSize;
    return { mapY: (y) => soleY + Math.max(0, y - sourceMinY) * 1.08 };
  }
  return null;
}
