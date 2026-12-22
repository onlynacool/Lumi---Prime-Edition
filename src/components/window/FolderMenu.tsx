import { Cloud, FolderPlus, Monitor, X } from 'lucide-react';

type Props = {
  driveUrl: string;
  isProcessing: boolean;
  processStatus: string;
  onDriveUrlChange: (value: string) => void;
  onConnectFolder: () => void;
  onConnectDrive: () => void;
};

export default function FolderMenu({
  driveUrl, isProcessing, processStatus, onDriveUrlChange, onConnectFolder, onConnectDrive,
}: Props) {
  // React 18 forwards lowercase popover attributes to Chromium.
  const target = { popovertarget: 'folder-menu' };

  return (
    <div onKeyDown={event => {
      if (event.key === 'Escape' || event.code === 'Space') event.stopPropagation();
    }}>
      <button
        {...target}
        className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-400/20"
      >
        <FolderPlus size={16} /> Add Folder
      </button>
      <aside
        {...{ popover: 'auto' }}
        id="folder-menu"
        aria-labelledby="folder-menu-title"
        className="fixed inset-auto [right:anchor(right)] [top:anchor(bottom)] m-0 mt-2 max-h-[calc(100vh-12rem)] overflow-y-auto w-80 rounded-2xl border border-white/10 bg-zinc-900 p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="folder-menu-title" className="text-base font-bold">Add Folder</h2>
          <button {...target} aria-label="Close folder menu" className="rounded p-1 text-zinc-400 hover:text-white">
            <X size={16} />
          </button>
        </div>
        <div className="my-4 flex items-center gap-3 border-b border-white/10 pb-4">
          <Monitor size={18} className="text-cyan-400" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold">Local</h3>
            <p className="text-xs text-zinc-400">Device storage</p>
          </div>
          <button
            disabled={isProcessing}
            onClick={onConnectFolder}
            className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15 disabled:opacity-50"
          >
            Select folder
          </button>
        </div>
        <form onSubmit={event => {
          event.preventDefault();
          if (!isProcessing && driveUrl.trim()) onConnectDrive();
        }}>
          <label htmlFor="drive-url" className="flex items-center gap-3 text-sm font-semibold">
            <Cloud size={18} className="text-cyan-400" /> Cloud
          </label>
          <input
            id="drive-url"
            placeholder="Paste Google Drive folder link"
            value={driveUrl}
            onChange={event => onDriveUrlChange(event.target.value)}
            disabled={isProcessing}
            className="my-3 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-xs outline-none focus:border-cyan-400"
          />
          <button
            disabled={isProcessing || !driveUrl.trim()}
            className="w-full rounded-lg bg-cyan-400 py-2.5 text-xs font-bold text-black hover:bg-cyan-300 disabled:opacity-50"
          >
            Connect
          </button>
        </form>
        {isProcessing && <p role="status" className="mt-3 text-xs text-cyan-300">{processStatus}</p>}
      </aside>
    </div>
  );
}
