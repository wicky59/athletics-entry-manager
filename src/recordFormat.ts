import {
  trackEvents,
  combinedEvents,
  type EventCode,
} from "./eventCodes";

export function formatPerformance(
  value: number,
  event: EventCode
): string {
  // 混成競技：得点をそのまま表示
  if (
    combinedEvents.includes(
      event as (typeof combinedEvents)[number]
    )
  ) {
    return String(value);
  }

  // フィールド種目：cm → m
  if (
    !trackEvents.includes(
      event as (typeof trackEvents)[number]
    )
  ) {
    return (value / 100).toFixed(2);
  }

  // トラック種目：1/100秒単位
  const centiseconds = Math.round(value);

  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor(
    (centiseconds % 6000) / 100
  );
  const fraction = centiseconds % 100;

  const secondText =
    minutes > 0
      ? String(seconds).padStart(2, "0")
      : String(seconds);

  const fractionText = String(fraction).padStart(2, "0");

  return minutes > 0
    ? `${minutes}:${secondText}.${fractionText}`
    : `${secondText}.${fractionText}`;
}
