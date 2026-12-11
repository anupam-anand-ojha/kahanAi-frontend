import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const PAGEFLIP_CDN =
  "https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js";

const W = 224; // page width
const H = 288; // page height
const FLIP_DELAY = 1000; // ms between auto flips
const FLIP_TIME = 800; // flip animation duration
const PAUSE_AFTER_TOUCH = 4000; // autoplay pause after user interaction

// Loads the page-flip script once and reuses it
function loadPageFlip() {
  if (window.St?.PageFlip) return Promise.resolve(window.St.PageFlip);
  return new Promise((resolve, reject) => {
    let s = document.querySelector(`script[src="${PAGEFLIP_CDN}"]`);
    if (!s) {
      s = document.createElement("script");
      s.src = PAGEFLIP_CDN;
      s.async = true;
      document.body.appendChild(s);
    }
    s.addEventListener("load", () => resolve(window.St.PageFlip));
    s.addEventListener("error", reject);
  });
}

// MOBILE ONLY: true below Tailwind's `sm` breakpoint (640px)
function useIsMobile() {
  const q = "(max-width: 639px)";
  const [m, setM] = useState(
    () => typeof window !== "undefined" && window.matchMedia(q).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

/* ---------- Story content ---------- */

const STORY = [
  {
    ch: "Chapter Zero",
    t: "Har kahani ek khaali panne se shuru hoti hai. Pehle sirf sannata hota hai, phir ek khayaal, aur phir ek shabd. Is kitaab ka pehla shabd tab likha gaya jab ek ladki ne raat ke aasmaan ko dekha aur socha, kya taare bhi kisi ka intezaar karte hain?",
  },
  {
    t: "Us ladki ka naam Meera tha. Har garmi ki chhuttiyon mein wo apni naani ke gaon aati thi, jahan na shor tha, na jaldi. Bas khet, ek kuan, aur ek bargad ka ped jiski jadein gaon se bhi purani thi.",
  },
  {
    q: true,
    t: "“Kuch kahaniyan likhi nahi jaati, wo intezaar karti hain ki koi unhe dhoondh le.”",
  },
  {
    ch: "Chapter 1 · Gaon",
    t: "Gaon mein raat ko bijli nahi hoti thi. Isliye aasmaan poora khul jaata tha, itna paas ki lagta tha haath uthao to taara chhu lo. Bachche chhat par let kar taare ginte, aur har taara unhe apna naam fusfusa kar batata.",
  },
  {
    t: "Naani roz shaam ko chulhe ke paas baithti aur kahaniyan sunati. Kabhi raajaon ki, kabhi bhoolon ki, aur kabhi ek aisi kitaab ki jo kisi ne kabhi padhi nahi, kyunki wo khud apne padhne wale ko chunti hai.",
  },
  {
    t: "Meera har baar hans deti thi. Par us raat, jab hawa achanak ruk gayi aur jhingur chup ho gaye, usne dekha ki bargad ke ped ke neeche kuch halka sa chamak raha hai, jaise zameen ne ek taara nigal liya ho.",
  },
  {
    t: "Wo daudkar neeche gayi. Jadon ke beech mitti thodi dhansi hui thi, aur uske andar kuch tha. Meera ne ghutne tek kar apne haathon se mitti hatayi, aur ek purane chamde ka kinara dikha.",
  },
  {
    q: true,
    t: "“Jo cheez tumhe dhoondhti hai, wo hamesha tumse pehle wahan pahunch jaati hai.”",
  },
  {
    ch: "Chapter 2 · Kitaab",
    t: "Wo ek kitaab thi. Chamde ki jild, kinaron par sone ki haldi si lakeer, aur cover par ek chhota sa nishaan jo dhoop mein nahi, chaandni mein ghoom raha tha. Na naam tha, na lekhak ka pata.",
  },
  {
    t: "Meera ne use kholne ki koshish ki, par jild ne ek lamba saans sa liya aur apne aap khul gayi. Pehla panna kora tha. Doosra bhi. Phir teesre par ek line ubhri, jaise syahi neeche se tair kar upar aa rahi ho.",
  },
  {
    t: "Line kehti thi: jo ise padhega, kahani use khud likhegi. Meera haans padi. Par jaise hi usne panna palta, ped ke patte ek saath hil gaye, aur hawa mein kahin door se ghantiyon ki awaaz aayi.",
  },
  {
    t: "Har panna palatne par kuch badalta tha. Kabhi gaon ka rasta lamba ho jaata, kabhi kuan ka paani chandi jaisa chamakne lagta. Meera samajh gayi ki ye kitaab kahani sunati nahi, kahani banati hai.",
  },
  { q: true, t: "“Jo panna palta jaye, wahi kahani ka agla mod hai.”" },
  {
    t: "Kitaab ke beech mein ek nakshaa tha. Ek patla chamakta raasta, jo gaon se shuru hota, nadi ke paar jata, aur phir aasmaan mein kahin kho jata tha. Raaste ke aakhir mein ek hi shabd likha tha: ghar.",
  },
  {
    ch: "Chapter 3 · Yatra",
    t: "Subah hone se pehle Meera ne apna jhola uthaya. Naani ke liye ek chhoti si chitthi chhodi, jisme sirf itna likha tha ki wo jaldi lautegi. Phir usne kitaab seene se lagayi aur raaste par pehla kadam rakha.",
  },
  {
    t: "Pehla kadam rakhte hi raasta ek patli roshni ban gaya. Wo kisi diye ki tarah uske aage aage chalta, aur jahan wo rukti, roshni bhi ruk jaati. Gaon peeche chhootta gaya, aur ped chhote hote hote ek bindu ban gaye.",
  },
  {
    t: "Nadi ke kinare ek budha malaah mila, jiski naav ulti dishaa mein behti thi. Usne kaha, is nadi mein paani aage nahi, yaadon ki taraf behta hai. Jisne jo kho diya, wo yahin se guzarta hai.",
  },
  {
    t: "Meera naav mein baithi. Paani mein usne apni naani ki hansi dekhi, apna pehla khilauna dekha, aur wo sab raatein jab usne taare ginte the. Har yaad ek lehar thi, aur har lehar ek panna palat deti thi.",
  },
  { q: true, t: "“Door jaana ho to pehle khud ko khona padta hai.”" },
  {
    t: "Nadi ke paar pahaad the jo raat ko gungunate the. Unki gunjan mein ek dhun thi, jise Meera ne pehle kahin suna tha, par yaad nahi aa raha tha kahan. Phir achanak yaad aaya: yahi naani ki lori thi.",
  },
  {
    t: "Pahaad ki choti par pahunch kar usne aasmaan ki taraf haath badhaya. Taare ab sach mein itne paas the. Ek taara jhuka, uski hatheli par baitha, aur halke se bola: tumne bahut der laga di.",
  },
  {
    ch: "Chapter 4 · Waapsi",
    t: "Taare ne use bataya ki wo kitaab kabhi kisi ne nahi likhi thi. Har taara ek kahani tha, aur jab koi kahani padhne wala nahi bachta, to wo zameen par ek kitaab ban kar gir jaati hai.",
  },
  {
    t: "Meera ne poochha ki ab use kya karna hai. Taara muskuraya. Usne kaha, bas wahi, jo tum abhi tak karti aayi ho. Dekho, suno, aur apni kahani ko apne tareeke se aage badhne do.",
  },
  {
    t: "Waapsi ka raasta chhota tha, kyunki ab wo jaanti thi ki kahan jaana hai. Nadi seedhi behne lagi, pahaad jhuk kar raasta dikhane lage, aur door se bargad ka ped ek bade chhate ki tarah dikhai diya.",
  },
  {
    q: true,
    t: "“Ghar wo jagah nahi, jahan se tum nikle the. Ghar wo hai, jahan tum kahani sunane lauto.”",
  },
  {
    t: "Gaon wahi tha, par taare ab usse apna dost maante the. Naani chhat par intezaar kar rahi thi. Meera ne kitaab unke haath mein rakhi aur kaha, ab ye aap sunaiye. Naani muskurayi, aur panna palta.",
  },
  { end: true },
];

/* ---------- Page builders ---------- */

const PAPER =
  "overflow-hidden border-l border-amber-900/10 bg-gradient-to-br from-[#f8efd9] to-[#eddfbb] text-[#2a1d10]";

const COVER_FRONT = {
  hard: true,
  cls: "overflow-hidden border border-amber-400/60 bg-gradient-to-br from-[#35200d] via-[#1b120c] to-[#09090d] text-center",
  html: `
    <div class="absolute inset-y-0 left-0 w-4 border-r border-amber-400/30 bg-gradient-to-r from-[#080706] via-[#291a0d] to-[#17100a]"></div>
    <div class="absolute inset-3 border border-amber-400/30"></div>
    <div class="absolute inset-[18px] border border-amber-200/10"></div>
    <span class="absolute left-0 right-0 top-7 animate-[spin_20s_linear_infinite] text-xl text-amber-400/80 motion-reduce:animate-none">✦</span>
    <span class="absolute bottom-7 left-0 right-0 text-xl text-amber-400/80">✦</span>
    <div class="relative z-10 flex h-full flex-col items-center justify-center pl-2">
      <span class="font-mono text-[9px] uppercase tracking-[0.4em] text-amber-400">KahanAI presents</span>
      <div class="my-5 h-px w-20 bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"></div>
      <span class="font-serif text-4xl italic text-[#eee8dc]">Once</span>
      <span class="mt-1 font-serif text-2xl text-amber-300">upon a...</span>
      <div class="my-5 h-px w-20 bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"></div>
      <span class="font-mono text-[9px] tracking-[0.3em] text-amber-100/50">CHAPTER ZERO</span>
      <span class="mt-2 text-[8px] tracking-[0.25em] text-amber-100/35">YOUR STORY BEGINS</span>
    </div>`,
};

const COVER_BACK = {
  hard: true,
  cls: "overflow-hidden border border-amber-400/60 bg-gradient-to-br from-[#09090d] via-[#1b120c] to-[#35200d]",
  html: `<div class="flex h-full items-center justify-center text-2xl text-amber-400/80">✦</div>`,
};

function indexPage() {
  const items = STORY.map((s, i) => (s.ch ? { ch: s.ch, n: i + 2 } : null))
    .filter(Boolean)
    .map(
      (c) =>
        `<li class="flex items-baseline justify-between gap-2"><span>${c.ch}</span><span class="flex-1 border-b border-dotted border-current opacity-30"></span><span class="opacity-60">${c.n}</span></li>`,
    )
    .join("");

  return {
    cls: PAPER,
    html: `<div class="h-full w-full p-7 pt-9">
      <p class="text-center font-serif text-lg italic">Index</p>
      <div class="mx-auto my-3 h-px w-16 bg-current opacity-30"></div>
      <ul class="space-y-3 text-[11px]">${items}</ul></div>`,
  };
}

function storyPage(s, i) {
  const n = i + 2;
  const num = `<div class="absolute bottom-4 left-0 right-0 text-center font-mono text-[9px] opacity-50">— ${n} —</div>`;

  if (s.end) {
    return {
      cls: PAPER,
      html: `<div class="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <span class="text-xl opacity-60">✦</span>
        <p class="font-serif text-lg italic opacity-70">To be continued…</p></div>`,
    };
  }

  if (s.q) {
    return {
      cls: PAPER,
      html: `<div class="relative flex h-full flex-col items-center justify-center p-8 text-center">
        <p class="font-serif text-base italic leading-relaxed">${s.t}</p>${num}</div>`,
    };
  }

  const dropCap = s.ch
    ? "first-letter:float-left first-letter:mr-1 first-letter:text-4xl first-letter:font-bold first-letter:leading-[0.9]"
    : "";
  const heading = s.ch
    ? `<div class="mb-4 text-center"><p class="font-serif text-xl italic">${s.ch}</p><div class="mx-auto mt-2 h-px w-12 bg-current opacity-30"></div></div>`
    : "";

  return {
    cls: PAPER,
    html: `<div class="relative h-full w-full p-6 pt-9">
      <div class="absolute left-0 right-0 top-4 text-center font-mono text-[8px] tracking-[0.3em] opacity-40">ONCE UPON A...</div>
      ${heading}
      <p class="text-justify font-serif text-[11px] leading-[1.7] ${dropCap}">${s.t}</p>${num}</div>`,
  };
}

const PAGES = [COVER_FRONT, indexPage(), ...STORY.map(storyPage), COVER_BACK];

/* ---------- FlipBook ---------- */

function FlipBook() {
  const hostRef = useRef(null);
  const flipRef = useRef(null);
  const playingRef = useRef(true);
  const lastTouch = useRef(0);
  const mobile = useIsMobile();

  const [cur, setCur] = useState(1);
  const [total, setTotal] = useState(PAGES.length);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    playingRef.current = playing;
    if (playing) lastTouch.current = 0;
  }, [playing]);

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    let observer = null;
    let resizeObs = null;
    let visible = true;
    const host = hostRef.current;

    // The library mutates the DOM, so the book node is created outside React
    const book = document.createElement("div");

    if (mobile) {
      // MOBILE: stage wrapper (for centering the closed cover) + content scale
      const stage = document.createElement("div");
      stage.style.cssText =
        "width:100%;height:100%;transition:transform .6s ease";
      book.style.cssText = "width:100%;height:100%";
      stage.appendChild(book);
      host.appendChild(stage);
      host.__stage = stage;

      const applyScale = () => {
        const s = Math.min(1, host.clientWidth / (W * 2));
        host.style.setProperty("--s", String(s));
      };
      applyScale();
      resizeObs = new ResizeObserver(applyScale);
      resizeObs.observe(host);
    } else {
      host.appendChild(book);
    }

    const markTouch = () => (lastTouch.current = Date.now());
    host.addEventListener("pointerdown", markTouch);

    loadPageFlip().then((PageFlip) => {
      if (cancelled) return;

      PAGES.forEach((p) => {
        const el = document.createElement("div");
        el.className = `page relative ${p.cls}`;
        if (p.hard) el.dataset.density = "hard";
        // MOBILE: fixed W x H canvas scaled down; desktop: original markup
        el.innerHTML = mobile
          ? `<div style="position:relative;width:${W}px;height:${H}px;transform:scale(var(--s,1));transform-origin:0 0">${p.html}</div>`
          : p.html;
        book.appendChild(el);
      });

      const flip = new PageFlip(
        book,
        mobile
          ? {
              width: W,
              height: H,
              size: "stretch",
              minWidth: 100,
              maxWidth: W,
              minHeight: Math.round((100 * H) / W),
              maxHeight: H,
              usePortrait: false, // always 2 pages on mobile
              showCover: true,
              drawShadow: true,
              maxShadowOpacity: 0.6,
              flippingTime: FLIP_TIME,
              mobileScrollSupport: false,
            }
          : {
              // DESKTOP: unchanged
              width: W,
              height: H,
              size: "fixed",
              showCover: true,
              drawShadow: true,
              maxShadowOpacity: 0.6,
              flippingTime: FLIP_TIME,
              mobileScrollSupport: false,
            },
      );
      flip.loadFromHTML(book.querySelectorAll(".page"));
      flipRef.current = flip;

      const count = flip.getPageCount();
      setTotal(count);
      setCur(flip.getCurrentPageIndex() + 1);

      // MOBILE: keep the closed book centered (front cover left, back cover right)
      const center = (i) => {
        const stage = host.__stage;
        if (!mobile || !stage) return;
        const x = i === 0 ? -25 : i >= count - 1 ? 25 : 0;
        stage.style.transform = `translateX(${x}%)`;
      };
      center(0);

      flip.on("flip", (e) => {
        setCur(e.data + 1);
        center(e.data);
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPlaying(false);
      }

      // Autoplay only while the book is on screen
      observer = new IntersectionObserver(
        ([entry]) => (visible = entry.isIntersecting),
        {
          threshold: 0.3,
        },
      );
      observer.observe(host);

      const tick = () => {
        const idle = Date.now() - lastTouch.current > PAUSE_AFTER_TOUCH;
        if (playingRef.current && visible && !document.hidden && idle) {
          if (flip.getCurrentPageIndex() >= flip.getPageCount() - 1)
            flip.flip(0);
          else flip.flipNext();
        }
        timer = setTimeout(tick, FLIP_DELAY);
      };
      timer = setTimeout(tick, 1500);
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer?.disconnect();
      resizeObs?.disconnect();
      host.removeEventListener("pointerdown", markTouch);
      try {
        flipRef.current?.destroy();
      } catch {}
      flipRef.current = null;
      host.__stage = null;
      host.innerHTML = "";
    };
  }, [mobile]);

  const manual = (fn) => {
    lastTouch.current = Date.now();
    fn();
  };

  const btn =
    "rounded border border-amber-400/40 px-3 py-1 transition hover:bg-amber-400/10 active:scale-95";

  return (
    <div>
      <div
        ref={hostRef}
        className="mx-auto drop-shadow-[12px_15px_35px_rgba(0,0,0,0.65)]"
        style={
          mobile
            ? { width: "100%", maxWidth: W * 2, aspectRatio: `${W * 2} / ${H}` }
            : { width: W * 2, height: H, maxWidth: "100%" }
        }
      />
      <div className="mt-6 flex items-center justify-center gap-3 font-mono text-xs text-amber-400">
        <button
          className={btn}
          onClick={() => manual(() => flipRef.current?.flipPrev())}
        >
          ← Prev
        </button>
        <button
          className={`${btn} inline-flex min-w-[104px] items-center justify-center gap-2 leading-none`}
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play"}
        >
          <svg
            viewBox="0 0 24 24"
            className="block h-4 w-4 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            {playing ? (
              <>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </>
            ) : (
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
            )}
          </svg>
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
        <span className="w-14 text-center text-amber-100/60">
          {cur} / {total}
        </span>
        <button
          className={btn}
          onClick={() => manual(() => flipRef.current?.flipNext())}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

