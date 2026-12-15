import { beforeEach, describe, expect, it } from "vitest";
import { buildDefaultState } from "@/context/NookProvider";
import {
  clearDailyBackupSnapshots,
  listDailyBackupSnapshots,
  MAX_DAILY_BACKUPS,
  saveDailyBackupSnapshot,
} from "@/lib/storage/daily-backups";

describe("Automatic rolling daily backups", () => {
  beforeEach(async () => {
    await clearDailyBackupSnapshots();
  });

  it("updates today's snapshot in place and prunes snapshots beyond 7 days", async () => {
    const base = buildDefaultState(new Date("2026-11-01T12:00:00Z"));

    // Save 9 distinct days -> only newest 7 should be retained, ordered newest-first
    for (let day = 1; day <= 9; day++) {
      const date = new Date(`2026-11-${String(day).padStart(2, "0")}T15:00:00Z`);
      await saveDailyBackupSnapshot(base, undefined, date);
    }

    const list = await listDailyBackupSnapshots();
    expect(list).toHaveLength(MAX_DAILY_BACKUPS);
    expect(list.map((s) => s.date)).toEqual([
      "2026-11-09",
      "2026-11-08",
      "2026-11-07",
      "2026-11-06",
      "2026-11-05",
      "2026-11-04",
      "2026-11-03",
    ]);

    // Saving again on 2026-11-09 updates that day's snapshot without creating a duplicate
    const laterSameDay = new Date("2026-11-09T20:30:00Z");
    const updated = await saveDailyBackupSnapshot(base, undefined, laterSameDay);
    expect(updated.savedAt).toBe(laterSameDay.toISOString());

    const afterUpdate = await listDailyBackupSnapshots();
    expect(afterUpdate).toHaveLength(MAX_DAILY_BACKUPS);
    expect(afterUpdate[0].savedAt).toBe(laterSameDay.toISOString());
  });

  it("isolates snapshots by userId and clears foreign-account snapshots on write", async () => {
    const base = buildDefaultState(new Date("2026-12-01T12:00:00Z"));
    await saveDailyBackupSnapshot(base, undefined, new Date("2026-12-01T12:00:00Z"), "user-a");

    expect(await listDailyBackupSnapshots("user-a")).toHaveLength(1);
    expect(await listDailyBackupSnapshots("user-b")).toEqual([]);
    expect(await listDailyBackupSnapshots(null)).toEqual([]);

    await saveDailyBackupSnapshot(base, undefined, new Date("2026-12-02T12:00:00Z"), "user-b");
    expect(await listDailyBackupSnapshots("user-a")).toEqual([]);
    expect((await listDailyBackupSnapshots("user-b")).map((r) => r.date)).toEqual(["2026-12-02"]);
  });
});
