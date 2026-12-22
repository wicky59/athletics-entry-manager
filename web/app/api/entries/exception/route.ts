
import { NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Entry } from "../../../../../src/entries";

type ExceptionDecision = Entry["exceptionDecision"];

export async function PATCH(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "入力形式が不正です。" },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;
    const entryId = data.entryId;
    const decision = data.exceptionDecision;

    if (typeof entryId !== "string" || !entryId) {
      return NextResponse.json(
        { error: "エントリーIDが不正です。" },
        { status: 400 }
      );
    }

    if (
      decision !== null &&
      decision !== "pending" &&
      decision !== "approved" &&
      decision !== "rejected"
    ) {
      return NextResponse.json(
        { error: "特例審査の状態が不正です。" },
        { status: 400 }
      );
    }

    const filePath = join(
      process.cwd(),
      "..",
      "data",
      "test",
      "entries.json"
    );

    const parsed: unknown = JSON.parse(
      readFileSync(filePath, "utf-8")
    );

    if (!Array.isArray(parsed)) {
      throw new Error("エントリーデータが配列ではありません。");
    }

    const entries = parsed as Entry[];

    const entry = entries.find(
      (item) => item.id === entryId
    );

    if (!entry) {
      return NextResponse.json(
        { error: "エントリーが見つかりません。" },
        { status: 404 }
      );
    }

    entry.exceptionDecision =
      decision as ExceptionDecision;

    writeFileSync(
      filePath,
      JSON.stringify(entries, null, 2),
      "utf-8"
    );

    return NextResponse.json({
      success: true,
      entryId,
      exceptionDecision: entry.exceptionDecision,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "特例審査の更新に失敗しました。" },
      { status: 500 }
    );
  }
}
