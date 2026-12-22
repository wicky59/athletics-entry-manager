
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ReviewStatus = "checked" | "unchecked";

type Props = {
  entryId: string;
  reviewStatus: ReviewStatus;
};

export default function ReviewStatusSelect({
  entryId,
  reviewStatus,
}: Props) {
  const router = useRouter();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [currentStatus, setCurrentStatus] = useState(reviewStatus);

  async function handleChange(newStatus: ReviewStatus) {
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/entries/review", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entryId,
          reviewStatus: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "更新に失敗しました。"
        );
      }

      setCurrentStatus(newStatus);
      router.refresh();
    } catch (err) {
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
        value={currentStatus}
        disabled={saving}
        onChange={(e) =>
          handleChange(e.target.value as ReviewStatus)
        }
        aria-label="確認状況"
        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-50"
      >
        <option value="unchecked">未確認</option>
        <option value="checked">確認済み</option>
      </select>

      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
