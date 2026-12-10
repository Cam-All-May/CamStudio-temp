import { useCallback, useEffect, useState } from "react";
import { Download, Library, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import Modal from "@/components/features/Modal";

type SharedAsset = {
  id: string;
  source_app: "lanes" | "notelab" | "camstudio";
  file_name: string;
  mime_type: string;
  byte_size: number;
  storage_path: string;
  updated_at: string;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function SharedAssetLibraryPanel() {
  const [assets, setAssets] = useState<SharedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [pendingDownload,setPendingDownload]=useState<SharedAsset|null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Sign in to browse your shared creative library.");
      const { data, error } = await supabase.from("creative_shared_assets").select("id,source_app,file_name,mime_type,byte_size,storage_path,updated_at")
        .eq("owner_id", auth.user.id).order("updated_at", { ascending: false });
      if (error) throw error;
      setAssets((data ?? []) as SharedAsset[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load the shared library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const requestDownload = (asset: SharedAsset) => setPendingDownload(asset);

  const download = async (asset: SharedAsset) => {
    if (!supabase) return;
    setPendingDownload(null);
    setDownloadingId(asset.id);
    try {
      const { data: blob, error } = await supabase.storage.from("creative-shared-assets").download(asset.storage_path);
      if (error || !blob) throw error ?? new Error("The shared file was not found.");
      const file = new File([blob], asset.file_name, { type: asset.mime_type || blob.type });
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast.success(`Downloaded ${asset.file_name}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not download the shared file.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="mt-5 border-t pt-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Library size={15} className="text-primary"/><h3 className="text-sm font-semibold">Shared creative library</h3></div>
        <button className="btn min-h-[34px] px-3 text-xs" disabled={loading} onClick={() => void refresh()}><RefreshCw size={12}/>Refresh</button>
      </div>
      {loading ? <p className="py-3 text-xs text-subtle">Loading shared files…</p> : null}
      {!loading && assets.length === 0 ? <p className="py-3 text-xs text-subtle">No shared files yet. NoteLab2 MIDI exports and LANES project media will appear here.</p> : null}
      <div className="max-h-64 space-y-2 overflow-y-auto">
        {assets.map((asset) => (
          <div key={asset.id} className="flex items-center gap-3 rounded border p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{asset.file_name}</p>
              <p className="mt-1 text-[10px] text-subtle">{asset.source_app.toUpperCase()} · {asset.mime_type} · {formatBytes(asset.byte_size)}</p>
            </div>
            <button className="btn min-h-[34px] px-3 text-xs" disabled={downloadingId !== null} onClick={() => requestDownload(asset)}>
              <Download size={12}/>{downloadingId === asset.id ? "Downloading…" : "Download"}
            </button>
          </div>
        ))}
      </div>
      <Modal open={!!pendingDownload} onClose={()=>setPendingDownload(null)} title="Download shared source?" description="This downloads a separate copy to this device. It uses your internet data; the shared original remains in cloud storage.">
        {pendingDownload&&<div className="space-y-4"><p className="text-sm font-medium">{pendingDownload.file_name}</p><p className="text-xs text-subtle">{pendingDownload.source_app.toUpperCase()} · {formatBytes(pendingDownload.byte_size)}</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingDownload(null)}>Cancel</button><button className="btn-primary" onClick={()=>void download(pendingDownload)} disabled={downloadingId!==null}>Download file</button></div></div>}
      </Modal>
    </div>
  );
}
