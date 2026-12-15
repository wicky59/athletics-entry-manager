
import { readFileSync } from "node:fs";
import {
    checkStandard,
    checkRecordDate,
    checkEntryLimit,
    getOverallStatus
} from "./eligibility";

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

console.log("人数制限：", limitStatus, "(",data.entries.length,"/",competition.maxEntries,")");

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

    // 総合判定
    const overallStatus = getOverallStatus([
        standardStatus,
        dateStatus,
        limitStatus
    ]);

    // 結果を表示
    console.log("--------------------");
    console.log("選手：", entry.name);
    console.log("標準記録：", standardStatus);
    console.log("有効期間：", dateStatus);
    console.log("総合判定：", overallStatus);
}