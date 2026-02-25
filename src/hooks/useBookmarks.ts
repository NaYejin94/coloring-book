import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bookmarks_v1';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(data => {
      if (data) setBookmarks(new Set(JSON.parse(data) as string[]));
    });
  }, []);

  const toggleBookmark = useCallback(async (pageId: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (pageId: string) => bookmarks.has(pageId),
    [bookmarks],
  );

  return { bookmarks, toggleBookmark, isBookmarked };
}
