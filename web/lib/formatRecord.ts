
import type { AthleteRecord } from "../../src/athleteRecords";

export function formatRecord(record: AthleteRecord): string {
  const value = record.value;

  // 現時点では100m・200mを時間種目として扱う
  if (record.event === "100m" || record.event === "200m") {
    const totalSeconds = Math.floor(value / 100);
    const centiseconds = value % 100;

    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const hours = Math.floor(totalSeconds / 3600);

    const fraction = String(centiseconds).padStart(2, "0");

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${fraction}`;
    }

    if (minutes > 0) {
      return `${minutes}:${String(seconds).padStart(2, "0")}.${fraction}`;
    }

    return `${seconds}.${fraction}`;
  }

  // その他の種目は暫定的に保存値をそのまま表示
  return String(value);
}
