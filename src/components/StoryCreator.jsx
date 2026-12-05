import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* Each genre re-dresses the whole book: leather, foil, glow, floating glyphs */
const genres = [
  {
    name: "Fantasy",
    symbol: "✧",
    detail: "Magic & mythical worlds",
    theme: {
      front: "linear-gradient(125deg,#215243 0%,#12342b 45%,#0a1f1a 100%)",
      back: "linear-gradient(235deg,#215243 0%,#12342b 45%,#0a1f1a 100%)",
      spine: "linear-gradient(90deg,#08140f,#24604c,#0d231c)",
      foil: "#e3c77f",
      glow: "rgba(52,211,153,0.18)",
      tag: "A TALE OF MAGIC",
      glyphs: ["✧", "✦", "·"],
    },
  },
  {
    name: "Horror",
    symbol: "☾",
    detail: "Shadows & dark secrets",
    theme: {
      front: "linear-gradient(125deg,#5a1218 0%,#32090d 45%,#170506 100%)",
      back: "linear-gradient(235deg,#5a1218 0%,#32090d 45%,#170506 100%)",
      spine: "linear-gradient(90deg,#120405,#6d1a20,#220709)",
      foil: "#d9c7b0",
      glow: "rgba(220,38,38,0.18)",
      tag: "A TALE OF DREAD",
      glyphs: ["☾", "†", "·"],
    },
  },
  {
    name: "Sci-Fi",
    symbol: "⌘",
    detail: "Future & technology",
    theme: {
      front: "linear-gradient(125deg,#17305a 0%,#0c1b38 45%,#060d1c 100%)",
      back: "linear-gradient(235deg,#17305a 0%,#0c1b38 45%,#060d1c 100%)",
      spine: "linear-gradient(90deg,#050a16,#1d3d73,#09132a)",
      foil: "#7dd3fc",
      glow: "rgba(56,189,248,0.18)",
      tag: "A TALE OF TOMORROW",
      glyphs: ["⌘", "+", "·"],
    },
  },
  {
    name: "Adventure",
    symbol: "⚔",
    detail: "Quests & discoveries",
    theme: {
      front: "linear-gradient(125deg,#74401c 0%,#472612 45%,#26140a 100%)",
      back: "linear-gradient(235deg,#74401c 0%,#472612 45%,#26140a 100%)",
      spine: "linear-gradient(90deg,#180d06,#7d4620,#2c180c)",
      foil: "#f0b24a",
      glow: "rgba(249,115,22,0.18)",
      tag: "A TALE OF QUESTS",
      glyphs: ["⚔", "✦", "·"],
    },
  },
];

const ideas = {
  Fantasy: [
    "In a kingdom where memories are traded like gold, a thief steals one that was never hers.",
    "The last dragon sleeps beneath a library, and every book is slowly becoming its dream.",
    "A cursed map redraws itself every time someone lies while holding it.",
  ],
  Horror: [
    "Every night at 3 AM someone knocks, and nobody lives upstairs.",
    "A village photographer notices one extra person in every photo she develops.",
    "The new lullaby on the baby monitor is not one anyone in the house sings.",
  ],
  "Sci-Fi": [
    "A message arrives from the future with a warning no one can explain.",
    "On a ship of sleeping colonists, one passenger wakes up 90 years too early.",
    "An AI archivist starts deleting one human memory per day to save the rest.",
  ],
  Adventure: [
    "Three siblings inherit a compass that points to whatever you fear losing most.",
    "A cartographer joins a river expedition to find a city that moves every full moon.",
    "A lighthouse keeper's logbook lists ships that have not been built yet.",
  ],
};

const moods = ["Mysterious", "Dark", "Emotional", "Magical", "Thrilling", "Funny", "Inspirational"];
const languages = ["English", "Hindi", "Hinglish"];

const loadingLines = [
  "Inking the first page...",
  "Giving your characters a voice...",
  "Sharpening the plot...",
  "Binding the final chapter...",
];

