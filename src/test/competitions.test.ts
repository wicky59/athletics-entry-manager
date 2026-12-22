
import {
    isCompetition,
    isCompetitionEvent
} from "../competitions";

// 正常な種目データ
const validEvent = {
    event: "100m",
    gender: "Man",
    maxEntries: 8,
    standard: 10.5,
    validFrom: "2023-04-01",
    validTo: "2023-08-15"
};

// 正常な大会データ
const validCompetition = {
    id: "C001",
    name: "National Championships",
    startDate: "2023-09-01",
    endDate: "2023-09-03",
    entryDeadline: "2023-08-15",
    guidelineURL: "https://example.com/guidelines",
    status: "Completed",
    events: [validEvent]
};

type TestCase = {
    name: string;
    data: unknown;
    expected: boolean;
};

// 種目データのテスト
const eventTests: TestCase[] = [
    {
        name: "正常なトラック種目",
        data: validEvent,
        expected: true
    },
    {
        name: "正常なフィールド種目",
        data: {
            ...validEvent,
            event: "LongJump"
        },
        expected: true
    },
    {
        name: "正常な混成競技",
        data: {
            ...validEvent,
            event: "Decathlon"
        },
        expected: true
    },
    {
        name: "参加人数制限なし",
        data: {
            ...validEvent,
            maxEntries: null
        },
        expected: true
    },
    {
        name: "参加標準記録なし",
        data: {
            ...validEvent,
            standard: null
        },
        expected: true
    },
    {
        name: "存在しない種目",
        data: {
            ...validEvent,
            event: "UnknownEvent"
        },
        expected: false
    },
    {
        name: "性別が不正",
        data: {
            ...validEvent,
            gender: "Unknown"
        },
        expected: false
    },
    {
        name: "人数制限が小数",
        data: {
            ...validEvent,
            maxEntries: 2.5
        },
        expected: false
    },
    {
        name: "人数制限が負数",
        data: {
            ...validEvent,
            maxEntries: -1
        },
        expected: false
    },
    {
        name: "標準記録が文字列",
        data: {
            ...validEvent,
            standard: "10.5"
        },
        expected: false
    },
    {
        name: "標準記録が負数",
        data: {
            ...validEvent,
            standard: -10.5
        },
        expected: false
    },
    {
        name: "種目名が欠けている",
        data: {
            ...validEvent,
            event: undefined
        },
        expected: false
    },
    {
        name: "nullを渡す",
        data: null,
        expected: false
    },
    {
    name: "存在しない記録有効日",
    data: {
        ...validEvent,
        validFrom: "2025-02-29"
    },
    expected: false
    },
    {
    name: "記録有効期間の前後関係が逆",
    data: {
        ...validEvent,
        validFrom: "2023-08-16",
        validTo: "2023-08-15"
    },
    expected: false
    }

];

// 大会データのテスト
const competitionTests: TestCase[] = [
    {
        name: "正常な大会データ",
        data: validCompetition,
        expected: true
    },
    {
        name: "複数種目を持つ大会",
        data: {
            ...validCompetition,
            events: [
                validEvent,
                { ...validEvent, event: "LongJump" }
            ]
        },
        expected: true
    },
    {
        name: "大会IDが数値",
        data: {
            ...validCompetition,
            id: 123
        },
        expected: false
    },
    {
        name: "大会名が欠けている",
        data: {
            ...validCompetition,
            name: undefined
        },
        expected: false
    },
    {
        name: "開催日が数値",
        data: {
            ...validCompetition,
            startDate: 20230901
        },
        expected: false
    },
    {
        name: "ステータスが不正",
        data: {
            ...validCompetition,
            status: "Cancelled"
        },
        expected: false
    },
    {
        name: "eventsが配列ではない",
        data: {
            ...validCompetition,
            events: validEvent
        },
        expected: false
    },
    {
        name: "不正な種目を含む大会",
        data: {
            ...validCompetition,
            events: [
                validEvent,
                { ...validEvent, event: "UnknownEvent" }
            ]
        },
        expected: false
    },
    {
        name: "大会データがnull",
        data: null,
        expected: false
    },
    {
    name: "存在しない開催日",
    data: {
        ...validCompetition,
        startDate: "2026-02-30"
    },
    expected: false
    },
    {
    name: "開催期間の前後関係が逆",
    data: {
        ...validCompetition,
        startDate: "2023-09-10",
        endDate: "2023-09-01"
    },
    expected: false
    },
    {
    name: "エントリー締切日が不正",
    data: {
        ...validCompetition,
        entryDeadline: "2026/08/15"
    },
    expected: false
    },
    {
    name: "同一種目・同性別の重複",
    data: {
        ...validCompetition,
        events: [validEvent, { ...validEvent }]
    },
    expected: false
    },
    {
    name: "同一種目・異なる性別",
    data: {
        ...validCompetition,
        events: [
            validEvent,
            { ...validEvent, gender: "Woman" }
        ]
    },
    expected: true
    }

];

// テスト実行関数
function runTests(
    title: string,
    tests: TestCase[],
    validator: (value: unknown) => boolean
): { passed: number; total: number } {
    console.log(`\n--- ${title} ---`);

    let passed = 0;

    for (const test of tests) {
        const actual = validator(test.data);
        const success = actual === test.expected;

        if (success) {
            passed++;
        }

        console.log(
            `${success ? "PASS" : "FAIL"} | ${test.name}` +
            ` | 期待値: ${test.expected}` +
            ` | 実際: ${actual}`
        );
    }

    return {
        passed,
        total: tests.length
    };
}

// テスト実行
const eventResult = runTests(
    "CompetitionEventのテスト",
    eventTests,
    isCompetitionEvent
);

const competitionResult = runTests(
    "Competitionのテスト",
    competitionTests,
    isCompetition
);

const passed =
    eventResult.passed + competitionResult.passed;

const total =
    eventResult.total + competitionResult.total;

console.log(
    `\nテスト結果: ${passed}/${total} 件成功`
);

if (passed !== total) {
    process.exitCode = 1;
}
