import type { Competition } from "../../../src/competitions";


import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

import type { Entry } from "../../../src/entries";
import type { Athlete } from "../../../src/athletes";
import EntryForm from "./EntryForm";
import type { AthleteRecord } from "../../../src/athleteRecords";

import { checkStandard } from "../../../src/eligibility";


import { initializeAthletes } from "../../../src/athletes";
import { initializeCompetitions } from "../../../src/competitions";
import { initializeEntries, evaluateEntry } from "../../../src/entries";
import { initializeAthleteRecords } from "../../../src/athleteRecords";

import ReviewStatusSelect from "./ReviewStatusSelect";
import EntryDetails from "./EntryDetails";

const reviewLabels = {
  checked: "確認済み",
  unchecked: "未確認",
};

const exceptionLabels = {
  pending: "審査待ち",
  approved: "承認",
  rejected: "却下",
};

function readJson<T>(fileName: string): T[] {
  const filePath = join(
    process.cwd(),
    "..",
    "data",
    "test",
    fileName
  );

  if (!existsSync(filePath)) {
    throw new Error(`${fileName} が見つかりません。`);
  }

  const data: unknown = JSON.parse(
    readFileSync(filePath, "utf-8")
  );

  if (!Array.isArray(data)) {
    throw new Error(`${fileName} の形式が不正です。`);
  }

  return data as T[];
}

export default function EntriesPage() {

  const entries = readJson<Entry>("entries.json");
  const athletes = readJson<Athlete>("athletes.json");

  const competitions = readJson<Competition>("competitions.json");
  const records = readJson<AthleteRecord>("athleteRecords.json");


  // 既存のデータ管理モジュールを初期化
  const dataPath = (fileName: string) =>
    join(process.cwd(), "..", "data", "test", fileName);

  initializeAthletes(dataPath("athletes.json"));
  initializeCompetitions(dataPath("competitions.json"));
  initializeAthleteRecords(dataPath("athleteRecords.json"));
  initializeEntries(dataPath("entries.json"));

  // エントリーごとの判定結果を取得
  const evaluations = new Map(
    entries.map(entry => [
      entry.id,
      evaluateEntry(entry.id)
    ])
  );


    const competitionNames = new Map(
        competitions.map(competition => [
        competition.id,
        competition.name
        ]
     )
    );

  const athleteNames = new Map(
    athletes.map(athlete => [athlete.id, athlete.name])
  );

  

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <h1 className="mb-2 text-3xl font-bold text-[#172b4d]">
        エントリー管理
      </h1>

      <p className="mb-8 text-sm text-slate-500">
        大会へのエントリー状況を確認
      </p>

      <EntryForm
        athletes={athletes}
        competitions={competitions}
        records={records}
    />

      <section className="rounded-lg border border-slate-300 bg-white p-5">
        <h2 className="mb-5 text-xl font-bold text-[#172b4d]">
          エントリー一覧
        </h2>

        {entries.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500">
            登録されているエントリーはありません。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-200">
                <tr>
                  <th className="p-3">エントリーID</th>
                  <th className="p-3">大会</th>
                  <th className="p-3">選手</th>
                  <th className="p-3">種目</th>
                  <th className="p-3">確認状況</th>
                  <th className="p-3">特例審査</th>
                  <th className="p-3">総合判定</th>
                  <th className="p-3">提出可否</th>
                  <th className="p-3">詳細</th>
                </tr>
              </thead>

              <tbody>
                {entries.map(entry => (
                  <tr
                    key={entry.id}
                    className="border-b border-slate-200"
                  >
                    <td className="p-3">{entry.id} </td>
                    
                    <td className="p-3">
                        {competitionNames.get(entry.competitionId)
                        ?? entry.competitionId}
                    </td>
                    <td className="p-3">
                      {athleteNames.get(entry.athleteId)
                        ?? entry.athleteId}
                    </td>
                    <td className="p-3">{entry.event}</td>
                    <td className="p-3">
                    <ReviewStatusSelect
                      entryId={entry.id}
                      reviewStatus={entry.reviewStatus}
                    />
                    </td>
                    <td className="p-3">
                      {entry.exceptionDecision === null
                        ? "なし"
                        : exceptionLabels[entry.exceptionDecision]}
                    </td>

                    <td className="p-3">
                      {evaluations.get(entry.id)?.overallStatus === "pass"
                        ? "合格"
                        : evaluations.get(entry.id)?.overallStatus === "review"
                        ? "要確認"
                        : "不合格"}
                    </td>

                    <td className="p-3">
                      {evaluations.get(entry.id)?.canSubmit
                        ? "提出可能"
                        : "提出不可"}
                    </td>

                    <td className="p-3">
                      <EntryDetails evaluation={evaluations.get(entry.id)!} />
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
