import type { Entry } from "../entries";
import {
    addEntry,
    countEntries,
    evaluateEntry,
    findEntryById
} from "../entries";
import { addAthlete, initializeAthletes } from "../athletes";
import {
    findCompetitionById,
    initializeCompetitions
} from "../competitions";
import { addAthleteRecord } from "../athleteRecords";

// プロジェクトのルートから実行する: npx tsx src/entries.test.ts
initializeAthletes("data/test/athletes.json");
initializeCompetitions("data/test/competitions.json");

// テスト結果を一元管理する
let passed = 0;
let total = 0;

function assertTest(name: string, success: boolean, detail = ""): void {
    total++;
    if (success) passed++;
    console.log(`${success ? "PASS" : "FAIL"} | ${name}${detail ? ` | ${detail}` : ""}`);
}

function section(name: string): void {
    console.log(`\n--- ${name} ---`);
}

// -----------------------------------------------------------------------------
// 1. エントリー登録（正常系2件・異常系6件）
// -----------------------------------------------------------------------------
section("エントリー登録");

const validEntry: Entry = {
    id: "E101",
    athleteId: "A101",
    competitionId: "C101",
    event: "100m",
    qualificationRecordId: "R101",
    reviewStatus: "unchecked",
    exceptionDecision: null
};

type RegistrationTest = {
    name: string;
    entry: Entry;
    shouldThrow: boolean;
};

const registrationTests: RegistrationTest[] = [
    {
        name: "正常な男子100mエントリー",
        entry: { ...validEntry },
        shouldThrow: false
    },
    {
        name: "正常な女子100mエントリー",
        entry: {
            ...validEntry,
            id: "E105",
            athleteId: "A102",
            qualificationRecordId: "R106"
        },
        shouldThrow: false
    },
    {
        name: "存在しない選手ID",
        entry: { ...validEntry, id: "E102", athleteId: "A999" },
        shouldThrow: true
    },
    {
        name: "存在しない大会ID",
        entry: { ...validEntry, id: "E103", competitionId: "C999" },
        shouldThrow: true
    },
    {
        name: "大会に存在しない種目",
        entry: { ...validEntry, id: "E104", event: "200m" },
        shouldThrow: true
    },
    {
        name: "性別に対応しない大会種目",
        entry: {
            ...validEntry,
            id: "E106",
            athleteId: "A102",
            event: "LongJump"
        },
        shouldThrow: true
    },
    {
        name: "エントリーIDの重複",
        entry: { ...validEntry, athleteId: "A103" },
        shouldThrow: true
    },
    {
        name: "同一選手・大会・種目の重複",
        entry: { ...validEntry, id: "E107" },
        shouldThrow: true
    }
];

for (const test of registrationTests) {
    let thrown = false;
    let errorMessage = "";

    try {
        addEntry(test.entry);
    } catch (error) {
        thrown = true;
        errorMessage = error instanceof Error ? error.message : String(error);
    }

    const stored = findEntryById(test.entry.id);
    const storageIsCorrect = test.shouldThrow
        ? test.name === "エントリーIDの重複"
            ? stored?.athleteId === validEntry.athleteId
            : stored === undefined
        : stored?.athleteId === test.entry.athleteId &&
          stored.competitionId === test.entry.competitionId &&
          stored.event === test.entry.event;

    assertTest(
        test.name,
        thrown === test.shouldThrow && storageIsCorrect,
        thrown ? `エラー: ${errorMessage}` : ""
    );
}

// -----------------------------------------------------------------------------
// 2. 資格記録の準備
// -----------------------------------------------------------------------------
const records = [
    {
        id: "R101",
        athleteId: "A101",
        event: "100m" as const,
        value: 1125,
        date: "2027-05-01",
        competitionName: "Spring Athletics Meet"
    },
    {
        id: "R102",
        athleteId: "A101",
        event: "100m" as const,
        value: 1150,
        date: "2027-05-01",
        competitionName: "Test Meet"
    },
    {
        id: "R103",
        athleteId: "A101",
        event: "100m" as const,
        value: 1175,
        date: "2027-05-01",
        competitionName: "Test Meet"
    },
    {
        id: "R104",
        athleteId: "A101",
        event: "100m" as const,
        value: 1125,
        date: "2026-03-31",
        competitionName: "Test Meet"
    },
    {
        id: "R105",
        athleteId: "A102",
        event: "100m" as const,
        value: 1275,
        date: "2027-05-01",
        competitionName: "Test Meet"
    },
    {
        id: "R106",
        athleteId: "A102",
        event: "100m" as const,
        value: 1275,
        date: "2027-05-01",
        competitionName: "Spring Athletics Meet"
    }
];

