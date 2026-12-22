
import type { Athlete } from "./athletes";
import type { EventCode } from "./competitions";
import { readFileSync } from "node:fs";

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

export function getAthleteRecordsByAthleteId(
    athleteId: Athlete["id"]
): AthleteRecord[] {
    return athleteRecords.filter(
        record => record.athleteId === athleteId
    );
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

export function loadAthleteRecords(
    filePath: string
): void {
    const data: unknown = JSON.parse(
        readFileSync(filePath, "utf-8")
    );

    if (!Array.isArray(data)) {
        throw new Error("資格記録データの形式が正しくありません。");
    }

    // 読み込み前の記録をクリア
    athleteRecords.length = 0;

    for (const record of data) {
        addAthleteRecord(record as AthleteRecord);
    }
}


export function initializeAthleteRecords(
    filePath: string
): void {
    const data: unknown = JSON.parse(
        readFileSync(filePath, "utf-8")
    );

    if (!Array.isArray(data)) {
        throw new Error("資格記録データの形式が不正です。");
    }

    // 読み込み前のデータを初期化
    athleteRecords.length = 0;

    for (const record of data) {
        addAthleteRecord(record as AthleteRecord);
    }
}

