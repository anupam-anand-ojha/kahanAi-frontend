
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
    pages: [
      "The kingdom of Valdren did not fall in a day. It burned slowly, one tower at a time, while the bells kept ringing for a king who was already gone.",
      "Mira found the first line of the prophecy scratched into a melted sword hilt: 'What the fire hid, the fire will return.' She did not yet know it was written about her.",
      "Beneath the throne room, under a foot of grey ash, something was breathing. The ground warmed at her touch, and the ash began to glow like embers waking up.",
    ],
  },
  {
    id: "02",
    title: "The Last Knock",
    zone: "Horror",
    symbol: "☾",
    description:
      "Every night at 3 AM, someone knocks. The problem is, nobody lives upstairs.",
    pages: [
      "The first knock came at 3:00 AM. Three slow taps on the ceiling. Arjun assumed it was the pipes and went back to sleep.",
      "On the fourth night he asked the landlord about the flat above. 'That floor has been sealed for years,' the man said, and he would not meet his eyes.",
      "Tonight the knocking came from inside the wall beside his bed. Then, very softly, a voice: 'Please. Open the door. I can hear you breathing.'",
    ],
  },
  {
    id: "03",
    title: "Echoes of Tomorrow",
    zone: "Sci-Fi",
    symbol: "⌘",
    description:
      "A message arrives from the future, carrying a warning no one can explain.",
    pages: [
      "The signal appeared on every screen at the observatory at once: a single line of text, timestamped six years from now.",
      "'Do not switch on the Meridian array.' Dr. Anaya read it three times. The sender ID was her own.",
      "The array was scheduled to launch at dawn. She had one night to decide whether to trust a warning from herself, or to find out why she had sent it.",
    ],
  },
];

// Matches the gap-4 (16px) between cards in the mobile swipe row
const CARD_GAP = 16;

