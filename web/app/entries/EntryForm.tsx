
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { Athlete } from "../../../src/athletes";
import type { Competition } from "../../../src/competitions";
import type { AthleteRecord } from "../../../src/athleteRecords";
import { formatPerformance } from "../../../src/recordFormat";

type Props = {
  athletes: Athlete[];
  competitions: Competition[];
  records: AthleteRecord[];
};

export default function EntryForm({
  athletes,
  competitions,
  records,
}: Props) {
  const router = useRouter();

  const [competitionId, setCompetitionId] = useState("");
  const [athleteId, setAthleteId] = useState("");
  const [event, setEvent] = useState("");
  const [recordId, setRecordId] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const competition = competitions.find(
    (item) => item.id === competitionId
  );

  const athlete = athletes.find(
    (item) => item.id === athleteId
  );

  const availableEvents =
    competition?.events.filter(
      (item) => item.gender === athlete?.gender
    ) ?? [];

  const availableRecords = records.filter(
    (item) =>
      item.athleteId === athleteId &&
      item.event === event
  );

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          competitionId,
          athleteId,
          event,
          qualificationRecordId: recordId || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "登録に失敗しました。"
        );
      }

      setMessage("エントリーを登録しました。");
      setEvent("");
      setRecordId("");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "登録に失敗しました。"
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2";

  return (
    <section className="mb-6 rounded-lg border border-slate-300 bg-white p-5">
      <h2 className="mb-5 text-xl font-bold text-[#172b4d]">
        新規エントリー
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 sm:grid-cols-2"
      >
        <label className="block text-sm">
          <span className="mb-2 block font-semibold">大会</span>
          <select
            className={inputClass}
            value={competitionId}
            required
            onChange={(e) => {
              setCompetitionId(e.target.value);
              setEvent("");
              setRecordId("");
            }}
          >
            <option value="">大会を選択</option>
            {competitions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-2 block font-semibold">選手</span>
          <select
            className={inputClass}
            value={athleteId}
            required
            onChange={(e) => {
              setAthleteId(e.target.value);
              setEvent("");
              setRecordId("");
            }}
          >
            <option value="">選手を選択</option>
            {athletes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.id})
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-2 block font-semibold">種目</span>
          <select
            className={inputClass}
            value={event}
            disabled={!competition || !athlete}
            required
            onChange={(e) => {
              setEvent(e.target.value);
              setRecordId("");
            }}
          >
            <option value="">種目を選択</option>
            {availableEvents.map((item) => (
              <option key={item.event} value={item.event}>
                {item.event}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-2 block font-semibold">
            資格記録（任意）
          </span>
          <select
            className={inputClass}
            value={recordId}
            disabled={!event}
            onChange={(e) => setRecordId(e.target.value)}
          >
            <option value="">記録を指定しない</option>
            {availableRecords.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} /{" "}
                {formatPerformance(item.value, item.event)} /{" "}
                {item.date} / {item.competitionName}
              </option>
            ))}
          </select>
        </label>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving || !competitionId || !athleteId || !event}
            className="rounded-md bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "登録中..." : "エントリーを登録"}
          </button>

          {message && (
            <p role="status" className="mt-3 text-sm">
              {message}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