for (const record of records) {
    addAthleteRecord(record);
}

const targetEntry = findEntryById("E101");
if (!targetEntry) {
    throw new Error("テスト対象のE101が存在しません。");
}

// -----------------------------------------------------------------------------
// 3. 資格判定（7件）
// -----------------------------------------------------------------------------
section("資格判定");

type EvaluationTest = {
    name: string;
    recordId: string | null;
    expectedStandard?: "pass" | "review" | "fail";
    expectedDate?: "pass" | "review" | "fail";
    shouldThrow?: boolean;
};

const evaluationTests: EvaluationTest[] = [
    { name: "正常な資格記録", recordId: "R101", expectedStandard: "pass", expectedDate: "pass" },
    { name: "参加標準記録と一致", recordId: "R102", expectedStandard: "pass", expectedDate: "pass" },
    { name: "参加標準記録未突破", recordId: "R103", expectedStandard: "fail", expectedDate: "pass" },
    { name: "記録有効期間外", recordId: "R104", expectedStandard: "pass", expectedDate: "fail" },
    { name: "資格記録が未選択", recordId: null, expectedStandard: "review", expectedDate: "review" },
    { name: "他選手の記録を参照", recordId: "R105", shouldThrow: true },
    { name: "存在しない資格記録ID", recordId: "R999", shouldThrow: true }
];

const originalRecordId = targetEntry.qualificationRecordId;
const originalDecision = targetEntry.exceptionDecision;

try {
    targetEntry.exceptionDecision = null;

    for (const test of evaluationTests) {
        targetEntry.qualificationRecordId = test.recordId;
        let success = false;
        let actual = "";

        try {
            const result = evaluateEntry("E101");
            actual = `${result.standardStatus}, ${result.dateStatus}`;
            success = test.shouldThrow !== true &&
                result.standardStatus === test.expectedStandard &&
                result.dateStatus === test.expectedDate;
        } catch (error) {
            actual = error instanceof Error ? error.message : String(error);
            success = test.shouldThrow === true;
        }

        assertTest(test.name, success, `実際: ${actual}`);
    }
} finally {
    targetEntry.qualificationRecordId = originalRecordId;
    targetEntry.exceptionDecision = originalDecision;
}

// -----------------------------------------------------------------------------
// 4. 人数制限（4件）
// -----------------------------------------------------------------------------
section("人数制限");

const competition = findCompetitionById("C101");
if (!competition) {
    throw new Error("テスト用大会C101が存在しません。");
}

const male100m = competition.events.find(
    item => item.event === "100m" && item.gender === "Man"
);
if (!male100m) {
    throw new Error("男子100mの設定が存在しません。");
}

const originalEntryLimit = male100m.entryLimit;

for (const [id, name] of [
    ["A104", "TestAthlete1"],
    ["A105", "TestAthlete2"],
    ["A106", "TestAthlete3"]
]) {
    addAthlete({
        id,
        name,
        gender: "Man",
        educationLevel: "Undergraduate",
        grade: 2,
        yearsEnrolled: 2,
        enrollmentStatus: "Active"
    });
}

function checkLimit(name: string, expected: "pass" | "fail"): void {
    const actual = evaluateEntry("E101").entryLimitStatus;
    assertTest(
        name,
        actual === expected,
        `登録人数: ${countEntries("C101", "100m", "Man")} | 上限: ${male100m!.entryLimit} | 期待: ${expected} | 実際: ${actual}`
    );
}

