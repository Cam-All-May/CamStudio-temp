import type { Project } from '@/types/project';

export function isAssetPreviewOwner(owner: string): boolean {
  return owner.startsWith('asset:') && owner.length > 'asset:'.length;
}

export function getPlaybackDuration(project: Project | null | undefined): number {
  if (!project || project.clips.length === 0) return 0;
  return Math.max(0, ...project.clips.map((clip) => clip.start + clip.duration));
}
