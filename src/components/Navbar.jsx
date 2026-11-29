
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";

const edge =
  "repeating-linear-gradient(0deg, rgba(120,90,50,.06) 0, rgba(120,90,50,.06) 1px, transparent 1px, transparent 3px)";

const pages = [
  { color: "#e4d3aa", y: 31, sx: 0.99, rot: -0.18, delay: 0.02 },
  { color: "#f2e8cb", y: 23, sx: 0.9925, rot: 0.18, delay: 0.05 },
  { color: "#e6d7b0", y: 15, sx: 0.995, rot: 0, delay: 0.08 },
  { color: "#efe3c2", y: 7, sx: 0.9975, rot: -0.18, delay: 0.11 },
];

const pageVariants = {
  rest: {
    y: 0,
    scaleX: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 420, damping: 34, mass: 0.6 },
  },
  hover: (p) => ({
    y: p.y,
    scaleX: p.sx,
    rotate: p.rot,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 19, 
      mass: 0.7,
      delay: p.delay,
    },
  }),
};

const links = [
  ["Home", "#home"],
  ["Explore Zones", "#zones"],
  ["About", "#about"],
];

const drawerLinks = [...links, ["My Stories", "#library"]];

// Mobile drawer: back pages slide in first, front page last
const drawerBack = [
  { color: "#9c8058", x: -24, delay: 0 },
  { color: "#b09468", x: -16, delay: 0.07 },
  { color: "#d1b990", x: -8, delay: 0.14 },
];
const FRONT_DELAY = 0.2;
const OFFSCREEN = 360;

