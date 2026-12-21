type Status =  
    | "Upcoming" 
    | "Ongoing" 
    | "Completed";
    
export type EventCode =
    | TrackEvent
    | FieldEvent
    | CombinedEvent;

import { writeFileSync } from "node:fs";
import { readFileSync, existsSync } from "node:fs";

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
    "4x400mR"
]as const;

export type TrackEvent =  typeof trackEvents[number];

export const fieldEvents = [
    "HighJump",
    "PoleVault",
    "LongJump",
    "TripleJump",
    "ShotPut",
    "DiscusThrow",
    "HammerThrow",
    "JavelinThrow"
]as const;

export type FieldEvent = typeof fieldEvents[number];


export const combinedEvents = [
    "Decathlon",
    "Heptathlon"
]as const;

export type CombinedEvent = typeof combinedEvents[number];

export const eventCodes: readonly string[] = [
    ...trackEvents,
    ...fieldEvents,
    ...combinedEvents
];


export function getRecordDirection(
    event: EventCode
): "lower" | "higher" {
    if (
        (fieldEvents as readonly string[]).includes(event) ||
        (combinedEvents as readonly string[]).includes(event)
    ) {
        return "higher";
    }

    return "lower";
}


export interface Competition {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    entryDeadline: string;
    guidelineURL: string;
    status: Status;
    events: CompetitionEvent[];
}


export interface CompetitionEvent {
    event: EventCode;
    gender: "Man" | "Woman";
    entryLimit: number | null;
    standard: number | null;
    validFrom: string;
    validTo: string;
}


export const competitions: Competition[] = [
    {
        id: "C001",
        name: "National Championships",
        startDate: "2023-09-01",
        endDate: "2023-09-03",
        entryDeadline: "2023-08-15",
        guidelineURL: "https://example.com/guidelines",
        status: "Upcoming",
        events: [
            {
                event: "100m",
                gender: "Man",
                entryLimit: 8,
                standard: 10.5,
                validFrom: "2023-09-01",
                validTo: "2023-09-03"
            }
        ]
    }
];

export function initializeCompetitions(
    filePath: string
): void {
    const loaded = loadCompetitions(filePath);

    competitions.splice(
        0,
        competitions.length,
        ...loaded
    );
}

export function findCompetitionById(
    id: Competition["id"]
): Competition | undefined {
    return competitions.find(competition => competition.id === id);
}

export function findCompetitionByName(
    name: Competition["name"]
): Competition[] {
    return competitions.filter(competition => competition.name === name);
}


export function addCompetition(
    competition: Competition
): void {
    if (findCompetitionById(competition.id) !== undefined) {
        throw new Error(
            `大会ID ${competition.id} は既に登録されています。`
        );
    }

    competitions.push(competition);
}

export function updateCompetition(
    id: Competition["id"],
    updatedCompetition: Partial<Omit<Competition, "id">>
): boolean {
    const competition = findCompetitionById(id);
    if (!competition) {
        return false;
    }

    Object.assign(competition, updatedCompetition);
    return true;
}


export function deleteCompetition(
    id: Competition["id"]
): boolean {
    const index = competitions.findIndex(competition => competition.id === id);
    if (index === -1) {
        return false;
    }
    competitions.splice(index, 1);
    return true;
}

export function saveCompetitions(
    filePath: string
): void {
    writeFileSync(
        filePath,
        JSON.stringify(competitions, null, 2),
        "utf-8"
    );
}

export function addCompetitionEvent(
    competitionId: string,
    event: CompetitionEvent
): void {
    const competition = findCompetitionById(competitionId);
    if (!competition) {
        throw new Error(`大会ID ${competitionId} は見つかりません。`);
    }
    competition.events.push(event);
}


export function isCompetition(
    value: unknown
): value is Competition {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const data = value as Record<string, unknown>;

    const statuses = [
        "Upcoming",
        "Ongoing",
        "Completed"
    ];

    return (
        typeof data.id === "string" &&
        typeof data.name === "string" &&
        typeof data.startDate === "string" &&
        typeof data.endDate === "string" &&
        isValidDateRange(data.startDate, data.endDate) &&

        typeof data.entryDeadline === "string" &&
        isValidDate(data.entryDeadline) &&
        typeof data.guidelineURL === "string" &&

        typeof data.status === "string" &&
        statuses.includes(data.status) &&

        Array.isArray(data.events) &&
        data.events.every(isCompetitionEvent) &&
        !hasDuplicateEvents(data.events)
    );
}



export function isCompetitionEvent(
    value: unknown
): value is CompetitionEvent {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const data = value as Record<string, unknown>;

    return (
         typeof data.event === "string" &&
         eventCodes.includes(data.event) &&

        (data.gender === "Man" || data.gender === "Woman") &&

        (data.entryLimit === null ||
            (typeof data.entryLimit === "number" &&
             Number.isInteger(data.entryLimit) &&
             data.entryLimit >= 0)) &&

        (data.standard === null ||
            (typeof data.standard === "number" &&
             Number.isFinite(data.standard) &&
             data.standard >= 0)) &&

        typeof data.validFrom === "string" &&
        typeof data.validTo === "string" &&
        isValidDateRange(data.validFrom, data.validTo)
    );
}


export function isValidDate(dateString: string): boolean {
    // YYYY-MM-DD形式か確認
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const date = new Date(dateString);

    // 日付として解釈できるか確認
    if (Number.isNaN(date.getTime())) {
        return false;
    }

    // 自動補正されていないか確認
    return date.toISOString().slice(0, 10) === dateString;
}

export function isValidDateRange(
    startDate: string,
    endDate: string
): boolean {
    return (
        isValidDate(startDate) &&
        isValidDate(endDate) &&
        startDate <= endDate
    );
}


function hasDuplicateEvents(
    events: CompetitionEvent[]
): boolean {
    const seen = new Set<string>();

    for (const event of events) {
        const key = `${event.gender}:${event.event}`;

        if (seen.has(key)) {
            return true;
        }

        seen.add(key);
    }

    return false;
}



export function loadCompetitions(
    filePath: string
): Competition[] {
    if (!existsSync(filePath)) {
        throw new Error(`ファイル ${filePath} が見つかりません。`);
    }

    const data = readFileSync(filePath, "utf-8");
    const parsedData: unknown = JSON.parse(data);
    if (
        !Array.isArray(parsedData) ||
        !parsedData.every(isCompetition)
     ) {
        throw new Error("大会データの形式が正しくありません。");
        }

    return parsedData;
}