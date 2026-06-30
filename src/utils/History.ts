import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  model?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  model: string;
  createdAt: number;
  messages: Message[];
  source?: string; // Add optional source to identify where it came from
}

const getStorageKey = (folderName: string) => `CHAT_THREAD_HISTORY_${folderName}`;

// Keep chats from only the past 24 hours
const isRecent = (timestamp: number): boolean => {
  const oneDayMs = 24 * 60 * 60 * 1000;
  return Date.now() - timestamp <= oneDayMs;
};

export async function getThreadHistory(folder: string): Promise<ChatThread[]> {
  try {
    const data = await AsyncStorage.getItem(getStorageKey(folder));
    if (!data) return [];

    let threads: ChatThread[] = JSON.parse(data);

    // Filter to only keep threads from the last 24 hours
    threads = threads.filter(thread => isRecent(thread.createdAt));

    // Save the cleaned-up list back to storage
    await AsyncStorage.setItem(getStorageKey(folder), JSON.stringify(threads));

    return threads;
  } catch (e) {
    console.error(`Error reading thread history for ${folder}:`, e);
    return [];
  }
}

export async function saveThreadToHistory(folder: string, thread: ChatThread): Promise<void> {
  try {
    let history = await getThreadHistory(folder);
    const index = history.findIndex(t => t.id === thread.id);

    if (index >= 0) {
      history[index] = thread;
    } else {
      history.unshift(thread); // Add new thread to the top
    }

    // Sort by most recent createdAt
    history = history.sort((a, b) => b.createdAt - a.createdAt);

    // Keep only the latest 30 threads
    if (history.length > 30) {
      history = history.slice(0, 30);
    }

    await AsyncStorage.setItem(getStorageKey(folder), JSON.stringify(history));
  } catch (e) {
    console.error(`Error saving thread to history for ${folder}:`, e);
  }
}

export async function getSidebarPreviews(): Promise<
  { folder: string; preview: string }[]
> {
  const folders = await AsyncStorage.getAllKeys();
  const previews: { folder: string; preview: string }[] = [];

  for (const key of folders) {
    if (key.startsWith('CHAT_THREAD_HISTORY_')) {
      const folder = key.replace('CHAT_THREAD_HISTORY_', '');
      const threads = await getThreadHistory(folder);
      const lastMessage = threads[0]?.messages?.length
        ? threads[0].messages[threads[0].messages.length - 1].text
        : '';
      previews.push({ folder, preview: lastMessage });
    }
  }

  return previews;
}

export async function clearAllChatData(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const keysToDelete = keys.filter(key => key.startsWith('CHAT_THREAD_HISTORY_'));
    if (keysToDelete.length > 0) {
      await AsyncStorage.multiRemove(keysToDelete);
      console.log('✅ Cleared all chat data from AsyncStorage.');
    } else {
      console.log('ℹ️ No chat data found to clear.');
    }
  } catch (e) {
    console.error('❌ Error clearing chat data:', e);
  }
}