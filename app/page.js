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
  const [error, setError] = useState("");

  const limit = 12;

  // load favorites
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("fav")) || [];
    setFav(saved);
  }, []);

  // fetch data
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
        setError("");
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  // favorite toggle
  const toggleFav = (id) => {
    let updated = fav.includes(id)
      ? fav.filter((f) => f !== id)
      : [...fav, id];

    setFav(updated);
    localStorage.setItem("fav", JSON.stringify(updated));
  };

  // search
  const handleSearch = async (e) => {
    if (e.key === "Enter") {
      try {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${search.toLowerCase()}`
        );

        if (!res.ok) throw new Error();

        const data = await res.json();
        window.location.href = `/pokemon/${data.id}`;
      } catch {
        alert("Pokémon not found");
      }
    }
  };

  return (
    <div
      className={`${
        dark
          ? "bg-black text-white"
          : "bg-gradient-to-br from-gray-200 to-gray-400"
      } min-h-screen px-3 sm:px-6 md:px-10 py-6`}
    >
      <div className="max-w-[1400px] mx-auto">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mb-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">
            Pokémon Explorer
          </h1>

          <button
            onClick={() => setDark(!dark)}
            className="px-3 py-1 bg-gray-800 text-white rounded"
          >
            {dark ? "Light" : "Dark"}
          </button>
        </div>

        {/* SEARCH */}
        <input
          type="text"
          placeholder="Search Pokémon (press Enter)..."
          className="w-full mb-4 p-2 sm:p-3 rounded-lg shadow outline-none text-black"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearch}
        />

        {/* ERROR */}
        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-gray-300 h-28 rounded-xl"
              ></div>
            ))}
          </div>
        )}

        {/* GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
          {!loading &&
            pokemon.map((p) => {
              const color =
                typeColors[p.types?.[0]] || "from-gray-300 to-gray-500";

              return (
                <Link key={p.id} href={`/pokemon/${p.id}`}>
                  <div className={`relative bg-gradient-to-br ${color} text-white rounded-xl p-2 sm:p-3 shadow-md hover:scale-105 active:scale-95 transition`}>

                    {/* FAVORITE */}
                    <div
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFav(p.id);
                      }}
                      className="absolute top-2 right-2 cursor-pointer text-sm sm:text-base"
                    >
                      {fav.includes(p.id) ? "❤️" : "🤍"}
                    </div>

                    {/* IMAGE */}
                    <Image
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`}
                      alt={p.name}
                      width={100}
                      height={100}
                      className="mx-auto w-16 h-16 sm:w-20 sm:h-20"
                    />

                    {/* NAME */}
                    <h2 className="text-center capitalize mt-1 text-sm sm:text-base">
                      {p.name}
                    </h2>
                  </div>
                </Link>
              );
            })}
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center mt-10">
          <div className="bg-white/30 px-3 sm:px-4 py-2 rounded-xl flex gap-2 sm:gap-4 text-sm sm:text-base">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="px-3 py-1 bg-gray-700 text-white rounded"
            >
              Prev
            </button>

            <span>Page {page}</span>

            <button
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-gray-700 text-white rounded"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}