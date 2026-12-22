
import {
  checkStandard,
  checkRecordDate,
  checkEntryLimit,
  getOverallStatus,
  canSubmit,
  resolveQualification,
} from "../eligibility";

let passed = 0;
let failed = 0;

function check(
  name: string,
  actual: unknown,
  expected: unknown
) {
  if (Object.is(actual, expected)) {
    console.log(`PASS | ${name}`);
    passed++;
  } else {
    console.error(
      `FAIL | ${name} | 期待: ${expected} | 実際: ${actual}`
    );
    failed++;
  }
}

// 参加標準記録：短距離は小さい方がよい
check("標準記録と同値", checkStandard(1150, 1150, "lower"), "pass");
check("標準記録突破", checkStandard(1149, 1150, "lower"), "pass");
check("標準記録未突破", checkStandard(1151, 1150, "lower"), "fail");

// フィールド種目：大きい方がよい
check("跳躍・標準記録と同値", checkStandard(650, 650, "higher"), "pass");
check("跳躍・標準記録突破", checkStandard(651, 650, "higher"), "pass");
check("跳躍・標準記録未突破", checkStandard(649, 650, "higher"), "fail");

// 記録有効期間：開始日・終了日を含む
const from = new Date("2026-04-01");
const to = new Date("2027-03-31");

check("有効期間の開始日", checkRecordDate(new Date("2026-04-01"), from, to), "pass");
check("有効期間の終了日", checkRecordDate(new Date("2027-03-31"), from, to), "pass");
check("有効期間の前日", checkRecordDate(new Date("2026-03-31"), from, to), "fail");
check("有効期間の翌日", checkRecordDate(new Date("2027-04-01"), from, to), "fail");

// 人数制限
check("人数が上限と同じ", checkEntryLimit(3, 3), "pass");
check("人数が上限超過", checkEntryLimit(4, 3), "fail");

// 特例審査待ち
const pending = resolveQualification(
  "fail", "fail", "pending",
  "標準記録未突破", "有効期間外"
);
check("審査待ち・標準記録", pending.standard.status, "review");
check("審査待ち・有効期間", pending.recordDate.status, "review");

// 特例承認
const approved = resolveQualification(
  "fail", "fail", "approved",
  "標準記録未突破", "有効期間外"
);
check("承認・標準記録", approved.standard.status, "pass");
check("承認・有効期間", approved.recordDate.status, "pass");
check("承認・免除フラグ", approved.standard.exempted, true);

// 特例却下
const rejected = resolveQualification(
  "fail", "fail", "rejected",
  "標準記録未突破", "有効期間外"
);
check("却下・標準記録", rejected.standard.status, "fail");
check("却下・有効期間", rejected.recordDate.status, "fail");

// 総合判定
check("すべて合格", getOverallStatus(["pass", "pass", "pass"]), "pass");
check("要確認あり", getOverallStatus(["pass", "review", "pass"]), "review");
check("不合格あり", getOverallStatus(["pass", "review", "fail"]), "fail");

// 提出可否
check("合格・確認済み", canSubmit("pass", "checked"), true);
check("合格・未確認", canSubmit("pass", "unchecked"), false);
check("要確認・確認済み", canSubmit("review", "checked"), false);
check("不合格・確認済み", canSubmit("fail", "checked"), false);

console.log(`\n追加テスト結果: ${passed}/${passed + failed} 件成功`);

if (failed > 0) {
  process.exitCode = 1;
}
