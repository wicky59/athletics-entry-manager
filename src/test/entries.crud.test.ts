
import type { Entry } from "../entries";

import {
    addEntry,
    updateEntry,
    deleteEntry,
    findEntryById,
    countEntries
} from "../entries";

import { initializeAthletes } from "../athletes";
import { initializeCompetitions } from "../competitions";

// テスト用データを初期化
initializeAthletes("data/test/athletes.json");
initializeCompetitions("data/test/competitions.json");

let passed = 0;
let total = 0;

function assertTest(
    name: string,
    success: boolean,
    detail = ""
): void {
    total++;

    if (success) passed++;

    console.log(
        `${success ? "PASS" : "FAIL"} | ${name}` +
        (detail ? ` | ${detail}` : "")
    );
}

// テスト用エントリー
const testEntries: Entry[] = [
    {
        id: "E301",
        athleteId: "A101",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    },
    {
        id: "E302",
        athleteId: "A102",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    },
    {
        id: "E303",
        athleteId: "A103",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    }
];

for (const entry of testEntries) {
    addEntry({ ...entry });
}

// ==========================================
// 1. updateEntry() のテスト
// ==========================================

console.log("\n--- エントリー更新 ---");

// ① 確認状況の変更
const update1 = updateEntry("E301", {
    reviewStatus: "checked"
});

assertTest(
    "確認状況をcheckedに変更",
    update1 === true &&
    findEntryById("E301")?.reviewStatus === "checked"
);

// ② 特例承認の変更
const update2 = updateEntry("E301", {
    exceptionDecision: "approved"
});

assertTest(
    "特例承認をapprovedに変更",
    update2 === true &&
    findEntryById("E301")?.exceptionDecision === "approved"
);

// ③ 資格記録IDの変更
const update3 = updateEntry("E301", {
    qualificationRecordId: "R101"
});

assertTest(
    "資格記録IDを変更",
    update3 === true &&
    findEntryById("E301")?.qualificationRecordId === "R101"
);

// ④ 複数項目を同時に変更
const update4 = updateEntry("E301", {
    qualificationRecordId: null,
    reviewStatus: "unchecked",
    exceptionDecision: null
});

const entryAfterUpdate = findEntryById("E301");

assertTest(
    "複数項目を同時に更新",
    update4 === true &&
    entryAfterUpdate?.qualificationRecordId === null &&
    entryAfterUpdate?.reviewStatus === "unchecked" &&
    entryAfterUpdate?.exceptionDecision === null
);

// ⑤ 存在しないエントリーID
const update5 = updateEntry("E999", {
    reviewStatus: "checked"
});

assertTest(
    "存在しないエントリーの更新を拒否",
    update5 === false
);

// ⑥ 存在しない選手への変更
let invalidAthleteRejected = false;

try {
    updateEntry("E301", {
        athleteId: "A999"
    });
} catch {
    invalidAthleteRejected = true;
}

assertTest(
    "存在しない選手への変更を拒否",
    invalidAthleteRejected
);

// ⑦ 大会に存在しない種目への変更
let invalidEventRejected = false;

try {
    updateEntry("E301", {
        event: "200m"
    });
} catch {
    invalidEventRejected = true;
}

assertTest(
    "大会に存在しない種目への変更を拒否",
    invalidEventRejected
);

// ⑧ 他エントリーとの重複
// E303をA101のエントリーに変更すると
// E301と大会・種目・選手が重複する。
let duplicateRejected = false;

try {
    updateEntry("E303", {
        athleteId: "A101"
    });
} catch {
    duplicateRejected = true;
}

assertTest(
    "重複するエントリーへの変更を拒否",
    duplicateRejected
);

// ⑨ 更新失敗後に元データが残ること
const entryAfterFailure = findEntryById("E303");

assertTest(
    "更新失敗時に元データを維持",
    entryAfterFailure?.athleteId === "A103" &&
    entryAfterFailure?.competitionId === "C101" &&
    entryAfterFailure?.event === "100m"
);

// ==========================================
// 2. deleteEntry() のテスト
// ==========================================

console.log("\n--- エントリー削除 ---");

// 削除前の人数
const countBefore = countEntries(
    "C101",
    "100m",
    "Man"
);

// ⑩ 正常な削除
const delete1 = deleteEntry("E303");

assertTest(
    "存在するエントリーを削除",
    delete1 === true
);

// ⑪ 存在しないエントリーの削除
const delete2 = deleteEntry("E999");

assertTest(
    "存在しないエントリーの削除",
    delete2 === false
);

// ⑫ 削除後の検索と人数集計
const deletedEntry = findEntryById("E303");

const countAfter = countEntries(
    "C101",
    "100m",
    "Man"
);

assertTest(
    "削除後の検索・人数集計",
    deletedEntry === undefined &&
    countBefore === 2 &&
    countAfter === 1,
    `削除前: ${countBefore}人 | 削除後: ${countAfter}人`
);

// ==========================================
// 3. 最終結果
// ==========================================

console.log(
    `\nCRUDテスト結果: ${passed}/${total} 件成功`
);

if (passed !== total) {
    process.exitCode = 1;
}
