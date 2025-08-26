"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Scoreboard from "@/components/Scoreboard";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });

type ScoreRow = { id: number; name: string; value: number; createdAt: string };

export default function Page() {
  const [scores, setScores] = useState<ScoreRow[]>([]);
  const [name, setName] = useState("");
  const [latest, setLatest] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchScores = async () => {
    const res = await fetch("/api/scores", { cache: "no-store" });
    const data = await res.json();
    setScores(data.scores);
  };

  useEffect(() => { fetchScores(); }, []);

  const onGameOver = async (score: number) => {
    setLatest(score);
    if (!name) return;
    try {
      setIsSubmitting(true);
      await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, value: score }),
      });
      await fetchScores();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="card lg:col-span-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">🏃‍♂️ Neon Runner 3D</h1>
          <div className="flex items-center gap-2">
            <input
              placeholder="Namamu"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-40"
              maxLength={16}
            />
            <button onClick={fetchScores}>Refresh</button>
          </div>
        </div>
        <div className="mt-3 aspect-video overflow-hidden rounded-2xl border border-neutral-800">
          <GameCanvas onGameOver={onGameOver} />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm text-neutral-300">
          <p>Tip: Gerakkan bola, hindari kubus. Skor naik seiring waktu. Tabrakan = Game Over.</p>
          {latest !== null && <p>Skor Terakhir: <span className="font-semibold">{latest}</span></p>}
        </div>
      </div>
      <div className="card">
        <Scoreboard scores={scores} loading={false} />
        <div className="mt-3 flex items-center gap-2">
          <button disabled={!name || isSubmitting} onClick={() => alert("Mainkan dulu untuk kirim skor!")}>Kirim Skor</button>
          <span className="text-xs text-neutral-400">Skor akan otomatis tersimpan saat game over jika nama diisi.</span>
        </div>
      </div>
    </div>
  );
}