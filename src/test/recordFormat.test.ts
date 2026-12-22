
import { formatPerformance } from "../recordFormat.js";
import type { EventCode } from "../competitions.js";

const cases: Array<{
  event: EventCode;
  value: number;
  expected: string;
}> = [
  { event: "100m", value: 1285, expected: "12.85" },
  { event: "800m", value: 10551, expected: "1:45.51" },
  { event: "1500m", value: 24512, expected: "4:05.12" },
  { event: "5000m", value: 87265, expected: "14:32.65" },
  { event: "LongJump", value: 650, expected: "6.50" },
  { event: "ShotPut", value: 1350, expected: "13.50" },
  { event: "Decathlon", value: 6000, expected: "6000" },
];

let passed = 0;

for (const test of cases) {
  const actual = formatPerformance(test.value, test.event);
  const success = actual === test.expected;

  console.log(
    `${success ? "PASS" : "FAIL"} | ${test.event} | ` +
    `期待: ${test.expected} | 実際: ${actual}`
  );

  if (success) passed++;
}

console.log(
  `\n記録表示テスト: ${passed}/${cases.length} 件成功`
);

if (passed !== cases.length) {
  process.exitCode = 1;
}
