
import {
    addEntry,
    findEntryById,
    isEntry,
    saveEntries,
    loadEntries,
    initializeEntries
} from "../entries";

import type { Entry } from "../entries";
import { initializeAthletes } from "../athletes";
import { initializeCompetitions } from "../competitions";

import {
    mkdtempSync,
    writeFileSync,
    readFileSync,
    rmSync
} from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";

// テスト用マスターデータの読み込み
initializeAthletes("data/test/athletes.json");
initializeCompetitions("data/test/competitions.json");

// テスト結果の管理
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

// テストに使う正常なエントリー
const validEntry: Entry = {
    id: "E201",
    athleteId: "A101",
    competitionId: "C101",
    event: "100m",
    qualificationRecordId: null,
    reviewStatus: "unchecked",
    exceptionDecision: null
};

// ------------------------------------------
// 1. isEntry() の型ガードテスト
// ------------------------------------------

console.log("\n--- isEntry 型ガード ---");

const guardTests: {
    name: string;
    data: unknown;
    expected: boolean;
}[] = [
    {
        name: "正常なエントリー",
        data: { ...validEntry },
        expected: true
    },
    {
        name: "IDが空文字列",
        data: { ...validEntry, id: "" },
        expected: false
    },
    {
        name: "存在しない種目",
        data: { ...validEntry, event: "500m" },
        expected: false
    },
    {
        name: "資格記録IDが数値",
        data: { ...validEntry, qualificationRecordId: 123 },
        expected: false
    },
    {
        name: "確認状況が不正",
        data: { ...validEntry, reviewStatus: "done" },
        expected: false
    },
    {
        name: "特例承認が不正",
        data: { ...validEntry, exceptionDecision: "accepted" },
        expected: false
    },
    {
        name: "特例承認がnull",
        data: { ...validEntry, exceptionDecision: null },
        expected: true
    },
    {
        name: "null・配列",
        data: [null, []],
        expected: false
    }
];

for (const test of guardTests) {
    // 配列ケースでは各要素を個別に検証
    const actual = Array.isArray(test.data)
        ? test.data.every(isEntry)
        : isEntry(test.data);

    assertTest(
        test.name,
        actual === test.expected,
        `期待: ${test.expected} | 実際: ${actual}`
    );
}

// ------------------------------------------
// 2. JSON 保存・読み込みテスト
// ------------------------------------------

console.log("\n--- JSON 保存・読み込み ---");

// OSの一時ディレクトリに専用フォルダを作成
const testDir = mkdtempSync(join(tmpdir(), "entries-test-"));
const validPath = join(testDir, "entries.json");
const invalidStructurePath = join(testDir, "invalid-structure.json");
const invalidEntryPath = join(testDir, "invalid-entry.json");

try {
    // テスト用エントリーを登録
    addEntry({ ...validEntry });

    // ① JSONファイルへの保存
    saveEntries(validPath);

    const saved = JSON.parse(
        readFileSync(validPath, "utf-8")
    );

    assertTest(
        "保存したJSONの内容が一致",
        Array.isArray(saved) &&
        saved.length === 1 &&
        JSON.stringify(saved[0]) === JSON.stringify(validEntry)
    );

    // ② loadEntries()による読み込み
    const loaded = loadEntries(validPath);

    assertTest(
        "loadEntriesで正しい配列を取得",
        loaded.length === 1 &&
        JSON.stringify(loaded[0]) === JSON.stringify(validEntry)
    );

    // ③ initializeEntries()による復元
    initializeEntries(validPath);

    const restored = findEntryById("E201");

    assertTest(
        "初期化後にIDで検索できる",
        restored !== undefined &&
        restored.athleteId === "A101"
    );

    // ④ 不正なJSON構造を拒否
    writeFileSync(
        invalidStructurePath,
        JSON.stringify({ id: "E999" }),
        "utf-8"
    );

    let structureRejected = false;

    try {
        loadEntries(invalidStructurePath);
    } catch {
        structureRejected = true;
    }

    assertTest(
        "配列ではないJSONを拒否",
        structureRejected
    );

    // ⑤ 不正なエントリーを拒否し、既存状態を維持
    writeFileSync(
        invalidEntryPath,
        JSON.stringify([
            {
                ...validEntry,
                id: "E999",
                reviewStatus: "invalid"
            }
        ]),
        "utf-8"
    );

    let invalidRejected = false;

    try {
        initializeEntries(invalidEntryPath);
    } catch {
        invalidRejected = true;
    }

    assertTest(
        "不正なエントリーを拒否",
        invalidRejected
    );

    assertTest(
        "読み込み失敗時に既存データを維持",
        findEntryById("E201") !== undefined &&
        findEntryById("E999") === undefined
    );

} finally {
    // テスト用ファイルとフォルダを削除
    rmSync(testDir, { recursive: true, force: true });
}

// ------------------------------------------
// 3. 最終結果
// ------------------------------------------

console.log(
    `\n総合テスト結果: ${passed}/${total} 件成功`
);

if (passed !== total) {
    process.exitCode = 1;
}
