
import { isAthlete } from "../athletes";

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

// テストケース
const testCases: {
    name: string;
    data: unknown;
    expected: boolean;
}[] = [
    {
        name: "正常な選手データ",
        data: validAthlete,
        expected: true
    },
    {
        name: "大学院修士課程の選手",
        data: {
            ...validAthlete,
            educationLevel: "Master"
        },
        expected: true
    },
    {
        name: "大学院博士課程の選手",
        data: {
            ...validAthlete,
            educationLevel: "Doctoral"
        },
        expected: true
    },
    {
        name: "IDが数値",
        data: { ...validAthlete, id: 123 },
        expected: false
    },
    {
        name: "名前が存在しない",
        data: { ...validAthlete, name: undefined },
        expected: false
    },
    {
        name: "学年が文字列",
        data: { ...validAthlete, grade: "4" },
        expected: false
    },
    {
        name: "学年が小数",
        data: { ...validAthlete, grade: 2.5 },
        expected: false
    },
    {
        name: "在籍年数が小数",
        data: { ...validAthlete, yearsEnrolled: 3.5 },
        expected: false
    },
    {
        name: "性別が不正",
        data: { ...validAthlete, gender: "Unknown" },
        expected: false
    },
    {
        name: "学籍区分が不正",
        data: {
            ...validAthlete,
            educationLevel: "HighSchool"
        },
        expected: false
    },
    {
        name: "在籍状態が不正",
        data: {
            ...validAthlete,
            enrollmentStatus: "Unknown"
        },
        expected: false
    },
    {
        name: "nullを渡す",
        data: null,
        expected: false
    }
];

// テスト実行
let passed = 0;

for (const testCase of testCases) {
    const actual = isAthlete(testCase.data);
    const success = actual === testCase.expected;

    if (success) {
        passed++;
    }

    console.log(
        `${success ? "PASS" : "FAIL"} | ${testCase.name}` +
        ` | 期待値: ${testCase.expected}` +
        ` | 実際: ${actual}`
    );
}

console.log(
    `\nテスト結果: ${passed}/${testCases.length} 件成功`
);

if (passed !== testCases.length) {
    process.exitCode = 1;
}
