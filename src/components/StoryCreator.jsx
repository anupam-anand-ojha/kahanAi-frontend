import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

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
  genre: "Adventure",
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

const oneSided = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };

const particles = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 94,
  top: (i * 53 + 7) % 90,
  size: 10 + ((i * 7) % 12),
  dur: 6 + ((i * 3) % 7),
  delay: (i * 0.6) % 5,
}));

const inkLines = [0.9, 1, 0.82, 1, 0.94, 0.6, 0, 1, 0.88, 1, 0.7];

function useStageScale() {
  const ref = useRef(null);
  const [width, setWidth] = useState(340);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setWidth(el.clientWidth || 340);
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isNarrow = width < 520;
  const idleScale = isNarrow ? Math.min(1, width / 310) : 1;
  const openScale = Math.min(idleScale, width / 500);

  return { ref, width, isNarrow, idleScale, openScale };
}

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
  const [showMore, setShowMore] = useState(false);

  const bookPanelRef = useRef(null);
  const errorRef = useRef(null);
  const { ref: stageRef, isNarrow, idleScale, openScale } = useStageScale();

  useEffect(() => {
    if (!loading) {
      setLineIdx(0);
      return;
    }
    const t = setInterval(() => setLineIdx((i) => (i + 1) % loadingLines.length), 2200);
    return () => clearInterval(t);
  }, [loading]);

  // On phones the error sits far below the book, so bring it into view
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  }, [error, reduce]);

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

    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      bookPanelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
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

  // Fewer floating glyphs on phones (smoother scrolling, less battery)
  const visibleParticles = isNarrow ? particles.slice(0, 8) : particles;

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

  // The stage height follows the idle scale so there is no dead space on phones
  const stageHeight = Math.round(430 * idleScale) + 12;

  return (
    <section
      id="create"
      className="relative overflow-x-clip bg-[#09090b] pb-[calc(3.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-14 text-[#eee8dc] sm:px-8 sm:py-24 lg:px-12 lg:py-32"
    >
      {/* Background */}
      <div className="pointer-events-none absolute -left-48 top-20 h-[500px] w-[500px] bg-[radial-gradient(circle,rgba(180,83,9,0.12),transparent_70%)]" />
      <div className="pointer-events-none absolute -right-48 bottom-0 h-[500px] w-[500px] bg-[radial-gradient(circle,rgba(154,52,18,0.09),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-9 text-center max-sm:hidden sm:mb-16">
          <div className="mb-5 flex items-center justify-center gap-3 sm:mb-6 sm:gap-4">
            <span className="h-px w-6 bg-amber-500/40 sm:w-10" />
            <span className="font-mono text-[9px] tracking-[0.3em] text-amber-400 sm:tracking-[0.4em]">
              THE ART OF STORYTELLING
            </span>
            <span className="h-px w-6 bg-amber-500/40 sm:w-10" />
          </div>

          <h2 className="font-serif text-[2rem] font-normal leading-[1.15] sm:text-6xl sm:leading-tight">
            Open a book.
            <span className="block italic text-amber-400">Create a universe.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl px-1 text-sm leading-6 text-stone-500 sm:mt-6 sm:leading-7">
            Every world begins with an idea. Choose your setting, shape its characters, and watch the book
            change with every choice you make.
          </p>
        </div>

        {/* Main studio */}
        <div className="grid grid-cols-1 items-stretch gap-5 max-sm:gap-0 sm:gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          {/* LEFT: Living book */}
          <aside
            ref={bookPanelRef}
            className="relative flex min-w-0 scroll-mt-4 flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#9b7545]/20 bg-[#0d0b0a] px-3 py-8 max-sm:rounded-b-none max-sm:pb-14 sm:px-5 sm:py-12 lg:min-h-[680px]"
          >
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
                {visibleParticles.map((p, i) => (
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

            <div className="relative z-10 mb-3 text-center sm:mb-10">
              <p className="text-[9px] font-semibold tracking-[0.4em] sm:tracking-[0.55em]" style={{ color: foil }}>
                KAHANAI PUBLISHING HOUSE
              </p>
              <h3 className="mt-3 font-serif text-2xl text-[#ead8b8] sm:mt-4 sm:text-3xl">The Art of Imagination</h3>
              <p className="mt-2 text-[10px] tracking-widest text-stone-500 sm:text-[11px]">YOUR STORY • YOUR UNIVERSE</p>
            </div>

            {/* 3D scene */}
            <div
              ref={stageRef}
              className="relative z-10 flex w-full items-center justify-center [perspective:1400px]"
              style={{ height: stageHeight }}
            >
              {/* Scale follows the phone width; it shrinks a bit more when the book opens */}
              <motion.div
                className="origin-center"
                initial={false}
                animate={{ scale: loading ? openScale : idleScale }}
                transition={{ duration: reduce ? 0 : 1.4, ease: openEase }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* 3D book */}
                <motion.div
                  className="relative"
                  style={{
                    width: W,
                    height: H,
                    transformStyle: "preserve-3d",
                    rotateX: 8,
                    rotateY: -24,
                    willChange: "transform",
                  }}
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

                  {/* Front cover */}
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
                  className="mx-auto mt-8 h-7 w-[230px] bg-[radial-gradient(ellipse,rgba(0,0,0,0.75),transparent_70%)] sm:mt-10"
                  style={{ opacity: 0.65 }}
                  {...shadowPulse}
                />
              </motion.div>
            </div>

            <div className="relative z-10 mt-4 px-2 text-center sm:mt-6">
              <p className="min-h-6 font-serif text-base italic text-[#d8c29e] sm:min-h-7 sm:text-lg">
                {loading ? loadingLines[lineIdx] : "Not just a story. A world of your own."}
              </p>
              <p className="mt-3 text-[8px] tracking-[0.3em] text-stone-600 sm:tracking-[0.45em]">
                IMAGINED • WRITTEN • REMEMBERED
              </p>
            </div>
          </aside>

          {/* RIGHT: Form */}
          <form onSubmit={handleGenerate} className="relative z-10 min-w-0 border border-amber-500/20 bg-[#11100f] shadow-2xl max-sm:-mt-6 max-sm:rounded-t-3xl">
            <div className="mx-auto mt-3 h-1 w-9 rounded-full bg-white/20 sm:hidden" />

            {/* Form header */}
            <div className="flex flex-col items-start gap-3 max-sm:hidden border-b border-amber-500/15 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-9 sm:py-6">
              <div>
                <p className="font-serif text-xl text-amber-100 sm:text-2xl">The Writer's Desk</p>
                <p className="mt-1 text-xs text-stone-500">Your creative journey starts here.</p>
              </div>

              <span
                className="flex max-w-full items-center gap-2 border px-3 py-2 font-mono text-[9px] tracking-widest"
                style={{ borderColor: `${foil}4d`, color: foil }}
              >
                <span className="text-sm">{selectedGenre.symbol}</span>
                <span className="truncate">
                  {form.genre.toUpperCase()} / {form.mood.toUpperCase()}
                </span>
              </span>
            </div>

            <div className="space-y-7 p-4 sm:space-y-8 sm:p-9">
              {/* Genre */}
              <div>
                <div className="mb-3 flex items-center justify-between sm:mb-4">
                  <label className="font-mono text-[10px] tracking-[0.2em] text-amber-200/70">01 — SELECT YOUR GENRE</label>
                  <span className="hidden text-[10px] text-stone-600 sm:inline">The book changes with it</span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3">
                  {genres.map((genre) => {
                    const active = form.genre === genre.name;
                    const gf = genre.theme.foil;

                    return (
                      <button
                        key={genre.name}
                        type="button"
                        onClick={() => setField("genre", genre.name)}
                        aria-pressed={active}
                        className={`group relative flex min-h-[64px] items-center gap-2.5 border p-3 text-left transition-colors duration-300 active:scale-[0.98] max-sm:flex-col max-sm:justify-center max-sm:gap-1.5 max-sm:px-1 max-sm:py-2.5 max-sm:text-center sm:gap-3 sm:p-4 ${
                          active ? "" : "border-amber-500/15 bg-black/20 hover:border-amber-500/40"
                        }`}
                        style={active ? { borderColor: `${gf}b3`, background: `${gf}17` } : undefined}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center text-lg sm:h-10 sm:w-10 sm:text-xl ${
                            active ? "" : "bg-white/[0.03] text-stone-400"
                          }`}
                          style={active ? { background: `${gf}26`, color: gf } : undefined}
                        >
                          {genre.symbol}
                        </span>

                        <span className="min-w-0">
                          <span className="block font-serif text-xs text-stone-200 sm:text-base">{genre.name}</span>
                          <span className="mt-0.5 hidden text-[10px] leading-snug text-stone-500 sm:mt-1 sm:block sm:text-[9px]">
                            {genre.detail}
                          </span>
                        </span>

                        {active && (
                          <span className="absolute right-2 top-1.5 text-[11px]" style={{ color: gf }}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme */}
              <div>
                <div className="mb-3 flex items-center justify-between sm:mb-4">
                  <label htmlFor="theme" className="font-mono text-[10px] tracking-[0.2em] text-amber-200/70">
                    02 — YOUR STORY IDEA
                  </label>
                  <span className="text-[10px] text-stone-600">{form.theme.length}/500</span>
                </div>

                {/* text-base (16px) on phones: stops iOS Safari from zooming in on focus */}
                <textarea
                  id="theme"
                  name="theme"
                  rows={3}
                  maxLength={500}
                  value={form.theme}
                  onChange={handleChange}
                  placeholder="In a kingdom where memories are traded like gold..."
                  required
                  enterKeyHint="done"
                  className="textarea textarea-bordered min-h-24 w-full resize-y sm:min-h-32 rounded-none border-amber-500/20 bg-black/30 p-3.5 text-base leading-7 text-[#eee8dc] placeholder:text-stone-600 focus:border-amber-400 focus:outline-none sm:p-4 sm:text-sm"
                />

                {/* Idea sparks: swipeable row on phones, wrapped row on larger screens */}
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={surprise}
                    className="btn btn-sm h-11 w-full rounded-none border-amber-400/40 bg-amber-500/10 font-normal text-amber-200 hover:bg-amber-500/20 sm:h-8 sm:w-auto"
                  >
                    ✦ Surprise me
                  </button>

                  <div className="-mx-4 flex min-w-0 max-w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:contents">
                    {(ideas[form.genre] || []).map((idea) => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => setField("theme", idea)}
                        title={idea}
                        className="max-w-[230px] shrink-0 truncate border border-white/10 px-3 py-2.5 text-left text-xs text-stone-500 transition-colors hover:border-amber-400/40 hover:text-amber-200 active:border-amber-400/40 sm:max-w-[210px] sm:shrink sm:py-1.5 sm:text-[11px]"
                      >
                        {idea}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mood */}
              <div>
                <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-amber-200/70 sm:mb-4">03 — ATMOSPHERE</p>
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="radiogroup" aria-label="Atmosphere">
                  {moods.map((mood) => {
                    const active = form.mood === mood;
                    return (
                      <button
                        key={mood}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setField("mood", mood)}
                        className={`min-h-[40px] shrink-0 rounded-full border px-4 py-2 text-[13px] transition-colors duration-300 active:scale-[0.97] sm:min-h-0 sm:text-xs ${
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

              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                aria-expanded={showMore}
                className="flex min-h-[46px] w-full items-center justify-between border border-amber-500/15 bg-black/20 px-4 font-serif text-sm text-stone-400 transition-colors active:border-amber-500/40 sm:hidden"
              >
                <span>Characters &amp; language</span>
                <span className="text-lg text-amber-400">{showMore ? "−" : "+"}</span>
              </button>

              <div className={`space-y-7 sm:space-y-8 ${showMore ? "" : "hidden sm:block"}`}>
              {/* Characters */}
              <div>
                <label htmlFor="characters" className="mb-3 block font-mono text-[10px] tracking-[0.2em] text-amber-200/70 sm:mb-4">
                  04 — CHARACTERS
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
                  autoComplete="off"
                  autoCapitalize="sentences"
                  enterKeyHint="done"
                  className="input input-bordered h-12 w-full rounded-none border-amber-500/20 bg-black/30 px-4 text-base text-[#eee8dc] placeholder:text-stone-600 focus:border-amber-400 focus:outline-none sm:h-13 sm:text-sm"
                />
              </div>

              {/* Language */}
              <div>
                <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-amber-200/70 sm:mb-4">05 — LANGUAGE</p>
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
                        className={`min-h-[46px] border px-2 py-3 font-serif text-sm transition-colors duration-300 active:scale-[0.98] sm:px-3 ${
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
              </div>

              {/* Error */}
              {error && (
                <div
                  ref={errorRef}
                  role="alert"
                  className="alert scroll-mt-24 rounded-none border border-red-500/30 bg-red-950/30 text-sm text-red-300"
                >
                  <span>⚠</span>
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="sticky bottom-0 z-20 -mx-4 -mb-4 bg-gradient-to-t from-[#11100f] from-70% to-transparent px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-6 sm:static sm:m-0 sm:border-t sm:border-amber-500/15 sm:bg-none sm:p-0 sm:pt-7">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn h-14 w-full rounded-none border border-amber-400/50 bg-gradient-to-r from-amber-600/20 via-amber-500/10 to-orange-600/20 font-serif text-[15px] font-normal tracking-wide text-amber-100 transition-colors duration-300 hover:border-amber-300 hover:bg-amber-500/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:h-16 sm:text-base"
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
                      <span className="text-xl">→</span>
                    </>
                  )}
                </button>

                <p className="mt-4 hidden text-center font-mono text-[9px] tracking-[0.2em] text-stone-600 sm:block">
                  YOUR IMAGINATION · OUR STORY ENGINE
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* Bottom signature */}
        <div className="mt-10 flex items-center justify-center gap-3 sm:mt-12 sm:gap-4">
          <span className="h-px w-6 bg-amber-500/20 sm:w-10" />
          <p className="text-center font-serif text-sm italic text-stone-600">Every legend deserves a first page.</p>
          <span className="h-px w-6 bg-amber-500/20 sm:w-10" />
        </div>
      </div>
    </section>
  );
}

export default StoryCreator;