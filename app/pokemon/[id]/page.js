"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

export default function PokemonDetail() {
  const { id } = useParams();
  const router = useRouter();

  const [data, setData] = useState(null);
  const [typeMoves, setTypeMoves] = useState([]);
  const [tab, setTab] = useState("types");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const d = await res.json();
        setData(d);

        const typeUrl = d.types[0]?.type?.url;

        if (typeUrl) {
          const typeRes = await fetch(typeUrl);
          const typeJson = await typeRes.json();

          const related = typeJson.pokemon.slice(0, 5);

          const movesData = await Promise.all(
            related.map(async (p) => {
              const r = await fetch(p.pokemon.url);
              const poke = await r.json();
              return poke.moves.slice(0, 3);
            })
          );

          const flatMoves = movesData.flat().map((m) => m.move.name);
          setTypeMoves(flatMoves);
        }

        setLoading(false);
      } catch {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading || !data) {
    return (
      <div className="h-screen w-screen flex items-center justify-center text-lg bg-black text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-b from-gray-800 to-black text-white">

      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/40 backdrop-blur-md">
        <button
          onClick={() => router.back()}
          className="text-sm bg-white/20 px-3 py-1 rounded"
        >
          ← Back
        </button>

        <h1 className="capitalize font-bold">{data.name}</h1>

        <div />
      </div>

      {/* TOP SECTION */}
      <div className="flex flex-col items-center py-4">

        <Image
          src={data.sprites.front_default}
          alt={data.name}
          width={120}
          height={120}
          className="w-24 h-24"
        />

        <div className="flex gap-4 mt-2 text-sm opacity-80">
          <span>Ht: {data.height}</span>
          <span>Wt: {data.weight}</span>
        </div>

        <div className="flex gap-2 mt-3">
          {data.types.map((t) => (
            <span
              key={t.type.name}
              className="px-3 py-1 bg-white/20 rounded-full text-xs capitalize"
            >
              {t.type.name}
            </span>
          ))}
        </div>
      </div>

      {/* TABS */}
      <div className="flex justify-around border-t border-white/20">
        {["types", "moves", "games"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm ${
              tab === t
                ? "bg-white text-black font-bold"
                : "bg-transparent"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 text-sm">

        {/* TYPES */}
        {tab === "types" &&
          data.types.map((t) => (
            <p key={t.type.name} className="mb-2 capitalize">
              {t.type.name}
            </p>
          ))}

        {/* MOVES */}
        {tab === "moves" &&
          typeMoves.map((m, i) => (
            <p key={i} className="mb-2 capitalize">
              {m}
            </p>
          ))}

        {/* GAMES */}
        {tab === "games" &&
          data.game_indices.map((g, i) => (
            <p key={i} className="mb-2 capitalize">
              {g.version.name}
            </p>
          ))}
      </div>

      {/* STATS (BOTTOM FIXED) */}
      <div className="bg-black/60 p-4">
        <h2 className="text-sm mb-2">Stats</h2>

        {data.stats.map((s) => (
          <div key={s.stat.name} className="mb-2">
            <p className="text-xs capitalize">{s.stat.name}</p>

            <div className="bg-gray-700 h-2 rounded">
              <div
                className="bg-green-400 h-2 rounded"
                style={{ width: `${Math.min(s.base_stat, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}