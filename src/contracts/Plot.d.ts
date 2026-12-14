/**
 * @file src/contracts/Plot.d.ts
 * Plot-local coordinate transforms, territory layout documents, visitor/co-op
 * permissions, visit sessions, and portable blueprints (Wave 8 A-P07,
 * contractVersion = 1).
 *
 * Boundary invariants:
 * - Every building and furnishing placement inside PlotLayoutDocument and
 *   PortableBlueprint uses plot-local relative coordinates (coordinateSpace =
 *   'plot_local', gridSizeM = 0.5). Hardcoded world coordinates are FORBIDDEN.
 * - World placement is derived solely via: worldTransform = plotTransform x localTransform.
 * - PortableBlueprint carries design layout, furniture placement, material/dye
 *   schemes, and signage/menu designs ONLY. It NEVER carries real inventory,
 *   currency, mature crops, livestock, hired staff, or land ownership.
 */

import type {
  BlueprintId,
  PassportId,
  PeerId,
  PlotId,
  WorldId,
} from './Passport.js';
import type { AabbBounds, Collider, Vec3 } from './Spatial.js';

/**
 * Plot-local relative placement transform in meters (+Y up, feet/bottom y = 0).
 */
export interface PlotLocalTransform {
  localPos: Vec3;
  localYawRad: number;
  floorId: number;
  gridX: number;
  gridZ: number;
  scale?: number;
}

export type PlotPlacementKind =
  | 'building'
  | 'furnishing'
  | 'fixture'
  | 'signage'
  | 'landscape';

export interface PlotLocalPlacement {
  placementId: string;
  assetId: string;
  kind: PlotPlacementKind;
  transform: PlotLocalTransform;
  objectVersion: number;
  dyeChannels?: {
    primary?: string;
    secondary?: string;
  };
  materialSchemeId?: string;
  colliders?: Collider[];
}

export interface PlotSignageAndMenuDesign {
  signboardTextKey?: string;
  menuRecipeIds?: string[];
  themeId?: string;
}

/**
 * Plot-local layout document owned by a PlotInstance inside a WorldInstance.
 */
export interface PlotLayoutDocument {
  schemaVersion: 1;
  plotId: PlotId;
  worldId: WorldId;
  coordinateSpace: 'plot_local';
  gridSizeM: 0.5;
  localBounds: AabbBounds;
  plotRevision: number;
  buildings: PlotLocalPlacement[];
  furnishings: PlotLocalPlacement[];
  signageAndMenu?: PlotSignageAndMenuDesign;
}

export type TerritoryPermissionLevel =
  | 'visit'
  | 'interact'
  | 'harvest'
  | 'build'
  | 'manage';

export interface TerritoryPermission {
  plotId: PlotId;
  ownerPassportId: PassportId;
  defaultVisitorLevel: 'none' | 'visit' | 'interact';
  grantsByPassportId: Record<string, TerritoryPermissionLevel[]>;
  allowOfflineReadonlyVisit: boolean;
  revision: number;
}

export interface PlotGridCellCoord {
  gridX: number;
  gridZ: number;
  floorId: number;
}

/**
 * Short-lived (recommended 5s renewable) grid-cell lock preventing conflicting
 * concurrent edits during multiplayer territory collaboration.
 */
export interface PlotCellLease {
  leaseId: string;
  plotId: PlotId;
  holderPassportId: PassportId;
  holderPeerId: PeerId;
  cells: PlotGridCellCoord[];
  acquiredAtMs: number;
  expiresAtMs: number;
}

export interface PlotEditCommand {
  plotId: PlotId;
  commandId: string;
  basePlotRevision: number;
  targetCells: PlotGridCellCoord[];
  expectedObjectVersion: number;
  operation: 'place' | 'move' | 'rotate' | 'remove' | 'recolor';
  placement?: PlotLocalPlacement;
}

/**
 * Permanent territory plot living inside its owning WorldInstance.
 * Only the plot envelope holds the home-world anchor (origin + yawRad);
 * all inner structures remain strictly plot-local.
 */
export interface PlotInstance {
  plotId: PlotId;
  worldId: WorldId;
  ownerPassportId: PassportId;
  regionId: string;
  origin: Vec3;
  yawRad: number;
  terrainProfileId: string;
  layout: PlotLayoutDocument;
  permissions: TerritoryPermission;
  storageContainerIds: string[];
  residentNpcIds: string[];
  cropStates?: Array<Record<string, unknown>>;
  livestockStates?: Array<Record<string, unknown>>;
}

export type EstateVisitMode = 'live_online' | 'offline_readonly_snapshot';

export interface EstateVisitSession {
  visitSessionId: string;
  plotId: PlotId;
  hostWorldId: WorldId;
  ownerPassportId: PassportId;
  visitorPassportId: PassportId;
  visitorPeerId?: PeerId | null;
  mode: EstateVisitMode;
  effectivePermissions: TerritoryPermissionLevel[];
  activeLeases: PlotCellLease[];
  snapshotRevision: number;
  startedAtUtc: string;
}

/**
 * Portable design blueprint carried on CharacterPassport and re-sited in any
 * world after paying local land and construction costs. Strictly excludes live
 * inventory, currency, crops, livestock, hired staff, and land deeds.
 */
export interface PortableBlueprint {
  schemaVersion: 1;
  blueprintId: BlueprintId;
  name: string;
  authorPassportId: PassportId;
  sourcePlotId?: PlotId;
  coordinateSpace: 'plot_local';
  gridSizeM: 0.5;
  requiredFootprintCells: {
    width: number;
    depth: number;
  };
  localBounds: AabbBounds;
  buildings: PlotLocalPlacement[];
  furnishings: PlotLocalPlacement[];
  materialPaletteIds: string[];
  signageAndMenu?: PlotSignageAndMenuDesign;
  excludesLiveAssets: true;
  createdAtUtc: string;
}
