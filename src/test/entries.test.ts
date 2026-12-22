import type { Entry } from "../entries";
import { addEntry, findEntryById,evaluateEntry } from "../entries";
import { initializeAthletes } from "../athletes";
import { initializeCompetitions } from "../competitions";
import { addAthleteRecord } from "../athleteRecords";

// プロジェクトのルートディレクトリから実行する想定。
// JSONを読み込むだけでなく、検索関数が参照する管理配列に反映する。
initializeAthletes("data/test/athletes.json");
initializeCompetitions("data/test/competitions.json");

const validEntry: Entry = {
    id: "E101",
    athleteId: "A101",
    competitionId: "C101",
    event: "100m",
    qualificationRecordId: "R101",
    reviewStatus: "unchecked"
};

type TestCase = {
    name: string;
    entry: Entry;
    shouldThrow: boolean;
};

const testCases: TestCase[] = [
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
            qualificationRecordId: "R102",
        },
        shouldThrow: false
    },
    {
        name: "存在しない選手ID",
        entry: {
            ...validEntry,
            id: "E102",
            athleteId: "A999"
        },
        shouldThrow: true
    },
    {
        name: "存在しない大会ID",
        entry: {
            ...validEntry,
            id: "E103",
            competitionId: "C999"
        },
        shouldThrow: true
    },
    {
        name: "大会に存在しない種目",
        entry: {
            ...validEntry,
            id: "E104",
            event: "200m"
        },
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
        entry: {
            ...validEntry,
            athleteId: "A103"
        },
        shouldThrow: true
    },
    {
        name: "同一選手・大会・種目の重複",
        entry: {
            ...validEntry,
            id: "E107"
        },
        shouldThrow: true
    }
];

let passed = 0;

for (const testCase of testCases) {
    let thrown = false;
    let errorMessage = "";

    try {
        addEntry(testCase.entry);
    } catch (error) {
        thrown = true;
        errorMessage = error instanceof Error ? error.message : String(error);
    }

    // 正常系: 登録したIDで検索できる。
    // 異常系: 拒否されたIDで検索しても何も見つからない。
    // 重複IDのテストは既存のE101が残るので、特別に判定する。
    const stored = findEntryById(testCase.entry.id);
    const storageIsCorrect = testCase.shouldThrow
        ? testCase.name === "エントリーIDの重複"
            ? stored?.athleteId === validEntry.athleteId
            : stored === undefined
        : stored?.athleteId === testCase.entry.athleteId &&
          stored.competitionId === testCase.entry.competitionId &&
          stored.event === testCase.entry.event;

    const success = thrown === testCase.shouldThrow && storageIsCorrect;
    if (success) passed++;

    console.log(
        `${success ? "PASS" : "FAIL"} | ${testCase.name}` +
        (thrown ? ` | エラー: ${errorMessage}` : "")
    );
}

console.log(`\nテスト結果: ${passed}/${testCases.length} 件成功`);
if (passed !== testCases.length) {
    process.exitCode = 1;
}

addAthleteRecord({
    id: "R101",
    athleteId: "A101",
    event: "100m",
    value: 1125,
    date: "2027-05-01",
    competitionName: "Spring Athletics Meet"
});


const testRecords = [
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
    }
];

for (const record of testRecords) {
    addAthleteRecord(record);
}




const result = evaluateEntry("E101");

console.log(result);

type EvaluationTestCase = {
    name: string;
    recordId: string | null;
    expectedStandard?: string;
    expectedDate?: string;
    shouldThrow?: boolean;
};

const evaluationTests: EvaluationTestCase[] = [
    {
        name: "正常な資格記録",
        recordId: "R101",
        expectedStandard: "pass",
        expectedDate: "pass"
    },
    {
        name: "参加標準記録と一致",
        recordId: "R102",
        expectedStandard: "pass",
        expectedDate: "pass"
    },
    {
        name: "参加標準記録未突破",
        recordId: "R103",
        expectedStandard: "fail",
        expectedDate: "pass"
    },
    {
        name: "記録有効期間外",
        recordId: "R104",
        expectedStandard: "pass",
        expectedDate: "fail"
    },
    {
        name: "資格記録が未選択",
        recordId: null,
        expectedStandard: "review",
        expectedDate: "review"
    },
    {
        name: "他選手の記録を参照",
        recordId: "R105",
        shouldThrow: true
    },
    {
        name: "存在しない資格記録ID",
        recordId: "R999",
        shouldThrow: true
    }
];

