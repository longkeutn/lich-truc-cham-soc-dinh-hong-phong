'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { listHealthStatusAction, saveHealthStatusAction } from '@/lib/healthStatusActions';
import type { HealthStatusEntry } from '@/lib/healthStatusJournal';

interface JournalSnapshot {
  profileId: string;
  entries: HealthStatusEntry[];
}

export function useHealthStatusJournal(profileId: string) {
  const [snapshot, setSnapshot] = useState<JournalSnapshot>();
  const [failedProfile, setFailedProfile] = useState<string>();
  const request = useRef(0);
  const activeProfile = useRef(profileId);
  const reload = useCallback(async () => {
    const current = ++request.current;
    setFailedProfile(undefined);
    try {
      const result = await listHealthStatusAction(profileId);
      if (request.current !== current) return;
      if (!result.success) {
        setFailedProfile(profileId);
        return;
      }
      setSnapshot({ profileId, entries: result.entries });
    } catch {
      if (request.current === current) setFailedProfile(profileId);
    }
  }, [profileId]);

  useEffect(() => {
    activeProfile.current = profileId;
    void reload();
    return () => { request.current++; };
  }, [profileId, reload]);

  const save = useCallback(async (entry: HealthStatusEntry) => {
    if (entry.profileId !== profileId) return false;
    try {
      const result = await saveHealthStatusAction(entry);
      if (!result.success) return false;
      if (activeProfile.current === profileId) {
        setSnapshot(previous => {
          const others = previous?.profileId === profileId
            ? previous.entries.filter(row => row.id !== entry.id) : [];
          return { profileId, entries: [entry, ...others] };
        });
        void reload();
      }
      return true;
    } catch {
      return false;
    }
  }, [profileId, reload]);

  return {
    entries: snapshot?.profileId === profileId ? snapshot.entries : [],
    loading: snapshot?.profileId !== profileId && failedProfile !== profileId,
    failed: failedProfile === profileId,
    reload,
    save,
  };
}

export type HealthStatusJournal = ReturnType<typeof useHealthStatusJournal>;
