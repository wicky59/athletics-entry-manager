
import type { EventCode } from "./competitions";

export function timeToCentiseconds(
    minutes: number,
    seconds: number,
    centiseconds: number
): number {
    if (
        !Number.isInteger(minutes) ||
        !Number.isInteger(seconds) ||
        !Number.isInteger(centiseconds) ||
        minutes < 0 ||
        seconds < 0 || seconds >= 60 ||
        centiseconds < 0 || centiseconds >= 100
    ) {
        throw new Error("記録の形式が正しくありません。");
    }

    return (
        minutes * 6000 +
        seconds * 100 +
        centiseconds
    );
}

export function centisecondsToTime(
    value: number
): string {
    if (!Number.isSafeInteger(value) || value < 0) {
        throw new Error("記録の値が正しくありません。");
    }

    const minutes = Math.floor(value / 6000);
    const seconds = Math.floor((value % 6000) / 100);
    const centiseconds = value % 100;

    return `${minutes}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

export function metersToCentimeters(
    meters: number
): number {
    if (!Number.isFinite(meters) || meters < 0) {
        throw new Error("記録の値が正しくありません。");
    }

    const centimeters = meters * 100;

    if (Math.abs(centimeters - Math.round(centimeters)) > 1e-8) {
        throw new Error("記録は0.01m単位で入力してください。");
    }

    return Math.round(centimeters);
}