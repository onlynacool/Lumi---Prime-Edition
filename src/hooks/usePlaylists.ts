import { useCallback, useEffect, useMemo, useState } from "react";
import { LumiAudio } from "../types";
import type { LumiSong } from "../types";
import { store } from "../store";
import type { Playlist } from "../store";
import { GOOGLE_DRIVE_API_KEY } from "../driveConfig";

export interface SortOrder {
  field: "name" | "date";
  direction: "asc" | "desc";
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
}

function extractDriveFolderId(value: string): string | null {
  const match = value.match(/[-\w]{25,}/);
  return match?.[0] ?? null;
}

function toDriveSong(file: DriveFile, album: string): LumiSong {
  return {
    id: file.id,
    uri: `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&key=${GOOGLE_DRIVE_API_KEY}`,
    title: file.name.replace(/\.[^/.]+$/, ""),
    artist: "Lumi ~ cloud stream",
    album,
    cover: null,
    durationMs: 0,
    dateModified: file.modifiedTime
      ? new Date(file.modifiedTime).getTime()
      : 0,
    format: file.name.split(".").pop() || "mp3",
    isRemote: true,
  };
}

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [currentSongs, setCurrentSongs] = useState<LumiSong[]>([]);

  const [sortOrder, setSortOrder] = useState<SortOrder>({
    field: "name",
    direction: "asc",
  });

  const [searchQuery, setSearchQuery] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState("");

  const loadPlaylists = useCallback(async () => {
    const data = await store.getAllPlaylists();
    setPlaylists(data);
    return data;
  }, []);

  useEffect(() => {
    void loadPlaylists();
  }, [loadPlaylists]);

  useEffect(() => {
    setSearchQuery("");
  }, [currentPlaylist?.id]);

  const localPlaylists = useMemo(
    () => playlists.filter((playlist) => !playlist.type || playlist.type === "local"),
    [playlists]
  );

  const drivePlaylists = useMemo(
    () => playlists.filter((playlist) => playlist.type === "drive"),
    [playlists]
  );

  const sortedSongs = useMemo(() => {
    return [...currentSongs].sort((a, b) => {
      if (sortOrder.field === "name") {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();

        return sortOrder.direction === "asc"
          ? aTitle.localeCompare(bTitle)
          : bTitle.localeCompare(aTitle);
      }

      const aDate = a.dateModified || 0;
      const bDate = b.dateModified || 0;

      return sortOrder.direction === "asc"
        ? aDate - bDate
        : bDate - aDate;
    });
  }, [currentSongs, sortOrder]);

  const filteredSongs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return sortedSongs;

    return sortedSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query)
    );
  }, [sortedSongs, searchQuery]);

  const openPlaylist = useCallback(async (playlist: Playlist) => {
    const songs = await store.getSongs(playlist.id);

    setCurrentPlaylist(playlist);
    setCurrentSongs(songs);

    return songs;
  }, []);

  const closePlaylist = useCallback(() => {
    setCurrentPlaylist(null);
    setCurrentSongs([]);
    setSearchQuery("");
  }, []);

  const connectLocalFolder = useCallback(async () => {
    setIsProcessing(true);
    setProcessStatus("Opening folder picker...");

    try {
      const folder = await LumiAudio.pickFolder();

      setProcessStatus("Scanning for audio files...");
      const { songs } = await LumiAudio.scanFolder({ uri: folder.uri });

      if (!songs.length) {
        return {
          ok: false as const,
          reason: "empty" as const,
          message: "No supported audio files found in that folder.",
        };
      }

      const playlist: Playlist = {
        id: folder.uri,
        name: folder.name || "New Playlist",
        folderUri: folder.uri,
        cover: songs.find((song) => song.cover)?.cover ?? null,
        createdAt: Date.now(),
        type: "local",
      };

      await store.savePlaylist(playlist);
      await store.saveSongs(playlist.id, songs);
      await loadPlaylists();

      return {
        ok: true as const,
        playlist,
        songs,
      };
    } catch (error) {
      console.error("Failed to connect local folder:", error);

      return {
        ok: false as const,
        reason: "error" as const,
        error,
      };
    } finally {
      setIsProcessing(false);
      setProcessStatus("");
    }
  }, [loadPlaylists]);

  const fetchAllDriveFiles = useCallback(async (folderId: string) => {
    const files: DriveFile[] = [];
    let nextPageToken = "";

    do {
      const query = encodeURIComponent(`'${folderId}' in parents and trashed=false`);

      const url =
        `https://www.googleapis.com/drive/v3/files` +
        `?q=${query}` +
        `&fields=nextPageToken,files(id,name,mimeType,modifiedTime,size)` +
        `&pageSize=1000` +
        `&key=${encodeURIComponent(GOOGLE_DRIVE_API_KEY)}` +
        (nextPageToken
          ? `&pageToken=${encodeURIComponent(nextPageToken)}`
          : "");

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(
          data?.error?.message || `Google Drive request failed (${response.status})`
        );
      }

      files.push(...((data.files || []) as DriveFile[]));
      nextPageToken = data.nextPageToken || "";
    } while (nextPageToken);

    return files;
  }, []);

  const connectDriveFolder = useCallback(
    async (driveUrl: string) => {
      const folderId = extractDriveFolderId(driveUrl);

      if (!folderId) {
        return {
          ok: false as const,
          reason: "invalid-url" as const,
          message: "Invalid Drive folder link.",
        };
      }

      setIsProcessing(true);
      setProcessStatus("Connecting to Drive...");

      try {
        const folderResponse = await fetch(
          `https://www.googleapis.com/drive/v3/files/${folderId}?fields=id,name,mimeType&key=${encodeURIComponent(
            GOOGLE_DRIVE_API_KEY
          )}`
        );

        const folderData = await folderResponse.json();

        if (!folderResponse.ok || folderData.error) {
          throw new Error(
            folderData?.error?.message ||
              `Google Drive request failed (${folderResponse.status})`
          );
        }

        setProcessStatus("Fetching all songs...");

        const allFiles = await fetchAllDriveFiles(folderId);
        const audioFiles = allFiles.filter((file) =>
          file.mimeType?.startsWith("audio/")
        );

        if (!audioFiles.length) {
          return {
            ok: false as const,
            reason: "empty" as const,
            message: "No audio files found in that Drive folder.",
          };
        }

        const songs = audioFiles.map((file) =>
          toDriveSong(file, folderData.name || "Google Drive")
        );

        const playlist: Playlist = {
          id: folderId,
          name: folderData.name || "Google Drive",
          folderUri: driveUrl,
          cover: null,
          createdAt: Date.now(),
          type: "drive",
        };

        await store.savePlaylist(playlist);
        await store.saveSongs(playlist.id, songs);
        await loadPlaylists();

        return {
          ok: true as const,
          playlist,
          songs,
        };
      } catch (error) {
        console.error("Failed to connect Google Drive folder:", error);

        return {
          ok: false as const,
          reason: "error" as const,
          error,
          message:
            error instanceof Error ? error.message : "Unknown Google Drive error.",
        };
      } finally {
        setIsProcessing(false);
        setProcessStatus("");
      }
    },
    [fetchAllDriveFiles, loadPlaylists]
  );

  const rescanPlaylist = useCallback(
    async (playlist: Playlist) => {
      setIsProcessing(true);
      setProcessStatus("Refreshing...");

      try {
        let songs: LumiSong[];

        if (playlist.type === "drive") {
          const folderId = extractDriveFolderId(playlist.folderUri);

          if (!folderId) {
            throw new Error("Invalid Google Drive folder link.");
          }

          const allFiles = await fetchAllDriveFiles(folderId);

          songs = allFiles
            .filter((file) => file.mimeType?.startsWith("audio/"))
            .map((file) => toDriveSong(file, playlist.name));
        } else {
          const { valid } = await LumiAudio.verifyFolderAccess({
            uri: playlist.folderUri,
          });

          if (!valid) {
            return {
              ok: false as const,
              reason: "access-lost" as const,
              message: "Access lost. Please reconnect the folder.",
            };
          }

          const result = await LumiAudio.scanFolder({
            uri: playlist.folderUri,
          });

          songs = result.songs;
        }

        await store.saveSongs(playlist.id, songs);

        if (currentPlaylist?.id === playlist.id) {
          setCurrentSongs(songs);
        }

        return {
          ok: true as const,
          songs,
        };
      } catch (error) {
        console.error("Failed to rescan playlist:", error);

        return {
          ok: false as const,
          reason: "error" as const,
          error,
          message:
            error instanceof Error ? error.message : "Unable to refresh playlist.",
        };
      } finally {
        setIsProcessing(false);
        setProcessStatus("");
      }
    },
    [currentPlaylist?.id, fetchAllDriveFiles]
  );

  const updatePlaylist = useCallback(
    async (
      playlist: Playlist,
      changes: Partial<Pick<Playlist, "name" | "cover">>
    ) => {
      const updated: Playlist = {
        ...playlist,
        ...changes,
        name: changes.name?.trim() || playlist.name,
      };

      await store.savePlaylist(updated);

      setCurrentPlaylist((current) =>
        current?.id === updated.id ? updated : current
      );

      await loadPlaylists();

      return updated;
    },
    [loadPlaylists]
  );

  const deletePlaylist = useCallback(
    async (playlistId: string) => {
      await store.deletePlaylist(playlistId);

      setCurrentPlaylist((current) => {
        if (current?.id !== playlistId) return current;
        setCurrentSongs([]);
        return null;
      });

      await loadPlaylists();
    },
    [loadPlaylists]
  );

  return {
    playlists,
    localPlaylists,
    drivePlaylists,

    currentPlaylist,
    currentSongs,

    sortOrder,
    setSortOrder,

    searchQuery,
    setSearchQuery,

    sortedSongs,
    filteredSongs,

    isProcessing,
    processStatus,

    loadPlaylists,
    openPlaylist,
    closePlaylist,

    connectLocalFolder,
    connectDriveFolder,
    rescanPlaylist,

    updatePlaylist,
    deletePlaylist,
  };
}

export type UsePlaylistsReturn = ReturnType<typeof usePlaylists>;
export default usePlaylists;
