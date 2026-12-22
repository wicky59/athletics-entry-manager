
"use client";

import { useState } from "react";
import type { Athlete } from "../../../src/athletes";
import {
    genderLabels,
    educationLabels,
    enrollmentLabels
} from "../../lib/labels";

import Link from "next/link";

type Props = {
    athletes: Athlete[];
};

export default function AthletesTable({ athletes }: Props) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [genderFilter, setGenderFilter] = useState("all");
    const [educationFilter, setEducationFilter] = useState("all");
    const [gradeFilter, setGradeFilter] = useState("all");

    
const filteredAthletes = athletes.filter(athlete => {
    const matchesSearch = athlete.name
        .toLowerCase()
        .includes(search.toLowerCase().trim());

    const matchesStatus =
        statusFilter === "all" ||
        athlete.enrollmentStatus === statusFilter;

    const matchesGender =
        genderFilter === "all" ||
        athlete.gender === genderFilter;

    const matchesEducation =
        educationFilter === "all" ||
        athlete.educationLevel === educationFilter;

    const matchesGrade =
        gradeFilter === "all" ||
        athlete.grade === Number(gradeFilter);

    return (
        matchesSearch &&
        matchesStatus &&
        matchesGender &&
        matchesEducation &&
        matchesGrade
    );
    });


    return (
        <>
            <div className="mb-6 flex flex-wrap gap-4">
                <input
                    type="search"
                    placeholder="選手名で検索"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="rounded-md border border-slate-300 px-4 py-3"
                />

                <select
                    value={statusFilter}
                     onChange={e => setStatusFilter(e.target.value)}
                    className="rounded-md border border-slate-300 px-3 py-2"
                >
                <option value="all">すべての在籍状態</option>
                <option value="Active">現役</option>
                <option value="Leave">休部</option>
                <option value="Graduated">卒業・退部</option>
                </select>

                <select
                    value={genderFilter}
                    onChange={e => setGenderFilter(e.target.value)}
                    className="rounded-md border border-slate-300 px-3 py-2"
                >
                <option value="all">すべての性別</option>
                <option value="Man">男子</option>
                <option value="Woman">女子</option>
                </select>

                <select
                value={educationFilter}
                onChange={e => setEducationFilter(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2"
                >
                <option value="all">すべての課程</option>
                <option value="Undergraduate">学部</option>
                <option value="Master">修士</option>
                <option value="Doctoral">博士</option>
                </select>

                <select
                    value={gradeFilter}
                    onChange={e => setGradeFilter(e.target.value)}
                    className="rounded-md border border-slate-300 px-3 py-2"
                >
                    <option value="all">すべての学年</option>
                    {[1, 2, 3, 4, 5, 6].map(grade => (
                        <option key={grade} value={grade}>
                            {grade}年
                        </option>
                    ))}
                        </select>

            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-200">
                        <tr>
                            {[
                                "選手ID",
                                "氏名",
                                "性別",
                                "課程・学年",
                                "在籍状態",
                                "操作"
                            ].map(header => (
                                <th key={header} className="p-4">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {filteredAthletes.map(athlete => (
                            <tr
                                key={athlete.id}
                                className="border-b border-slate-200"
                            >
                                <td className="p-4">{athlete.id}</td>
                                <td className="p-4">{athlete.name}</td>
                                <td className="p-4">
                                    {genderLabels[athlete.gender]}
                                </td>
                                <td className="p-4">
                                    {educationLabels[athlete.educationLevel]}
                                    {athlete.grade}年
                                </td>
                                <td className="p-4">
                                    {enrollmentLabels[athlete.enrollmentStatus]}
                                </td>
                                <td className="p-4">
                                    <Link
                                        href={`/athletes/${athlete.id}`}
                                        className="inline-block rounded border px-4 py-2"
                                    >
                                        詳細
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredAthletes.length === 0 && (
                    <p className="py-8 text-center text-slate-500">
                        該当する選手がいません。
                    </p>
                )}
            </div>
        </>
    );
}
