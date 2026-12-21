"use strict";
function checkStandard(record, //誤差を避けるため小数点以下の値を整数にする単位を設定
standard, direction) {
    if (direction === 'lower') {
        return record <= standard;
    }
    else {
        return record >= standard;
    }
}
function checkRecordDate(recordDate, validFrom, validTo) {
    if (recordDate === null) {
        return "review";
    }
    else if (recordDate < validFrom || recordDate > validTo) {
        return "fail";
    }
    return "pass";
}
function checkEntryLimit(entryCount, maxEntries) {
    if (entryCount > maxEntries) {
        return "fail";
    }
    return "pass";
}
console.log(checkEntryLimit(2, 3)); // pass
console.log(checkEntryLimit(3, 3)); // pass
console.log(checkEntryLimit(4, 3)); // fail
console.log(checkEntryLimit(0, 3)); // pass
//# sourceMappingURL=eligibility.js.map