const initialForm = {
  genre: "Fantasy",
  theme: "",
  characters: "",
  language: "English",
  mood: "Mysterious",
};

// Book size (px)
const W = 250;
const H = 362;
const T = 44;

// Seconds per full turn
const SPIN_DURATION = 16;

// Page edge textures
const pagesSide =
  "repeating-linear-gradient(90deg,#f2e7cf 0,#f2e7cf 2px,#c9b995 2px,#c9b995 3px)";
const pagesTopBottom =
  "repeating-linear-gradient(0deg,#f2e7cf 0,#f2e7cf 2px,#c9b995 2px,#c9b995 3px)";

// Hide the inner side of each face (Safari needs the prefixed property)
const oneSided = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };

// Floating glyphs around the book (deterministic so they don't jump on re-render)
const particles = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 94,
  top: (i * 53 + 7) % 90,
  size: 10 + ((i * 7) % 12),
  dur: 6 + ((i * 3) % 7),
  delay: (i * 0.6) % 5,
}));

// Written lines on the first page that appears when the book opens
const inkLines = [0.9, 1, 0.82, 1, 0.94, 0.6, 0, 1, 0.88, 1, 0.7];

function Corners({ color }) {
  return (
    <>
      <span className="absolute left-5 top-4 font-serif text-2xl" style={{ color }}>❧</span>
      <span className="absolute right-5 top-4 rotate-90 font-serif text-2xl" style={{ color }}>❧</span>
      <span className="absolute bottom-4 left-5 -rotate-90 font-serif text-2xl" style={{ color }}>❧</span>
      <span className="absolute bottom-4 right-5 rotate-180 font-serif text-2xl" style={{ color }}>❧</span>
    </>
  );
}

