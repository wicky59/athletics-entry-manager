
"use client";

import { useState } from "react";

type ValidationStatus = "pass" | "review" | "fail";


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
  evaluation: Evaluation;
};

const statusLabels: Record<ValidationStatus, string> = {
  pass: "合格",
  review: "要確認",
  fail: "不合格",
};

function StatusBadge({ status }: { status: ValidationStatus }) {
  const colors = {
    pass: "bg-green-100 text-green-800",
    review: "bg-amber-100 text-amber-800",
    fail: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colors[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

export default function EntryDetails({ evaluation }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
      >
        {open ? "閉じる" : "詳細"}
      </button>

      {open && (
        <div className="mt-3 min-w-80 rounded-lg border border-slate-300 bg-slate-50 p-4 shadow-sm">
          <h3 className="mb-3 font-bold text-slate-800">
            出場資格判定の詳細
          </h3>

          <dl className="space-y-4 text-sm">
            <div>
              <dt className="mb-1 font-semibold">
                参加標準記録
              </dt>
              <dd>
                <StatusBadge status={evaluation.standardStatus} />
                <p className="mt-1 text-slate-600">
                  {evaluation.qualification.standard.reason}
                </p>
              </dd>
            </div>

            <div>
              <dt className="mb-1 font-semibold">
                記録有効期間
              </dt>
              <dd>
                <StatusBadge status={evaluation.dateStatus} />
                <p className="mt-1 text-slate-600">
                  {evaluation.qualification.recordDate.reason}
                </p>
              </dd>
            </div>

            <div>
              <dt className="mb-1 font-semibold">
                出場人数制限
              </dt>
              <dd>
                <StatusBadge status={evaluation.entryLimitStatus} />
              </dd>
            </div>

            <div className="border-t border-slate-300 pt-3">
              <dt className="mb-1 font-semibold">
                総合判定
              </dt>
              <dd>
                <StatusBadge status={evaluation.overallStatus} />
              </dd>
            </div>

            <div>
              <dt className="font-semibold">
                提出可否
              </dt>
              <dd className="mt-1">
                {evaluation.canSubmit
                  ? "提出可能"
                  : "提出不可"}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