function Navbar() {
  const reduce = useReducedMotion();
  const navRef = useRef(null);
  const closeRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (menuOpen) closeRef.current?.focus();

    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Close the drawer, then scroll to the section below the sticky navbar.
  // If the section isn't on this page, go to /#section.
  const goTo = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    document.body.style.overflow = "";

    const el = document.getElementById(href.slice(1));
    if (!el) {
      window.location.href = `/${href}`;
      return;
    }

    setTimeout(() => {
      const offset = navRef.current?.offsetHeight ?? 64;
      const top = el.getBoundingClientRect().top + window.scrollY - offset - 8;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      window.history.replaceState(null, "", href);
    }, 80);
  };

  const drawerSpring = (delay) =>
    reduce
      ? { duration: 0 }
      : { type: "spring", stiffness: 260, damping: 26, delay };

  return (
    <div ref={navRef} className="sticky top-0 z-50 w-full">
      <motion.div
        className="relative w-full"
        initial="rest"
        animate="rest"
        whileHover={reduce ? "rest" : "hover"}
      >
        {/* Paperback pages */}
        {pages.map((page, i) => (
          <motion.div
            key={i}
            custom={page}
            variants={pageVariants}
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundColor: page.color,
              backgroundImage: edge,
              borderLeft: "1px solid rgba(110,82,48,.4)",
              borderRight: "1px solid rgba(110,82,48,.4)",
              borderBottom: "1px solid rgba(96,68,36,.6)",
              borderRadius: "0 0 55% 55% / 0 0 7px 7px",
              boxShadow:
                "0 1px 2px rgba(60,36,12,.3), inset 0 -2px 3px rgba(255,255,255,.35), inset 0 6px 8px -4px rgba(60,36,12,.3)",
              transformOrigin: "top center",
              willChange: "transform",
            }}
          />
        ))}

        {/* Main parchment  */}
        <div
          className="navbar relative z-10 min-h-16 w-full overflow-hidden border border-[#a88a59]/50 px-4 text-[#302417] shadow-md md:px-8"
          style={{
            backgroundImage: `
              radial-gradient(ellipse at 0% 50%, rgba(112,73,34,.18), transparent 28%),
              radial-gradient(ellipse at 100% 50%, rgba(112,73,34,.18), transparent 28%),
              radial-gradient(ellipse at 50% 0%, rgba(255,249,224,.65), transparent 55%),
              repeating-linear-gradient(0deg, transparent 0px, rgba(110,75,35,.045) 1px, transparent 4px),
              linear-gradient(105deg, #d9c39a, #f0e1c0 48%, #dfc99f)
            `,
          }}
        >
          {/* Antique paper texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage: `
                radial-gradient(circle at 8% 20%, rgba(91,55,23,.25) 0px, transparent 2px),
                radial-gradient(circle at 92% 72%, rgba(91,55,23,.2) 0px, transparent 3px),
                radial-gradient(ellipse at 20% 100%, rgba(112,73,34,.12), transparent 35%),
                radial-gradient(ellipse at 80% 0%, rgba(112,73,34,.12), transparent 35%)
              `,
            }}
          />

          {/* Gold engraved lines */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a77b36]/80 to-transparent" />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#a77b36]/60 to-transparent" />

          {/* Logo */}
          <div className="navbar-start relative z-10">
            <a
              href="#home"
              className="btn btn-ghost gap-1 px-2 text-xl font-bold tracking-tight text-[#302417] hover:bg-[#8b642c]/10"
            >
              <span className="text-2xl text-[#93651f]">✦</span>
              <span>
                Kahan<span className="text-[#93651f]">AI</span>
              </span>
            </a>
          </div>

          {/* Desktop nav */}
          <div className="navbar-center relative z-10 hidden md:flex">
            <ul className="menu menu-horizontal items-center gap-1 px-1 text-sm font-semibold">
              {links.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className="rounded-full px-4 text-[#59452d]/80 transition-colors duration-200 hover:bg-[#93651f]/10 hover:text-[#704713]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="navbar-end relative z-10 gap-2">
            <a
              href="#library"
              className="btn btn-ghost btn-sm hidden border-[#8b642c]/30 text-[#59452d] hover:border-[#93651f]/50 hover:bg-[#93651f]/10 hover:text-[#704713] sm:flex"
            >
              My Stories
            </a>

            <a
              href="#create"
              className="btn btn-sm h-10 border-[#704713] bg-[#704713] px-4 font-semibold text-[#f5e8ca] shadow-[0_3px_12px_rgba(75,45,15,0.25)] transition-colors duration-200 hover:border-[#56350e] hover:bg-[#56350e]"
            >
              <span>✦</span>
              Create Story
              <span>↗</span>
            </a>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
              className="btn btn-square btn-ghost border border-[#8b642c]/30 text-[#704713] hover:border-[#93651f]/50 hover:bg-[#93651f]/10 md:hidden"
            >
              ☰
            </button>
          </div>

          {/* Corner details */}
          <div className="pointer-events-none absolute left-1 top-1 h-4 w-4 border-l border-t border-[#9b753e]/70" />
          <div className="pointer-events-none absolute bottom-1 right-1 h-4 w-4 border-b border-r border-[#9b753e]/70" />

          {/* Center ornament */}
          <div className="pointer-events-none absolute bottom-1 left-1/2 hidden -translate-x-1/2 text-[8px] tracking-[0.5em] text-[#93651f]/50 md:block">
            ✦ ───── ✦ ───── ✦
          </div>
        </div>
      </motion.div>

      {/* Mobile drawer (portal keeps it outside the sticky navbar) */}
      {createPortal(
        <div
          id="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          aria-hidden={!menuOpen}
          className={`md:hidden ${
            menuOpen ? "visible" : "invisible transition-[visibility] delay-700 duration-0"
          }`}
        >
          <motion.div
            className="fixed inset-0 z-[60] bg-black/55"
            initial={false}
            animate={{ opacity: menuOpen ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
            onClick={() => setMenuOpen(false)}
          />

          {/* Back pages */}
          {drawerBack.map((p, i) => (
            <motion.aside
              key={i}
              aria-hidden="true"
              className="pointer-events-none fixed right-0 top-0 z-[61] h-dvh w-[min(84vw,320px)] border-l border-[#6e5230]/50 shadow-[-6px_0_14px_rgba(0,0,0,0.35)]"
              style={{ backgroundColor: p.color, willChange: "transform" }}
              initial={false}
              animate={{ x: menuOpen ? p.x : OFFSCREEN }}
              transition={drawerSpring(menuOpen ? p.delay : FRONT_DELAY - p.delay)}
            />
          ))}

          {/* Front page */}
          <motion.aside
            className="fixed right-0 top-0 z-[62] flex h-dvh w-[min(84vw,320px)] flex-col overflow-y-auto border-l border-[#a88a59] bg-gradient-to-br from-[#d9c39a] via-[#f0e1c0] to-[#dfc99f] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-[#302417] shadow-[-14px_0_30px_rgba(0,0,0,0.45)]"
            style={{ willChange: "transform" }}
            initial={false}
            animate={{ x: menuOpen ? 0 : OFFSCREEN }}
            transition={drawerSpring(menuOpen ? FRONT_DELAY : 0)}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] tracking-[0.4em] text-[#7a5a2c]">KAHANAI</p>
                <h2 className="mt-1 font-serif text-2xl italic">Menu</h2>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded border border-[#8b642c]/40 text-lg text-[#704713] active:bg-[#93651f]/10"
              >
                ✕
              </button>
            </div>

            <div className="my-5 h-px bg-gradient-to-r from-[#a77b36]/70 via-[#a77b36]/30 to-transparent" />

            <nav>
              <ul>
                {drawerLinks.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      onClick={(e) => goTo(e, href)}
                      className="flex min-h-[52px] items-center gap-3 border-b border-[#6e5230]/25 px-1 py-2 font-serif text-xl active:bg-[#93651f]/10"
                    >
                      <span className="text-sm text-[#93651f]">✦</span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <a
              href="#create"
              onClick={(e) => goTo(e, "#create")}
              className="mt-8 flex h-12 items-center justify-center gap-2 border border-[#704713] bg-[#704713] font-semibold text-[#f5e8ca] shadow-[0_3px_12px_rgba(75,45,15,0.25)] active:bg-[#56350e]"
            >
              <span>✦</span>
              Create Story
              <span>↗</span>
            </a>

            <p className="mt-auto pt-8 text-center font-serif text-xs italic text-[#6b5a42]">
              Every legend deserves a first page.
            </p>
          </motion.aside>
        </div>,
        document.body
      )}
    </div>
  );
}

export default Navbar;
