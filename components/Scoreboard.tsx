"use client";

export type ScoreRow = { id: number; name: string; value: number; createdAt: string };

export default function Scoreboard({ scores, loading }: { scores: ScoreRow[]; loading: boolean }) {
  return (
    <div>
      <h2 className="text-xl font-semibold">🏆 High Scores</h2>
      <div className="mt-2 overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full text-sm">
          <thead className="bg-neutral-900/70">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Nama</th>
              <th className="px-3 py-2 text-right">Skor</th>
              <th className="px-3 py-2 text-right">Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {scores?.length ? (
              scores.map((s, idx) => (
                <tr key={s.id} className="odd:bg-neutral-900/40">
                  <td className="px-3 py-2">{idx + 1}</td>
                  <td className="px-3 py-2">{s.name}</td>
                  <td className="px-3 py-2 text-right font-semibold">{s.value}</td>
                  <td className="px-3 py-2 text-right text-neutral-400">{new Date(s.createdAt).toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-3 py-8 text-center text-neutral-400">
                  {loading ? "Memuat..." : "Belum ada skor. Main dulu yuk!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}