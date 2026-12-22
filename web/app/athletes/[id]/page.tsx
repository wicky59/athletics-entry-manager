
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { AthleteRecord } from "../../../../src/athleteRecords";
import type { Athlete } from "../../../../src/athletes";

import {
  genderLabels,
  educationLabels,
  enrollmentLabels,
} from "../../../lib/labels";
import { formatRecord } from "../../../lib/formatRecord";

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

function InfoField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="mb-2 text-sm font-semibold text-slate-500">
        {label}
      </dt>
      <dd className="rounded-md border border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-700">
        {value}
      </dd>
    </div>
  );
}

export default async function AthleteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const athlete = getAthletes().find(
    (athlete) => athlete.id === id
  );

  if (!athlete) {
    notFound();
  }

  const recordsPath = join(
    process.cwd(),
    "..",
    "data",
    "test",
    "athleteRecords.json"
  );

  const allRecords = JSON.parse(
    readFileSync(recordsPath, "utf-8")
  ) as AthleteRecord[];

  const records = allRecords.filter(
    (record) => record.athleteId === athlete.id
  );

  const status = athlete.enrollmentStatus;

  const badgeClass =
    status === "Active"
      ? "bg-green-100 text-green-800"
      : status === "Leave"
        ? "bg-amber-100 text-amber-800"
        : "bg-slate-200 text-slate-700";

  return (
    <main className="min-h-screen bg-slate-50 px-8 py-6 text-slate-700">
      {/* ページ上部 */}
      <div className="mb-8">
        <p className="mb-3 text-sm text-slate-500">
          <Link
            href="/athletes"
            className="hover:text-blue-600 hover:underline"
          >
            選手管理
          </Link>
          <span className="mx-2">/</span>
          選手詳細
        </p>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-3xl font-bold text-[#172b4d]">
                {athlete.name}
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`}
              >
                {enrollmentLabels[status]}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-500">
              選手ID：{athlete.id}
              <span className="mx-2">/</span>
              選手情報と資格記録を確認
            </p>
          </div>

          <Link
            href="/athletes"
            className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100"
          >
            一覧に戻る
          </Link>
        </div>
      </div>

      {/* 基本情報とゼッケン番号 */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <section className="rounded-lg border border-slate-300 bg-white p-5">
          <h2 className="mb-5 text-xl font-bold text-[#172b4d]">
            基本情報
          </h2>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <InfoField
              label="氏名"
              value={athlete.name}
            />
            <InfoField
              label="性別"
              value={genderLabels[athlete.gender]}
            />
            <InfoField
              label="課程・学年"
              value={`${educationLabels[athlete.educationLevel]}${athlete.grade}年`}
            />
            <InfoField
              label="在籍年数"
              value={`${athlete.yearsEnrolled}年`}
            />
          </dl>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-5">
          <h2 className="text-xl font-bold text-[#172b4d]">
            年度別ゼッケン番号
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            年度ごとの番号を管理
          </p>

          <div className="mt-6 rounded-md border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
            ゼッケン番号は未登録です。
          </div>

          <p className="mt-4 text-xs text-slate-500">
            学連番号・七大戦番号は今後実装予定
          </p>
        </section>
      </div>

      {/* 資格記録 */}
      <section className="mb-6 rounded-lg border border-slate-300 bg-white p-5">
        <h2 className="text-xl font-bold text-[#172b4d]">
          資格記録
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          記録の有効期間は大会ごとに判定
        </p>

        {records.length === 0 ? (
          <div className="mt-5 rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            登録されている資格記録はありません。
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-200">
                <tr>
                  <th className="p-3">種目</th>
                  <th className="p-3">記録</th>
                  <th className="p-3">記録日</th>
                  <th className="p-3">大会名</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-slate-200"
                  >
                    <td className="p-3">
                      {record.event}
                    </td>
                    <td className="p-3">
                      {formatRecord(record)}
                    </td>
                    <td className="p-3">
                      {record.date}
                    </td>
                    <td className="p-3">
                      {record.competitionName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* エントリー履歴 */}
      <section className="rounded-lg border border-slate-300 bg-white p-5">
        <h2 className="text-xl font-bold text-[#172b4d]">
          過去のエントリー履歴
        </h2>

        <div className="mt-5 rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          エントリー履歴の表示機能は今後実装します。
        </div>
      </section>
    </main>
  );
}
