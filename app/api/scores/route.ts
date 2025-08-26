"use client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const scores = await prisma.score.findMany({
    orderBy: { value: "desc" },
    take: 25,
  });
  return NextResponse.json({ scores });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").slice(0, 16).trim();
    const value = Number(body.value ?? 0) | 0;
    if (!name || value <= 0) {
      return NextResponse.json({ error: "Nama atau skor tidak valid" }, { status: 400 });
    }
    const created = await prisma.score.create({ data: { name, value } });
    return NextResponse.json({ ok: true, created });
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}