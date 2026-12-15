type ValidationStatus = "pass" | "review" | "fail" | "exemption";



type ComparisonDirection = "lower" | "higher";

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

export function checkEntryLimit(
    entryCount: number,
    maxEntries: number
): ValidationStatus {
    if (entryCount > maxEntries) {
        return "fail";
    }
    return "pass";
}


type ReviewDecision = "pending" | "approved" | "rejected";

export function checkQualification(
    decision: ReviewDecision
): ValidationStatus {
    if(decision === "pending"){
        return "review";
    }
    else if(decision === "approved"){
        return "pass";
    }
    return "fail";
}

export function resolveQualification(
    standardStatus: ValidationStatus,
    dateStatus: ValidationStatus,
    decision: ReviewDecision | null
): ValidationStatus {
    if(decision === "approved"){
        standardStatus = "exemption";
        dateStatus = "exemption";
    }
    return standardStatus; // ここではstandardStatusを返すように修正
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

export function evaluateEntry(
    standardStatus: ValidationStatus,
    dateStatus: ValidationStatus,
    limitStatus: ValidationStatus,
    qualificationDecision: ReviewDecision | null
): ValidationStatus {
    if (limitStatus === "fail") {
        return "fail";
    }
    if(qualificationDecision === "approved"){
        return "pass";
    }
    return "review";
}