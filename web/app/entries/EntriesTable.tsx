
"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";

import type { Entry } from "../../../src/entries";
import type { ValidationStatus } from "../../../src/eligibility";

import EntryDetails from "./EntryDetails";
import ReviewStatusSelect from "./ReviewStatusSelect";
import ExceptionDecisionSelect from "./ExceptionDecisionSelect";

type Evaluation = {
  standardStatus: ValidationStatus;
  dateStatus: ValidationStatus;
  entryLimitStatus: ValidationStatus;
  overallStatus: ValidationStatus;
  canSubmit: boolean;
  qualification: {
    standard: {
      status: ValidationStatus;
      reason: string;
      exempted: boolean;
    };
    recordDate: {
      status: ValidationStatus;
      reason: string;
      exempted: boolean;
    };
  };
};

type Props = {
  entries: Entry[];
  athleteNames: Record<string, string>;
  athleteGenders: Record<string, "Man" | "Woman">;
  competitionNames: Record<string, string>;
  evaluations: Record<string, Evaluation>;
};

const statusLabels: Record<ValidationStatus, string> = {
  pass: "合格",
  review: "要確認",
  fail: "不合格",
};

export default function EntriesTable({
  entries,
  athleteNames,
  athleteGenders,
  competitionNames,
  evaluations,
}: Props) {
  const [openEntryId, setOpenEntryId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const router = useRouter();

  async function handleDelete(entryId: string) {
    const confirmed = window.confirm(
      "このエントリーを削除しますか？\nこの操作は取り消せません。"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(entryId);
    setDeleteError("");

    try {
      const response = await fetch("/api/entries", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ entryId }),
      });

      if (!response.ok) {
        const responseText = await response.text();

        let errorMessage = `削除に失敗しました（HTTP ${response.status}）`;

        if (responseText) {
          try {
            const result = JSON.parse(responseText) as {
              error?: string;
            };

            errorMessage = result.error ?? errorMessage;
          } catch {
            console.error(
              "APIからJSON以外の応答が返されました:",
              responseText.slice(0, 500)
            );
          }
        }

        throw new Error(errorMessage);
      }

      // 開いていた詳細を閉じる
      setOpenEntryId(null);

      // サーバー側の一覧・判定結果を再取得
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "削除に失敗しました。"
      );
    } finally {
      setDeletingId(null);
    }
  }

  function toggleDetails(entryId: string) {
    setOpenEntryId((current) =>
      current === entryId ? null : entryId
    );
  }

  return (
    <section className="rounded-lg border border-slate-300 bg-white p-5">
      <h2 className="mb-5 text-xl font-bold text-[#172b4d]">
        エントリー一覧
      </h2>

      {deleteError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {deleteError}
        </p>
      )}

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
                <th className="p-3">削除</th>
              </tr>
            </thead>

            <tbody>
              {entries.map((entry) => {
                const evaluation = evaluations[entry.id];
                const isOpen = openEntryId === entry.id;

                return (
                  <Fragment key={entry.id}>
                    <tr className="border-b border-slate-200">
                      <td className="p-3">
                        <span title={entry.id}>
                          {entry.id.length > 12
                            ? `${entry.id.slice(0, 8)}…`
                            : entry.id}
                        </span>
                      </td>

                      <td className="p-3">
                        {competitionNames[entry.competitionId] ??
                          entry.competitionId}
                      </td>

                      <td className="p-3">
                        {athleteNames[entry.athleteId] ??
                          entry.athleteId}
                      </td>

                      <td className="p-3">
                        {athleteGenders[entry.athleteId] === "Man"
                          ? "男子"
                          : athleteGenders[entry.athleteId] === "Woman"
                            ? "女子"
                            : ""}
                        {entry.event}
                      </td>

                      <td className="p-3">
                        <ReviewStatusSelect
                          entryId={entry.id}
                          reviewStatus={entry.reviewStatus}
                        />
                      </td>

                      <td className="p-3">
                        <ExceptionDecisionSelect
                          entryId={entry.id}
                          exceptionDecision={entry.exceptionDecision}
                        />
                      </td>

                      <td className="p-3">
                        {evaluation
                          ? statusLabels[evaluation.overallStatus]
                          : "判定不可"}
                      </td>

                      <td className="p-3">
                        {!evaluation
                          ? "判定不可"
                          : evaluation.canSubmit
                            ? "提出可能"
                            : "提出不可"}
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => toggleDetails(entry.id)}
                          aria-expanded={isOpen}
                          className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
                        >
                          {isOpen ? "閉じる" : "詳細"}
                        </button>
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          disabled={deletingId !== null}
                          className="rounded-md border border-red-300 px-3 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === entry.id ? "削除中..." : "削除"}
                        </button>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="border-b border-slate-200">
                        <td
                          colSpan={10}
                          className="bg-slate-50 p-5"
                        >
                          {evaluation ? (
                            <EntryDetails evaluation={evaluation} />
                          ) : (
                            <p className="text-sm text-red-600">
                              このエントリーは判定結果を取得できません。
                            </p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
