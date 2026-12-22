
import {
    timeToCentiseconds,
    centisecondsToTime,
    metersToCentimeters
} from "../records";

type TestCase = {
    name: string;
    execute: () => unknown;
    expected?: unknown;
    shouldThrow?: boolean;
};

const testCases: TestCase[] = [
    // ① タイム → 1/100秒
    {
        name: "100m：11.50秒",
        execute: () => timeToCentiseconds(0, 11, 50),
        expected: 1150
    },
    {
        name: "400m：52.35秒",
        execute: () => timeToCentiseconds(0, 52, 35),
        expected: 5235
    },
    {
        name: "800m：2分03秒45",
        execute: () => timeToCentiseconds(2, 3, 45),
        expected: 12345
    },
    {
        name: "5000m：15分30秒00",
        execute: () => timeToCentiseconds(15, 30, 0),
        expected: 93000
    },
    {
        name: "秒の上限：59.99秒",
        execute: () => timeToCentiseconds(0, 59, 99),
        expected: 5999
    },
    {
        name: "秒が60以上",
        execute: () => timeToCentiseconds(0, 60, 0),
        shouldThrow: true
    },
    {
        name: "1/100秒が100以上",
        execute: () => timeToCentiseconds(0, 11, 100),
        shouldThrow: true
    },
    {
        name: "負の分",
        execute: () => timeToCentiseconds(-1, 10, 0),
        shouldThrow: true
    },
    {
        name: "小数の秒",
        execute: () => timeToCentiseconds(0, 11.5, 0),
        shouldThrow: true
    },

    // ② 1/100秒 → 表示文字列
    {
        name: "1150 → 0:11.50",
        execute: () => centisecondsToTime(1150),
        expected: "0:11.50"
    },
    {
        name: "12345 → 2:03.45",
        execute: () => centisecondsToTime(12345),
        expected: "2:03.45"
    },
    {
        name: "93000 → 15:30.00",
        execute: () => centisecondsToTime(93000),
        expected: "15:30.00"
    },
    {
        name: "6000 → 1:00.00",
        execute: () => centisecondsToTime(6000),
        expected: "1:00.00"
    },
    {
        name: "負の記録",
        execute: () => centisecondsToTime(-100),
        shouldThrow: true
    },
    {
        name: "小数の記録",
        execute: () => centisecondsToTime(11.5),
        shouldThrow: true
    },

    // ③ m → cm
    {
        name: "走幅跳：6.25m",
        execute: () => metersToCentimeters(6.25),
        expected: 625
    },
    {
        name: "走高跳：1.85m",
        execute: () => metersToCentimeters(1.85),
        expected: 185
    },
    {
        name: "砲丸投：12.34m",
        execute: () => metersToCentimeters(12.34),
        expected: 1234
    },
    {
        name: "浮動小数点誤差の補正",
        execute: () => metersToCentimeters(6.2),
        expected: 620
    },
    {
        name: "負の距離",
        execute: () => metersToCentimeters(-1),
        shouldThrow: true
    },
    {
    name: "小数第三位の距離は拒否",
    execute: () => metersToCentimeters(6.255),
    shouldThrow: true
    },
    {
    name: "小数第二位までの距離は許可",
    execute: () => metersToCentimeters(6.25),
    expected: 625
    }
];

let passed = 0;

for (const test of testCases) {
    let success = false;
    let actual: unknown;

    try {
        actual = test.execute();

        // エラーが期待されない場合のみ成功判定
        success =
            test.shouldThrow !== true &&
            Object.is(actual, test.expected);

    } catch (error) {
        actual = error instanceof Error
            ? error.message
            : String(error);

        success = test.shouldThrow === true;
    }

    if (success) {
        passed++;
    }

    console.log(
        `${success ? "PASS" : "FAIL"} | ${test.name}` +
        ` | 期待: ${
            test.shouldThrow ? "エラー" : String(test.expected)
        }` +
        ` | 実際: ${String(actual)}`
    );
}

console.log(
    `\nテスト結果: ${passed}/${testCases.length} 件成功`
);

if (passed !== testCases.length) {
    process.exitCode = 1;
}
