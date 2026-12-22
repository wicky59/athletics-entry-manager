
export const trackEvents = [
  "100m",
  "200m",
  "400m",
  "800m",
  "1500m",
  "3000m",
  "5000m",
  "5000mW",
  "10000m",
  "100mH",
  "110mH",
  "400mH",
  "3000mSC",
  "4x100mR",
  "4x400mR",
] as const;

export const fieldEvents = [
  "HighJump",
  "PoleVault",
  "LongJump",
  "TripleJump",
  "ShotPut",
  "DiscusThrow",
  "HammerThrow",
  "JavelinThrow",
] as const;

export const combinedEvents = [
  "Decathlon",
  "Heptathlon",
] as const;

export type TrackEvent = (typeof trackEvents)[number];
export type FieldEvent = (typeof fieldEvents)[number];
export type CombinedEvent = (typeof combinedEvents)[number];

export type EventCode =
  | TrackEvent
  | FieldEvent
  | CombinedEvent;
