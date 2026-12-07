
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Lenis from "lenis";

import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import StoryCreator from "./components/StoryCreator.jsx";
import About from "./components/About.jsx";
import MyStorie from "./components/MyStorie.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import Footer from "./components/Footer.jsx";
import StoryResult from "./pages/StoryResult.jsx";

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <StoryCreator />
      <About />
      <MyStorie />
      <HowItWorks />
      <Footer />
    </>
  );
}

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    let rafId;

    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/story" element={<StoryResult />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
