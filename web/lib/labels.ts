
import type { Athlete } from "../../src/athletes";

export const genderLabels: Record<Athlete["gender"], string> = {
    Man: "男子",
    Woman: "女子"
};

export const educationLabels: Record<
    Athlete["educationLevel"],
    string
> = {
    Undergraduate: "学部",
    Master: "修士",
    Doctoral: "博士"
};

export const enrollmentLabels: Record<
    Athlete["enrollmentStatus"],
    string
> = {
    Active: "現役",
    Leave: "休部",
    Graduated: "卒業・退部"
};
