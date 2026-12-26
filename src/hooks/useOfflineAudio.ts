import { useState, useCallback, useEffect } from 'react';

interface DownloadProgress {
  surahNumber: number;
  reciterId: string;
  progress: number;
  total: number;
  status: 'pending' | 'downloading' | 'completed' | 'error';
}

interface OfflineAudioState {
  downloads: DownloadProgress[];
  downloadedSurahs: { surahNumber: number; reciterId: string }[];
}

const DB_NAME = 'quran-audio-cache';
const DB_VERSION = 1;
const STORE_NAME = 'audio-files';

// Open IndexedDB
async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

/** Key under which one downloaded ayah is stored. */
export const offlineAudioKey = (surahNumber: number, ayahNumber: number, reciterId: string) =>
  `surah-${surahNumber}-ayah-${ayahNumber}-${reciterId}`;

/**
 * Object URL for a downloaded ayah, or null when it was not downloaded. Used by the player before it streams.
 * The caller must URL.revokeObjectURL() it when done.
 */
export async function findOfflineAudioUrl(surahNumber: number, ayahNumber: number, reciterId: string): Promise<string | null> {
  try {
    const blob = await getAudio(offlineAudioKey(surahNumber, ayahNumber, reciterId));
    return blob && blob.size > 0 ? URL.createObjectURL(blob) : null;
  } catch {
    return null;
  }
}

// Store audio blob in IndexedDB
async function storeAudio(key: string, blob: Blob): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put({ id: key, blob, timestamp: Date.now() });
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// Get audio blob from IndexedDB
async function getAudio(key: string): Promise<Blob | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const result = request.result;
      resolve(result ? result.blob : null);
    };
  });
}

// Check if audio exists in IndexedDB
async function hasAudio(key: string): Promise<boolean> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.count(key);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result > 0);
  });
}

// Delete audio from IndexedDB
async function deleteAudio(key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(key);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// Get all stored keys
async function getAllKeys(): Promise<string[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAllKeys();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result as string[]);
  });
}

export function useOfflineAudio() {
  const [state, setState] = useState<OfflineAudioState>({
    downloads: [],
    downloadedSurahs: []
  });

  // Load downloaded surahs on mount
  useEffect(() => {
    loadDownloadedSurahs();
  }, []);

  const loadDownloadedSurahs = async () => {
    try {
      const keys = await getAllKeys();
      const surahs: { surahNumber: number; reciterId: string }[] = [];
      const surahMap = new Map<string, boolean>();
      
      keys.forEach(key => {
        // Key format: surah-{number}-ayah-{ayahNumber}-{reciterId}
        const match = key.match(/^surah-(\d+)-ayah-\d+-(.+)$/);
        if (match) {
          const surahKey = `${match[1]}-${match[2]}`;
          if (!surahMap.has(surahKey)) {
            surahMap.set(surahKey, true);
            surahs.push({
              surahNumber: parseInt(match[1]),
              reciterId: match[2]
            });
          }
        }
      });
      
      setState(prev => ({ ...prev, downloadedSurahs: surahs }));
    } catch (error) {
      console.error('Error loading downloaded surahs:', error);
    }
  };

  const downloadSurah = useCallback(async (
    surahNumber: number,
    reciterId: string,
    ayahUrls: { ayahNumber: number; url: string }[]
  ) => {
    // Add to downloads
    setState(prev => ({
      ...prev,
      downloads: [
        ...prev.downloads,
        { surahNumber, reciterId, progress: 0, total: ayahUrls.length, status: 'downloading' }
      ]
    }));

    let completed = 0;

    for (const { ayahNumber, url } of ayahUrls) {
      try {
        const key = `surah-${surahNumber}-ayah-${ayahNumber}-${reciterId}`;
        
        // Check if already downloaded
        if (await hasAudio(key)) {
          completed++;
          continue;
        }

        // Fetch and store
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Audio request failed (${response.status})`);

        const blob = await response.blob();
        // A missing file can come back as a small HTML error page; never store that as audio.
        if (blob.size < 1024 || !/audio|octet-stream/.test(blob.type || 'audio/mpeg')) {
          throw new Error('The server did not return audio');
        }
        await storeAudio(key, blob);
        
        completed++;
        
        // Update progress
        setState(prev => ({
          ...prev,
          downloads: prev.downloads.map(d => 
            d.surahNumber === surahNumber && d.reciterId === reciterId
              ? { ...d, progress: completed }
              : d
          )
        }));
      } catch (error) {
        console.error(`Error downloading ayah ${ayahNumber}:`, error);
      }
    }

    // Mark as completed. A surah counts as downloaded only when every ayah was saved.
    const ok = completed === ayahUrls.length;
    setState(prev => ({
      ...prev,
      downloads: prev.downloads.map(d =>
        d.surahNumber === surahNumber && d.reciterId === reciterId
          ? { ...d, status: ok ? 'completed' : 'error' }
          : d
      ),
      downloadedSurahs: ok && !prev.downloadedSurahs.some(s => s.surahNumber === surahNumber && s.reciterId === reciterId)
        ? [...prev.downloadedSurahs, { surahNumber, reciterId }]
        : prev.downloadedSurahs,
    }));
    return ok;
  }, []);

  const getOfflineAudioUrl = useCallback(async (
    surahNumber: number,
    ayahNumber: number,
    reciterId: string
  ): Promise<string | null> => {
    try {
      const key = `surah-${surahNumber}-ayah-${ayahNumber}-${reciterId}`;
      const blob = await getAudio(key);
      if (blob) {
        return URL.createObjectURL(blob);
      }
      return null;
    } catch (error) {
      console.error('Error getting offline audio:', error);
      return null;
    }
  }, []);

  const isDownloaded = useCallback(async (
    surahNumber: number,
    reciterId: string
  ): Promise<boolean> => {
    return state.downloadedSurahs.some(
      s => s.surahNumber === surahNumber && s.reciterId === reciterId
    );
  }, [state.downloadedSurahs]);

  const deleteSurahAudio = useCallback(async (
    surahNumber: number,
    reciterId: string,
    totalAyahs: number
  ) => {
    try {
      for (let i = 1; i <= totalAyahs; i++) {
        const key = `surah-${surahNumber}-ayah-${i}-${reciterId}`;
        await deleteAudio(key);
      }
      
      setState(prev => ({
        ...prev,
        downloadedSurahs: prev.downloadedSurahs.filter(
          s => !(s.surahNumber === surahNumber && s.reciterId === reciterId)
        )
      }));
    } catch (error) {
      console.error('Error deleting surah audio:', error);
    }
  }, []);

  return {
    state,
    downloadSurah,
    getOfflineAudioUrl,
    isDownloaded,
    deleteSurahAudio,
    refreshDownloadedSurahs: loadDownloadedSurahs
  };
}
