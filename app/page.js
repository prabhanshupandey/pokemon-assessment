"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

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
  const [pokemon, setPokemon] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState([]);

  const limit = 12;

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("fav")) || [];
    setFav(saved);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${(page - 1) * limit}`
      );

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
      setLoading(false);
    };

    fetchData();
  }, [page]);

  const toggleFav = (id) => {
    let updated = fav.includes(id)
      ? fav.filter((f) => f !== id)
      : [...fav, id];

    setFav(updated);
    localStorage.setItem("fav", JSON.stringify(updated));
  };

  const handleSearch = async (e) => {
    if (e.key === "Enter") {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${search.toLowerCase()}`
      );

      const data = await res.json();
      window.location.href = `/pokemon/${data.id}`;
    }
  };

  return (
    <div className={`${dark ? "bg-black text-white" : "bg-gray-100"} min-h-screen w-screen`}>

      {/* HEADER */}
      <div className="flex justify-between items-center px-4 py-3 bg-white shadow sticky top-0 z-50">
        <h1 className="text-lg font-bold">Pokémon</h1>

        <button
          onClick={() => setDark(!dark)}
          className="px-3 py-1 bg-black text-white rounded text-sm"
        >
          {dark ? "Light" : "Dark"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="px-4 mt-3">
        <input
          type="text"
          placeholder="Search Pokémon..."
          className="w-full p-3 rounded-xl shadow outline-none text-black"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearch}
        />
      </div>

      {/* LOADING */}
      {loading && (
        <div className="grid grid-cols-2 gap-4 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-gray-300 h-28 rounded-xl animate-pulse"></div>
          ))}
        </div>
      )}

      {/* GRID */}
      <div className="grid grid-cols-2 gap-4 p-4">
        {!loading &&
          pokemon.map((p) => {
            const color =
              typeColors[p.types?.[0]] || "from-gray-300 to-gray-500";

            return (
              <Link key={p.id} href={`/pokemon/${p.id}`}>
                <div className={`relative bg-gradient-to-br ${color} text-white rounded-xl p-3 shadow active:scale-95`}>

                  {/* FAV */}
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFav(p.id);
                    }}
                    className="absolute top-2 right-2"
                  >
                    {fav.includes(p.id) ? "❤️" : "🤍"}
                  </div>

                  <Image
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`}
                    alt={p.name}
                    width={100}
                    height={100}
                    className="mx-auto w-20 h-20"
                  />

                  <h2 className="text-center capitalize mt-2 text-sm">
                    {p.name}
                  </h2>
                </div>
              </Link>
            );
          })}
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center gap-3 pb-6">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Prev
        </button>

        <button
          onClick={() => setPage(page + 1)}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Next
        </button>
      </div>
    </div>
  );
}