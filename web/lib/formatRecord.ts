
import type { AthleteRecord } from "../../src/athleteRecords";
import { formatPerformance } from "../../src/recordFormat";

export function formatRecord(record: AthleteRecord): string {
  return formatPerformance(record.value, record.event);
}
