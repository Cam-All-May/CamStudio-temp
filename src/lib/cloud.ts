import type { User } from '@supabase/supabase-js';
import type { Asset, Project } from '@/types/project';
import { supabase } from '@/lib/supabase';
import { getAsset, hash, saveProject } from '@/lib/storage';
import { importAudio } from '@/lib/audio/media';
import { uid } from '@/lib/utils';
import { projectSchema } from '@/lib/validations';

const BUCKET = 'cam-studio-media';
const SHARED_BUCKET = 'creative-shared-assets';
const MAX_MANIFEST_BYTES = 100 * 1024;
const MAX_SHARED_ASSET_BYTES = 150 * 1024 * 1024;

function client() {
  if (!supabase) throw new Error('Cloud is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild.');
  return supabase;
}
function manifestSize(project: Project) {
  return new TextEncoder().encode(JSON.stringify(project)).byteLength;
}
type RemoteAssetRow = { asset_id: string; storage_path: string; storage_bucket?: string; original_filename: string; mime_type: string; byte_size: number; checksum: string; origin: Asset['origin'] };

export interface CloudProjectRow {
  id: string; project_name: string; project_format_version: number;
  manifest: Project; revision: number; updated_at: string;
}
export async function listCloudProjects() {
  const { data, error } = await client().from('cam_studio_projects')
    .select('id,project_name,project_format_version,manifest,revision,updated_at')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CloudProjectRow[];
}
async function registerSharedAsset(user: User, projectId: string, asset: Asset, storagePath: string, safeMime: string, checksum: string) {
  const { error } = await client().from('creative_shared_assets').upsert({
    owner_id: user.id, source_app: 'camstudio', project_id: projectId, storage_path: storagePath,
    file_name: asset.name.slice(0, 255), mime_type: safeMime.slice(0, 160), byte_size: asset.size, sha256: checksum,
    metadata: { asset_id: asset.id, kind: asset.origin === 'recorded' ? 'take' : 'source', variant: 'original', duration: asset.duration, sample_rate: asset.sampleRate, channels: asset.channels, origin: asset.origin, provenance: asset.provenance ?? null },
    updated_at: new Date().toISOString(),
  }, { onConflict: 'owner_id,storage_path' });
  if (error) throw error;
}


export interface CloudTakeRow {
  id: string;
  source_app: string;
  project_id: string | null;
  storage_path: string;
  file_name: string;
  mime_type: string;
  byte_size: number;
  sha256: string | null;
  metadata: Record<string, unknown>;
  updated_at: string;
}

async function requireCloudUser() {
  const { data, error } = await client().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sign in to use your Cloud Library.');
  return data.user;
}

function assertOwnedCloudPath(userId: string, storagePath: string) {
  if (!storagePath.startsWith(userId + '/')) throw new Error('Cloud asset ownership check failed.');
}

export async function listCloudTakes(): Promise<CloudTakeRow[]> {
  const db = client();
  const user = await requireCloudUser();
  const { data, error } = await db.from('creative_shared_assets')
    .select('id,source_app,project_id,storage_path,file_name,mime_type,byte_size,sha256,metadata,updated_at')
    .eq('owner_id', user.id).eq('source_app', 'camstudio')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as CloudTakeRow[]).filter(row =>
    row.metadata?.kind === 'take' || row.metadata?.origin === 'recorded'
  );
}

