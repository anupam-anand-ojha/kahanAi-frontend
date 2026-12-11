import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Matches a "Title: ..." or "शीर्षक: ..." line, including markdown bold/heading markers
const TITLE_LINE = /^[\s*#]*(?:Title|शीर्षक)\s*:\s*(.+?)[\s*]*$/im;
const DEVANAGARI = /[\u0900-\u097F]/;

// Reader text size presets
const TEXT_SIZES = [
  "text-[15px] leading-7 sm:text-lg sm:leading-9",
  "text-sm leading-8 sm:text-xl sm:leading-10",
  "text-lg leading-9 sm:text-2xl sm:leading-[2.6rem]",
];

const ghostBtn =
  "border border-amber-500/25 px-3 py-1.5 font-serif text-sm text-amber-200/80 transition-colors hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30";

// Copy text using the Clipboard API, falling back to execCommand
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* Fall through to the legacy method below */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

function StoryResult() {
  const location = useLocation();
  const navigate = useNavigate();

  const storyData = location.state?.story;
  const rawStory = storyData?.story || "";

  const [sizeIdx, setSizeIdx] = useState(1);
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  // Derive title, paragraphs and reading time; recomputed only when the story changes
  const { title, body, paragraphs, readMins, isHindi } = useMemo(() => {
    const match = rawStory.match(TITLE_LINE);
    const title =
      storyData?.title?.trim() || match?.[1]?.trim() || "A New Tale Begins";
    const body = rawStory.replace(TITLE_LINE, "").trim();

    // Split on blank lines; fall back to single line breaks if there are none
    const sep = /\n\s*\n/.test(body) ? /\n\s*\n/ : /\n/;
    const paragraphs = body
      .split(sep)
      .map((p) => p.trim())
      .filter(Boolean);

    const words = body.split(/\s+/).filter(Boolean).length;
    return {
      title,
      body,
      paragraphs,
      readMins: Math.max(1, Math.round(words / 200)),
      isHindi: DEVANAGARI.test(body),
    };
  }, [rawStory, storyData?.title]);

  // Start at the top of the page on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(noticeTimer.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const flash = useCallback((msg) => {
    setNotice(msg);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 2200);
  }, []);

  const fullText = `${title}\n\n${body}`;

  const copyStory = async () => {
    const ok = await copyText(fullText);
    flash(
      ok
        ? "Story copied"
        : "Couldn’t copy. Select the text and copy it manually.",
    );
  };

  const shareStory = async () => {
    const data = { title, text: fullText };
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return; // User dismissed the share sheet
        // Any other error (e.g. permission denied): fall through to the copy fallback
      }
    }
    const ok = await copyText(fullText);
    flash(
      ok
        ? "Sharing isn’t available here, so the story was copied instead"
        : "Sharing isn’t available in this browser",
    );
  };

  const downloadStory = () => {
    const slug =
      title
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 50) || "story";
    const url = URL.createObjectURL(
      new Blob([fullText], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    flash("Story downloaded");
  };

  // Read the story aloud using the Web Speech API (Hindi / English)
  const toggleListen = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const lang = isHindi ? "hi-IN" : "en-IN";
    const voices = synth.getVoices();
    const voice = voices.find((v) =>
      v.lang.replace("_", "-").toLowerCase().startsWith(lang.slice(0, 2)),
    );
    if (voices.length > 0 && !voice) {
      flash(
        isHindi
          ? "No Hindi voice found on this device"
          : "No English voice found on this device",
      );
      return;
    }
    const parts = [title, ...paragraphs];
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.95;
      if (voice) u.voice = voice;
      u.onerror = () => setSpeaking(false);
      if (i === parts.length - 1) u.onend = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
  };

  // Direct share links (work on desktop as well)
  const excerpt = `${title}\n\n${body.slice(0, 280).trim()}…\n\n— KahanAI`;
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareLinks = [
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(excerpt)}`],
    [
      "Telegram",
      `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(excerpt)}`,
    ],
    [
      "X",
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title + " — a story on KahanAI")}&url=${encodeURIComponent(pageUrl)}`,
    ],
  ];

  // If the page was opened directly (no history), go home instead of back
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/");
  };

  if (!storyData?.story) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#09090d] px-6 text-center text-[#eee8dc]">
        <p className="font-mono text-xs tracking-[0.3em] text-amber-400">
          THE STORY ARCHIVE
        </p>
        <h1 className="mt-6 font-serif text-3xl">No story found</h1>
        <p className="mt-4 max-w-sm text-sm text-[#c5b9a5]/70">
          This page opens right after a story is created. Start a new one and it
          will appear here.
        </p>
        <button
          onClick={() => navigate("/")}
          className="mt-8 border border-amber-400/50 bg-amber-500/10 px-8 py-3 font-serif text-amber-200 transition-colors hover:bg-amber-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          Create a story
        </button>
      </main>
    );
  }

  const startsWithLatin = /^["“'‘]?[A-Za-z]/.test(paragraphs[0] || "");

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090d] px-4 py-10 text-[#eee8dc] sm:px-8 sm:py-20 print:bg-white print:p-0 print:text-black">
      {/* Reading progress */}
      <div
        className="fixed inset-x-0 top-0 z-20 h-0.5 bg-transparent print:hidden"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div
          className="h-full bg-amber-400 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="pointer-events-none absolute left-1/2 top-20 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-600/[0.07] blur-[120px] print:hidden" />

      <article
        lang={isHindi ? "hi" : "en"}
        className="relative mx-auto max-w-3xl border border-amber-500/20 bg-[#11100f] px-5 py-10 shadow-2xl sm:px-14 sm:py-16 print:border-0 print:bg-white print:shadow-none"
      >
        {/* Top bar */}
        <div className="mb-10 flex items-center justify-between gap-4 border-b border-amber-500/20 pb-5 print:hidden">
          <button
            onClick={goBack}
            className="font-serif text-base text-amber-200 hover:text-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 sm:text-lg"
          >
            ← Back to KahanAI
          </button>

          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Text size"
          >
            <button
              onClick={() => setSizeIdx((i) => Math.max(0, i - 1))}
              disabled={sizeIdx === 0}
              aria-label="Decrease text size"
              className={ghostBtn}
            >
              A−
            </button>
            <button
              onClick={() =>
                setSizeIdx((i) => Math.min(TEXT_SIZES.length - 1, i + 1))
              }
              disabled={sizeIdx === TEXT_SIZES.length - 1}
              aria-label="Increase text size"
              className={ghostBtn}
            >
              A+
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="text-center">
          <p className="font-serif text-sm text-amber-400/90">
            {storyData.genre || "A new story"}
            {storyData.genre ? " realm" : ""}
          </p>

          <h1 className="mt-5 text-balance font-serif text-3xl italic leading-tight text-amber-100 sm:text-5xl">
            {title}
          </h1>

          <div className="mx-auto my-8 h-px w-24 bg-amber-400/50" />

          {storyData.theme && (
            <p className="mx-auto max-w-md text-sm leading-6 text-[#c5b9a5]/70">
              {storyData.theme}
            </p>
          )}
          <p className="mt-3 text-xs text-[#c5b9a5]/50">{readMins} min read</p>
        </header>

        <div className="my-12 border-t border-amber-500/10" />

        {/* Story body */}
        <div
          className={`space-y-6 font-serif text-[#e4d8c5]/90 print:text-black ${TEXT_SIZES[sizeIdx]}`}
        >
          {paragraphs.map((p, i) => (
            <p
              key={i}
              className={`whitespace-pre-line ${
                i === 0 && startsWithLatin
                  ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-amber-300"
                  : ""
              }`}
            >
              {p}
            </p>
          ))}
        </div>

        {/* Footer actions */}
        <footer className="mt-16 border-t border-amber-500/20 pt-8 text-center print:hidden">
          <p className="mb-6 font-serif text-lg italic text-amber-200/60">
            Every ending is another beginning.
          </p>

          <div className="mb-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={toggleListen}
              disabled={!canSpeak}
              aria-pressed={speaking}
              className={`${ghostBtn} inline-flex items-center gap-2 whitespace-nowrap`}
            >
              <svg
                viewBox="0 0 24 24"
                className="block h-3.5 w-3.5 shrink-0"
                fill="currentColor"
                aria-hidden="true"
              >
                {speaking ? (
                  <rect x="5" y="5" width="14" height="14" rx="1.5" />
                ) : (
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                )}
              </svg>
              {speaking ? "Stop" : "Listen"}
            </button>
            <button onClick={copyStory} className={ghostBtn}>
              Copy story
            </button>
            <button onClick={shareStory} className={ghostBtn}>
              Share
            </button>
            <button onClick={downloadStory} className={ghostBtn}>
              Download .txt
            </button>
            <button onClick={() => window.print()} className={ghostBtn}>
              Print
            </button>
            {shareLinks.map(([name, href]) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={ghostBtn}
              >
                {name}
              </a>
            ))}
          </div>
          <button
            onClick={() => navigate("/")}
            className="border border-amber-400/50 bg-amber-500/10 px-8 py-3 font-serif text-amber-200 transition-colors hover:bg-amber-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Create another story
          </button>
        </footer>
      </article>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-30 -translate-x-1/2 border border-amber-400/40 bg-[#1a1713] px-5 py-2.5 font-serif text-sm text-amber-100 shadow-xl transition-opacity duration-200 print:hidden ${
          notice ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {notice}
      </div>
    </main>
  );
}

export default StoryResult;
