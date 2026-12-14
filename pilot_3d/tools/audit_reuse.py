"""Reproduce the scoped file-level estimate on a clean source checkout."""

from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
SCOPE = "core domain rules save network world systems ui engine contracts content/packs".split()
# File-level review buckets. The middle bucket contains mixed responsibilities.
REPLACE = {
    "core": "VoxelCraftKernel",
    "world": "HeroicMiniatureSculptor3D MicroVoxelDioramaBuilder InstancedMicroFoliage3D ProceduralBotanicalTrees3D InteriorPropsAndMicroDetails CreatureAndMonsterSculpts WeaponryAndForge12Classes",
    "engine": "VoxelMesherAndShaders",
    "ui": "VoxelIsometricIconRenderer",
}
ADAPT = {
    "core": "index",
    "rules": "PlayableRacesAndMorphs UnifiedRulesAndNarrativeBridge ItemReachabilityGraphAuditor",
    "save": "LegacySaveAdapter",
    "network": "ClientReplicator3D",
    "ui": "CreatorWizardView WardrobeCatalogAdapter CreatorTurntable CartographicAtlasAndPortraits BakedFantasyArtAtlases DisplayItemAdapter",
    "contracts": "Rig.d AssetPackContract.d Assets.d Character.d HubTopology.d validators contract-lock",
}
KEEP = {
    "world": "WorldRngStreams DeterministicWorldHasher RegionCheckpointManager RegionDeltaStore MacroWorldGraph FixedHubSitePlans HubSitePlanCollisionGeometry index",
    "engine": "RenderBudget WarmLightPool CutawayController ShaderQuality",
    "systems": "RegionalEconomyAndTradeGoods RegionalTradeAndCaravans HiddenAffinityAndNpcLifeAI",
}


def bucket(folder, path):
    if folder == "content/packs":
        return 2 if re.search("voxel|mesher|sculpt|greedy", path.stem, re.I) else 1
    if path.stem in REPLACE.get(folder, "").split():
        return 2
    if folder in KEEP:
        return int(path.stem not in KEEP[folder].split())
    return int(path.stem in ADAPT.get(folder, "").split())


def run():
    files = subprocess.check_output(["git", "ls-files", "src"], cwd=ROOT, text=True).splitlines()
    files = [ROOT / f for f in files if f.endswith((".js", ".ts", ".json", ".css"))]
    lines = {f: len(f.read_bytes().splitlines()) for f in files}
    totals = [0] * 6
    print("folder files LOC direct files/LOC adapter files/LOC replace files/LOC")
    for name in SCOPE:
        row = [0] * 6
        for f, n in lines.items():
            if (ROOT / "src" / name) in f.parents:
                i = 2 * bucket(name, f)
                row[i] += 1
                row[i + 1] += n
        print(name, sum(row[::2]), sum(row[1::2]), *row)
        totals = [a + b for a, b in zip(totals, row)]
    print("Scope", sum(totals[::2]), sum(totals[1::2]), *totals)
    print("src text", len(files), sum(lines.values()))
    for include in (True, False):
        sums = [0, 0, 0]
        for folder in SCOPE if include else SCOPE[:-1]:
            for f, n in lines.items():
                if (ROOT / "src" / folder) in f.parents:
                    sums[bucket(folder, f)] += n
        print(
            "With packs" if include else "Without packs",
            sums,
            [round((sums[0] + sums[1] * weight) / sum(sums) * 100, 2) for weight in (0, 0.4, 0.6, 0.8, 1)],
        )


if __name__ == "__main__":
    run()
