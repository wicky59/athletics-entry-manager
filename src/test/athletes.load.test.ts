
import { loadAthletes } from "../athletes";
import {
    mkdtempSync,
    writeFileSync,
    rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// 正常な選手データ
const validAthlete = {
    id: "A001",
    name: "Tanaka",
    gender: "Man",
    educationLevel: "Undergraduate",
    grade: 4,
    yearsEnrolled: 4,
    enrollmentStatus: "Active"
};

// テスト専用の一時フォルダを作成
const testDir = mkdtempSync(
    join(tmpdir(), "athletes-test-")
);

type TestCase = {
    name: string;
    content?: string;
    shouldThrow: boolean;
    expectedCount?: number;
};

const testCases: TestCase[] = [
    {
        name: "正常なJSONファイル",
        content: JSON.stringify([validAthlete]),
        shouldThrow: false,
        expectedCount: 1
    },
    {
        name: "空配列",
        content: JSON.stringify([]),
        shouldThrow: false,
        expectedCount: 0
    },
    {
        name: "JSONの構文が不正",
        content: '[{"id": "A001"',
        shouldThrow: true
    },
    {
        name: "配列ではなくオブジェクト",
        content: JSON.stringify(validAthlete),
        shouldThrow: true
    },
    {
        name: "不正な選手データを含む",
        content: JSON.stringify([
            validAthlete,
            {
                ...validAthlete,
                id: "A002",
                grade: "four"
            }
        ]),
        shouldThrow: true
    },
    {
        name: "存在しないファイル",
        shouldThrow: true
    }
];

let passed = 0;

try {
    for (const [index, testCase] of testCases.entries()) {
        const filePath = join(
            testDir,
            `test-${index}.json`
        );

        // contentが指定された場合のみファイル作成
        if (testCase.content !== undefined) {
            writeFileSync(
                filePath,
                testCase.content,
                "utf-8"
            );
        }

        let success = false;

        try {
            const athletes = loadAthletes(filePath);

            // エラーが発生しなかった場合
            success =
                !testCase.shouldThrow &&
                athletes.length === testCase.expectedCount;

        } catch (error) {
            // エラーが発生した場合
            success = testCase.shouldThrow;
        }

        if (success) {
            passed++;
        }

        console.log(
            `${success ? "PASS" : "FAIL"} | ${testCase.name}`
        );
    }
} finally {
    // テスト用フォルダだけを削除
    rmSync(testDir, {
        recursive: true,
        force: true
    });
}

console.log(
    `\nテスト結果: ${passed}/${testCases.length} 件成功`
);

if (passed !== testCases.length) {
    process.exitCode = 1;
}
