import { useEffect, useRef, useCallback } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { resumeApi } from '@/services/api';

export function useAutosave(resumeId: string | undefined, debounceMs = 2000) {
  const { currentContent, saveStatus, setSaveStatus } = useResumeStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>('');

  const save = useCallback(async () => {
    if (!resumeId || !currentContent) return;
    
    const contentStr = JSON.stringify(currentContent);
    if (contentStr === lastSavedRef.current) return;
    
    setSaveStatus('saving');
    try {
      await resumeApi.update(resumeId, { content: currentContent });
      lastSavedRef.current = contentStr;
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, [resumeId, currentContent, setSaveStatus]);

  useEffect(() => {
    if (saveStatus !== 'unsaved') return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, debounceMs);
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [saveStatus, save, debounceMs]);

  // Force save on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        save();
      }
    };
  }, [save]);

  return { save };
}