/* ---------- Zones ---------- */

const zones = [
  {
    id: "01",
    name: "Fantasy",
    kind: "fantasy",
    genre: "FANTASY REALM",
    symbol: "✧",
    phrase: "Beyond the impossible",
    description:
      "Ancient magic, mythical creatures and kingdoms waiting to be discovered.",
    teaser: "The crown was never lost. It was waiting for you.",
    theme: {
      front: "linear-gradient(135deg,#9a6f40 0%,#7a5530 50%,#523a20 100%)",
      spine: "linear-gradient(90deg,#3a2812,#7a5530,#2e1f0e)",
      foil: "#2a1a0c", // dark ink: borders, emblem, small ornaments
      text: "#f6ead0", // cream: all readable text
      glow: "rgba(160,110,50,0.18)",
      ribbon: "#6b2418",
    },
  },
  {
    id: "02",
    name: "Horror",
    kind: "horror",
    genre: "HORROR REALM",
    symbol: "☾",
    phrase: "Dare to uncover",
    description:
      "Dark secrets, unsettling mysteries and stories that haunt your imagination.",
    teaser: "Do not answer the door. It already knows your name.",
    theme: {
      front: "linear-gradient(135deg,#8b6637 0%,#6e4c2a 50%,#4a3319 100%)",
      spine: "linear-gradient(90deg,#3a2812,#6e4c2a,#2e1f0e)",
      foil: "#24160a", // dark ink: borders, emblem, small ornaments
      text: "#f6ead0", // cream: all readable text
      glow: "rgba(160,110,50,0.18)",
      ribbon: "#6b2418",
    },
  },
  {
    id: "03",
    name: "Sci-Fi",
    kind: "scifi",
    genre: "SCI-FI REALM",
    symbol: "⌘",
    phrase: "Beyond tomorrow",
    description:
      "Unknown galaxies, artificial intelligence and futures yet unwritten.",
    teaser: "Signal received from a star that died ten years ago.",
    theme: {
      front: "linear-gradient(135deg,#a07545 0%,#82592f 50%,#583d22 100%)",
      spine: "linear-gradient(90deg,#3a2812,#82592f,#2e1f0e)",
      foil: "#2e1d0e", // dark ink: borders, emblem, small ornaments
      text: "#f6ead0", // cream: all readable text
      glow: "rgba(160,110,50,0.18)",
      ribbon: "#6b2418",
    },
  },
  {
    id: "04",
    name: "Adventure",
    kind: "adventure",
    genre: "ADVENTURE REALM",
    symbol: "⟁",
    phrase: "Into the unknown",
    description:
      "Lost civilizations, daring quests and discoveries at every turn.",
    teaser: "The map ends here. Your story does not.",
    theme: {
      front: "linear-gradient(135deg,#81603a 0%,#644628 50%,#43301a 100%)",
      spine: "linear-gradient(90deg,#3a2812,#644628,#2e1f0e)",
      foil: "#22150a", // dark ink: borders, emblem, small ornaments
      text: "#f6ead0", // cream: all readable text
      glow: "rgba(160,110,50,0.18)",
      ribbon: "#6b2418",
    },
  },
];

