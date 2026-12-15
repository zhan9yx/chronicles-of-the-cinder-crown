import { packSources, readDescriptor } from '../../../src/core/asset_runtime/PackSources.js';
import { compileAssetRoutes } from '../../../src/core/asset_runtime/AssetRoutes.js';

/** Pass the result to dependent gates within a run. Never reuse across changed snapshots. */
export async function loadAssetCatalog(records=packSources(),read=readDescriptor) {
  const descriptors=[];
  for (const record of records) {
    if (record.enabled===false) continue;
    const pack=await read(record);
    if (pack.packId!==record.packId || pack.domain!==record.domain)
      throw Error('Manifest mismatch '+record.packId);
    descriptors.push(pack);
  }
  const routes=compileAssetRoutes(descriptors);
  const refs=new Map(routes.select('world').map(row=>[row.assetId,row.packId]));
  return {descriptors,routes,refs};
}
