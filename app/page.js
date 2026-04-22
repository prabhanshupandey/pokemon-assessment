"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

const typeColors = {
  fire: "from-red-400 to-red-600",
  water: "from-blue-400 to-blue-600",
  grass: "from-green-400 to-green-600",
  electric: "from-yellow-300 to-yellow-500",
  bug: "from-lime-400 to-green-500",
  poison: "from-purple-400 to-purple-600",
  ground: "from-amber-400 to-amber-600",
  fairy: "from-pink-300 to-pink-500",
  normal: "from-gray-300 to-gray-500",
};

export default function Home() {
  const router = useRouter();

  const [pokemon, setPokemon] = useState([]);
  const [filtered, setFiltered] = useState([]); // ✅ NEW
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState([]);
  const [error, setError] = useState("");

  const limit = 12;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = JSON.parse(localStorage.getItem("fav")) || [];
      setFav(saved);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${(page - 1) * limit}`
        );

        if (!res.ok) throw new Error();

        const data = await res.json();

        const detailed = await Promise.all(
          data.results.map(async (p) => {
            const r = await fetch(p.url);
            const d = await r.json();
            return {
              name: p.name,
              id: d.id,
              types: d.types.map((t) => t.type.name),
            };
          })
        );

        setPokemon(detailed);
        setFiltered(detailed); // ✅ important
        setError("");
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  // ✅ AUTO SEARCH (LIVE FILTER)
  useEffect(() => {
    if (!search) {
      setFiltered(pokemon);
    } else {
      const result = pokemon.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
      setFiltered(result);
    }
  }, [search, pokemon]);

  const toggleFav = (id) => {
    let updated = fav.includes(id)
      ? fav.filter((f) => f !== id)
      : [...fav, id];

    setFav(updated);
    localStorage.setItem("fav", JSON.stringify(updated));
  };

  return (
    <div
      className={`${
        dark
          ? "bg-black text-white"
          : "bg-gradient-to-br from-gray-200 to-gray-400"
      } min-h-screen w-full px-3 sm:px-6 md:px-10 py-5`}
    >
      <div className="max-w-[1400px] mx-auto">

        {/* HEADER */}
        <div className="flex flex-wrap gap-3 justify-between items-center mb-5">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">
            Pokémon Explorer
          </h1>

          <button
            onClick={() => setDark(!dark)}
            className="px-3 py-1 text-sm sm:text-base bg-gray-800 text-white rounded"
          >
            {dark ? "Light" : "Dark"}
          </button>
        </div>

        {/* ✅ SEARCH (AUTO) */}
        <input
          type="text"
          placeholder="Search Pokémon..."
          className="w-full mb-5 p-3 rounded-xl shadow outline-none text-black text-sm sm:text-base"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-300 h-24 rounded-xl"></div>
            ))}
          </div>
        )}

        {/* GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {!loading &&
            filtered.map((p) => ( // ✅ CHANGE HERE
              <Link key={p.id} href={`/pokemon/${p.id}`}>
                <div className={`relative bg-gradient-to-br ${typeColors[p.types?.[0]] || "from-gray-300 to-gray-500"} text-white rounded-xl p-2 sm:p-3 shadow-md active:scale-95 hover:scale-105 transition`}>

                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFav(p.id);
                    }}
                    className="absolute top-1 right-1 sm:top-2 sm:right-2 text-sm sm:text-lg"
                  >
                    {fav.includes(p.id) ? "❤️" : "🤍"}
                  </div>

                  <Image
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`}
                    alt={p.name}
                    width={80}
                    height={80}
                    className="mx-auto w-16 h-16 sm:w-20 sm:h-20"
                  />

                  <h2 className="text-center capitalize text-xs sm:text-sm mt-1">
                    {p.name}
                  </h2>
                </div>
              </Link>
            ))}
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center mt-8">
          <div className="bg-white/30 px-3 py-2 rounded-xl flex items-center gap-3 text-sm sm:text-base">

            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="px-2 sm:px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
            >
              Prev
            </button>

            <span className="font-medium">Page {page}</span>

            <button
              onClick={() => setPage(page + 1)}
              className="px-2 sm:px-3 py-1 bg-gray-700 text-white rounded"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}