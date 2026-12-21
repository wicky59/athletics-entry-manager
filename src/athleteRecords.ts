
import type { Athlete } from "./athletes";
import type { EventCode } from "./competitions";

export interface AthleteRecord {
    id: string;
    athleteId: Athlete["id"];
    event: EventCode;
    value: number;
    date: string;
    competitionName: string;
}

const athleteRecords: AthleteRecord[] = [];

export function findAthleteRecordById(
    id: AthleteRecord["id"]
): AthleteRecord | undefined {
    return athleteRecords.find(record => record.id === id);
}

export function addAthleteRecord(
    record: AthleteRecord
): void {
    if (findAthleteRecordById(record.id)) {
        throw new Error("記録IDが重複しています。");
    }

    if (!Number.isSafeInteger(record.value) || record.value < 0) {
        throw new Error("記録の値が正しくありません。");
    }

    athleteRecords.push(record);
}
