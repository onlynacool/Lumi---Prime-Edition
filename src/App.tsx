import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Play, Pause, SkipForward, SkipBack, Edit2,
  ChevronDown, Music, Image as ImageIcon,
  Shuffle, Repeat, UploadCloud, ChevronLeft, Trash2, ListMusic, Cloud, Monitor, Search, X,
} from 'lucide-react';
import { LumiAudio, LumiSong } from './types';
import { store, Playlist } from './store';
import CatPet from './CatPet';
import { GOOGLE_DRIVE_API_KEY } from './driveConfig';

const formatTime = (ms: number) => {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// --- SUB-COMPONENTS ---

const getDefaultArt = (id: string | undefined, list: string[]) => {
  if (!id || list.length === 0) return list[0] || '/logo.png';
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return list[Math.abs(hash) % list.length];
};

const ArtThumb = ({ cover, songId, defaultArts, className = "w-full h-full", alt = "" }: { cover: string | null, songId?: string, defaultArts: string[], className?: string, alt?: string }) => {
  const fallback = getDefaultArt(songId, defaultArts);
  return (
    <img
      src={cover || fallback}
      alt={alt}
      className={`object-cover ${className}`}
      onError={(e) => { (e.target as HTMLImageElement).src = fallback; }}
    />
  );
};

export default function App() {
  const [defaultArts, setDefaultArts] = useState<string[]>(['/logo.png']);

  useEffect(() => {
    let cancelled = false;

    const discover = async () => {
      try {
        // Electron returns the real filenames from public/default album.
        // Uses relative Electron/Vite asset paths, and filenames do not have to follow
        // default-art-1.gif, default-art-2.gif, etc.
        const result = await window.lumiAPI.listDefaultArt();
        const files = result?.files ?? [];

        const found = files
          .filter((file: string) => /\.(gif|png|jpe?g|webp)$/i.test(file))
          .map(
            (file: string) =>
              `./default%20album/${encodeURIComponent(file)}`
          );

        console.log('Discovered default arts in "default album":', found);

        if (!cancelled && found.length > 0) {
          setDefaultArts(found);
        }
      } catch (error) {
        console.error('Failed to discover default album art:', error);
      }
    };

    void discover();

    return () => {
      cancelled = true;
    };
  }, []);

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [activeView, setActiveView] = useState<'home' | 'playlist'>('home');
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [currentSongs, setCurrentSongs] = useState<LumiSong[]>([]);
  const [sortOrder, setSortOrder] = useState<{ field: 'name' | 'date'; direction: 'asc' | 'desc' }>({ field: 'name', direction: 'asc' });
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [playlistScroll, setPlaylistScroll] = useState(0);

  const [playlistSearch, setPlaylistSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  const [queue, setQueue] = useState<LumiSong[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState(2);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isVinylMode, setIsVinylMode] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCover, setEditCover] = useState<string | null>(null);
  const [currentCover, setCurrentCover] = useState<string | null>(null);

  // Refs for back button logic
  const lastBackPress = useRef<number>(0);
  const activeViewRef = useRef(activeView);
  const isFullScreenRef = useRef(isFullScreen);
  const isQueueOpenRef = useRef(isQueueOpen);

  useEffect(() => { activeViewRef.current = activeView; }, [activeView]);
  useEffect(() => { isFullScreenRef.current = isFullScreen; }, [isFullScreen]);
  useEffect(() => { isQueueOpenRef.current = isQueueOpen; }, [isQueueOpen]);

  // Use refs to handle state updates inside listeners without stale closures
  const currentIndexRef = useRef(currentIndex);
  const queueRef = useRef(queue);

  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);
  useEffect(() => { queueRef.current = queue; }, [queue]);

  const currentPlayingSong = currentIndex >= 0 ? queue[currentIndex] : null;

  const BRAND_TEXT = "text-cyan-400";
  const BRAND_BG = "bg-cyan-500";
  const BRAND_HOVER_BORDER = "hover:border-cyan-400";

  const sortedSongs = useMemo(() => {
    return [...currentSongs].sort((a, b) => {
      if (sortOrder.field === 'name') {
        const valA = a.title.toLowerCase();
        const valB = b.title.toLowerCase();
        return sortOrder.direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else if (sortOrder.field === 'date') {
        const valA = a.dateModified || 0;
        const valB = b.dateModified || 0;
        return sortOrder.direction === 'asc' ? valA - valB : valB - valA;
      }
      return 0;
    });
  }, [currentSongs, sortOrder]);

  const searchedSongs = useMemo(() => {
  const query = playlistSearch.trim().toLowerCase();

  if (!query) return sortedSongs;

  return sortedSongs.filter((song) => {
    const title = song.title?.toLowerCase() ?? '';
    const artist = song.artist?.toLowerCase() ?? '';
    const album = song.album?.toLowerCase() ?? '';
    const format = song.format?.toLowerCase() ?? '';

    return (
      title.includes(query) ||
      artist.includes(query) ||
      album.includes(query) ||
      format.includes(query)
      );
    });
  }, [sortedSongs, playlistSearch]);

  useEffect(() => {
    if (currentPlayingSong) {
      if (!currentPlayingSong.cover && !currentPlayingSong.isRemote) {
        LumiAudio.getArtwork({ uri: currentPlayingSong.uri }).then(res => {
          if (res.cover) setCurrentCover(res.cover);
          else setCurrentCover(null);
        });
      } else {
        setCurrentCover(currentPlayingSong.cover);
      }
    } else {
      setCurrentCover(null);
    }
  }, [currentPlayingSong]);

  useEffect(() => {
    loadPlaylists();

    // Load last session on startup ONLY IF current queue is empty
    store.getLastSession().then(session => {
      if (session && session.queue.length > 0 && queueRef.current.length === 0) {
        setQueue(session.queue);
        setCurrentIndex(session.currentIndex);
        LumiAudio.setPlaylist({
          songs: session.queue,
          index: session.currentIndex,
          autoPlay: false
        });
      }
    });

    const statusListener = LumiAudio.addListener('playbackStatus', (data) => {
      setIsPlaying(data.isPlaying);
      setProgress(data.positionMs);
      setDuration(data.durationMs);

      if (data.currentIndex !== -1 && data.currentIndex !== currentIndexRef.current) {
        const currentSongInService = queueRef.current[data.currentIndex];
        if (currentSongInService) {
           setCurrentIndex(data.currentIndex);
        }
      }
      setShuffleMode(data.shuffleMode);
      setRepeatMode(data.repeatMode);
    });

    const endedListener = LumiAudio.addListener('trackEnded', () => LumiAudio.next());
    const nextListener  = LumiAudio.addListener('remoteNext',  () => LumiAudio.next());
    const prevListener  = LumiAudio.addListener('remotePrev',  () => LumiAudio.previous());

    return () => {
      statusListener.then(l => l.remove());
      endedListener.then(l => l.remove());
      nextListener.then(l => l.remove());
      prevListener.then(l => l.remove());
    };
  }, []);

  // Windows / Chromium Media Session.
  // Keep this in App.tsx so publishing notification metadata never interferes
  // with the HTMLAudioElement source/loading path.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentPlayingSong) return;

    const artwork = currentCover
      ? [
          { src: currentCover, sizes: '512x512' },
          { src: currentCover, sizes: '256x256' },
          { src: currentCover, sizes: '128x128' }
        ]
      : [];

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentPlayingSong.title || 'Unknown Title',
        artist: currentPlayingSong.artist || 'Unknown Artist',
        album: currentPlayingSong.album || currentPlaylist?.name || 'Lumi',
        artwork
      });
    } catch (error) {
      console.warn('Could not publish Lumi media metadata:', error);
    }

    const setAction = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler
    ) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Some Chromium/Windows combinations do not expose every action.
      }
    };

    setAction('play', () => { void LumiAudio.resume(); });
    setAction('pause', () => { void LumiAudio.pause(); });
    setAction('previoustrack', () => { void LumiAudio.previous(); });
    setAction('nexttrack', () => { void LumiAudio.next(); });

    setAction('seekto', details => {
      if (typeof details.seekTime === 'number') {
        void LumiAudio.seekTo({ positionMs: details.seekTime * 1000 });
      }
    });

    return () => {
      try { navigator.mediaSession.setActionHandler('play', null); } catch {}
      try { navigator.mediaSession.setActionHandler('pause', null); } catch {}
      try { navigator.mediaSession.setActionHandler('previoustrack', null); } catch {}
      try { navigator.mediaSession.setActionHandler('nexttrack', null); } catch {}
      try { navigator.mediaSession.setActionHandler('seekto', null); } catch {}
    };
  }, [
    currentPlayingSong?.id,
    currentPlayingSong?.title,
    currentPlayingSong?.artist,
    currentPlayingSong?.album,
    currentCover,
    currentPlaylist?.name
  ]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {}
  }, [isPlaying]);

  // Persist session changes
  useEffect(() => {
    if (queue.length > 0 && currentIndex >= 0) {
      store.saveLastSession(queue, currentIndex);
    }
  }, [queue, currentIndex]);

  const loadPlaylists = async () => {
    const data = await store.getAllPlaylists();
    setPlaylists(data);
  };

  const handleConnectFolder = async () => {
    try {
      setIsProcessing(true);
      setProcessStatus('Opening folder picker...');
      const folder = await LumiAudio.pickFolder();
      setProcessStatus('Scanning for audio files...');
      const { songs } = await LumiAudio.scanFolder({ uri: folder.uri });
      if (songs.length === 0) {
        alert('No supported audio files found in that folder.');
        setIsProcessing(false);
        return;
      }
      const playlist: Playlist = {
        id: folder.uri,
        name: folder.name || 'New Playlist',
        folderUri: folder.uri,
        cover: songs.find(s => s.cover)?.cover ?? null,
        createdAt: Date.now(),
        type: 'local'
      };
      await store.savePlaylist(playlist);
      await store.saveSongs(playlist.id, songs);
      await loadPlaylists();
      setIsProcessing(false);
    } catch (e) {
      console.error(e);
      setIsProcessing(false);
    }
  };

  const fetchAllDriveFiles = async (folderId: string) => {
    let allFiles: any[] = [];
    let nextPageToken = "";
    do {
      const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false&fields=nextPageToken,files(id,name,mimeType,modifiedTime,size)&pageSize=1000&key=${GOOGLE_DRIVE_API_KEY}${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      allFiles = [...allFiles, ...data.files];
      nextPageToken = data.nextPageToken || "";
    } while (nextPageToken);
    return allFiles;
  };

  const handleConnectDrive = async () => {
    if (!driveUrl) return alert('Please paste a Drive folder link');
    const match = driveUrl.match(/[-\w]{25,}/);
    const folderId = match ? match[0] : null;
    if (!folderId) return alert('Invalid Drive folder link');
    try {
      setIsProcessing(true);
      setProcessStatus('Connecting to Drive...');
      const folderRes = await fetch(`https://www.googleapis.com/drive/v3/files/${folderId}?key=${GOOGLE_DRIVE_API_KEY}`);
      const folderData = await folderRes.json();
      if (folderData.error) throw new Error(folderData.error.message);
      setProcessStatus('Fetching all songs...');
      const allFiles = await fetchAllDriveFiles(folderId);
      const audioFiles = allFiles.filter((f: any) => f.mimeType.startsWith('audio/'));
      if (audioFiles.length === 0) {
        alert('No audio files found in that Drive folder.');
        setIsProcessing(false);
        return;
      }
      const songs: LumiSong[] = audioFiles.map((f: any) => ({
        id: f.id,
        uri: `https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${GOOGLE_DRIVE_API_KEY}`,
        title: f.name.replace(/\.[^/.]+$/, ""),
        artist: "Lumi ~ cloud stream",
        album: folderData.name,
        cover: null,
        durationMs: 0,
        dateModified: new Date(f.modifiedTime).getTime(),
        format: f.name.split('.').pop() || 'mp3',
        isRemote: true
      }));
      const playlist: Playlist = {
        id: folderId,
        name: folderData.name,
        folderUri: driveUrl,
        cover: null,
        createdAt: Date.now(),
        type: 'drive'
      };
      await store.savePlaylist(playlist);
      await store.saveSongs(playlist.id, songs);
      await loadPlaylists();
      setDriveUrl('');
      setIsProcessing(false);
    } catch (e: any) {
      alert(`Drive Error: ${e.message}`);
      setIsProcessing(false);
    }
  };

  const rescanPlaylist = async (playlist: Playlist) => {
    setIsProcessing(true);
    setProcessStatus('Refreshing...');
    try {
      if (playlist.type === 'drive') {
        const match = playlist.folderUri.match(/[-\w]{25,}/);
        const folderId = match ? match[0] : null;
        if (!folderId) throw new Error("Invalid link");
        const allFiles = await fetchAllDriveFiles(folderId);
        const songs: LumiSong[] = allFiles.filter((f: any) => f.mimeType.startsWith('audio/')).map((f: any) => ({
          id: f.id,
          uri: `https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${GOOGLE_DRIVE_API_KEY}`,
          title: f.name.replace(/\.[^/.]+$/, ""),
          artist: "Lumi ~ cloud stream",
          album: playlist.name,
          cover: null,
          durationMs: 0,
          dateModified: new Date(f.modifiedTime).getTime(),
          format: f.name.split('.').pop() || 'mp3',
          isRemote: true
        }));
        await store.saveSongs(playlist.id, songs);
        if (currentPlaylist?.id === playlist.id) setCurrentSongs(songs);
      } else {
        const { valid } = await LumiAudio.verifyFolderAccess({ uri: playlist.folderUri });
        if (!valid) return alert('Access lost. Please reconnect folder.');
        const { songs } = await LumiAudio.scanFolder({ uri: playlist.folderUri });
        await store.saveSongs(playlist.id, songs);
        if (currentPlaylist?.id === playlist.id) setCurrentSongs(songs);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const openPlaylist = async (playlist: Playlist) => {
    setCurrentPlaylist(playlist);
    const songs = await store.getSongs(playlist.id);
    setCurrentSongs(songs);
    setActiveView('playlist');
  };

  const saveEdits = async () => {
    if (!currentPlaylist) return;
    const updated: Playlist = { ...currentPlaylist, name: editName.trim() || currentPlaylist.name, cover: editCover };
    await store.savePlaylist(updated);
    setCurrentPlaylist(updated);
    await loadPlaylists();
    setIsEditing(false);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditCover(await fileToBase64(file));
  };

  const deletePlaylist = async (playlist: Playlist, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Remove "${playlist.name}"?`)) return;
    await store.deletePlaylist(playlist.id);
    await loadPlaylists();
  };

  const playSong = useCallback(async (songs: LumiSong[], index: number) => {
    setQueue(songs);
    setCurrentIndex(index);
    await LumiAudio.setPlaylist({ songs, index, autoPlay: true });
  }, []);

  const togglePlay = async () => {
    if (currentIndex === -1) return;
    if (isPlaying) await LumiAudio.pause();
    else await LumiAudio.resume();
  };

  const toggleRepeat = async () => {
    let nextMode = 0;
    if (repeatMode === 0) nextMode = 2;
    else if (repeatMode === 2) nextMode = 1;
    else if (repeatMode === 1) nextMode = 0;
    await LumiAudio.setRepeat({ mode: nextMode });
  };

  const returnToLibrary = () => {
  // Navigate back to Lumi's main menu.
  setActiveView('home');

  // Reset playlist-specific UI.
  setPlaylistScroll(0);
  setPlaylistSearch('');
  setIsEditing(false);
};


  // ---------- Desktop keyboard shortcuts ----------
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;

      return (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable ||
        Boolean(
          target.closest(
            'input, textarea, select, [contenteditable="true"], [role="textbox"]'
          )
        )
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      if (
        event.code === 'Space' &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey
      ) {
        event.preventDefault();
        if (currentIndexRef.current >= 0) {
          if (isPlaying) void LumiAudio.pause();
          else void LumiAudio.resume();
        }
        return;
      }

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
        void LumiAudio.next();
        return;
      }

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();
        void LumiAudio.previous();
        return;
      }

      if (event.key === 'Escape') {
        if (isQueueOpenRef.current) {
          event.preventDefault();
          setIsQueueOpen(false);
          return;
        }

        if (isFullScreenRef.current) {
          event.preventDefault();
          setIsFullScreen(false);
          return;
        }

        if (activeViewRef.current === 'playlist') {
          event.preventDefault();
          setActiveView('home');
          setPlaylistScroll(0);
          setPlaylistSearch('');
          setIsEditing(false);
          return;
        }

        return;
      }

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key.toLowerCase() === 'q'
      ) {
        event.preventDefault();
        setIsQueueOpen(open => !open);
        return;
      }

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key.toLowerCase() === 'n'
      ) {
        if (queueRef.current[currentIndexRef.current]) {
          event.preventDefault();
          setIsFullScreen(open => !open);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying]);

  // Preserve the unshuffled queue so Shuffle can be toggled without restarting audio.
  const originalQueueRef = useRef<LumiSong[]>([]);

  const toggleShuffle = async () => {
    const newMode = !shuffleMode;

    if (currentIndex < 0 || queue.length === 0 || !currentPlayingSong) {
      setShuffleMode(newMode);
      await LumiAudio.setShuffle({ enabled: newMode });
      return;
    }

    if (newMode) {
      // Keep the current song exactly where it is and randomize only upcoming tracks.
      // Past tracks remain history; QueueSidebar intentionally does not display them.
      originalQueueRef.current = [...queue];

      const historyAndCurrent = queue.slice(0, currentIndex + 1);
      const upcoming = [...queue.slice(currentIndex + 1)];

      // Fisher-Yates shuffle for a proper in-place random ordering.
      for (let i = upcoming.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [upcoming[i], upcoming[j]] = [upcoming[j], upcoming[i]];
      }

      const shuffledQueue = [...historyAndCurrent, ...upcoming];

      setQueue(shuffledQueue);
      await LumiAudio.updateQueue({
        songs: shuffledQueue,
        index: currentIndex
      });
    } else {
      // Restore the active playlist's current sort order.
      // If the playlist is not currently loaded (for example a restored session),
      // fall back to the queue captured when Shuffle was enabled.
      const capturedOriginal = originalQueueRef.current;
      const sortedContainsCurrent = sortedSongs.some(
        song => song.id === currentPlayingSong.id
      );

      const restoredQueue =
        sortedSongs.length > 0 && sortedContainsCurrent
          ? [...sortedSongs]
          : capturedOriginal.length > 0
            ? [...capturedOriginal]
            : [...queue];

      const restoredIndex = restoredQueue.findIndex(
        song => song.id === currentPlayingSong.id
      );

      const safeIndex = restoredIndex >= 0 ? restoredIndex : currentIndex;

      setQueue(restoredQueue);
      setCurrentIndex(safeIndex);

      await LumiAudio.updateQueue({
        songs: restoredQueue,
        index: safeIndex
      });

      originalQueueRef.current = [];
    }

    setShuffleMode(newMode);
    await LumiAudio.setShuffle({ enabled: newMode });
  };

  const shufflePlay = async () => {
    if (currentSongs.length === 0) return;
    const shuffled = [...currentSongs].sort(() => Math.random() - 0.5);
    setQueue(shuffled);
    setCurrentIndex(0);
    await LumiAudio.setPlaylist({ songs: shuffled, index: 0 });
  };

  const handleSeek = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const ms = Number(e.target.value);
    setProgress(ms);
    await LumiAudio.seekTo({ positionMs: ms });
  };

  const localPlaylists = playlists.filter(p => !p.type || p.type === 'local');
  const drivePlaylists = playlists.filter(p => p.type === 'drive');

  return (
    <div className="fixed inset-0 bg-black text-white flex flex-col font-sans overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        {activeView === 'home' && (
          <main className="absolute inset-0 overflow-y-auto scroll-smooth touch-pan-y p-6 pt-12 pb-32">
            <div className="flex items-center gap-3 mb-8">
              <img src="./logo.png" alt="Lumi" className="w-14 h-14 rounded-2xl object-cover shadow-lg" />
              <div>
                <h1 className="text-4xl font-black leading-tight">Lumi</h1>
                <p className="text-zinc-400 text-sm font-medium">Your Music Companion.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-10">
              <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-between text-center min-h-[160px]">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center mb-2"><Monitor size={20} className="text-white" /></div>
                  <h3 className="text-sm font-bold">Local</h3>
                  <p className="text-[10px] text-zinc-500 leading-tight">Device storage</p>
                </div>
                <button onClick={handleConnectFolder} disabled={isProcessing} className="w-full mt-4 py-2.5 rounded-xl font-bold bg-white/5 border border-white/10 text-[11px] flex items-center justify-center gap-2 active:scale-95 transition-transform"><UploadCloud size={14} className={BRAND_TEXT} />{isProcessing && processStatus.includes('Folder') ? '...' : 'Select'}</button>
              </div>
              <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-between text-center min-h-[160px]">
                <div className="flex flex-col items-center w-full">
                  <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center mb-2"><Cloud size={20} className={BRAND_TEXT} /></div>
                  <h3 className="text-sm font-bold">Cloud</h3>
                  <input type="text" placeholder="Paste link..." value={driveUrl} onChange={e => setDriveUrl(e.target.value)} className="w-full bg-black/40 border border-zinc-800 rounded-lg px-2 py-1.5 mt-2 text-[10px] outline-none focus:border-cyan-500/50 text-center" />
                </div>
                <button onClick={handleConnectDrive} disabled={isProcessing} className={`w-full mt-3 py-2.5 rounded-xl font-bold ${BRAND_BG} text-black text-[11px] flex items-center justify-center active:scale-95 transition-transform`}>{isProcessing && processStatus.includes('Drive') ? '...' : 'Connect'}</button>
              </div>
            </div>

            {localPlaylists.length > 0 && (
              <div className="mb-10">
                <h2 className="text-xl font-black mb-6 px-1">Local Playlists</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {localPlaylists.map(pl => (
                    <div key={pl.id} onClick={() => openPlaylist(pl)} className="bg-zinc-900/50 hover:bg-zinc-800 rounded-2xl p-4 cursor-pointer transition-all group relative border border-white/5 active:scale-[0.97]">
                      <button onClick={(e) => deletePlaylist(pl, e)} className="absolute top-3 right-3 bg-black/80 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={16} /></button>
                      <div className="aspect-square w-full rounded-xl overflow-hidden bg-zinc-800 mb-4 shadow-xl"><ArtThumb cover={pl.cover} songId={pl.id} defaultArts={defaultArts} alt={pl.name} /></div>
                      <p className="font-bold text-sm truncate">{pl.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drivePlaylists.length > 0 && (
              <div className="mb-10">
                <h2 className="text-xl font-black mb-6 px-1 flex items-center gap-2"><Cloud size={20} className={BRAND_TEXT}/> Drive Playlists</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {drivePlaylists.map(pl => (
                    <div key={pl.id} onClick={() => openPlaylist(pl)} className="bg-zinc-900/50 hover:bg-zinc-800 rounded-2xl p-4 cursor-pointer transition-all group relative border border-white/5 active:scale-[0.97]">
                      <button onClick={(e) => deletePlaylist(pl, e)} className="absolute top-3 right-3 bg-black/80 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={16} /></button>
                      <div className="aspect-square w-full rounded-xl overflow-hidden bg-zinc-800 mb-4 shadow-xl flex items-center justify-center">
                        <ArtThumb cover={pl.cover} songId={pl.id} defaultArts={defaultArts} alt={pl.name} />
                        {!pl.cover && <div className="absolute inset-0 flex items-center justify-center bg-black/20"><Cloud size={48} className="text-white/20" /></div>}
                      </div>
                      <p className="font-bold text-sm truncate">{pl.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        {activeView === 'playlist' && currentPlaylist && (
          <div className="absolute inset-0 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
            {/* STICKY COMPACT HEADER */}
            <div className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 px-6 pt-10 pb-4 flex items-center gap-3 ${playlistScroll > 150 ? 'bg-zinc-950/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'}`}>
              <button onClick={returnToLibrary} className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors flex-shrink-0" title="Back to Library">
                <ChevronLeft size={28} />
              </button>

              <h2 className={`font-black truncate transition-all duration-300 flex-1 text-center ${playlistScroll > 150 ? 'opacity-100 translate-y-0 text-lg' : 'opacity-0 -translate-y-4 text-base'}`}>
                {currentPlaylist.name}
              </h2>

              <button onClick={() => rescanPlaylist(currentPlaylist)} className="ml-auto text-[10px] font-bold text-zinc-400 border border-zinc-800 bg-zinc-900/50 rounded-full px-4 py-1.5 hover:bg-zinc-800 transition-colors flex-shrink-0">
                Refresh
              </button>
            </div>

            <div
              onScroll={(e) => setPlaylistScroll(e.currentTarget.scrollTop)}
              className="flex-1 overflow-y-auto scroll-smooth touch-pan-y"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {/* LARGE EXPANDED HEADER SECTION (The 50% starting view) */}
              <div className="relative w-full pt-28 px-6 pb-8 flex flex-col items-center overflow-hidden">
                {/* Background Glow */}
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-20 pointer-events-none transition-opacity duration-500 ${BRAND_BG} blur-[100px] rounded-full`} style={{ opacity: Math.max(0, 0.2 - playlistScroll / 1000) }} />

                <div
                  className="transition-all duration-300 ease-out flex flex-col items-center w-full"
                  style={{
                    opacity: Math.max(0, 1 - playlistScroll / 250),
                    transform: `scale(${Math.max(0.7, 1 - playlistScroll / 1000)}) translateY(${playlistScroll * 0.2}px)`
                  }}
                >
                  <div className="w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden bg-zinc-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center justify-center relative group border border-white/10 mb-8">
                    <ArtThumb cover={currentPlaylist.cover} songId={currentPlaylist.id} defaultArts={defaultArts} />
                    {isEditing && (
                      <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 cursor-pointer opacity-100">
                        <ImageIcon size={28} />
                        <span className="text-xs font-semibold">Choose photo</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                      </label>
                    )}
                  </div>

                  <div className="text-center w-full px-4">
                    {isEditing ? (
                      <div className="flex flex-col gap-3 max-w-md mx-auto">
                        <input value={editName} onChange={e => setEditName(e.target.value)} className="bg-zinc-800 text-2xl font-black rounded-md px-3 py-2 w-full outline-none border border-cyan-500/30 focus:border-cyan-500 text-center" />
                        <div className="flex gap-2 justify-center">
                          <button onClick={saveEdits} className={`${BRAND_BG} text-black px-5 py-2 rounded-full font-bold text-sm shadow-lg`}>Save</button>
                          <button onClick={() => { setIsEditing(false); setEditCover(null); }} className="bg-zinc-800 border border-zinc-700 px-5 py-2 rounded-full font-bold text-sm">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <h1 onClick={() => { setIsEditing(true); setEditName(currentPlaylist.name); setEditCover(currentPlaylist.cover); }} className="text-4xl md:text-6xl font-black mb-3 cursor-pointer hover:underline truncate inline-flex items-center gap-3 group">
                        {currentPlaylist.name}
                        <Edit2 size={20} className="text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h1>
                    )}
                    <p className="text-zinc-400 text-sm font-bold tracking-wide uppercase opacity-60">
                      {sortedSongs.length} songs · {currentPlaylist.type === 'drive' ? 'Cloud' : 'Local'}
                    </p>
                  </div>
                </div>
              </div>

              {/* ACTION BAR (Play/Shuffle/Sort) - Becomes sticky below the top bar */}
              <div className={`sticky top-[88px] z-20 px-6 py-4 flex items-center gap-4 transition-colors duration-300 ${playlistScroll > 320 ? 'bg-zinc-950/95 backdrop-blur-md border-b border-white/5' : 'bg-transparent'}`}>
                <button onClick={() => sortedSongs.length > 0 && playSong(sortedSongs, 0)} className={`w-14 h-14 ${BRAND_BG} rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-xl active:scale-95`}>
                  <Play size={30} className="text-black ml-1" fill="currentColor" />
                </button>
                <button onClick={shufflePlay} className="w-11 h-11 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg active:scale-95">
                  <Shuffle size={22} className={BRAND_TEXT} />
                </button>

                <div className="relative w-[320px] max-w-[32vw]">
                <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"/>
                <input type="text" value={playlistSearch} onChange={(e) => setPlaylistSearch(e.target.value)} placeholder="Search songs..."
    spellCheck={false}
    className="
      w-full
      h-11
      pl-11
      pr-10
      rounded-full
      bg-[#101010]
      border
      border-white/10
      text-sm
      font-semibold
      text-zinc-200
      placeholder:text-zinc-600
      outline-none
      transition-all
      focus:border-cyan-500/40
      focus:bg-[#131313]
      focus:ring-2
      focus:ring-cyan-500/5
    "
  />

  {playlistSearch && (
    <button
      type="button"
      onClick={() => setPlaylistSearch('')}
      className="
        absolute
        right-3
        top-1/2
        -translate-y-1/2
        w-7
        h-7
        rounded-full
        flex
        items-center
        justify-center
        text-zinc-600
        hover:text-white
        hover:bg-white/5
        transition-all
      "
      title="Clear search"
    >
      <X size={15} />
    </button>
  )}
</div>

                <div className="ml-auto">
                  <select
                    value={`${sortOrder.field}-${sortOrder.direction}`}
                    onChange={(e) => { const [field, direction] = e.target.value.split('-') as [any, any]; setSortOrder({ field, direction }); }}
                    className="bg-zinc-900/80 border border-zinc-800 text-[10px] font-black tracking-tighter uppercase text-zinc-400 rounded-full px-4 py-2 outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    <option value="name-asc">A-Z</option>
                    <option value="name-desc">Z-A</option>
                    <option value="date-desc">Newest</option>
                    <option value="date-asc">Oldest</option>
                  </select>
                </div>
              </div>

{/* SONG LIST */}              
<div className="px-4 pt-2 pb-40 space-y-1 relative z-10">
  {searchedSongs.map((song) => {
    const isCurrent = currentPlayingSong?.id === song.id;

    // Find this song inside the exact queue we are going to play.
    const songIndex = sortedSongs.findIndex(
      (item) => item.id === song.id
    );

    return (
      <div
        key={song.id}
        onClick={() => playSong(sortedSongs, songIndex)}
        className={`
          flex items-center gap-4 p-3 rounded-xl
          cursor-pointer
          hover:bg-white/5
          transition-all
          group
          ${isCurrent ? 'bg-cyan-500/10' : ''}
        `}
      >
        {/* ARTWORK */}
        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800 border border-white/5 relative">
          <ArtThumb
            cover={song.cover}
            songId={song.id}
            defaultArts={defaultArts}
          />

          {isCurrent && isPlaying && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="flex gap-0.5 items-end h-4">
                <div className="w-0.5 bg-cyan-400 animate-music-bar-1" />
                <div className="w-0.5 bg-cyan-400 animate-music-bar-2" />
                <div className="w-0.5 bg-cyan-400 animate-music-bar-3" />
              </div>
            </div>
          )}
        </div>

        {/* SONG INFO */}
        <div className="truncate flex-1">
          <p
            className={`
              font-bold truncate text-sm
              ${isCurrent ? BRAND_TEXT : 'text-zinc-100'}
            `}
          >
            {song.title}
          </p>

          <p className="text-xs text-zinc-500 font-medium truncate">
            {song.artist || 'Unknown Artist'}
          </p>
        </div>

        {/* CLOUD INDICATOR */}
        {song.isRemote && (
          <Cloud
            size={14}
            className="text-zinc-700 flex-shrink-0"
          />
        )}

        {/* FORMAT */}
        <span className="text-[10px] tracking-wider uppercase text-zinc-600 font-black">
          {song.format}
        </span>
      </div>
    );
  })}

  {/* SEARCH: NO RESULTS */}
  {playlistSearch.trim() && searchedSongs.length === 0 && (
    <div className="py-20 text-center">
      <Search
        size={30}
        className="mx-auto mb-4 text-zinc-700"
      />

      <p className="text-zinc-400 font-bold">
        No songs found
      </p>

      <p className="text-zinc-600 text-sm mt-1">
        No matches for "{playlistSearch}"
      </p>

      <button
        type="button"
        onClick={() => setPlaylistSearch('')}
        className={`
          mt-5
          px-5 py-2
          rounded-full
          bg-zinc-900
          border border-zinc-800
          text-xs font-bold
          text-zinc-400
          hover:text-white
          hover:border-zinc-700
          transition-all
        `}
      >
        Clear search
      </button>
    </div>
  )}

  {/* PLAYLIST IS ACTUALLY EMPTY */}
  {!playlistSearch.trim() && sortedSongs.length === 0 && (
    <div className="flex flex-col items-center justify-center py-20 opacity-20">
      <Music size={64} />
      <p className="mt-4 font-bold">
        No songs found
      </p>
    </div>
  )}
</div>
            </div>
          </div>
        )}
      </div>

      <QueueSidebar isQueueOpen={isQueueOpen} queue={queue} currentIndex={currentIndex} onClose={() => setIsQueueOpen(false)} onPlaySong={playSong} BRAND_TEXT={BRAND_TEXT} defaultArts={defaultArts} />

      {currentPlayingSong && (
        <div onClick={() => setIsFullScreen(true)} className="fixed bottom-0 left-0 right-0 h-[80px] bg-black/90 border-t border-white/5 backdrop-blur-lg flex items-center px-4 cursor-pointer z-40 animate-in slide-in-from-bottom duration-500">
          {/* Interactive mini-player seek bar */}
          <div className="absolute top-0 left-0 right-0 z-30 group" onClick={(e) => e.stopPropagation()}><input type="range" min={0} max={duration || 100} value={Math.min(progress, duration || 100)} onChange={handleSeek} aria-label="Seek through current song" className="lumi-mini-seek block w-full h-[5px] appearance-none cursor-pointer bg-transparent" style={{background: `linear-gradient(to right, #22d3ee 0%, #22d3ee ${duration ? (progress / duration) * 100 : 0}%, #27272a ${duration ? (progress / duration) * 100 : 0}%, #27272a 100%)`,}}/></div>
          <div className="flex items-center gap-3 flex-1 overflow-hidden"><ArtThumb cover={currentPlayingSong.cover || currentCover} songId={currentPlayingSong.id} defaultArts={defaultArts} className="w-14 h-14 rounded-lg object-cover shadow-lg border border-white/5 flex-shrink-0" /><div className="truncate"><h4 className="text-sm font-bold truncate pr-4">{currentPlayingSong.title}</h4><p className="text-xs text-zinc-500 font-black truncate">{currentPlayingSong.artist}</p></div></div>
          <div
  className="flex items-center gap-3 shrink-0"
  onClick={(e) => e.stopPropagation()}
>
  {/* Queue */}
  <button
    onClick={() => setIsQueueOpen(true)}
    className="
      w-10 h-10
      flex items-center justify-center
      rounded-full
      text-zinc-500
      hover:text-white
      hover:bg-white/5
      transition-all
      active:scale-95
    "
    title="Queue"
  >
    <ListMusic size={21} />
  </button>

  {/* Partition */}
  <div className="w-px h-8 bg-white/10 mx-1" />

  {/* Previous */}
  <button
    onClick={() => LumiAudio.previous()}
    disabled={!currentPlayingSong}
    className="
      w-10 h-10
      flex items-center justify-center
      rounded-full
      text-zinc-300
      hover:text-white
      hover:bg-white/5
      disabled:opacity-30
      disabled:pointer-events-none
      transition-all
      active:scale-90
    "
    title="Previous song"
  >
    <SkipBack size={21} fill="currentColor" />
  </button>

  {/* Play / Pause */}
  <button
    onClick={togglePlay}
    disabled={!currentPlayingSong}
    className={`
      w-12 h-12
      rounded-full
      flex items-center justify-center
      ${BRAND_BG}
      text-black
      shadow-[0_8px_24px_rgba(34,211,238,0.12)]
      hover:scale-105
      active:scale-95
      disabled:opacity-40
      disabled:pointer-events-none
      transition-transform
    `}
    title={isPlaying ? 'Pause' : 'Play'}
  >
    {isPlaying ? (
      <Pause size={22} fill="currentColor" />
    ) : (
      <Play size={22} fill="currentColor" className="ml-0.5" />
    )}
  </button>

  {/* Next */}
  <button
    onClick={() => LumiAudio.next()}
    disabled={!currentPlayingSong}
    className="
      w-10 h-10
      flex items-center justify-center
      rounded-full
      text-zinc-300
      hover:text-white
      hover:bg-white/5
      disabled:opacity-30
      disabled:pointer-events-none
      transition-all
      active:scale-90
    "
    title="Next song"
  >
    <SkipForward size={21} fill="currentColor" />
  </button>
</div>
        </div>
      )}

      {/* DESKTOP NOW PLAYING */}
      <div className={`fixed inset-0 bg-[#050505] z-50 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${isFullScreen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] opacity-[0.08] pointer-events-none ${BRAND_BG} blur-[160px] rounded-full`} />

        {currentPlayingSong && (
          <div className="relative z-10 h-full min-h-0 flex flex-col">
            <header className="h-20 shrink-0 px-7 lg:px-10 flex items-center border-b border-white/5 bg-black/20 backdrop-blur-xl">
              <button
                onClick={() => setIsFullScreen(false)}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-all"
                title="Close Now Playing"
              >
                <ChevronDown size={24} />
              </button>

              <div className="flex-1 min-w-0 text-center px-6">
                <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-600 font-black">Now Playing</p>
                <p className="text-xs font-bold text-zinc-300 truncate mt-1">
                  {currentPlaylist?.name || currentPlayingSong.album || 'Lumi'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsQueueOpen(true)}
                  className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-all"
                  title="Open queue"
                >
                  <ListMusic size={20} />
                </button>
                <button
                  onClick={() => setIsVinylMode(!isVinylMode)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${isVinylMode ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400' : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07]'}`}
                  title="Toggle vinyl mode"
                >
                  <Music size={20} />
                </button>
              </div>
            </header>

            <main className="flex-1 min-h-0 overflow-y-auto">
              <div className="min-h-full max-w-[1500px] mx-auto px-8 lg:px-14 xl:px-20 py-8 lg:py-10 grid grid-cols-[minmax(320px,0.9fr)_minmax(420px,1.1fr)] gap-10 xl:gap-20 items-center">
                <section className="min-w-0 flex items-center justify-center">
                  {isVinylMode ? (
                    <div className="relative w-full max-w-[620px] aspect-square flex items-center justify-center">
                      <div className={`w-[88%] h-[88%] rounded-full bg-zinc-950 shadow-[0_35px_100px_rgba(0,0,0,0.75)] flex items-center justify-center border-[12px] border-[#111] relative overflow-hidden ${isPlaying ? 'animate-spin-slow' : ''}`}>
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className="absolute inset-0 rounded-full border border-white/5 opacity-[0.035]"
                            style={{ margin: `${i * 11}px` }}
                          />
                        ))}
                        <div className="w-[42%] h-[42%] rounded-full overflow-hidden border-8 border-[#080808] bg-zinc-900 relative z-10">
                          <ArtThumb
                            cover={currentPlayingSong.cover || currentCover}
                            songId={currentPlayingSong.id}
                            defaultArts={defaultArts}
                          />
                        </div>
                        <div className="absolute w-5 h-5 bg-[#050505] rounded-full border border-white/10 shadow-lg z-20" />
                      </div>

                      {/* Vinyl tonearm */}
<div
  className={`
    absolute
    top-[5%]
    right-[1%]
    w-[34%]
    h-[58%]
    pointer-events-none
    origin-[82%_12%]
    transition-transform
    duration-1000
    ease-out
    ${isPlaying ? 'rotate-[4deg]' : 'rotate-[-12deg]'}
  `}
>
  {/* Pivot housing */}
  <div
    className="
      absolute
      top-0
      right-[10%]
      w-9
      h-9
      rounded-full
      bg-zinc-700
      border-[5px]
      border-zinc-900
      shadow-[0_4px_15px_rgba(0,0,0,0.7)]
      z-30
    "
  >
    <div
      className="
        absolute
        inset-[7px]
        rounded-full
        bg-zinc-400
      "
    />
  </div>

  {/* Single continuous arm */}
  <div
    className="
      absolute
      top-[23px]
      right-[calc(10%+14px)]
      w-[7px]
      h-[76%]
      rounded-full
      bg-gradient-to-b
      from-zinc-300
      via-zinc-400
      to-zinc-600
      shadow-[2px_3px_8px_rgba(0,0,0,0.65)]
      origin-top
      rotate-[8deg]
      z-20
    "
  >
    {/* Arm joint / cartridge connector */}
    <div
      className="
        absolute
        -bottom-[5px]
        left-1/2
        -translate-x-1/2
        w-[8px]
        h-8
        rounded-full
        bg-zinc-500
      "
    />

    {/* Cartridge */}
    <div
      className="
        absolute
        -bottom-[23px]
        left-1/2
        -translate-x-[38%]
        w-12
        h-6
        rounded-[3px]
        bg-gradient-to-b
        from-zinc-300
        to-zinc-500
        border
        border-zinc-600
        shadow-[0_5px_12px_rgba(0,0,0,0.65)]
        rotate-[5deg]
        origin-left
        z-30
      "
    >
                         {/* Stylus */}
                         <div className="absolute bottom-[-9px] left-[72%] w-[2px] h-3 bg-zinc-300 rotate-[8deg] origin-top"/>
                        </div>
                      </div>
                     </div>
                    </div>
                  ) : (
                    <div className="relative w-full max-w-[620px] aspect-square rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.65)] group">
                      <ArtThumb
                        cover={currentPlayingSong.cover || currentCover}
                        songId={currentPlayingSong.id}
                        defaultArts={defaultArts}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/[0.025] pointer-events-none" />
                    </div>
                  )}
                </section>

                <section className="min-w-0 w-full max-w-[720px] justify-self-center lg:justify-self-start">
                  <div className="mb-8">
                    <p className={`text-xs uppercase tracking-[0.24em] font-black ${BRAND_TEXT} mb-3`}>
                      {currentPlayingSong.isRemote ? 'Cloud stream' : 'Local playback'}
                    </p>
                    <h1 className="text-4xl xl:text-6xl font-black tracking-[-0.035em] leading-[1.02] text-white break-words">
                      {currentPlayingSong.title}
                    </h1>
                    <p className="text-lg xl:text-xl font-bold text-zinc-400 mt-4 truncate">
                      {currentPlayingSong.artist || 'Unknown Artist'}
                    </p>
                    {currentPlayingSong.album && (
                      <p className="text-sm text-zinc-600 font-semibold mt-2 truncate">
                        {currentPlayingSong.album}
                      </p>
                    )}
                  </div>

                  <div className="mb-8">
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      value={Math.min(progress, duration || 100)}
                      onChange={handleSeek}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-cyan-400"
                      aria-label="Seek through song"
                    />
                    <div className="flex justify-between mt-3 text-[11px] text-zinc-500 font-black tracking-[0.12em]">
                      <span>{formatTime(progress)}</span>
                      <span>-{formatTime(Math.max(0, duration - progress))}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-5 xl:gap-7 mb-8">
                    <button
                      onClick={toggleShuffle}
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${shuffleMode ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                      title="Shuffle"
                    >
                      <Shuffle size={21} />
                    </button>

                    <button
                      onClick={() => LumiAudio.previous()}
                      className="w-14 h-14 rounded-full text-white hover:bg-white/5 flex items-center justify-center transition-all active:scale-95"
                      title="Previous"
                    >
                      <SkipBack size={30} fill="currentColor" />
                    </button>

                    <button
                      onClick={togglePlay}
                      className={`w-20 h-20 ${BRAND_BG} rounded-full flex items-center justify-center shadow-[0_15px_50px_rgba(34,211,238,0.18)] hover:scale-105 active:scale-95 transition-transform`}
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying
                        ? <Pause size={34} className="text-black" fill="currentColor" />
                        : <Play size={34} className="text-black ml-1.5" fill="currentColor" />}
                    </button>

                    <button
                      onClick={() => LumiAudio.next()}
                      className="w-14 h-14 rounded-full text-white hover:bg-white/5 flex items-center justify-center transition-all active:scale-95"
                      title="Next"
                    >
                      <SkipForward size={30} fill="currentColor" />
                    </button>

                    <button
                      onClick={toggleRepeat}
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all relative ${repeatMode > 0 ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                      title="Repeat"
                    >
                      <Repeat size={21} />
                      {repeatMode === 1 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-cyan-400 text-black text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center border-2 border-[#050505]">
                          1
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-white/5 bg-white/[0.025] px-4 py-3">
                      <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-600 font-black">Format</p>
                      <p className="text-sm text-zinc-300 font-bold mt-1 uppercase truncate">{currentPlayingSong.format || 'Audio'}</p>
                    </div>
                    <div className="rounded-2xl border border-white/5 bg-white/[0.025] px-4 py-3">
                      <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-600 font-black">Repeat</p>
                      <p className="text-sm text-zinc-300 font-bold mt-1 truncate">
                        {repeatMode === 1 ? 'One' : repeatMode === 2 ? 'All' : 'Off'}
                      </p>
                    </div>
                    <button
                      onClick={() => setIsQueueOpen(true)}
                      className="text-left rounded-2xl border border-white/5 bg-white/[0.025] hover:bg-white/[0.06] px-4 py-3 transition-colors"
                    >
                      <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-600 font-black">Up next</p>
                      <p className="text-sm text-zinc-300 font-bold mt-1 truncate">
                        {queue.length > 0 ? `${queue.length} tracks` : 'Queue'}
                      </p>
                    </button>
                  </div>
                </section>
              </div>
            </main>
          </div>
        )}
      </div>

      <CatPet />
    </div>
  );
}

function QueueSidebar({
  isQueueOpen,
  queue,
  currentIndex,
  onClose,
  onPlaySong,
  BRAND_TEXT,
  defaultArts
}: {
  isQueueOpen: boolean;
  queue: LumiSong[];
  currentIndex: number;
  onClose: () => void;
  onPlaySong: (songs: LumiSong[], index: number) => void;
  BRAND_TEXT: string;
  defaultArts: string[];
}) {
  const nowPlaying =
    currentIndex >= 0 && currentIndex < queue.length
      ? queue[currentIndex]
      : null;

  const nextUp =
    currentIndex >= 0
      ? queue.slice(currentIndex + 1)
      : queue;

  return (
    <div
      className={`fixed top-0 right-0 bottom-0 w-[390px] max-w-[92vw] bg-[#080808]/98 z-[60] shadow-[-24px_0_80px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out border-l border-white/5 backdrop-blur-xl ${
        isQueueOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="h-[88px] px-6 flex items-center justify-between border-b border-white/5 bg-zinc-900/20">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Queue</h2>
          <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-600 font-black mt-1">
            {nextUp.length} {nextUp.length === 1 ? 'track' : 'tracks'} up next
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-95"
          title="Close queue"
        >
          <ChevronLeft size={24} className="rotate-180" />
        </button>
      </div>

      {/* Scrollable queue body */}
      <div className="h-[calc(100%-88px)] overflow-y-auto px-4 pt-5 pb-32">
        {queue.length === 0 ? (
          <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center opacity-30">
            <Music size={48} />
            <p className="text-sm font-bold mt-4">Queue is empty</p>
          </div>
        ) : (
          <>
            {/* NOW PLAYING */}
            {nowPlaying && (
              <section className="mb-7">
                <p className="px-1 mb-3 text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-black">
                  Now Playing
                </p>

                <button
                  type="button"
                  onClick={() => onPlaySong(queue, currentIndex)}
                  className="w-full text-left flex items-center gap-4 p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 shadow-[0_12px_35px_rgba(0,0,0,0.18)] hover:bg-cyan-500/[0.14] transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-zinc-800 overflow-hidden border border-white/10 flex-shrink-0 shadow-lg">
                    <ArtThumb
                      cover={nowPlaying.cover}
                      songId={nowPlaying.id}
                      defaultArts={defaultArts}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-black truncate ${BRAND_TEXT}`}>
                      {nowPlaying.title}
                    </p>
                    <p className="text-[11px] text-zinc-300 font-semibold truncate mt-1">
                      {nowPlaying.artist || 'Unknown Artist'}
                    </p>
                  </div>

                  <div className="flex items-end gap-[2px] h-4 px-1" aria-hidden="true">
                    <span className="w-[2px] h-2 bg-cyan-400 rounded-full animate-music-bar-1" />
                    <span className="w-[2px] h-4 bg-cyan-400 rounded-full animate-music-bar-2" />
                    <span className="w-[2px] h-3 bg-cyan-400 rounded-full animate-music-bar-3" />
                  </div>
                </button>
              </section>
            )}

            {/* NEXT UP */}
            <section>
              <div className="px-1 mb-3 flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-black">
                  Next Up
                </p>
                <span className="text-[10px] text-zinc-700 font-black">
                  {nextUp.length}
                </span>
              </div>

              {nextUp.length === 0 ? (
                <div className="rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-8 text-center">
                  <Music size={24} className="mx-auto text-zinc-700" />
                  <p className="text-xs font-bold text-zinc-600 mt-3">
                    End of queue
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {nextUp.map((song, offset) => {
                    const actualIndex = currentIndex + 1 + offset;

                    return (
                      <button
                        type="button"
                        key={`${song.id}-${actualIndex}`}
                        onClick={() => onPlaySong(queue, actualIndex)}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-all group active:scale-[0.99]"
                      >
                        <div className="w-11 h-11 rounded-lg bg-zinc-800 overflow-hidden border border-white/5 flex-shrink-0">
                          <ArtThumb
                            cover={song.cover}
                            songId={song.id}
                            defaultArts={defaultArts}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-zinc-200 group-hover:text-white truncate transition-colors">
                            {song.title}
                          </p>
                          <p className="text-[10px] text-zinc-400 group-hover:text-zinc-300 font-semibold truncate mt-0.5">
                            {song.artist || 'Unknown Artist'}
                          </p>
                        </div>

                        <span className="text-[9px] uppercase tracking-wider text-zinc-500 group-hover:text-zinc-300 font-black flex-shrink-0">
                          {song.format}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