const sparkles = [
  { cls: "-top-1 left-1", d: 0 },
  { cls: "top-3 -right-1.5", d: 0.8 },
  { cls: "-bottom-1 left-6", d: 1.5 },
];

// Genre emblem: every genre moves differently
function Emblem({ zone, reduce }) {
  const { foil } = zone.theme;
  const k = zone.kind;

  let symbolMotion = {};
  if (!reduce) {
    if (k === "horror")
      symbolMotion = {
        animate: { opacity: [1, 0.3, 1, 0.7, 0.2, 1] },
        transition: {
          duration: 4,
          repeat: Infinity,
          times: [0, 0.1, 0.2, 0.5, 0.55, 1],
        },
      };
    else if (k === "adventure")
      symbolMotion = {
        animate: { rotate: [-14, 14, -14] },
        transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
      };
    else if (k === "fantasy")
      symbolMotion = {
        animate: { scale: [1, 1.12, 1] },
        transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
      };
  }

  return (
    <div
      className="relative my-3 flex h-14 w-14 items-center justify-center rounded-full border transition duration-500 group-hover:scale-110 sm:my-8 sm:h-28 sm:w-28"
      style={{ borderColor: `${foil}59`, boxShadow: `0 0 26px ${foil}1f` }}
    >
      <motion.div
        className="absolute inset-1.5 rounded-full border border-dashed sm:inset-2.5"
        style={{ borderColor: `${foil}59` }}
        {...(reduce
          ? {}
          : {
              animate: { rotate: k === "adventure" ? -360 : 360 },
              transition: { duration: 24, repeat: Infinity, ease: "linear" },
            })}
      />

      <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full sm:h-20 sm:w-20">
        <motion.span
          className="font-serif text-2xl sm:text-5xl"
          style={{ color: foil }}
          {...symbolMotion}
        >
          {zone.symbol}
        </motion.span>

        {k === "scifi" && !reduce && (
          <motion.div
            className="absolute inset-x-0 h-px"
            style={{ background: foil, boxShadow: `0 0 8px ${foil}` }}
            animate={{ top: ["0%", "100%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          />
        )}
      </div>

      {k === "fantasy" &&
        !reduce &&
        sparkles.map((s) => (
          <motion.span
            key={s.cls}
            className={`absolute text-[8px] sm:text-xs ${s.cls}`}
            style={{ color: foil }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5] }}
            transition={{ duration: 2.4, delay: s.d, repeat: Infinity }}
          >
            ✦
          </motion.span>
        ))}
    </div>
  );
}

function ZoneBook({ zone }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { foil } = zone.theme;

  // Pointer position (-0.5 to 0.5) drives tilt and glare
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 150, damping: 18 };
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), spring);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), spring);
  const gx = useTransform(mx, [-0.5, 0.5], [0, 100]);
  const gy = useTransform(my, [-0.5, 0.5], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.17), transparent 50%)`;

  const onEnter = (e) => {
    if (e.pointerType === "mouse") setOpen(true);
  };
  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
    setOpen(false);
  };

  // Short sound only when the zone is chosen; tell the creator which genre
  const choose = () => {
    playGenreSound(zone.name);
    window.dispatchEvent(
      new CustomEvent("kahanai:genre", { detail: zone.name }),
    );
  };

  return (
    <a
      href="#create"
      onClick={choose}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-label={`Open the ${zone.name} book`}
      className="group relative block transition-transform duration-300 [perspective:1000px] active:scale-[0.97]"
    >
      <motion.div
        className="relative"
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
      >
        {/* Glow under the book */}
        <div
          className="pointer-events-none absolute -inset-4 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: zone.theme.glow }}
        />

        {/* Page stack */}
        <div className="absolute inset-y-2 -right-1.5 w-full rounded-r-md border border-amber-200/30 bg-[#cbb58a] shadow-lg transition-transform duration-500 sm:inset-y-3 sm:-right-2 sm:group-hover:translate-x-2" />
        <div className="absolute inset-y-1 -right-1 w-full rounded-r-md border border-amber-200/30 bg-[#e5d2a8]" />

        {/* First page: revealed when the cover swings open (desktop) */}
        <div className="absolute inset-0 hidden overflow-hidden rounded-r-md border border-amber-200/30 bg-gradient-to-br from-[#f8efd9] to-[#e6d5ae] pl-[50%] pr-4 pt-9 text-[#2a1d10] sm:block">
          <p className="font-mono text-[8px] tracking-[0.25em] opacity-50">
            PAGE 1
          </p>
          <p className="mt-3 font-serif text-sm italic leading-snug">
            “{zone.teaser}”
          </p>
          <div className="mt-4 space-y-1.5 opacity-30">
            <div className="h-px w-full bg-current" />
            <div className="h-px w-5/6 bg-current" />
            <div className="h-px w-full bg-current" />
            <div className="h-px w-2/3 bg-current" />
          </div>
        </div>

        {/* Cover, hinged on the spine */}
        <motion.div
          className="relative"
          style={{ transformOrigin: "0% 50%", transformStyle: "preserve-3d" }}
          animate={{ rotateY: open && !reduce ? -52 : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          <div
            className="relative flex aspect-[3/4.1] flex-col overflow-hidden rounded-r-md border shadow-[6px_8px_18px_rgba(0,0,0,0.55)] sm:aspect-auto sm:min-h-[390px] sm:shadow-[10px_15px_35px_rgba(0,0,0,0.55)]"
            style={{ background: zone.theme.front, borderColor: `${foil}66` }}
          >
            {/* Spine */}
            <div
              className="absolute inset-y-0 left-0 z-20 w-3 border-r sm:w-5"
              style={{ background: zone.theme.spine, borderColor: `${foil}4d` }}
            />
            <div
              className="pointer-events-none absolute inset-1.5 border sm:inset-3"
              style={{ borderColor: `${foil}59` }}
            />
            <div
              className="pointer-events-none absolute inset-2.5 border sm:inset-5"
              style={{ borderColor: `${foil}1a` }}
            />
            {/* Leather grain */}
            <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#e0b87a_0.65px,transparent_0.8px)] [background-size:4px_4px]" />
            {/* Pointer glare */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-30"
              style={{ background: glare }}
            />

            <div className="relative z-10 flex flex-1 flex-col items-center py-3.5 pl-5 pr-3 text-center sm:px-7 sm:pb-7 sm:pl-9 sm:pt-9">
              <div className="flex w-full items-center justify-between">
                <span
                  className="font-mono text-[7px] tracking-[0.2em] opacity-70 sm:text-[9px] sm:tracking-[0.25em]"
                  style={{ color: foil }}
                >
                  VOL. {zone.id}
                </span>
                <span
                  className="text-[10px] transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110 sm:text-lg"
                  style={{ color: foil }}
                >
                  ✦
                </span>
              </div>

              <Emblem zone={zone} reduce={reduce} />

              <span
                className="font-mono text-[7px] tracking-[0.22em] opacity-80 sm:text-[9px] sm:tracking-[0.3em]"
                style={{ color: foil }}
              >
                {zone.genre}
              </span>

              <h3 className="mt-1 font-serif text-xl italic leading-tight tracking-wide text-[#eee8dc] sm:mt-3 sm:text-3xl">
                {zone.name}
              </h3>

              <div
                className="my-2 h-px w-12 sm:my-4 sm:w-20"
                style={{
                  background: `linear-gradient(90deg,transparent,${foil}99,transparent)`,
                }}
              />

              <p className="font-serif text-[11px] italic leading-4 text-[#c5b9a5]/70 sm:max-w-[220px] sm:text-sm sm:leading-6">
                {zone.phrase}
              </p>
              <p className="mt-3 hidden min-h-[60px] text-xs leading-5 text-[#c5b9a5]/45 sm:block">
                {zone.description}
              </p>

              <div
                className="mt-auto flex w-full items-center justify-between border-t pt-2 sm:pt-5"
                style={{ borderColor: `${foil}33` }}
              >
                <span className="font-mono text-[7px] tracking-[0.15em] text-amber-100/50 sm:text-[9px] sm:tracking-[0.2em]">
                  <span className="sm:hidden">OPEN</span>
                  <span className="hidden sm:inline">OPEN THE BOOK</span>
                </span>
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full border text-xs transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1 sm:h-8 sm:w-8 sm:text-base"
                  style={{ borderColor: `${foil}4d`, color: foil }}
                >
                  ↗
                </span>
              </div>
            </div>
          </div>

          {/* Ribbon bookmark hanging from the bottom */}
          <div
            className="absolute -bottom-2.5 right-4 z-30 h-8 w-2.5 shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)] sm:right-6 sm:h-11 sm:w-3.5"
            style={{ background: zone.theme.ribbon }}
          />
        </motion.div>
      </motion.div>
    </a>
  );
}

/* ---------- Hero ---------- */

function Hero() {
  const reduce = useReducedMotion();

  const float = (dy, dur) =>
    reduce
      ? {}
      : {
          animate: { y: [0, dy, 0] },
          transition: { duration: dur, repeat: Infinity, ease: "easeInOut" },
        };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#09090d] text-[#eee8dc]"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=70"
          alt=""
          className="h-full w-full object-cover opacity-[0.22]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/90 to-[#09090d]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-[#09090d]/50" />
      </div>
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 bg-[radial-gradient(circle,rgba(217,119,6,0.12),transparent_70%)]" />
      <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 bg-[radial-gradient(circle,rgba(194,65,12,0.1),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-4 lg:px-12 lg:pt-6">
        {/* Top bar */}
        <div className="flex items-center justify-between border-y border-amber-500/20 py-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-200/60 sm:text-xs">
            KAHANAI / STORY ENGINE
          </span>
          <span className="flex items-center gap-2 text-[10px] tracking-wider text-amber-100/50 sm:text-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
            IMAGINATION HAS NO RULES
          </span>
        </div>

        {/* Main */}
        <div className="grid items-center gap-14 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-12">
          <div>
            <p className="mb-7 flex items-center gap-3 font-mono text-xs tracking-widest text-amber-400 sm:text-sm">
              <span className="h-px w-8 bg-amber-500/60" />
              THE ART OF WHAT-IF
            </p>

            {/* MOBILE: text-[13.5vw] so "THE RULES?" fits on iPhone 16 / 16 Plus; sm+ unchanged */}
            <h1 className="text-[13.5vw] font-bold leading-[0.95] tracking-[-0.06em] sm:text-7xl lg:text-8xl">
              WHAT IF
              <br />
              <span className="font-serif font-normal italic text-amber-400">
                you wrote
              </span>
              <br />
              THE RULES?
            </h1>

            <div className="my-8 flex items-center gap-3">
              <span className="h-px w-12 bg-amber-500/50" />
              <span className="text-sm text-amber-400">✦</span>
              <span className="h-px w-12 bg-amber-500/50" />
            </div>

            <p className="max-w-lg text-base leading-8 text-[#c5b9a5]/70 sm:text-lg">
              A world where stories don't follow paths — they follow you. Pick a
              universe, invent a possibility, and watch your imagination become
              a tale of its own.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a
                href="#zones"
                className="group inline-flex items-center gap-4 border border-amber-500/50 bg-gradient-to-r from-amber-500/20 to-orange-500/10 px-7 py-4 font-serif text-base text-amber-300 transition duration-300 hover:-translate-y-1 hover:border-amber-400 hover:bg-amber-500/20 active:scale-[0.97]"
              >
                Enter the story lab
                <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                  →
                </span>
              </a>
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/35">
                NO TWO STORIES ALIKE
              </span>
            </div>
          </div>

          {/* Storybook
              MOBILE: -mx-3 gives the book 12px side margin instead of 24px, no left shift.
              sm+: identical to before (mx-auto w-full max-w-md) */}
          <div className="relative -mx-3 max-w-md sm:mx-auto sm:w-full">
            <motion.div {...float(-10, 7)}>
              <FlipBook />
            </motion.div>

            <div className="mt-6 flex items-center justify-between border-t border-amber-500/20 pt-4 font-mono text-[9px] uppercase tracking-[0.15em] text-amber-100/40 sm:text-[10px] sm:tracking-[0.2em]">
              <span>One blank page</span>
              <span>Infinite outcomes ↗</span>
            </div>
          </div>
        </div>

        {/* Zones */}
        <section id="zones" className="border-t border-amber-500/20 pt-12">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 border border-amber-500/30 px-3 py-1.5 text-[10px] tracking-[0.2em] text-amber-400">
                <span>✦</span>
                FIND YOUR UNIVERSE
              </div>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Choose your
                <span className="mt-1 block font-serif font-normal italic text-amber-400">
                  narrative
                </span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#c5b9a5]/60">
              Every zone opens the door to a different reality. Choose a world
              and let your imagination take over.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-7 pr-1.5 pt-4 sm:gap-8 sm:pr-0 xl:grid-cols-4">
            {zones.map((zone) => (
              <ZoneBook key={zone.id} zone={zone} />
            ))}
          </div>

          <p className="mt-7 text-center font-mono text-[10px] tracking-[0.25em] text-amber-100/30">
            04 WORLDS / INFINITE STORIES
          </p>
        </section>
      </div>
    </section>
  );
}

export default Hero;
