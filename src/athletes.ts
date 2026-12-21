type EducationLevel =  
    | "Undergraduate" 
    | "Master" 
    | "Doctoral";
type Gender =
    | "Man" 
    | "Woman";
type EnrollmentStatus =
    | "Active" 
    | "Leave" 
    | "Graduated" ;

import { writeFileSync } from "node:fs";
import { readFileSync, existsSync } from "node:fs";

export interface Athlete{
    id: string;
    name: string;
    educationLevel : EducationLevel;
    gender: Gender;
    enrollmentStatus: EnrollmentStatus;
    grade: number;
    yearsEnrolled: number;

}

export function initializeAthletes(
    filePath: string
): void {
    const loaded = loadAthletes(filePath);

    athletes.splice(
        0,
        athletes.length,
        ...loaded
    );
}

export const athletes: Athlete[] = [
    {
        id: "A001",
        name: "Tanaka",
        educationLevel : "Undergraduate",
        gender: "Man",
        enrollmentStatus: "Active",
        grade: 4,
        yearsEnrolled: 4
    },
    {
        id: "A002",
        name: "Suzuki",
        educationLevel: "Undergraduate",
        gender: "Woman",
        grade: 2,
        yearsEnrolled: 2,
        enrollmentStatus: "Active"
    }
];

export function findAthleteById(
    id: Athlete["id"]
): Athlete | undefined {
    return athletes.find(athlete => athlete.id === id);
}

export function findAthletesByName(
    name: Athlete["name"]
): Athlete[] {
    return athletes.filter(athlete => athlete.name === name);
}


export function addAthlete(
    athlete: Athlete
): void {
    if (findAthleteById(athlete.id) !== undefined) {
        throw new Error(
            `選手ID ${athlete.id} は既に登録されています。`
        );
    }

    athletes.push(athlete);
}

export function updateAthlete(
    id: Athlete["id"],
    updatedAthlete: Partial<Omit<Athlete, "id">> 
):  boolean{
    const athlete = findAthleteById(id);
    if (!athlete) {
        return false;
    }

    Object.assign(athlete, updatedAthlete);
    return true;
}

const success = updateAthlete("A001", {
    grade: 3,
    enrollmentStatus: "Active"
});

export function deleteAthlete(
    id: Athlete["id"]
): boolean {
    const index = athletes.findIndex(athlete => athlete.id === id);
    if (index === -1) {
        return false;
    }
    athletes.splice(index, 1);
    return true;
}

const educationLevels = ["Undergraduate", "Master", "Doctoral"];
const genders = ["Man", "Woman"];
const enrollmentStatuses = ["Active", "Leave", "Graduated"];

export function saveAthletes(
    filePath: string
): void {
    writeFileSync(
        filePath,
        JSON.stringify(athletes, null, 2),
        "utf-8"
    );
}

export function isAthlete(value: unknown): value is Athlete {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const data = value as Record<string, unknown>;

    return (
        typeof data.id === "string" &&
        typeof data.name === "string" &&

        typeof data.grade === "number" &&
        Number.isInteger(data.grade) &&

        typeof data.yearsEnrolled === "number" &&
        Number.isInteger(data.yearsEnrolled) &&

        typeof data.educationLevel === "string" &&
        educationLevels.includes(data.educationLevel) &&

        typeof data.gender === "string" &&
        genders.includes(data.gender) &&

        typeof data.enrollmentStatus === "string" &&
        enrollmentStatuses.includes(data.enrollmentStatus)
    );
}

export function loadAthletes(
    filePath: string
): Athlete[] {
    if (!existsSync(filePath)) {
        throw new Error(`ファイル ${filePath} が見つかりません。`);
    }

    const data = readFileSync(filePath, "utf-8");
    const parsedData: unknown = JSON.parse(data);
    if (
        !Array.isArray(parsedData) ||
        !parsedData.every(isAthlete)
     ) {
        throw new Error("選手データの形式が正しくありません。");
        }

    return parsedData;
}

export function getAllAthletes(): Athlete[] {
    return [...athletes];
}