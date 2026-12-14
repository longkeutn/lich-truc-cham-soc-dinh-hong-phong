'use server';

import { sendToWebappWithTimeout } from './sheets';
import { isHealthStatusEntry, isHealthStatusProfileId, type HealthStatusEntry } from './healthStatusJournal';

export async function listHealthStatusAction(profileId: string) {
  if (!isHealthStatusProfileId(profileId)) throw new Error('Hồ sơ không hợp lệ');
  const result = await sendToWebappWithTimeout({ action: 'listHealthStatus', profileId });
  if (!result.success || !Array.isArray(result.data?.entries)) {
    return { success: false as const };
  }
  return {
    success: true as const,
    entries: result.data.entries.filter(
      (entry): entry is HealthStatusEntry => isHealthStatusEntry(entry) && entry.profileId === profileId,
    ),
  };
}

export async function saveHealthStatusAction(entry: HealthStatusEntry) {
  if (!isHealthStatusEntry(entry)) return { success: false as const };
  const result = await sendToWebappWithTimeout({ action: 'saveHealthStatus', entry });
  return { success: result.success && result.data?.entryId === entry.id };
}
