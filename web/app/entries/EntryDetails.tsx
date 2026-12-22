
"use client";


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
  return (
    <div className="rounded-lg border border-slate-300 bg-white p-5">
      <h3 className="mb-4 text-lg font-bold text-[#172b4d]">
        出場資格判定の詳細
      </h3>

      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <h4 className="mb-2 text-sm font-semibold">
            参加標準記録
          </h4>
          <StatusBadge status={evaluation.standardStatus} />
          <p className="mt-2 text-sm text-slate-600">
            {evaluation.qualification.standard.reason}
          </p>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold">
            記録有効期間
          </h4>
          <StatusBadge status={evaluation.dateStatus} />
          <p className="mt-2 text-sm text-slate-600">
            {evaluation.qualification.recordDate.reason}
          </p>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold">
            出場人数制限
          </h4>
          <StatusBadge status={evaluation.entryLimitStatus} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-8 border-t border-slate-200 pt-4">
        <div>
          <p className="mb-2 text-sm font-semibold">総合判定</p>
          <StatusBadge status={evaluation.overallStatus} />
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">提出可否</p>
          <p className="text-sm">
            {evaluation.canSubmit ? "提出可能" : "提出不可"}
          </p>
        </div>
      </div>
    </div>
  );
}
