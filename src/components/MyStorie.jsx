
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const stories = [
  {
    id: "01",
    title: "The Kingdom of Ash",
    zone: "Fantasy",
    symbol: "✧",
    description:
      "A fallen kingdom, a forgotten prophecy, and a power buried beneath the ashes.",
  },
  {
    id: "02",
    title: "The Last Knock",
    zone: "Horror",
    symbol: "☾",
    description:
      "Every night at 3 AM, someone knocks. The problem is, nobody lives upstairs.",
  },
  {
    id: "03",
    title: "Echoes of Tomorrow",
    zone: "Sci-Fi",
    symbol: "⌘",
    description:
      "A message arrives from the future, carrying a warning no one can explain.",
  },
];

// Matches the gap-4 (16px) between cards in the mobile swipe row
const CARD_GAP = 16;

function MyStorie() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const cardStep = () => {
    const el = trackRef.current;
    return el?.firstElementChild ? el.firstElementChild.offsetWidth + CARD_GAP : 1;
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.min(stories.length - 1, Math.round(el.scrollLeft / cardStep()));
    setActive((prev) => (prev === i ? prev : i));
  };

  const goToCard = (i) => {
    trackRef.current?.scrollTo({ left: i * cardStep(), behavior: "smooth" });
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Section heading
      gsap.from("[data-library-heading]", {
        y: 45,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-library-heading]",
          start: "top 85%",
          once: true,
        },
      });

      // New story button
      gsap.from("[data-library-button]", {
        x: 35,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-library-button]",
          start: "top 90%",
          once: true,
        },
      });

      // Archive notice
      gsap.from("[data-archive-notice]", {
        y: 45,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-archive-notice]",
          start: "top 90%",
          once: true,
        },
      });

      // Bottom quote
      gsap.from("[data-library-footer]", {
        y: 35,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-library-footer]",
          start: "top 90%",
          once: true,
        },
      });

      // Ambient glow
      gsap.from("[data-library-glow]", {
        opacity: 0,
        scale: 0.6,
        duration: 1.5,
        stagger: 0.3,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="library"
      className="relative overflow-hidden border-y border-white/10 bg-[#09090d] px-5 py-16 text-[#eee8dc] md:px-10 md:py-24"
    >
      {/* Background Glow */}
      <div
        data-library-glow
        className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-amber-600/10 blur-[130px]"
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end md:mb-14">
          <div>
            <div
              data-library-heading
              className="badge badge-outline mb-6 border-amber-400/40 px-4 py-4 tracking-[0.3em] text-amber-300"
            >
              YOUR PERSONAL ARCHIVE
            </div>

            <h2
              data-library-heading
              className="font-serif text-4xl font-bold tracking-tight md:text-6xl"
            >
              The story
              <span className="block font-normal italic text-amber-400">
                vault.
              </span>
            </h2>

            <p
              data-library-heading
              className="mt-5 max-w-lg text-sm leading-8 text-[#eee8dc]/50 md:text-base"
            >
              Every world you imagine leaves a trace. Discover your creations
              and revisit the stories that deserve to be remembered.
            </p>
          </div>

          <a
            data-library-button
            href="#create"
            className="btn h-12 w-full border-amber-400 bg-amber-400 px-6 text-black hover:border-amber-300 hover:bg-amber-300 sm:w-auto"
          >
            <span>✦</span>
            New Story
            <span>↗</span>
          </a>
        </div>

        {/* Story Cards: swipe row on mobile, grid from md up */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          data-story-grid
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
        >
          {stories.map((story) => (
            <article
              key={story.id}
              data-story-card
              className="card group w-[78%] shrink-0 snap-center overflow-hidden border border-white/10 bg-[#111016] transition-all duration-500 md:w-auto md:shrink md:hover:-translate-y-2 md:hover:border-amber-400/40 md:hover:shadow-[0_20px_60px_rgba(180,120,35,0.08)]"
              style={{ transformPerspective: "1000px" }}
            >
              <div className="card-body gap-3 p-4 md:gap-5 md:p-7">
                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-amber-400/60 md:text-xs">
                    ARCHIVE / {story.id}
                  </span>

                  <span className="badge badge-outline border-amber-400/30 text-amber-300">
                    {story.zone}
                  </span>
                </div>

                {/* Ancient Pages Bundle */}
                <div
                  data-story-pages
                  className="group/pages relative flex h-[170px] items-center justify-center overflow-hidden rounded-box border border-amber-200/10 bg-[radial-gradient(ellipse_at_center,_#38271f_0%,_#171218_55%,_#09090d_100%)] md:h-60"
                >
                  {/* Ambient Glow */}
                  <div className="absolute h-32 w-32 rounded-full bg-amber-500/10 blur-[50px] transition-all duration-700 group-hover/pages:bg-amber-400/20 md:h-44 md:w-44 md:blur-[70px]" />

                  {/* Back Page */}
                  <div className="absolute h-[120px] w-[92px] translate-x-6 translate-y-0.5 rotate-[13deg] border border-[#a98a60]/50 bg-[#b69b74] shadow-xl transition-all duration-700 md:h-44 md:w-36 md:translate-x-7 md:translate-y-1 md:group-hover/pages:translate-x-12 md:group-hover/pages:rotate-[18deg]">
                    <div className="absolute inset-2 border border-[#60472e]/20" />
                    <div className="space-y-2 p-3 opacity-40 md:space-y-3 md:p-5">
                      <div className="mx-auto h-px w-10 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-5/6 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-4/5 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                    </div>
                  </div>

                  {/* Second Page */}
                  <div className="absolute h-[130px] w-[92px] -translate-x-6 rotate-[-12deg] border border-[#d2b58a]/50 bg-[#d0b58d] shadow-2xl transition-all duration-700 md:h-48 md:w-36 md:-translate-x-7 md:group-hover/pages:-translate-x-12 md:group-hover/pages:rotate-[-17deg]">
                    <div className="absolute inset-2 border border-[#755a3c]/25" />
                    <div className="space-y-2 p-3 opacity-35 md:space-y-3 md:p-5">
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-4/5 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-5/6 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-3/4 bg-[#493522]" />
                    </div>
                  </div>

                  {/* Main Ancient Parchment */}
                  <div className="relative flex h-[140px] w-[106px] -rotate-2 flex-col items-center overflow-hidden border border-[#e0c69a]/70 bg-gradient-to-br from-[#ead8b5] via-[#d7bd91] to-[#b99b6d] px-3 py-3 shadow-[0_14px_30px_rgba(0,0,0,0.55)] transition-all duration-700 md:h-52 md:w-40 md:px-5 md:py-5 md:shadow-[0_20px_45px_rgba(0,0,0,0.55)] md:group-hover/pages:-translate-y-3 md:group-hover/pages:rotate-0">
                    {/* Paper Border */}
                    <div className="absolute inset-1.5 border border-[#795d3b]/35 md:inset-2" />
                    <div className="absolute inset-2.5 border border-[#795d3b]/15 md:inset-3" />

                    {/* Paper Details */}
                    <span className="font-mono text-[5px] tracking-[0.3em] text-[#755a3c]/70 md:text-[7px] md:tracking-[0.35em]">
                      THE LOST CHRONICLES
                    </span>

                    <div className="my-1.5 h-px w-8 bg-[#795d3b]/50 md:my-3 md:w-12" />

                    <span className="font-serif text-3xl leading-none text-[#493522] md:text-4xl">
                      {story.symbol}
                    </span>

                    <h3 className="mt-1.5 text-center font-serif text-[10px] font-bold leading-3 text-[#493522] md:mt-2 md:text-sm md:leading-normal">
                      {story.title}
                    </h3>

                    <span className="mt-1 font-mono text-[5px] tracking-[0.2em] text-[#755a3c]/70 md:mt-2 md:text-[7px] md:tracking-[0.25em]">
                      CHAPTER {story.id}
                    </span>

                    {/* Written Lines */}
                    <div className="mt-2 w-full space-y-1 opacity-35 md:mt-3 md:space-y-1.5">
                      <div className="h-px w-full bg-[#493522]" />
                      <div className="h-px w-5/6 bg-[#493522]" />
                      <div className="h-px w-full bg-[#493522]" />
                    </div>

                    {/* Folded Corner */}
                    <div className="absolute right-0 top-0 h-4 w-4 border-b border-l border-[#795d3b]/30 bg-[#b99b6d] shadow-[-2px_2px_5px_rgba(0,0,0,0.15)] md:h-6 md:w-6" />
                  </div>

                  {/* Bottom Caption */}
                  <span className="absolute bottom-2 hidden font-mono text-[8px] tracking-[0.35em] text-amber-100/35 md:block">
                    FRAGMENTS OF ANOTHER WORLD
                  </span>
                </div>

                {/* Story Information */}
                <div>
                  <h3 className="font-serif text-xl font-bold leading-snug text-[#eee8dc] transition-colors group-hover:text-amber-300 md:text-2xl">
                    {story.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#eee8dc]/50 md:mt-3 md:min-h-20 md:text-sm md:leading-7">
                    {story.description}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="card-actions mt-auto items-center justify-between border-t border-white/10 pt-3 md:pt-5">
                  <span className="font-mono text-[9px] tracking-[0.2em] text-amber-400/50 md:text-[10px]">
                    STORY CONCEPT
                  </span>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-amber-400 hover:bg-amber-400/10"
                    onClick={() =>
                      document.getElementById("create")?.scrollIntoView({
                        behavior: "smooth",
                      })
                    }
                  >
                    Create Similar <span>↗</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Swipe position dots (mobile only) */}
        <div className="mt-3 flex justify-center gap-1 md:hidden">
          {stories.map((story, i) => (
            <button
              key={story.id}
              type="button"
              onClick={() => goToCard(i)}
              aria-label={`Go to story ${i + 1}`}
              aria-current={active === i}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active === i ? "w-5 bg-amber-400" : "w-1.5 bg-white/25"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Archive Notice  */}
        <div
          data-archive-notice
          className="alert mt-8 border border-amber-400/15 bg-[#111016] text-[#eee8dc] md:mt-10"
        >
          <span className="text-2xl text-amber-400">✦</span>

          <div>
            <h3 className="font-serif text-lg font-bold">
              Your archive begins here.
            </h3>

            <p className="mt-1 text-sm leading-6 text-[#eee8dc]/50">
              These are sample story concepts. Connect your backend to display
              and manage your actual AI-generated stories.
            </p>
          </div>
        </div>

        {/* Bottom Decoration  */}
        <div data-library-footer className="mt-12 text-center md:mt-14">
          <p className="font-serif text-xl italic text-[#eee8dc]/40">
            Some stories are too special to be forgotten.
          </p>
          <div className="mt-5 text-amber-400">✦</div>
        </div>
      </div>
    </section>
  );
}

export default MyStorie;
