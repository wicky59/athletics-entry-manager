
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Athlete } from "../../../src/athletes";

import {
    genderLabels,
    educationLabels,
    enrollmentLabels
} from "../../lib/labels";

import AthletesTable from "./AthletesTable";

function getAthletes(): Athlete[] {
    const filePath = join(
        process.cwd(),
        "..",
        "data",
        "test",
        "athletes.json"
    );

    return JSON.parse(
        readFileSync(filePath, "utf-8")
    ) as Athlete[];
}

export default function AthletesPage() {
  const athletes = getAthletes();

  const activeCount = athletes.filter(
        athlete => athlete.enrollmentStatus === "Active"
    ).length;


    return (
        <div className="flex min-h-screen bg-white text-slate-700">
            
            {/* メインコンテンツ */}
            <main className="min-w-0 flex-1 p-8">
                <h2 className="mb-6 text-3xl font-bold">
                    選手一覧
                </h2>

                <div className="mb-6 grid grid-cols-2 gap-6">
                    <div className="rounded-lg border border-slate-300 p-6">
                        <p>現役選手数</p>
                        <p className="mt-2 text-3xl font-bold">{activeCount}</p>
                    </div>
                    <div className="rounded-lg border border-slate-300 p-6">
                        <p>登録選手数</p>
                        <p className="mt-2 text-3xl font-bold">{athletes.length}</p>
                    </div>
                </div>

               <AthletesTable athletes={athletes} />
            </main>
        </div>
    );
}
