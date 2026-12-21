
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Athlete } from "../../src/athletes";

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
            {/* サイドバー */}
            <aside className="w-60 shrink-0 bg-slate-200 p-4">
                <h1 className="mb-12 px-2 text-xl font-bold">
                    Athletics Entry<br />
                    Manager
                </h1>

                <nav className="space-y-2">
                    {[
                        "ホーム",
                        "選手管理",
                        "大会管理",
                        "エントリー管理"
                    ].map(item => (
                        <div
                            key={item}
                            className={`rounded-md px-4 py-3 ${
                                item === "選手管理"
                                    ? "bg-slate-400 font-bold"
                                    : "bg-slate-100"
                            }`}
                        >
                            {item}
                        </div>
                    ))}
                </nav>
            </aside>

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

                <div className="mb-6 flex gap-4">
                    <input
                        type="text"
                        placeholder="選手名で検索"
                        className="rounded-md border border-slate-300 px-4 py-3"
                    />
                    <button className="rounded-md bg-slate-700 px-6 text-white">
                        新規登録
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-200">
                            <tr>
                                {[
                                    "選手ID",
                                    "氏名",
                                    "性別",
                                    "課程・学年",
                                    "在籍状態",
                                    "操作"
                                ].map(header => (
                                    <th key={header} className="p-4">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        
                        <tbody>
                         {athletes.map(athlete => (
                          <tr
                          key={athlete.id}
                          className="border-b border-slate-200"
                          >
                          <td className="p-4">{athlete.id}</td>
                          <td className="p-4">{athlete.name}</td>
                          <td className="p-4">
                              {athlete.gender === "Man" ? "男子" : "女子"}
                          </td>
                          <td className="p-4">
                              {athlete.educationLevel} {athlete.grade}年
                          </td>
                          <td className="p-4">
                              {athlete.enrollmentStatus}
                          </td>
                          <td className="p-4">
                              <button className="rounded border px-4 py-2">
                                  詳細
                              </button>
                          </td>
                         </tr>
                          ))}
                        </tbody>

                    </table>
                </div>
            </main>
        </div>
    );
}
