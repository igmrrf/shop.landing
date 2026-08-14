import { createServerFn } from '@tanstack/start-client-core';
import { getDatabaseStats } from '@/lib/data';

export const fetchAdminStatsServer = createServerFn({ method: 'GET' }).handler(async () => {
  const stats = await getDatabaseStats();
  return {
    overview: stats.overview,
    byBrand: stats.brandCounts,
    byCategory: stats.categoryCounts,
    byCondition: stats.conditionCounts,
  };
});
