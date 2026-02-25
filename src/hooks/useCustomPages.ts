import { useState, useEffect, useCallback } from 'react';
import { PageMeta } from '../types';
import { loadCustomPages } from '../pages/customPages';

export function useCustomPages(trigger?: number) {
  const [customPages, setCustomPages] = useState<PageMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const pages = await loadCustomPages();
    setCustomPages(pages);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload, trigger]);

  return { customPages, loading, reload };
}
