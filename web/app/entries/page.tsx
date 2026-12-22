
import { Suspense } from "react";
import { connection } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import EntryForm from "./EntryForm";
import EntriesTable from "./EntriesTable";

import {
  initializeAthletes,
  type Athlete,
} from "../../../src/athletes";

import {
  initializeCompetitions,
  type Competition,
} from "../../../src/competitions";

import {
  initializeAthleteRecords,
  type AthleteRecord,
} from "../../../src/athleteRecords";

import {
  initializeEntries,
  evaluateEntry,
  type Entry,
} from "../../../src/entries";

function getDataPath(fileName: string): string {
  return join(
    process.cwd(),
    "..",
    "data",
    "test",
    fileName
  );
}

function readJson<T>(fileName: string): T[] {
  const contents = readFileSync(
    getDataPath(fileName),
    "utf-8"
  );

  const parsed: unknown = JSON.parse(contents);

  if (!Array.isArray(parsed)) {
    throw new Error(`${fileName} の形式が不正です。`);
  }

  return parsed as T[];
}

// リクエストごとに最新データを読み込む
async function EntriesContent() {
  await connection();

  const entries = readJson<Entry>("entries.json");
  const athletes = readJson<Athlete>("athletes.json");
  const competitions = readJson<Competition>("competitions.json");
  const records = readJson<AthleteRecord>("athleteRecords.json");

  initializeAthletes(getDataPath("athletes.json"));
  initializeCompetitions(getDataPath("competitions.json"));
  initializeAthleteRecords(getDataPath("athleteRecords.json"));
  initializeEntries(getDataPath("entries.json"));

  const evaluations = Object.fromEntries(
    entries.map((entry) => [
      entry.id,
      evaluateEntry(entry.id),
    ])
  );

  const athleteNames = Object.fromEntries(
    athletes.map((athlete) => [
      athlete.id,
      athlete.name,
    ])
  );

  const athleteGenders = Object.fromEntries(
    athletes.map((athlete) => [
      athlete.id,
      athlete.gender,
    ])
  );

  const competitionNames = Object.fromEntries(
    competitions.map((competition) => [
      competition.id,
      competition.name,
    ])
  );

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <h1 className="mb-2 text-3xl font-bold text-[#172b4d]">
        エントリー管理
      </h1>

      <p className="mb-8 text-sm text-slate-500">
        大会へのエントリー状況を確認
      </p>

      <div className="space-y-8">
        <EntryForm
          athletes={athletes}
          competitions={competitions}
          records={records}
        />

        <EntriesTable
          entries={entries}
          athleteNames={athleteNames}
          athleteGenders={athleteGenders}
          competitionNames={competitionNames}
          evaluations={evaluations}
        />
      </div>
    </main>
  );
}

export default function EntriesPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8">
          <p>エントリー情報を読み込み中...</p>
        </main>
      }
    >
      <EntriesContent />
    </Suspense>
  );
}
