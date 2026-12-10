import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.config({ ignoreMobileResize: true });

const PAGE_W = 320;

const genres = [
  { name: "Fantasy", symbol: "✧" },
  { name: "Horror", symbol: "☾" },
  { name: "Sci-Fi", symbol: "⌘" },
  { name: "Adventure", symbol: "⚔" },
];

const paperTexture =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function useFitPage() {
  const colRef = useRef(null);
  const pageRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [pageH, setPageH] = useState(560);

  useEffect(() => {
    const col = colRef.current;
    const page = pageRef.current;
    if (!col || !page) return undefined;

    const update = () => {
      setScale(Math.max(0.3, col.clientWidth / PAGE_W));
      setPageH(page.offsetHeight);
    };
    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(col);
    ro.observe(page);
    return () => ro.disconnect();
  }, []);

  return { colRef, pageRef, scale, height: Math.round(pageH * scale) };
}

function About() {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const { colRef, pageRef, scale, height } = useFitPage();

  useLayoutEffect(() => {
    if (reduce) return undefined;

    const phone = window.matchMedia("(max-width: 767px)").matches;

    const ctx = gsap.context(() => {
      // Left content reveal
      gsap.from("[data-about-label]", {
        y: 25,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
      });

      gsap.from("[data-about-content]", {
        y: phone ? 30 : 45,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      });

      // Storybook entrance
      gsap.from("[data-about-book-entrance]", {
        opacity: 0,
        x: phone ? 30 : 90,
        rotateY: phone ? -10 : -18,
        rotateX: 8,
        scale: 0.9,
        duration: 1.3,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-about-book-entrance]", start: "top 90%", once: true },
      });

      // Decorative glow
      gsap.from("[data-about-glow]", {
        opacity: 0,
        scale: 0.6,
        duration: 1.5,
        stagger: 0.3,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 85%", once: true },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative scroll-mt-16 overflow-hidden bg-[#09090d] pb-[calc(3.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-14 text-[#eee8dc] sm:pt-20 md:px-10 md:py-28"
    >
      {/* Background glow */}
      <div
        data-about-glow
        className="pointer-events-none absolute -left-40 top-20 h-72 w-72 rounded-full bg-amber-600/[0.07] blur-[90px] md:h-96 md:w-96 md:blur-[100px]"
      />
      <div
        data-about-glow
        className="pointer-events-none absolute -right-40 bottom-0 h-72 w-72 rounded-full bg-orange-700/[0.06] blur-[90px] md:h-96 md:w-96 md:blur-[100px]"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center gap-3 sm:gap-8 lg:gap-16">
          {/* About content */}
          <div className="min-w-0">
            <div data-about-label className="mb-3 flex items-center gap-2 sm:mb-7 sm:gap-3">
              <span className="h-px w-4 shrink-0 bg-amber-500 sm:w-9" />
              <span className="text-[8px] font-semibold leading-tight tracking-[0.16em] text-amber-400 sm:text-xs sm:tracking-[0.3em]">
                THE MIND BEHIND THE MAGIC
              </span>
            </div>

            <h2
              data-about-content
              className="text-[1.55rem] font-bold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl lg:text-7xl lg:leading-[1.12]"
            >
              Stories are
              <span className="mt-1 block font-serif font-normal italic text-amber-400 sm:mt-2">
                more than words.
              </span>
            </h2>

            <div data-about-content className="my-3 flex items-center gap-2 sm:my-8 sm:gap-3">
              <span className="h-px w-5 bg-amber-500/40 sm:w-12" />
              <span className="text-xs text-amber-400 sm:text-sm">✦</span>
              <span className="h-px w-5 bg-amber-500/40 sm:w-12" />
            </div>

            <p
              data-about-content
              className="max-w-xl text-xs leading-5 text-[#c5b9a5]/75 sm:text-base sm:leading-8"
            >
              KahanAI is an AI-powered storytelling experience built for curious
              minds and limitless imagination. It gives you the freedom to
              explore different worlds, shape unforgettable characters, and
              bring your own ideas to life.
            </p>

            <p
              data-about-content
              className="mt-2.5 max-w-xl text-xs leading-5 text-[#c5b9a5]/75 sm:mt-5 sm:text-base sm:leading-8"
            >
              From ancient kingdoms filled with magic to distant futures beyond
              the stars, every story begins with you. Choose your universe,
              imagine the impossible, and let your next adventure unfold.
            </p>

            <ul data-about-content className="mt-4 flex flex-wrap gap-1.5 sm:mt-7 sm:gap-2">
              {genres.map((genre) => (
                <li
                  key={genre.name}
                  className="flex items-center gap-1 border border-amber-500/20 bg-amber-500/[0.04] px-2 py-1 font-serif text-[10px] text-amber-200/80 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[13px]"
                >
                  <span className="text-amber-400">{genre.symbol}</span>
                  {genre.name}
                </li>
              ))}
            </ul>

            <div data-about-content className="mt-5 sm:mt-10">
              <a
                href="#create"
                className="group flex min-h-[44px] w-full items-center justify-center gap-2 border border-amber-500/40 bg-amber-500/10 px-3 py-3 font-serif text-[13px] text-amber-300 transition-all duration-300 active:scale-[0.98] active:bg-amber-500/20 sm:inline-flex sm:w-auto sm:gap-4 sm:px-7 sm:py-4 sm:text-lg md:hover:-translate-y-1 md:hover:border-amber-400 md:hover:bg-amber-500/15 md:hover:shadow-[0_0_30px_rgba(245,158,11,0.12)]"
              >
                Create Your Story
                <span className="transition-transform duration-300 md:group-hover:-translate-y-1 md:group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Ancient Storybook Page */}
          <div ref={colRef} className="relative mx-auto w-full min-w-0 max-w-[24rem]">
            <div style={{ height }}>
              <div
                ref={pageRef}
                style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: "top left" }}
              >
                {/* Framer Motion floating wrapper to float the page on x and y axis */}
                <motion.div
                  animate={reduce ? undefined : { y: [0, -14, 0], x: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ willChange: "transform" }}
                >
                  {/* GSAP entrance wrapper */}
                  <div
                    data-about-book-entrance
                    className="relative"
                    style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
                  >
                    {/* Pages behind */}
                    <div className="absolute inset-3 translate-x-2 translate-y-2 rotate-2 border border-[#a58b63]/20 bg-[#c9b895]" />
                    <div className="absolute inset-3 -translate-x-1 translate-y-1 -rotate-1 border border-[#a58b63]/20 bg-[#d8c9a8]" />

                    {/* Actual page */}
                    <div className="relative rotate-[-0.5deg] border border-[#b9a27b] bg-[#e8dcc0] shadow-[10px_14px_34px_rgba(0,0,0,0.45)]">
                      {/* Paper texture */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-[0.13]"
                        style={{ backgroundImage: paperTexture }}
                      />

                      <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/15 to-transparent" />

                      <div className="pointer-events-none absolute -top-1 right-6 z-10 h-12 w-3.5 bg-gradient-to-b from-[#a8322f] to-[#6e1b1b] shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]" />

                      {/* Page content */}
                      <div className="relative px-5 py-5">
                        {/* Top metadata */}
                        <div className="flex items-center justify-between gap-3 border-b border-[#8c7049]/40 pb-2">
                          <span className="truncate font-serif text-[9px] font-bold tracking-[0.2em] text-[#80633d]">
                            THE CHRONICLES OF KAHANAI
                          </span>
                          <span className="mr-5 shrink-0 font-serif text-[11px] italic text-[#80633d]">
                            Vol. I
                          </span>
                        </div>

                        {/* Chapter heading */}
                        <div className="mb-4 mt-5 text-center">
                          <span className="font-serif text-[9px] italic tracking-[0.2em] text-[#967343]">
                            ✦ &nbsp; A TALE OF IMAGINATION &nbsp; ✦
                          </span>

                          <h3 className="mt-2 font-serif text-2xl leading-tight text-[#382b1e]">
                            The Art of
                            <span className="block italic text-[#956e39]">Storytelling</span>
                          </h3>

                          <div className="mx-auto mt-3 flex w-28 items-center gap-2">
                            <span className="h-px flex-1 bg-[#9b794d]/50" />
                            <span className="font-serif text-base text-[#9b794d]">❧</span>
                            <span className="h-px flex-1 bg-[#9b794d]/50" />
                          </div>
                        </div>

                        {/* Written paragraphs */}
                        <div className="font-serif text-xs leading-[1.7] text-[#493a29]/90">
                          <p className="first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:text-4xl first-letter:leading-[0.8] first-letter:text-[#956e39]">
                            Every great story begins with a thought... a small spark
                            hidden somewhere in the depths of imagination. A world
                            waiting to be discovered, characters waiting to be born,
                            and adventures waiting to unfold.
                          </p>

                          <p className="mt-3">
                            Within these pages, there are no boundaries. You may
                            wander through forgotten kingdoms, uncover ancient
                            mysteries, explore distant galaxies, or create a world
                            that has never existed before.
                          </p>

                          <p className="mt-3">
                            And the most beautiful part? You are not merely reading
                            the story. You are the one who writes it. Every choice,
                            every idea, every little detail becomes a part of your
                            own universe.
                          </p>
                        </div>

                        {/* Quote */}
                        <div className="my-4 border-y border-[#9b794d]/40 py-3 text-center">
                          <p className="font-serif text-base italic leading-relaxed text-[#956e39]">
                            “Every mind holds a thousand worlds.”
                          </p>
                        </div>

                        {/* Bottom writing */}
                        <div className="flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-serif text-[11px] italic text-[#80633d]">
                              And so, the story begins...
                            </p>
                            <p className="mt-1 font-serif text-[8px] uppercase tracking-[0.2em] text-[#9b794d]/70">
                              The End Is Yours To Write
                            </p>
                          </div>

                          <span className="shrink-0 font-serif text-[11px] italic text-[#80633d]">
                            — 001 —
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;