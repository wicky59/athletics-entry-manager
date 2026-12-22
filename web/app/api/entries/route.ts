
import { NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

import type { Entry } from "../../../../src/entries";
import type { Athlete } from "../../../../src/athletes";
import type { Competition } from "../../../../src/competitions";
import type { AthleteRecord } from "../../../../src/athleteRecords";

function readJson<T>(name: string): T[] {
  const path = join(
    process.cwd(),
    "..",
    "data",
    "test",
    name
  );

  const data: unknown = JSON.parse(
    readFileSync(path, "utf-8")
  );

  if (!Array.isArray(data)) {
    throw new Error(`${name} の形式が不正です。`);
  }

  return data as T[];
}

export async function POST(request: Request) {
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

    const { athleteId, competitionId, event } = data;
    const recordId = data.qualificationRecordId;

    if (
      typeof athleteId !== "string" ||
      typeof competitionId !== "string" ||
      typeof event !== "string" ||
      !(recordId === null || typeof recordId === "string")
    ) {
      return NextResponse.json(
        { error: "必須項目が不正です。" },
        { status: 400 }
      );
    }

    const athletes = readJson<Athlete>("athletes.json");
    const competitions = readJson<Competition>(
      "competitions.json"
    );
    const records = readJson<AthleteRecord>(
      "athleteRecords.json"
    );
    const entries = readJson<Entry>("entries.json");

    const athlete = athletes.find(
      (a) => a.id === athleteId
    );
    const competition = competitions.find(
      (c) => c.id === competitionId
    );

    if (!athlete || !competition) {
      return NextResponse.json(
        { error: "選手または大会が存在しません。" },
        { status: 400 }
      );
    }

    const validEvent = competition.events.some(
      (item) =>
        item.event === event &&
        item.gender === athlete.gender
    );

    if (!validEvent) {
      return NextResponse.json(
        { error: "この大会では指定の種目に出場できません。" },
        { status: 400 }
      );
    }

    if (recordId !== null) {
      const record = records.find(
        (r) => r.id === recordId
      );

      if (
        !record ||
        record.athleteId !== athleteId ||
        record.event !== event
      ) {
        return NextResponse.json(
          { error: "指定された資格記録が不正です。" },
          { status: 400 }
        );
      }
    }

    const duplicate = entries.some(
      (entry) =>
        entry.athleteId === athleteId &&
        entry.competitionId === competitionId &&
        entry.event === event
    );

    if (duplicate) {
      return NextResponse.json(
        { error: "同じ大会・選手・種目は登録済みです。" },
        { status: 409 }
      );
    }

    const entry: Entry = {
      id: randomUUID(),
      athleteId,
      competitionId,
      event: event as Entry["event"],
      qualificationRecordId: recordId,
      reviewStatus: "unchecked",
      exceptionDecision: null,
    };

    const filePath = join(
      process.cwd(),
      "..",
      "data",
      "test",
      "entries.json"
    );

    writeFileSync(
      filePath,
      JSON.stringify([...entries, entry], null, 2),
      "utf-8"
    );

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "エントリーの保存に失敗しました。" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "リクエストの形式が不正です。" },
        { status: 400 }
      );
    }

    const { entryId } = body as Record<string, unknown>;

    if (typeof entryId !== "string" || !entryId) {
      return NextResponse.json(
        { error: "エントリーIDが不正です。" },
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
      throw new Error("エントリーデータの形式が不正です。");
    }

    const entries = parsed as Entry[];

    const index = entries.findIndex(
      (entry) => entry.id === entryId
    );

    if (index === -1) {
      return NextResponse.json(
        { error: "指定されたエントリーが見つかりません。" },
        { status: 404 }
      );
    }

    // 指定された1件だけを削除
    entries.splice(index, 1);

    writeFileSync(
      filePath,
      JSON.stringify(entries, null, 2),
      "utf-8"
    );

    return NextResponse.json({
      success: true,
      deletedEntryId: entryId,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "エントリーの削除に失敗しました。" },
      { status: 500 }
    );
  }
}