const targetEntry = findEntryById("E101");

if (!targetEntry) {
    throw new Error("テスト対象のE101が存在しません。");
}

// テスト前の状態を保存
const originalRecordId = targetEntry.qualificationRecordId;

let evaluationPassed = 0;

try {
    for (const test of evaluationTests) {
        targetEntry.qualificationRecordId = test.recordId;

        let success = false;
        let actual = "";

        try {
            const result = evaluateEntry("E101");

            actual =
                `${result.standardStatus}, ${result.dateStatus}`;

            success =
                test.shouldThrow !== true &&
                result.standardStatus === test.expectedStandard &&
                result.dateStatus === test.expectedDate;

        } catch (error) {
            actual = error instanceof Error
                ? error.message
                : String(error);

            success = test.shouldThrow === true;
        }

        if (success) evaluationPassed++;

        console.log(
            `${success ? "PASS" : "FAIL"} | ${test.name}` +
            ` | 実際: ${actual}`
        );
    }
} finally {
    // 元の資格記録IDに戻す
    targetEntry.qualificationRecordId = originalRecordId;
}

console.log(
    `\n資格判定テスト: ${evaluationPassed}/${evaluationTests.length} 件成功`
);

if (evaluationPassed !== evaluationTests.length) {
    process.exitCode = 1;
}


console.log(
    `${evaluationPassed ? "PASS" : "FAIL"} | E101の資格判定`
);

console.log(result);

if (!evaluationPassed) {
    process.exitCode = 1;
}

const totalPassed = passed + (evaluationPassed ? 1 : 0);
const totalTests = testCases.length + 1;

console.log(
    `\nテスト結果: ${totalPassed}/${totalTests} 件成功`
);

if (totalPassed !== totalTests) {
    process.exitCode = 1;
}


import { countEntries } from "./entries";
import { addAthlete } from "./athletes";
import { findCompetitionById } from "./competitions";

// 大会種目を取得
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

// 元の人数制限を保存
const originalEntryLimit = male100m.entryLimit;

// テスト用選手を追加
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

let limitPassed = 0;

function checkLimit(
    name: string,
    expected: "pass" | "fail"
): void {
    const result = evaluateEntry("E101");

    const actual = result.entryLimitStatus;
    const success = actual === expected;

    if (success) limitPassed++;

    console.log(
        `${success ? "PASS" : "FAIL"} | ${name}` +
        ` | 登録人数: ${countEntries("C101", "100m", "Man")}` +
        ` | 上限: ${male100m!.entryLimit}` +
        ` | 期待: ${expected}` +
        ` | 実際: ${actual}`
    );
}

try {
    // E101が登録済みなので、ここで追加して2人にする
    addEntry({
        id: "E108",
        athleteId: "A104",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    });

    checkLimit("2人 / 上限3人", "pass");

    // 3人にする
    addEntry({
        id: "E109",
        athleteId: "A105",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    });

    checkLimit("3人 / 上限3人", "pass");

    // 4人にする
    addEntry({
        id: "E110",
        athleteId: "A106",
        competitionId: "C101",
        event: "100m",
        qualificationRecordId: null,
        reviewStatus: "unchecked",
        exceptionDecision: null
    });

    checkLimit("4人 / 上限3人", "fail");

    // 人数制限なし
    male100m.entryLimit = null;

    checkLimit("4人 / 制限なし", "pass");

} finally {
    // 大会の人数制限を元に戻す
    male100m.entryLimit = originalEntryLimit;
}

console.log(
    `\n人数制限テスト: ${limitPassed}/4 件成功`
);

if (limitPassed !== 4) {
    process.exitCode = 1;
}