export async function saveCloudTake(projectId: string, asset: Asset) {
  const db = client();
  const user = await requireCloudUser();
  if (asset.size <= 0 || asset.size > MAX_SHARED_ASSET_BYTES) {
    throw new Error('Cloud takes must be between 1 byte and 150 MiB.');
  }
  const checksum = await hash(asset.blob);
  if (checksum !== asset.checksum || asset.size !== asset.blob.size) {
    throw new Error('Local take verification failed. The cloud copy was not changed.');
  }
  const storagePath = user.id + '/' + projectId + '/' + asset.id + '/' + checksum;
  assertOwnedCloudPath(user.id, storagePath);
  const safeMime = (asset.mime || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  const { data: registryMatch, error: registryLookupError } = await db.from('creative_shared_assets')
    .select('id,source_app,sha256').eq('owner_id', user.id).eq('storage_path', storagePath).maybeSingle();
  if (registryLookupError) throw registryLookupError;
  if (registryMatch && registryMatch.source_app !== 'camstudio') throw new Error('This storage path belongs to another CAM application; no data was changed.');
  if (registryMatch?.sha256 && registryMatch.sha256 !== checksum) throw new Error('Cloud registry checksum conflict; no data was changed.');
  const now = new Date().toISOString();
  let uploadedNow = false;
  const { error: uploadError } = await db.storage.from(SHARED_BUCKET).upload(storagePath, asset.blob, {
    contentType: safeMime, cacheControl: '0', upsert: false,
  });
  if (!uploadError) {
    uploadedNow = true;
  } else {
    const { data: existing, error: downloadError } = await db.storage.from(SHARED_BUCKET).download(storagePath);
    if (downloadError || !existing || existing.size !== asset.size || await hash(existing) !== checksum) {
      throw new Error('Cloud upload failed and the existing object could not be verified: ' + uploadError.message);
    }
  }
  const { error: registerError } = await db.from('creative_shared_assets').upsert({
    owner_id: user.id,
    source_app: 'camstudio',
    project_id: projectId,
    storage_path: storagePath,
    file_name: asset.name.slice(0, 255),
    mime_type: safeMime.slice(0, 160),
    byte_size: asset.size,
    sha256: checksum,
    metadata: {
      asset_id: asset.id,
      kind: 'take',
      variant: 'original',
      origin: asset.origin,
      duration: asset.duration,
      sample_rate: asset.sampleRate,
      channels: asset.channels,
      provenance: asset.provenance ?? null,
      checksum_verified_at: now,
    },
    updated_at: now,
  }, { onConflict: 'owner_id,storage_path' });
  if (registerError) {
    if (uploadedNow) await db.storage.from(SHARED_BUCKET).remove([storagePath]);
    throw registerError;
  }
  return { storagePath, checksum, size: asset.size };
}


async function resolveOwnedCloudTake(db: ReturnType<typeof client>, userId: string, row: CloudTakeRow): Promise<CloudTakeRow> {
  assertOwnedCloudPath(userId, row.storage_path);
  const { data, error } = await db.from('creative_shared_assets')
    .select('id,source_app,project_id,storage_path,file_name,mime_type,byte_size,sha256,metadata,updated_at')
    .eq('id', row.id).eq('owner_id', userId).eq('source_app', 'camstudio').maybeSingle();
  if (error) throw error;
  if (!data || data.storage_path !== row.storage_path) throw new Error('Cloud take record is missing or no longer belongs to this account.');
  return data as unknown as CloudTakeRow;
}

export async function downloadCloudTake(row: CloudTakeRow): Promise<Blob> {
  const db = client();
  const user = await requireCloudUser();
  const verifiedRow = await resolveOwnedCloudTake(db, user.id, row);
  if (!verifiedRow.sha256) throw new Error('This cloud asset has no integrity checksum and cannot be restored safely.');
  const { data, error } = await db.storage.from(SHARED_BUCKET).download(verifiedRow.storage_path);
  if (error || !data) throw error ?? new Error('Cloud media was not found.');
  if (data.size !== Number(verifiedRow.byte_size) || await hash(data) !== verifiedRow.sha256) {
    throw new Error('Cloud media integrity check failed. No local copy was created.');
  }
  return data;
}

export async function deleteCloudTake(row: CloudTakeRow) {
  const db = client();
  const user = await requireCloudUser();
  const verifiedRow = await resolveOwnedCloudTake(db, user.id, row);
  const { data: linkedAsset, error: linkedAssetError } = await db.from('cam_studio_assets')
    .select('id').eq('user_id', user.id).eq('storage_path', verifiedRow.storage_path).limit(1).maybeSingle();
  if (linkedAssetError) throw linkedAssetError;
  if (linkedAsset) throw new Error('This media is still referenced by a cloud project snapshot. Keep it in Cloud Library until that project reference is removed.');
  const { error: storageError } = await db.storage.from(SHARED_BUCKET).remove([verifiedRow.storage_path]);
  if (storageError) throw storageError;
  const { error: rowError } = await db.from('creative_shared_assets').delete()
    .eq('id', verifiedRow.id).eq('owner_id', user.id).eq('source_app', 'camstudio');
  if (rowError) throw rowError;
}

async function uploadAsset(user: User, projectId: string, asset: Asset) {
  const db = client();
  if (asset.size > MAX_SHARED_ASSET_BYTES) throw new Error('This source exceeds the 150 MB shared media limit: ' + asset.name);
  const checksum = await hash(asset.blob);
  if (checksum !== asset.checksum || asset.size !== asset.blob.size) throw new Error('Local source verification failed: ' + asset.name);
  const storagePath = user.id + '/' + projectId + '/' + asset.id + '/' + checksum;
  const safeMime = (asset.mime || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  const { data: existing, error: lookupError } = await db.from('cam_studio_assets')
    .select('id,checksum,status,storage_path,storage_bucket')
    .eq('user_id', user.id).eq('project_id', projectId).eq('asset_id', asset.id).maybeSingle();
  if (lookupError) throw lookupError;
  if (existing?.checksum && existing.checksum !== checksum) throw new Error('Cloud source identity mismatch: ' + asset.name + '. Original media is unchanged.');
  if (existing?.status === 'complete' && existing.storage_bucket === SHARED_BUCKET) {
    await registerSharedAsset(user, projectId, asset, existing.storage_path, safeMime, checksum);
    return;
  }

  const metadata = {
    user_id: user.id, project_id: projectId, asset_id: asset.id, storage_path: storagePath, storage_bucket: SHARED_BUCKET,
    original_filename: asset.name.slice(0, 100), mime_type: safeMime.slice(0, 100),
    byte_size: asset.size, checksum, duration: asset.duration, sample_rate: asset.sampleRate,
    channels: asset.channels, origin: asset.origin, status: 'pending', last_error: null,
  };
  if (existing) {
    const { error } = await db.from('cam_studio_assets').update(metadata).eq('id', existing.id).eq('user_id', user.id);
    if (error) throw error;
  } else {
    const { error } = await db.from('cam_studio_assets').insert({ ...metadata, id: uid() });
    if (error) throw error;
  }

  const { error: uploadError } = await db.storage.from(SHARED_BUCKET).upload(storagePath, asset.blob, {
    contentType: safeMime, cacheControl: '0', upsert: false,
  });
  if (uploadError) {
    const { data: recovered, error: downloadError } = await db.storage.from(SHARED_BUCKET).download(storagePath);
    if (downloadError || !recovered || await hash(recovered) !== checksum) {
      await db.from('cam_studio_assets').update({ status: 'failed', last_error: uploadError.message })
        .eq('user_id', user.id).eq('project_id', projectId).eq('asset_id', asset.id);
      throw uploadError;
    }
  }
  await registerSharedAsset(user, projectId, asset, storagePath, safeMime, checksum);
  const { error: completeError } = await db.from('cam_studio_assets')
    .update({ status: 'complete', storage_bucket: SHARED_BUCKET, last_error: null })
    .eq('user_id', user.id).eq('project_id', projectId).eq('asset_id', asset.id);
  if (completeError) throw completeError;

  if (existing?.status === 'complete' && existing.storage_bucket !== SHARED_BUCKET) {
    const { error: legacyDeleteError } = await db.storage.from(BUCKET).remove([existing.storage_path]);
    if (legacyDeleteError) console.warn('Legacy CAM Studio media cleanup deferred', legacyDeleteError.message);
  }
}

export async function saveCloudProject(user: User, project: Project, assets: Map<string, Asset>) {
  const db = client();
  const validatedProject = projectSchema.parse(project);
  const validTrackIds = new Set(validatedProject.tracks.map(track => track.id));
  const validAssetIds = new Set(validatedProject.assetIds);
  if (validTrackIds.size !== validatedProject.tracks.length || validAssetIds.size !== validatedProject.assetIds.length) throw new Error('Project contains duplicate track or asset identifiers.');
  if (validatedProject.clips.some(clip => !validTrackIds.has(clip.trackId) || !validAssetIds.has(clip.assetId))) throw new Error('Project contains a clip with an invalid track or source reference.');
  const size = manifestSize(validatedProject);
  if (size > MAX_MANIFEST_BYTES) throw new Error(`Project metadata is ${size} bytes; the cloud manifest limit is 102,400 bytes. Reduce notes/markers or export a CAMX backup.`);
  const key = `cam-cloud-revision:${user.id}:${project.id}`;
  const { data: existing, error: lookupError } = await db.from('cam_studio_projects')
    .select('revision').eq('id', project.id).eq('user_id', user.id).maybeSingle();
  if (lookupError) throw lookupError;

  let revision: number;
  if (!existing) {
    const { data, error } = await db.from('cam_studio_projects').insert({
      id: project.id, user_id: user.id, project_name: validatedProject.name.slice(0, 160),
      project_format_version: validatedProject.version, manifest: validatedProject,
    }).select('revision').single();
    if (error) throw error;
    revision = Number(data.revision);
  } else {
    const expected = Number(localStorage.getItem(key) || 0);
    if (!expected || expected !== Number(existing.revision)) {
      throw new Error('Cloud revision conflict: this browser has not confirmed the latest cloud revision. Restore the cloud copy as a separate local project before editing or syncing again.');
    }
    const { data, error } = await db.from('cam_studio_projects')
      .update({ project_name: validatedProject.name.slice(0, 160), project_format_version: validatedProject.version, manifest: validatedProject })
      .eq('id', project.id).eq('user_id', user.id).eq('revision', expected).select('revision').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Cloud revision changed during save. Your local project remains safe; reload the cloud copy and resolve the conflict.');
    revision = Number(data.revision);
  }
  localStorage.setItem(key, String(revision));
  for (const assetId of validatedProject.assetIds) {
    const asset = assets.get(assetId) || await getAsset(assetId);
    if (!asset) throw new Error(`Missing local source ${assetId}; cloud manifest saved but media transfer is incomplete.`);
    await uploadAsset(user, project.id, asset);
  }
  return { revision, sourceCount: validatedProject.assetIds.length };
}

export async function restoreCloudProject(row: CloudProjectRow, userId: string) {
  const db = client();
  if (row.project_format_version !== 1) throw new Error('This cloud project uses an unsupported project format.');
  const manifest = projectSchema.parse(row.manifest);
  if (manifest.id !== row.id) throw new Error('Cloud project identity does not match its manifest.');
  const trackIds = new Set(manifest.tracks.map(track => track.id));
  const assetIds = new Set(manifest.assetIds);
  if (trackIds.size !== manifest.tracks.length || assetIds.size !== manifest.assetIds.length || manifest.clips.some(clip => !trackIds.has(clip.trackId) || !assetIds.has(clip.assetId))) throw new Error('Cloud project contains invalid or duplicate references.');
  const { data: remoteAssets, error } = await db.from('cam_studio_assets')
    .select('asset_id,storage_path,storage_bucket,original_filename,mime_type,byte_size,checksum,origin')
    .eq('user_id', userId).eq('project_id', row.id).eq('status', 'complete');
  if (error) throw error;
  const typedAssets = (remoteAssets || []) as RemoteAssetRow[];
  const byId = new Map<string, RemoteAssetRow>(typedAssets.map(asset => [asset.asset_id, asset]));
  const required = manifest.assetIds;
  for (const id of required) if (!byId.has(id)) throw new Error(`Cloud source is missing or incomplete: ${id}`);

  const remap = new Map<string, string>();
  for (const oldId of required) {
    const item = byId.get(oldId);
    if (!item) throw new Error(`Cloud source is missing: ${oldId}`);
    const { data: blob, error: downloadError } = await db.storage.from(item.storage_bucket || BUCKET).download(item.storage_path);
    if (downloadError || !blob) throw downloadError || new Error(`Could not download ${item.original_filename}`);
    if (blob.size !== Number(item.byte_size) || await hash(blob) !== item.checksum) throw new Error(`Cloud source verification failed: ${item.original_filename}. No project was activated.`);
    const local = await importAudio(blob, item.original_filename, item.origin || 'imported');
    remap.set(oldId, local.id);
  }
  const restored: Project = {
    ...manifest, id: uid(), name: `${row.project_name} (cloud copy)`.slice(0, 100),
    assetIds: required.map(id => remap.get(id)!),
    clips: manifest.clips.map(c => ({ ...c, id: uid(), assetId: remap.get(c.assetId)! })),
    updatedAt: new Date().toISOString(), archived: false,
  };
  await saveProject(restored);
  return restored;
}
