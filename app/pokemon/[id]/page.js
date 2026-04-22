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

        //  Pokémon API
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const d = await res.json();
        setData(d);

        //  Type URL
        const typeUrl = d.types[0]?.type?.url;

        if (typeUrl) {
          const typeRes = await fetch(typeUrl);
          const typeJson = await typeRes.json();

          //  Related Pokémon from type
          const related = typeJson.pokemon.slice(0, 5);

          //  Fetch their moves
          const movesData = await Promise.all(
            related.map(async (p) => {
              const r = await fetch(p.pokemon.url);
              const poke = await r.json();
              return poke.moves.slice(0, 3);
            })
          );

          //  Flatten + clean
          const flatMoves = movesData
            .flat()
            .map((m) => m.move.name);

          setTypeMoves(flatMoves);
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading || !data)
    return (
      <div className="min-h-screen flex items-center justify-center text-lg animate-pulse">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-400 p-4">

      {/* BACK BUTTON */}
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-black text-white rounded-lg shadow hover:bg-gray-800 transition"
      >
        ← Back
      </button>

      {/* MAIN CARD */}
      <div className="max-w-5xl mx-auto bg-white/30 backdrop-blur-xl rounded-2xl shadow-xl p-6">

        <div className="grid md:grid-cols-2 gap-6">

          {/* LEFT */}
          <div className="text-center md:text-left">
          <Image
  src={data.sprites.front_default}
  alt={data.name}
  width={120}
  height={120}
  className="mx-auto md:mx-0"
/>

            <h1 className="text-2xl md:text-3xl font-bold capitalize mt-2">
              {data.name}
            </h1>

            <div className="flex justify-center md:justify-start gap-4 mt-3 text-sm">
              <p>Height: {data.height}</p>
              <p>Weight: {data.weight}</p>
            </div>

            {/* TYPES */}
            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
              {data.types.map((t) => (
                <span
                  key={t.type.name}
                  className="px-3 py-1 bg-gray-800 text-white rounded-full text-xs capitalize"
                >
                  {t.type.name}
                </span>
              ))}
            </div>

            {/* STATS */}
            <div className="mt-6">
              <h2 className="font-bold mb-2">Stats</h2>

              {data.stats.map((s) => (
                <div key={s.stat.name} className="mb-2">
                  <p className="text-xs capitalize">{s.stat.name}</p>

                  <div className="bg-gray-200 h-2 rounded">
                    <div
                      className="bg-green-500 h-2 rounded transition-all duration-500"
                      style={{ width: `${Math.min(s.base_stat, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div>

            {/* TABS */}
            <div className="flex flex-wrap gap-2 mb-4">
              {["types", "moves", "games"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-3 py-2 text-sm rounded-lg transition ${
                    tab === t
                      ? "bg-blue-500 text-white"
                      : "bg-gray-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* CONTENT */}
            <div className="bg-white/40 rounded-xl p-4 max-h-[300px] overflow-auto text-sm">

              {/* TYPES */}
              {tab === "types" &&
                data.types.map((t) => (
                  <p key={t.type.name}>{t.type.name}</p>
                ))}

              {/*  MOVES (TYPE URL DERIVED) */}
              {tab === "moves" &&
                typeMoves.map((m, i) => (
                  <p key={i}>{m}</p>
                ))}

              {/* GAMES */}
              {tab === "games" &&
                data.game_indices.map((g, i) => (
                  <p key={i}>{g.version.name}</p>
                ))}

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}