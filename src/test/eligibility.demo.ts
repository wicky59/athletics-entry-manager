
import { readFileSync } from "node:fs";
import {
    checkStandard,
    checkRecordDate,
    checkEntryLimit,
    getOverallStatus,
    resolveQualification,
    canSubmit,
    getStandardReason,
    getDateReason
} from "../eligibility.js";


const text = readFileSync(
    "practice/entries.json",
    "utf-8"
);

const data = JSON.parse(text);
const competition = data.competition;

// 人数制限の判定
const limitStatus = checkEntryLimit(
     data.entries.length,
     competition.maxEntries
    );

console.log("人数制限：",limitStatus,`（${data.entries.length}/${competition.maxEntries}人）`);

for (const entry of data.entries) {
    // 標準記録の判定
    const standardStatus = checkStandard(
        entry.record,
        competition.standard,
        competition.direction
    );

    // 有効期間の判定
    const recordDate = entry.recordDate === null
        ? null
        : new Date(entry.recordDate);

    const dateStatus = checkRecordDate(
        recordDate,
        new Date(competition.validFrom),
        new Date(competition.validTo)
    );


const qualificationResult = resolveQualification(
    standardStatus,
    dateStatus,
    entry.qualification,
    getStandardReason(standardStatus, entry.record, competition.standard),
    getDateReason(dateStatus, recordDate)
);


const overallStatus = getOverallStatus([
    qualificationResult.standard.status,
    qualificationResult.recordDate.status,
    limitStatus
]);

// 結果を表示
console.log("--------------------");
console.log("選手：", entry.name);
console.log("標準記録：", qualificationResult.standard);
console.log("有効期間：", qualificationResult.recordDate);
console.log("総合判定：", overallStatus);
const submissionAllowed = canSubmit(
    overallStatus,
    entry.reviewStatus
);

console.log("確認状況：", entry.reviewStatus);
console.log("提出可否：", submissionAllowed ? "提出可能" : "提出不可");
}