function StoryCreator() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (!loading) {
      setLineIdx(0);
      return;
    }
    const t = setInterval(() => setLineIdx((i) => (i + 1) % loadingLines.length), 2200);
    return () => clearInterval(t);
  }, [loading]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const surprise = () => {
    const list = ideas[form.genre] || [];
    if (!list.length) return;
    setField("theme", list[Math.floor(Math.random() * list.length)]);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.theme.trim()) {
      setError("Your story needs an idea to begin.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/stories/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to generate your story.");
      }

      if (!result.data?.story) {
        throw new Error("The story was not received from the server.");
      }

      navigate("/story", { state: { story: result.data } });
    } catch (err) {
      console.error("Story generation error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectedGenre = genres.find((g) => g.name === form.genre) || genres[0];
  const th = selectedGenre.theme;
  const foil = th.foil;

  // Turntable while idle; while writing, the book turns to face you and opens
  const openEase = [0.22, 1, 0.36, 1];
  let bookMotion;
  if (reduce) {
    bookMotion = { animate: loading ? { rotateY: -6, x: 100 } : { rotateY: -24, x: 0 }, transition: { duration: 0 } };
  } else if (loading) {
    bookMotion = {
      animate: { rotateY: -6, rotateX: 12, x: 105, y: 0 },
      transition: { duration: 1.4, ease: openEase },
    };
  } else {
    bookMotion = {
      animate: { rotateY: [-24, 336], rotateX: 8, x: 0, y: [0, -8, 0] },
      transition: {
        rotateY: { duration: SPIN_DURATION, repeat: Infinity, ease: "linear" },
        y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
        rotateX: { duration: 1 },
        x: { duration: 1 },
      },
    };
  }

  const shadowPulse = reduce
    ? {}
    : {
        animate: loading
          ? { scaleX: 1.25, opacity: 0.7, x: 55 }
          : { scaleX: [1, 0.88, 1], opacity: [0.65, 0.45, 0.65], x: 0 },
        transition: loading ? { duration: 1.4, ease: openEase } : { duration: 6, repeat: Infinity, ease: "easeInOut" },
      };

  return (
    <section
      id="create"
      className="relative overflow-hidden bg-[#09090b] px-5 py-24 text-[#eee8dc] sm:px-8 lg:px-12 lg:py-32"
    >
      {/* Background */}
      <div className="pointer-events-none absolute -left-48 top-20 h-[500px] w-[500px] bg-[radial-gradient(circle,rgba(180,83,9,0.12),transparent_70%)]" />
      <div className="pointer-events-none absolute -right-48 bottom-0 h-[500px] w-[500px] bg-[radial-gradient(circle,rgba(154,52,18,0.09),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-16 text-center">
          <div className="mb-6 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-amber-500/40" />
            <span className="font-mono text-[9px] tracking-[0.4em] text-amber-400">THE ART OF STORYTELLING</span>
            <span className="h-px w-10 bg-amber-500/40" />
          </div>

          <h2 className="font-serif text-4xl font-normal leading-tight sm:text-6xl">
            Open a book.
            <span className="block italic text-amber-400">Create a universe.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-stone-500">
            Every world begins with an idea. Choose your setting, shape its characters, and watch the book
            change with every choice you make.
          </p>
        </div>

        {/* Main studio */}
        <div className="grid items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          {/* LEFT: Living book */}
          <aside className="relative flex min-h-[680px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#9b7545]/20 bg-[#0d0b0a] px-5 py-12">
            {/* Genre atmosphere (cross-fades when the genre changes) */}
            <motion.div
              key={form.genre}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
              className="pointer-events-none absolute inset-0"
              style={{ background: `radial-gradient(ellipse at 50% 45%, ${th.glow}, transparent 65%)` }}
            />

            {/* Floating genre glyphs */}
            {!reduce && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {particles.map((p, i) => (
                  <motion.span
                    key={`${form.genre}-${i}`}
                    className="absolute font-serif"
                    style={{ left: `${p.left}%`, top: `${p.top}%`, fontSize: p.size, color: foil }}
                    initial={{ opacity: 0, y: 0 }}
                    animate={{ opacity: [0, 0.55, 0], y: [0, -36, -72] }}
                    transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeOut" }}
                  >
                    {th.glyphs[i % th.glyphs.length]}
                  </motion.span>
                ))}
              </div>
            )}

            <div className="relative z-10 mb-10 text-center">
              <p className="text-[9px] font-semibold tracking-[0.55em]" style={{ color: foil }}>
                KAHANAI PUBLISHING HOUSE
              </p>
              <h3 className="mt-4 font-serif text-3xl text-[#ead8b8]">The Art of Imagination</h3>
              <p className="mt-2 text-[11px] tracking-widest text-stone-500">YOUR STORY • YOUR UNIVERSE</p>
            </div>

            {/* 3D scene */}
            <div className="relative z-10 flex h-[430px] w-full items-center justify-center [perspective:1400px]">
              <div className="origin-center scale-[0.85] sm:scale-100">
                {/* 3D book */}
                <motion.div
                  className="relative"
                  style={{ width: W, height: H, transformStyle: "preserve-3d", rotateX: 8, rotateY: -24 }}
                  {...bookMotion}
                >
                  {/* Back cover */}
                  <div
                    className="absolute inset-0 overflow-hidden rounded-l-md rounded-r-sm border"
                    style={{
                      transform: `translateZ(${-T / 2}px) rotateY(180deg)`,
                      background: th.back,
                      borderColor: `${foil}80`,
                      ...oneSided,
                    }}
                  >
                    <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#e0b87a_0.65px,transparent_0.8px)] [background-size:4px_4px]" />
                    <div className="absolute inset-3 border" style={{ borderColor: `${foil}99` }} />
                    <div className="absolute inset-[17px] border" style={{ borderColor: `${foil}33` }} />
                    <Corners color={foil} />


                    <div className="relative flex h-full flex-col items-center justify-center px-8 text-center">
                      <span className="text-3xl" style={{ color: foil }}>✦</span>
                      <div className="my-5 h-px w-12" style={{ background: `${foil}99` }} />
                      <p className="font-serif text-sm italic leading-6 text-[#d7bd94]">
                        Every legend deserves a first page.
                      </p>
                      <p className="mt-6 text-[8px] tracking-[0.4em]" style={{ color: foil }}>KAHANAI • MMXXVI</p>
                    </div>
                  </div>


                  {/* Spine */}
                  <div
                    className="absolute overflow-hidden rounded-l-md border-y"
                    style={{
                      left: -T / 2,
                      top: 0,
                      width: T,
                      height: H,
                      transform: "rotateY(-90deg)",
                      background: th.spine,
                      borderColor: `${foil}66`,
                      ...oneSided,
                    }}
                  >
                    <div className="absolute left-0 top-[10%] h-px w-full" style={{ background: `${foil}99` }} />
                    <div className="absolute left-0 top-[12%] h-px w-full" style={{ background: `${foil}4d` }} />
                    <div className="absolute bottom-[10%] left-0 h-px w-full" style={{ background: `${foil}99` }} />
                    <div className="absolute bottom-[12%] left-0 h-px w-full" style={{ background: `${foil}4d` }} />
                    <span
                      className="absolute inset-0 flex items-center justify-center font-serif text-[15px] tracking-[0.5em] [writing-mode:vertical-rl]"
                      style={{ color: foil }}
                    >
                      KAHANAI
                    </span>
                  </div>


                  {/* Page edges (right) */}
                  <div
                    className="absolute border-y border-r border-[#b7a17a]"
                    style={{
                      left: W - 4 - T / 2,
                      top: 5,
                      width: T,
                      height: H - 10,
                      transform: "rotateY(90deg)",
                      backgroundImage: `linear-gradient(90deg,rgba(60,36,12,.28),transparent 25%,transparent 75%,rgba(60,36,12,.28)), ${pagesSide}`,
                      ...oneSided,
                    }}
                  />

                  {/* Page edges (top) */}
                  <div
                    className="absolute border-x border-[#b7a17a]"
                    style={{
                      left: 3,
                      top: 5 - T / 2,
                      width: W - 7,
                      height: T,
                      transform: "rotateX(90deg)",
                      backgroundImage: pagesTopBottom,
                      ...oneSided,
                    }}
                  />

                  {/* Page edges (bottom) */}
                  
                  <div
                    className="absolute border-x border-[#b7a17a]"
                    style={{
                      left: 3,
                      top: H - 5 - T / 2,
                      width: W - 7,
                      height: T,
                      transform: "rotateX(-90deg)",
                      backgroundImage: `linear-gradient(0deg,rgba(60,36,12,.35),transparent 60%), ${pagesTopBottom}`,
                      ...oneSided,
                    }}
                  />

                  {/* First page: revealed when the cover opens, ink appears line by line */}
                  <div
                    className="absolute overflow-hidden border border-[#b7a17a] bg-gradient-to-br from-[#f4e9d0] via-[#e6d5ae] to-[#d3bd8f] px-7 py-8"
                    style={{
                      left: 3,
                      top: 5,
                      width: W - 7,
                      height: H - 10,
                      transform: `translateZ(${T / 2 - 3}px)`,
                      ...oneSided,
                    }}
                  >
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
                    <p className="text-center font-mono text-[8px] tracking-[0.4em] text-[#7a5d3a]">CHAPTER ONE</p>
                    <div className="mx-auto mt-3 h-px w-10 bg-[#7a5d3a]/50" />
                    <p className="mt-4 line-clamp-2 text-center font-serif text-base font-bold leading-snug text-[#4a3522]">
                      {form.theme.trim() || "The Untold Story"}
                    </p>
                    <div className="mt-5 space-y-[9px]">
                      {inkLines.map((w, i) =>
                        w === 0 ? (
                          <div key={i} className="h-3" />
                        ) : (
                          <motion.div
                            key={i}
                            className="h-[2px] origin-left rounded-full bg-[#4a3522]/55"
                            style={{ width: `${w * 100}%` }}
                            initial={false}
                            animate={{ scaleX: loading ? 1 : 0 }}
                            transition={{ duration: 0.7, delay: loading ? 1.1 + i * 0.35 : 0 }}
                          />
                        )
                      )}
                    </div>
                  </div>

                  {/* Ribbon bookmark */}
                  <div
                    className="absolute h-[72px] w-4 bg-gradient-to-b from-[#a8322f] to-[#6e1b1b] shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]"
                    style={{ left: W - 52, top: H - 36 }}
                  />

                  {/* Front cover: hinged on the spine, swings open while writing */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ transformStyle: "preserve-3d", transformOrigin: "0% 50%", z: T / 2 }}
                    initial={false}
                    animate={{ rotateY: loading ? -158 : 0 }}
                    transition={{ duration: reduce ? 0 : 1.4, ease: openEase }}
                  >
                    {/* Outside */}
                    <div
                      className="absolute inset-0 overflow-hidden rounded-r-md rounded-l-sm border"
                      style={{ background: th.front, borderColor: `${foil}b3`, ...oneSided }}
                    >
                      {/* Leather grain */}
                      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#e0b87a_0.65px,transparent_0.8px)] [background-size:4px_4px]" />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/50" />

                      {/* Hinge shadow */}
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/45 to-transparent" />
                      <div className="pointer-events-none absolute inset-y-0 left-5 w-px bg-black/40" />

                      {/* Foil border */}
                      <div className="absolute inset-3 border" style={{ borderColor: `${foil}cc` }} />
                      <div className="absolute inset-[17px] border" style={{ borderColor: `${foil}40` }} />
                      <Corners color={foil} />

                      <div className="relative flex h-full flex-col items-center justify-between px-7 py-9 text-center">
                        <div>
                          <p className="text-[8px] tracking-[0.48em]" style={{ color: foil }}>THE FIRST EDITION</p>
                          <div className="mx-auto mt-4 h-px w-12" style={{ background: `${foil}b3` }} />
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center">
                          <div
                            className="relative mb-6 flex h-[86px] w-[86px] items-center justify-center rounded-full border"
                            style={{ borderColor: `${foil}b3`, boxShadow: `0 0 28px ${foil}26` }}
                          >
                            <div className="absolute inset-2 rounded-full border" style={{ borderColor: `${foil}4d` }} />
                            <motion.span
                              key={form.genre}
                              initial={reduce ? false : { scale: 0.5, opacity: 0, rotate: -40 }}
                              animate={{ scale: 1, opacity: 1, rotate: 0 }}
                              transition={{ type: "spring", stiffness: 160, damping: 12 }}
                              className="font-serif text-5xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
                              style={{ color: foil }}
                            >
                              {selectedGenre.symbol}
                            </motion.span>
                          </div>

                          <p className="mb-4 text-[8px] tracking-[0.4em]" style={{ color: foil }}>
                            {th.tag}
                          </p>

                          <h2 className="line-clamp-3 font-serif text-[30px] leading-[1.15] text-[#f3e5c9] drop-shadow-lg">
                            {form.theme.trim() || "The Untold Story"}
                          </h2>

                          <div className="my-5 flex items-center gap-3">
                            <div className="h-px w-8" style={{ background: `${foil}99` }} />
                            <span className="text-xs" style={{ color: foil }}>✦</span>
                            <div className="h-px w-8" style={{ background: `${foil}99` }} />
                          </div>

                          <p className="font-serif text-sm italic text-[#d7bd94]">{form.mood || "A mysterious journey"}</p>
                        </div>

                        <div className="w-full">
                          <p className="text-[8px] tracking-[0.35em]" style={{ color: foil }}>THE LANGUAGE OF THIS TALE</p>
                          <p className="mt-2 font-serif text-sm text-[#f0dfbd]">{form.language}</p>
                          <div className="mx-auto mt-4 h-px w-10" style={{ background: `${foil}99` }} />
                          <p className="mt-3 text-[8px] tracking-[0.4em]" style={{ color: foil }}>KAHANAI • MMXXVI</p>
                        </div>
                      </div>
                    </div>

                    {/* Inside of the cover (seen once opened) */}
                    <div
                      className="absolute inset-0 overflow-hidden rounded-l-md border"
                      style={{ transform: "rotateY(180deg)", background: th.back, borderColor: `${foil}80`, ...oneSided }}
                    >
                      <div className="absolute inset-3 border" style={{ borderColor: `${foil}4d` }} />
                      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
                        <span className="text-2xl" style={{ color: foil }}>✦</span>
                        <p className="mt-4 font-serif text-sm italic leading-6 text-[#d7bd94]">
                          This book belongs to
                          <span className="mt-2 block border-b border-dashed pb-1 text-base not-italic" style={{ borderColor: `${foil}66`, color: foil }}>
                            the one who dares to imagine
                          </span>
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Ground shadow */}
                <motion.div
                  className="mx-auto mt-10 h-7 w-[230px] bg-[radial-gradient(ellipse,rgba(0,0,0,0.75),transparent_70%)]"
                  style={{ opacity: 0.65 }}
                  {...shadowPulse}
                />
              </div>
            </div>

            <div className="relative z-10 mt-6 text-center">
              <p className="min-h-7 font-serif text-lg italic text-[#d8c29e]">
                {loading ? loadingLines[lineIdx] : "Not just a story. A world of your own."}
              </p>
              <p className="mt-3 text-[8px] tracking-[0.45em] text-stone-600">IMAGINED • WRITTEN • REMEMBERED</p>
            </div>
          </aside>

          {/* RIGHT: Form */}
          <form onSubmit={handleGenerate} className="border border-amber-500/20 bg-[#11100f] shadow-2xl">
            {/* Form header */}
            <div className="flex items-center justify-between gap-4 border-b border-amber-500/15 px-6 py-6 sm:px-9">
              <div>
                <p className="font-serif text-2xl text-amber-100">The Writer's Desk</p>
                <p className="mt-1 text-xs text-stone-500">Your creative journey starts here.</p>
              </div>

              <span
                className="flex items-center gap-2 border px-3 py-2 font-mono text-[9px] tracking-widest"
                style={{ borderColor: `${foil}4d`, color: foil }}
              >
                <span className="text-sm">{selectedGenre.symbol}</span>
                {form.genre.toUpperCase()} / {form.mood.toUpperCase()}
              </span>
            </div>

            <div className="space-y-8 p-6 sm:p-9">
              {/* Genre */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <label className="font-mono text-[10px] tracking-[0.2em] text-amber-200/70">01 — SELECT YOUR GENRE</label>
                  <span className="text-[10px] text-stone-600">The book changes with it</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {genres.map((genre) => {
                    const active = form.genre === genre.name;
                    const gf = genre.theme.foil;

                    return (
                      <button
                        key={genre.name}
                        type="button"
                        onClick={() => setField("genre", genre.name)}
                        aria-pressed={active}
                        className={`group flex items-center gap-3 border p-4 text-left transition-colors duration-300 ${
                          active ? "" : "border-amber-500/15 bg-black/20 hover:border-amber-500/40"
                        }`}
                        style={active ? { borderColor: `${gf}b3`, background: `${gf}17` } : undefined}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center text-xl ${
                            active ? "" : "bg-white/[0.03] text-stone-400"
                          }`}
                          style={active ? { background: `${gf}26`, color: gf } : undefined}
                        >
                          {genre.symbol}
                        </span>

                        <span className="min-w-0">
                          <span className="block font-serif text-base text-stone-200">{genre.name}</span>
                          <span className="mt-1 block text-[9px] text-stone-500">{genre.detail}</span>
                        </span>

                        {active && (
                          <span className="ml-auto self-start text-xs" style={{ color: gf }}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <label htmlFor="theme" className="font-mono text-[10px] tracking-[0.2em] text-amber-200/70">
                    02 — YOUR STORY IDEA
                  </label>
                  <span className="text-[10px] text-stone-600">{form.theme.length}/500</span>
                </div>

                <textarea
                  id="theme"
                  name="theme"
                  rows={4}
                  maxLength={500}
                  value={form.theme}
                  onChange={handleChange}
                  placeholder="In a kingdom where memories are traded like gold..."
                  required
                  className="textarea textarea-bordered min-h-32 w-full resize-y rounded-none border-amber-500/20 bg-black/30 p-4 text-sm leading-7 text-[#eee8dc] placeholder:text-stone-600 focus:border-amber-400 focus:outline-none"
                />

                {/* Idea sparks */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={surprise}
                    className="btn btn-sm rounded-none border-amber-400/40 bg-amber-500/10 font-normal text-amber-200 hover:bg-amber-500/20"
                  >
                    ✦ Surprise me
                  </button>
                  {(ideas[form.genre] || []).map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setField("theme", idea)}
                      title={idea}
                      className="max-w-[210px] truncate border border-white/10 px-3 py-1.5 text-left text-[11px] text-stone-500 transition-colors hover:border-amber-400/40 hover:text-amber-200"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              {/* Characters */}
              <div>
                <label htmlFor="characters" className="mb-4 block font-mono text-[10px] tracking-[0.2em] text-amber-200/70">
                  03 — CHARACTERS
                  <span className="ml-2 normal-case tracking-normal text-stone-600">OPTIONAL</span>
                </label>

                <input
                  id="characters"
                  name="characters"
                  type="text"
                  maxLength={500}
                  value={form.characters}
                  onChange={handleChange}
                  placeholder="A lonely prince, an immortal traveller..."
                  className="input input-bordered h-13 w-full rounded-none border-amber-500/20 bg-black/30 px-4 text-sm text-[#eee8dc] placeholder:text-stone-600 focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Language */}
              <div>
                <p className="mb-4 font-mono text-[10px] tracking-[0.2em] text-amber-200/70">04 — LANGUAGE</p>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Language">
                  {languages.map((lang) => {
                    const active = form.language === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setField("language", lang)}
                        className={`border px-3 py-3 font-serif text-sm transition-colors duration-300 ${
                          active
                            ? "border-amber-400/70 bg-amber-500/10 text-amber-100"
                            : "border-amber-500/15 bg-black/20 text-stone-400 hover:border-amber-500/40"
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mood */}
              <div>
                <p className="mb-4 font-mono text-[10px] tracking-[0.2em] text-amber-200/70">05 — ATMOSPHERE</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Atmosphere">
                  {moods.map((mood) => {
                    const active = form.mood === mood;
                    return (
                      <button
                        key={mood}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setField("mood", mood)}
                        className={`rounded-full border px-4 py-2 text-xs transition-colors duration-300 ${
                          active
                            ? "border-amber-400/70 bg-amber-500/15 text-amber-100"
                            : "border-white/10 text-stone-500 hover:border-amber-500/40 hover:text-stone-300"
                        }`}
                      >
                        {mood}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div role="alert" className="alert rounded-none border border-red-500/30 bg-red-950/30 text-sm text-red-300">
                  <span>⚠</span>
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="border-t border-amber-500/15 pt-7">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn h-16 w-full rounded-none border border-amber-400/50 bg-gradient-to-r from-amber-600/20 via-amber-500/10 to-orange-600/20 font-serif text-base font-normal tracking-wide text-amber-100 transition-colors duration-300 hover:border-amber-300 hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      Writing your tale...
                    </>
                  ) : (
                    <>
                      <span className="text-xl">✧</span>
                      Bring My Story to Life
                      <span className="text-xl">↗</span>
                    </>
                  )}
                </button>

                <p className="mt-4 text-center font-mono text-[9px] tracking-[0.2em] text-stone-600">
                  YOUR IMAGINATION · OUR STORY ENGINE
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* Bottom signature */}
        <div className="mt-12 flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-amber-500/20" />
          <p className="font-serif text-sm italic text-stone-600">Every legend deserves a first page.</p>
          <span className="h-px w-10 bg-amber-500/20" />
        </div>
      </div>
    </section>
  );
}

export default StoryCreator;