/* ------------------------------------------------------------------ */
/* Bundle viewer: opens when a story is clicked, pages flip one by one */
/* ------------------------------------------------------------------ */
function BundleViewer({ story, onClose }) {
  // Page 0 is the cover, then the story pages
  const total = story.pages.length + 1;
  const [current, setCurrent] = useState(0);
  const stackRef = useRef(null);
  const backdropRef = useRef(null);
  const closeBtnRef = useRef(null);

  const next = () => setCurrent((c) => Math.min(total - 1, c + 1));
  const prev = () => setCurrent((c) => Math.max(0, c - 1));

  // Opening animation: the bundle drops in and the pages settle
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(backdropRef.current, { opacity: 0, duration: 0.3 });
      gsap.from(stackRef.current, {
        y: 60,
        scale: 0.85,
        rotate: -4,
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.4)",
      });
    });
    return () => ctx.revert();
  }, []);

  // Keyboard, scroll lock, focus
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pageStyle = (i) => {
    if (i < current) {
      // Already turned: slide away to the left
      return {
        transform: "translateX(-115%) rotate(-12deg)",
        opacity: 0,
        pointerEvents: "none",
        zIndex: total - i,
      };
    }
    const d = Math.min(i - current, 3);
    return {
      transform: `translate(${d * 7}px, ${d * 5}px) rotate(${d * 1.6}deg)`,
      opacity: i - current > 3 ? 0 : 1,
      zIndex: total - i,
      pointerEvents: i === current ? "auto" : "none",
    };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${story.title} pages`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />

      <div className="relative flex w-full max-w-md flex-col items-center">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="btn btn-ghost btn-sm absolute -top-12 right-0 text-[#eee8dc]/70 hover:text-amber-300"
        >
          Close ✕
        </button>

        {/* Page stack */}
        <div
          ref={stackRef}
          className="relative h-[430px] w-full max-w-[320px] sm:h-[470px] sm:max-w-[350px]"
        >
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={pageStyle(i)}
              className="absolute inset-0 flex flex-col overflow-hidden border border-[#e0c69a]/70 bg-gradient-to-br from-[#ead8b5] via-[#d7bd91] to-[#b99b6d] px-7 py-8 text-[#493522] shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-all duration-500 ease-out"
            >
              <div className="pointer-events-none absolute inset-2.5 border border-[#795d3b]/35" />
              <div className="pointer-events-none absolute inset-4 border border-[#795d3b]/15" />

              {i === 0 ? (
                <div className="relative flex flex-1 flex-col items-center justify-center text-center">
                  <span className="font-mono text-[9px] tracking-[0.35em] text-[#755a3c]/80">
                    THE LOST CHRONICLES
                  </span>
                  <div className="my-4 h-px w-16 bg-[#795d3b]/50" />
                  <span className="font-serif text-6xl leading-none">
                    {story.symbol}
                  </span>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight">
                    {story.title}
                  </h3>
                  <span className="mt-3 font-mono text-[9px] tracking-[0.3em] text-[#755a3c]/80">
                    {story.zone}
                  </span>
                  <p className="mt-8 text-xs italic text-[#755a3c]/80">
                    Turn the page to begin
                  </p>
                </div>
              ) : (
                <div className="relative flex flex-1 flex-col">
                  <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.25em] text-[#755a3c]/70">
                    <span>{story.title}</span>
                    <span>
                      {i} / {total - 1}
                    </span>
                  </div>
                  <div className="my-4 h-px w-full bg-[#795d3b]/30" />
                  <p className="font-serif text-lg leading-8 sm:text-xl sm:leading-9">
                    {story.pages[i - 1]}
                  </p>

                  {i === total - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        document
                          .getElementById("create")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="btn btn-sm mt-auto self-start border-[#493522] bg-[#493522] text-[#ead8b5] hover:bg-[#2f2113]"
                    >
                      Create a similar story ↗
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center gap-4 text-[#eee8dc]">
          <button
            type="button"
            onClick={prev}
            disabled={current === 0}
            className="btn btn-outline btn-sm border-amber-400/40 text-amber-300 disabled:opacity-30"
          >
            ← Previous
          </button>
          <span className="font-mono text-xs tracking-widest text-[#eee8dc]/50">
            {current + 1} / {total}
          </span>
          <button
            type="button"
            onClick={next}
            disabled={current === total - 1}
            className="btn btn-sm border-amber-400 bg-amber-400 text-black hover:bg-amber-300 disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A story shown as a tied bundle of pages (click to open)             */
/* ------------------------------------------------------------------ */
function StoryBundle({ story, onOpen }) {
  return (
    <button
      type="button"
      data-story-card
      onClick={() => onOpen(story)}
      aria-label={`Open ${story.title}`}
      className="group w-[78%] shrink-0 snap-center text-left md:w-auto md:shrink"
    >
      {/* Bundle of pages */}
      <div className="relative flex h-[260px] items-center justify-center overflow-hidden rounded-box border border-amber-200/10 bg-[radial-gradient(ellipse_at_center,_#38271f_0%,_#171218_55%,_#09090d_100%)] transition-colors duration-500 group-hover:border-amber-400/40 md:h-[300px]">
        <div className="absolute h-44 w-44 rounded-full bg-amber-500/10 blur-[70px] transition-all duration-700 group-hover:bg-amber-400/20" />

        {/* Back pages (fan out slightly on hover) */}
        <div className="absolute h-44 w-36 translate-x-7 translate-y-1 rotate-[13deg] border border-[#a98a60]/50 bg-[#b69b74] shadow-xl transition-all duration-700 group-hover:translate-x-12 group-hover:rotate-[18deg]" />
        <div className="absolute h-48 w-36 -translate-x-7 rotate-[-12deg] border border-[#d2b58a]/50 bg-[#d0b58d] shadow-2xl transition-all duration-700 group-hover:-translate-x-12 group-hover:rotate-[-17deg]" />

        {/* Top page (cover) */}
        <div className="relative flex h-52 w-40 -rotate-2 flex-col items-center overflow-hidden border border-[#e0c69a]/70 bg-gradient-to-br from-[#ead8b5] via-[#d7bd91] to-[#b99b6d] px-5 py-5 shadow-[0_20px_45px_rgba(0,0,0,0.55)] transition-all duration-700 group-hover:-translate-y-3 group-hover:rotate-0">
          <div className="absolute inset-2 border border-[#795d3b]/35" />
          <span className="font-mono text-[7px] tracking-[0.35em] text-[#755a3c]/70">
            THE LOST CHRONICLES
          </span>
          <div className="my-3 h-px w-12 bg-[#795d3b]/50" />
          <span className="font-serif text-4xl leading-none text-[#493522]">
            {story.symbol}
          </span>
          <h3 className="mt-2 text-center font-serif text-sm font-bold text-[#493522]">
            {story.title}
          </h3>
          <span className="mt-2 font-mono text-[7px] tracking-[0.25em] text-[#755a3c]/70">
            {story.pages.length} PAGES
          </span>

          {/* Binding string */}
          <div className="absolute inset-x-0 bottom-9 h-1.5 bg-[#6b4a2b]/70" />
          <div className="absolute bottom-7 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border border-[#6b4a2b] bg-[#8a2f2a]" />
        </div>
      </div>

      {/* Info */}
      <div className="px-1 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold text-[#eee8dc] transition-colors group-hover:text-amber-300 md:text-2xl">
            {story.title}
          </h3>
          <span className="badge badge-outline border-amber-400/30 text-amber-300">
            {story.zone}
          </span>
        </div>
        <p className="mt-2 text-xs leading-6 text-[#eee8dc]/50 md:text-sm md:leading-7">
          {story.description}
        </p>
        <span className="mt-3 inline-block text-sm text-amber-400">
          Open pages ↗
        </span>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */

function MyStorie() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [openStory, setOpenStory] = useState(null);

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

        {/* Story bundles: swipe row on mobile, grid from md up */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          data-story-grid
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
        >
          {stories.map((story) => (
            <StoryBundle key={story.id} story={story} onOpen={setOpenStory} />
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

        {/* Archive Notice */}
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

        {/* Bottom Decoration */}
        <div data-library-footer className="mt-12 text-center md:mt-14">
          <p className="font-serif text-xl italic text-[#eee8dc]/40">
            Some stories are too special to be forgotten.
          </p>
          <div className="mt-5 text-amber-400">✦</div>
        </div>
      </div>

      {/* Opened bundle */}
      {openStory && (
        <BundleViewer
          key={openStory.id}
          story={openStory}
          onClose={() => setOpenStory(null)}
        />
      )}
    </section>
  );
}

export default MyStorie;
