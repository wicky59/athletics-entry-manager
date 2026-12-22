import type { Athlete } from "./athletes";
import type { Competition, EventCode } from "./competitions";
import { trackEvents, fieldEvents, combinedEvents } from "./competitions";
import type { AthleteRecord } from "./athleteRecords";

import { findAthleteById } from "./athletes";
import {
    findCompetitionById,
    getRecordDirection
} from "./competitions";
import { findAthleteRecordById } from "./athleteRecords";

import {
    checkStandard,
    checkRecordDate,
    checkEntryLimit,
    resolveQualification,
    getStandardReason,
    getDateReason,
    getOverallStatus,
    canSubmit
} from "./eligibility";

import { writeFileSync } from "node:fs";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export interface Entry {
    id: string;
    athleteId: Athlete["id"];
    competitionId: Competition["id"];
    event: EventCode;
    qualificationRecordId: AthleteRecord["id"] | null;
    reviewStatus: "unchecked" | "checked";

    exceptionDecision: "pending" | "approved" | "rejected" | null;
}
   
export function getEntryDetails(entry: Entry) {
    const athlete = findAthleteById(entry.athleteId);
    const competition = findCompetitionById(entry.competitionId);

    if (!athlete || !competition) {
        return undefined;
    }

    const competitionEvent = competition.events.find(
        item =>
            item.event === entry.event &&
            item.gender === athlete.gender
    );

    if (!competitionEvent) {
        return undefined;
    }

    return {
        entry,
        athlete,
        competition,
        competitionEvent
    };
}

const entries: Entry[] = [];

export function findEntryById(
    id: Entry["id"]
): Entry | undefined {
    return entries.find(entry => entry.id === id);
}

export function addEntry(entry: Entry): void {
    const athlete = findAthleteById(entry.athleteId);
    const competition = findCompetitionById(entry.competitionId);

    if (!athlete) {
        throw new Error("指定された選手が存在しません。");
    }

    if (!competition) {
        throw new Error("指定された大会が存在しません。");
    }

    const eventExists = competition.events.some(
        competitionEvent =>
            competitionEvent.event === entry.event &&
            competitionEvent.gender === athlete.gender
    );

    if (!eventExists) {
        throw new Error(
            "指定された種目は、この大会で実施されません。"
        );
    }

    if (findEntryById(entry.id)) {
        throw new Error(
            `エントリーID ${entry.id} は既に登録されています。`
        );
    }

    const duplicateEntry = entries.some(
        existing =>
            existing.athleteId === entry.athleteId &&
            existing.competitionId === entry.competitionId &&
            existing.event === entry.event
    );

    if (duplicateEntry) {
        throw new Error(
            "この選手は既に同じ大会・種目に登録されています。"
        );
    }

    entries.push(entry);
}


export function evaluateEntry(
    entryId: Entry["id"]
) {
    // ① エントリーを取得
    const entry = findEntryById(entryId);

    if (!entry) {
        throw new Error("エントリーが存在しません。");
    }

    // ② 関連する選手・大会・種目を取得
    const details = getEntryDetails(entry);

    if (!details) {
        throw new Error("関連する選手・大会・種目が不正です。");
    }

    const { competitionEvent } = details;

    // ③ 資格記録を取得
    const record = entry.qualificationRecordId === null
        ? null
        : findAthleteRecordById(
            entry.qualificationRecordId
        );

    if (entry.qualificationRecordId !== null && !record) {
        throw new Error("指定された資格記録が存在しません。");
    }

    // ④ 記録の所有者・種目を確認
    if (record && (
        record.athleteId !== entry.athleteId ||
        record.event !== entry.event
    )) {
        throw new Error(
            "資格記録の選手または種目が一致しません。"
        );
    }

    // ⑤ 標準記録を判定
    
    const recordValue = record?.value ?? null;

    const standardStatus =
     competitionEvent.standard === null
        ? "pass" as const
        : checkStandard(
            recordValue,
            competitionEvent.standard,
            getRecordDirection(entry.event)
        );

    const recordDate = record
    ? new Date(record.date)
    : null;

    const validFrom = new Date(competitionEvent.validFrom);
    const validTo = new Date(competitionEvent.validTo);

    const dateStatus = checkRecordDate(
    recordDate,
    validFrom,
    validTo
    );

    const standardReason =
        competitionEvent.standard === null
         ? "参加標準記録の設定なし"
         : getStandardReason(
            standardStatus,
            recordValue,
            competitionEvent.standard,
            entry.event
        );

    const dateReason = getDateReason(
    dateStatus,
    recordDate
    );

    const qualification = resolveQualification(
    standardStatus,
    dateStatus,
    entry.exceptionDecision,
    standardReason,
    dateReason
    );


    // ⑧ 登録人数を集計
    const entryCount = countEntries(
        entry.competitionId,
        entry.event,
        details.athlete.gender
    );

    // ⑨ 人数制限を判定
    const entryLimitStatus =
        competitionEvent.entryLimit === null
            ? "pass" as const
            : checkEntryLimit(
                entryCount,
                competitionEvent.entryLimit
            );

    
    const overallStatus = getOverallStatus([
    qualification.standard.status,
    qualification.recordDate.status,
    entryLimitStatus
    ]);

    const submissionAllowed = canSubmit(
    overallStatus,
    entry.reviewStatus
    );

    return {
    entryId,
    standardStatus: qualification.standard.status,
    dateStatus: qualification.recordDate.status,
    entryLimitStatus,
    overallStatus,
    reviewStatus: entry.reviewStatus,
    canSubmit: submissionAllowed,
    qualification
    };

}