try {
    male100m.entryLimit = 3;
    for (const [id, athleteId, expectedCount, name] of [
        ["E108", "A104", 2, "2人 / 上限3人"],
        ["E109", "A105", 3, "3人 / 上限3人"],
        ["E110", "A106", 4, "4人 / 上限3人"]
    ] as const) {
        addEntry({
            id,
            athleteId,
            competitionId: "C101",
            event: "100m",
            qualificationRecordId: null,
            reviewStatus: "unchecked",
            exceptionDecision: null
        });

        // 登録人数自体が想定と違えば、判定も失敗扱いにする
        const count = countEntries("C101", "100m", "Man");
        const expectedStatus = expectedCount <= 3 ? "pass" : "fail";
        if (count === expectedCount) {
            checkLimit(name, expectedStatus);
        } else {
            assertTest(name, false, `人数が不一致: ${count}（期待: ${expectedCount}）`);
        }
    }

    male100m.entryLimit = null;
    checkLimit("4人 / 制限なし", "pass");
} finally {
    male100m.entryLimit = originalEntryLimit;
}

// -----------------------------------------------------------------------------
// 5. 特例承認（6件）：人数制限は一時的に無制限とし、特例だけを検証
// -----------------------------------------------------------------------------
section("特例承認");

type ExceptionTest = {
    name: string;
    recordId: string;
    decision: Entry["exceptionDecision"];
    expectedStandard: "pass" | "review" | "fail";
    expectedDate: "pass" | "review" | "fail";
    expectedExempted: boolean;
};

const exceptionTests: ExceptionTest[] = [
    { name: "標準達成・特例なし", recordId: "R101", decision: null, expectedStandard: "pass", expectedDate: "pass", expectedExempted: false },
    { name: "標準達成・審査待ち", recordId: "R101", decision: "pending", expectedStandard: "pass", expectedDate: "pass", expectedExempted: false },
    { name: "標準未達・審査待ち", recordId: "R103", decision: "pending", expectedStandard: "review", expectedDate: "pass", expectedExempted: false },
    { name: "標準未達・承認済み", recordId: "R103", decision: "approved", expectedStandard: "pass", expectedDate: "pass", expectedExempted: true },
    { name: "標準未達・却下", recordId: "R103", decision: "rejected", expectedStandard: "fail", expectedDate: "pass", expectedExempted: false },
    { name: "有効期間外・承認済み", recordId: "R104", decision: "approved", expectedStandard: "pass", expectedDate: "pass", expectedExempted: true }
];

try {
    male100m.entryLimit = null;

    for (const test of exceptionTests) {
        targetEntry.qualificationRecordId = test.recordId;
        targetEntry.exceptionDecision = test.decision;

        const result = evaluateEntry("E101");
        const exempted = result.qualification.standard.exempted ||
            result.qualification.recordDate.exempted;
        const success = result.standardStatus === test.expectedStandard &&
            result.dateStatus === test.expectedDate &&
            exempted === test.expectedExempted &&
            result.entryLimitStatus === "pass";

        assertTest(
            test.name,
            success,
            `標準: ${result.standardStatus} | 日付: ${result.dateStatus} | 免除: ${exempted}`
        );
    }

    // 承認済みでも人数超過は免除されない
    targetEntry.qualificationRecordId = "R103";
    targetEntry.exceptionDecision = "approved";
    male100m.entryLimit = 3;
    const result = evaluateEntry("E101");
    assertTest(
        "特例承認でも人数制限は免除されない",
        result.standardStatus === "pass" &&
            result.entryLimitStatus === "fail" &&
            result.qualification.standard.exempted,
        `標準: ${result.standardStatus} | 人数制限: ${result.entryLimitStatus}`
    );
} finally {
    targetEntry.qualificationRecordId = originalRecordId;
    targetEntry.exceptionDecision = originalDecision;
    male100m.entryLimit = originalEntryLimit;
}



// --- 総合判定・提出可否テスト ---

type OverallTestCase = {
    name: string;
    recordId: string | null;
    exceptionDecision: Entry["exceptionDecision"];
    reviewStatus: Entry["reviewStatus"];
    entryLimit: number | null;
    expectedOverall: "pass" | "review" | "fail";
    expectedCanSubmit: boolean;
};

