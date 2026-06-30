import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DownloadItem {
  id: string;
  name: string;
  status: 'pending' | 'downloading' | 'completed';
}

interface DownloadContextType {
  downloads: DownloadItem[];
  updateStatus: (id: string, status: DownloadItem['status']) => void;
  bulkDownload: () => void;
}

const defaultDownloads: DownloadItem[] = [
  { id: 'keyboard', name: 'Aura Keyboard', status: 'pending' },
  { id: 'ai', name: 'Aura AI', status: 'pending' },
  { id: 'translate', name: 'Aura Translate', status: 'pending' },
  { id: 'web', name: 'Aura Web Services', status: 'pending' },
  { id: 'air', name: 'Aura Air assistant', status: 'pending' },
];

const DownloadContext = createContext<DownloadContextType | undefined>(undefined);

export const DownloadProvider = ({ children }: { children: React.ReactNode }) => {
  const [downloads, setDownloads] = useState<DownloadItem[]>(defaultDownloads);

  useEffect(() => {
    const load = async () => {
      const saved = await AsyncStorage.getItem('downloads');
      if (saved) setDownloads(JSON.parse(saved));
    };
    load();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('downloads', JSON.stringify(downloads));
  }, [downloads]);

  const updateStatus = (id: string, status: DownloadItem['status']) => {
    setDownloads(prev =>
      prev.map(item => (item.id === id ? { ...item, status } : item))
    );
  };

  const bulkDownload = () => {
    setDownloads(prev =>
      prev.map(item => ({ ...item, status: 'downloading' }))
    );
    setTimeout(() => {
      setDownloads(prev =>
        prev.map(item => ({ ...item, status: 'completed' }))
      );
    }, 3000);
  };

  return (
    <DownloadContext.Provider value={{ downloads, updateStatus, bulkDownload }}>
      {children}
    </DownloadContext.Provider>
  );
};

export const useDownload = () => {
  const context = useContext(DownloadContext);
  if (!context) throw new Error('useDownload must be used within DownloadProvider');
  return context;
};