export function updateEntry(
    id: Entry["id"],
    updatedEntry: Partial<Omit<Entry, "id">>
): boolean {
    const entry = findEntryById(id);

    if (!entry) {
        return false;
    }

    // 更新後の状態を仮作成
    const candidate: Entry = {
        ...entry,
        ...updatedEntry
    };

    // 選手・大会・種目の整合性を確認
    const details = getEntryDetails(candidate);

    if (!details) {
        throw new Error(
            "更新後の選手・大会・種目が不正です。"
        );
    }

    // 同一選手・大会・種目の重複を確認
    const duplicate = entries.some(
        existing =>
            existing.id !== id &&
            existing.athleteId === candidate.athleteId &&
            existing.competitionId === candidate.competitionId &&
            existing.event === candidate.event
    );

    if (duplicate) {
        throw new Error(
            "この選手は既に同じ大会・種目に登録されています。"
        );
    }

    // 全チェック通過後に更新
    Object.assign(entry, updatedEntry);

    return true;
}

export function deleteEntry(
    id: Entry["id"]
): boolean {
    const index = entries.findIndex(entry => entry.id === id);
    if (index === -1) {
        return false;
    }
    entries.splice(index, 1);
    return true;
}

export function saveEntries(filePath: string): void {
    mkdirSync(dirname(filePath), { recursive: true });

    writeFileSync(
        filePath,
        JSON.stringify(entries, null, 2),
        "utf-8"
    );
}



export function loadEntries(filePath: string): Entry[] {
    const data = readFileSync(filePath, "utf-8");
    const parsed: unknown = JSON.parse(data);

    if (
        !Array.isArray(parsed) ||
        !parsed.every(isEntry)
    ) {
        throw new Error(
            "エントリーデータの形式が不正です。"
        );
    }

    return parsed;
}

export function initializeEntries(filePath: string): void {
    const loadedEntries = loadEntries(filePath);

    entries.splice(0, entries.length, ...loadedEntries);
}



export function countEntries(
    competitionId: Competition["id"],
    event: EventCode,
    gender: Athlete["gender"]
): number {
    return entries.filter(entry => {
        const athlete = findAthleteById(entry.athleteId);

        return (
            entry.competitionId === competitionId &&
            entry.event === event &&
            athlete?.gender === gender
        );
    }).length;
}


export function isEntry(value: unknown): value is Entry {
    if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
    ) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        typeof obj.id === "string" &&
        obj.id.length > 0 &&

        typeof obj.athleteId === "string" &&
        obj.athleteId.length > 0 &&

        typeof obj.competitionId === "string" &&
        obj.competitionId.length > 0 &&

        typeof obj.event === "string" &&
        [...trackEvents, ...fieldEvents, ...combinedEvents]
         .some(event => event === obj.event) &&

        (
            obj.qualificationRecordId === null ||
            (
                typeof obj.qualificationRecordId === "string" &&
                obj.qualificationRecordId.length > 0
            )
        ) &&

        (
            obj.reviewStatus === "unchecked" ||
            obj.reviewStatus === "checked"
        ) &&

        (
            obj.exceptionDecision === null ||
            obj.exceptionDecision === "pending" ||
            obj.exceptionDecision === "approved" ||
            obj.exceptionDecision === "rejected"
        )
    );
}






