import type { EventCode } from "./competitions";
import { formatPerformance } from "./recordFormat";

//判定状況
export type ValidationStatus = "pass" | "review" | "fail";
//管理者の確認状況
export type ReviewStatus = "unchecked" | "checked";
//管理者の確認結果
export type ReviewDecision = "pending" | "approved" | "rejected";
//各条件の判定結果
export type ValidationResult = {
    status: ValidationStatus;　//判定結果
    reason: string;　//判定根拠
    exempted: boolean;　//免除対象かどうか
};

//記録の比較方向
type ComparisonDirection = "lower" | "higher";

//標準記録の判定
export function checkStandard(
    record: number |null, //誤差を避けるため小数点以下の値を整数にする単位を設定
    standard: number,
    direction: ComparisonDirection
): ValidationStatus {
    if (record === null) {
        return "review";
    }
   if (direction === "lower") {
        if (record <= standard) {
            return "pass";
        }
        return "fail";
    }
    if (record >= standard) {
        return "pass";
    }
    return "fail";
}

//有効期間の判定
export function checkRecordDate(
    recordDate: Date | null,
    validFrom: Date,
    validTo: Date
): ValidationStatus {
    if (recordDate === null) {
        return "review";
    }
    else if (recordDate < validFrom || recordDate > validTo) {
        return "fail";
    }
    return "pass";
}

//人数制限の判定
export function checkEntryLimit(
    entryCount: number,
    entryLimit: number
): ValidationStatus {
    if (entryCount > entryLimit) {
        return "fail";
    }
    return "pass";
}


export function getOverallStatus(
    statuses: ValidationStatus[]
): ValidationStatus{
    if(statuses.includes("fail")){
        return "fail";
    }
    else if(statuses.includes("review")){
        return "review";
    }
    return "pass";
}

// 提出可能かどうかを判定
export function canSubmit(
    overallStatus: ValidationStatus,
    reviewStatus: ReviewStatus
): boolean {
    return overallStatus === "pass" && reviewStatus === "checked";
}

//標準記録の理由生成

export function getStandardReason(
  status: ValidationStatus,
  record: number | null,
  standard: number,
  event?: EventCode
): string {
  if (record === null) {
    return "資格記録が未選択";
  }

  // eventが未指定の場合は従来の秒表記に対応
  const recordText = event
    ? formatPerformance(record, event)
    : (record / 100).toFixed(2);

  const standardText = event
    ? formatPerformance(standard, event)
    : (standard / 100).toFixed(2);

  if (status === "pass") {
    return `標準記録達成（${recordText} / ${standardText}）`;
  }

  return `標準記録未達（${recordText} / ${standardText}）`;
}


//有効期間の理由生成
export function getDateReason(
    status: ValidationStatus,
    recordDate: Date | null
): string {
    if (recordDate === null) {
        return "資格記録の日付が不明";
    }

    const dateText = recordDate.toISOString().slice(0, 10);

    if (status === "pass") {
        return `有効期間内（${dateText}）`;
    }

    return `有効期間外（${dateText}）`;
}


export function resolveQualification(
    standardStatus: ValidationStatus,
    dateStatus: ValidationStatus,
    decision: ReviewDecision | null,
    standardReason: string,
    dateReason: string
): {
    standard: ValidationResult;
    recordDate: ValidationResult;
} {
    // 例外資格が承認された場合
    if (decision === "approved") {
        return {
            standard: {
                status: "pass",
                reason: "例外資格による免除",
                exempted: true
            },
            recordDate: {
                status: "pass",
                reason: "例外資格による免除",
                exempted: true
            }
        };
    }

    // 通常の判定結果を準備する
    const standard: ValidationResult = {
    status: standardStatus,
    reason: standardReason,
    exempted: false
};

const recordDate: ValidationResult = {
    status: dateStatus,
    reason: dateReason,
    exempted: false
};

    // 例外資格が審査待ちの場合
    if (decision === "pending") {
     if (standard.status !== "pass") {
        standard.status = "review";
        standard.reason += "／例外資格の審査待ち";
        } 

        if (recordDate.status !== "pass") {
        recordDate.status = "review";
        recordDate.reason += "／例外資格の審査待ち";
        }
    }
     // pending・rejected・nullの場合の結果を返す
    return { standard, recordDate };
}