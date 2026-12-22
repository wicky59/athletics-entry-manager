
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Entry } from "../../../../src/entries";

type Decision = Entry["exceptionDecision"];

type Props = {
  entryId: string;
  exceptionDecision: Decision;
};

export default function ExceptionDecisionSelect({
  entryId,
  exceptionDecision,
}: Props) {
  const router = useRouter();

  const [value, setValue] = useState<Decision>(
    exceptionDecision
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setValue(exceptionDecision);
  }, [exceptionDecision]);

  async function handleChange(nextValue: string) {
    const nextDecision: Decision =
      nextValue === "" ? null : nextValue as Decision;

    const previousValue = value;

    setValue(nextDecision);
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        "/api/entries/exception",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            entryId,
            exceptionDecision: nextDecision,
          }),
        }
      );

      if (!response.ok) {
        const responseText = await response.text();
        let message = `更新失敗（HTTP ${response.status}）`;

        if (responseText) {
          try {
            const result = JSON.parse(responseText) as {
              error?: string;
            };
            message = result.error ?? message;
          } catch {
            // JSON以外のエラー応答
          }
        }

        throw new Error(message);
      }

      router.refresh();

    } catch (err) {
      setValue(previousValue);
      setError(
        err instanceof Error
          ? err.message
          : "更新に失敗しました。"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select
        value={value ?? ""}
        disabled={saving}
        onChange={e => handleChange(e.target.value)}
        aria-label="特例審査"
        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 disabled:opacity-50"
      >
        <option value="">申請なし</option>
        <option value="pending">審査待ち</option>
        <option value="approved">承認</option>
        <option value="rejected">却下</option>
      </select>

      {saving && (
        <p className="mt-1 text-xs text-slate-500">
          保存中...
        </p>
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