const overallTests: OverallTestCase[] = [
    {
    name: "全条件達成・確認済み",
    recordId: "R101",
    exceptionDecision: null,
    reviewStatus: "checked",
    entryLimit: 4, // 3から4に変更
    expectedOverall: "pass",
    expectedCanSubmit: true
    },
    {
        name: "全条件達成・未確認",
        recordId: "R101",
        exceptionDecision: null,
        reviewStatus: "unchecked",
        entryLimit: 4,
        expectedOverall: "pass",
        expectedCanSubmit: false
    },
    {
        name: "標準未達・特例なし",
        recordId: "R103",
        exceptionDecision: null,
        reviewStatus: "checked",
        entryLimit: 4,
        expectedOverall: "fail",
        expectedCanSubmit: false
    },
    {
        name: "標準未達・審査待ち",
        recordId: "R103",
        exceptionDecision: "pending",
        reviewStatus: "checked",
        entryLimit: 4,
        expectedOverall: "review",
        expectedCanSubmit: false
    },
    {
        name: "標準未達・特例承認済み",
        recordId: "R103",
        exceptionDecision: "approved",
        reviewStatus: "checked",
        entryLimit: 4,
        expectedOverall: "pass",
        expectedCanSubmit: true
    },
    {
        name: "標準未達・特例却下",
        recordId: "R103",
        exceptionDecision: "rejected",
        reviewStatus: "checked",
        entryLimit: 4,
        expectedOverall: "fail",
        expectedCanSubmit: false
    },
    {
        name: "人数制限超過",
        recordId: "R101",
        exceptionDecision: null,
        reviewStatus: "checked",
        entryLimit: 3,
        expectedOverall: "fail",
        expectedCanSubmit: false
    },
    {
        name: "資格記録未選択",
        recordId: null,
        exceptionDecision: null,
        reviewStatus: "checked",
        entryLimit: 4,
        expectedOverall: "review",
        expectedCanSubmit: false
    }
];

const overallEntry = findEntryById("E101");
const overallCompetition = findCompetitionById("C101");

if (!overallEntry || !overallCompetition) {
    throw new Error("テスト対象のエントリーまたは大会がありません。");
}

const overallEvent = overallCompetition.events.find(
    item => item.event === "100m" && item.gender === "Man"
);

if (!overallEvent) {
    throw new Error("男子100mの設定がありません。");
}

// テスト開始前の状態を保存
const originalState = {
    recordId: overallEntry.qualificationRecordId,
    exceptionDecision: overallEntry.exceptionDecision,
    reviewStatus: overallEntry.reviewStatus,
    entryLimit: overallEvent.entryLimit
};

let overallPassed = 0;

try {
    for (const test of overallTests) {
        overallEntry.qualificationRecordId = test.recordId;
        overallEntry.exceptionDecision = test.exceptionDecision;
        overallEntry.reviewStatus = test.reviewStatus;
        overallEvent.entryLimit = test.entryLimit;

        const result = evaluateEntry("E101");

        const success =
            result.overallStatus === test.expectedOverall &&
            result.canSubmit === test.expectedCanSubmit;

        assertTest(
        test.name,
         success,
        ` 標準: ${result.standardStatus}` +
        ` | 日付: ${result.dateStatus}` +
        ` | 人数: ${result.entryLimitStatus}` +
        ` | 総合: ${result.overallStatus}` +
        ` | 提出: ${result.canSubmit}`
        );
    }
} finally {
    // テスト前の状態を復元
    overallEntry.qualificationRecordId = originalState.recordId;
    overallEntry.exceptionDecision = originalState.exceptionDecision;
    overallEntry.reviewStatus = originalState.reviewStatus;
    overallEvent.entryLimit = originalState.entryLimit;
}


if (overallPassed !== overallTests.length) {
    process.exitCode = 1;
}

console.log(`\n総合テスト結果: ${passed}/${total} 件成功`);

if (passed !== total) {
    process.exitCode = 1;
}