import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import HeroHeadingBlock from "../components/HeroHeadingBlock";
import HeroMediaBlock, { LogoSwapPanel } from "../components/HeroMediaBlock";
import RealTimeDashboard from "../components/RealTimeDashboard";
import HeroMapSection from "../components/HeroMapSection";
import EventsSection from "../components/EventsSection";
import LoginSection from "../components/LoginSection";
import ProjectsCarousel from "../components/ProjectsCarousel";
import NewsSection from "../components/NewsSection";
import Footer from "../components/Footer";

const backdropFloat = (duration) => ({
  duration,
  repeat: Infinity,
  repeatType: "mirror",
  ease: "easeInOut",
});

const headingPrefix = "Welcome to ";
const animatedWord = "Nagar-सेतु";
const TYPE_SPEED = 40;
const BACK_SPEED = 25;
const BACK_DELAY = 2000;

const LandingPage = () => {
  const [prefixText, setPrefixText] = useState("");
  const [wordText, setWordText] = useState("");

  useEffect(() => {
    let index = 0;
    let timeoutId;
    const typePrefix = () => {
      setPrefixText(headingPrefix.slice(0, index + 1));
      index += 1;
      if (index < headingPrefix.length) {
        timeoutId = setTimeout(typePrefix, TYPE_SPEED);
      }
    };
    timeoutId = setTimeout(typePrefix, 60);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (prefixText.length !== headingPrefix.length) return undefined;
    let timeoutId;
    let current = 0;
    let deleting = false;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      if (!deleting) {
        current += 1;
        setWordText(animatedWord.slice(0, current));
        if (current === animatedWord.length) {
          deleting = true;
          timeoutId = setTimeout(tick, BACK_DELAY);
        } else {
          timeoutId = setTimeout(tick, TYPE_SPEED);
        }
        return;
      }
      current -= 1;
      setWordText(animatedWord.slice(0, current));
      if (current === 0) {
        deleting = false;
        timeoutId = setTimeout(tick, TYPE_SPEED);
      } else {
        timeoutId = setTimeout(tick, BACK_SPEED);
      }
    };
    timeoutId = setTimeout(tick, 120);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [prefixText]);

  const scrollToSection = (selector) => {
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Background Layer */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 opacity-80" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:90px_90px]" />
        <motion.div
          aria-hidden="true"
          className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.35),rgba(59,130,246,0))] blur-3xl"
          animate={{ x: [0, 120, -40], y: [0, 60, 10] }}
          transition={{ duration: 22, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute -bottom-32 right-10 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.28),rgba(14,165,233,0))] blur-3xl"
          animate={{ x: [0, -140, 40], y: [0, -50, 20] }}
          transition={{ duration: 26, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.22),rgba(16,185,129,0))] blur-3xl"
          animate={{ x: [0, 80, -80], y: [0, -70, 30] }}
          transition={{ duration: 28, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 flex flex-col w-full">
        <Navbar />
        
        <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
          
          {/* 1. TOP SECTION: HEADING + LOGO PAIR REPLACING THE PLACEHOLDER */}
          <section id="home" className="mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
              <div className="text-center lg:text-left">
                <HeroHeadingBlock
                  prefixText={prefixText}
                  wordText={wordText}
                  scrollToSection={scrollToSection}
                />
              </div>
              
              {/* Rotating Logo Pair Beside the Hero Heading */}
              <div className="flex justify-center lg:justify-end">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  className="w-full max-w-[22rem] sm:max-w-[31rem]"
                >
                  <LogoSwapPanel />
                </motion.div>
              </div>
            </div>
          </section>

          {/* 2. GALLERY & DASHBOARD SECTION */}
          <section className="mb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Prayagraj Gallery - 7/12 Columns */}
              <div className="lg:col-span-7 h-full bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b bg-slate-50/50 flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-blue-500" />
                   <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Prayagraj Gallery</h3>
                </div>
                <div className="p-4">
                  <HeroMediaBlock />
                </div>
              </div>

              {/* Real-Time Dashboard - 5/12 Columns */}
              <div className="lg:col-span-5 h-full bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b bg-slate-50/50 flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                   <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Real-Time City Pulse</h3>
                </div>
                <div className="p-4">
                  <RealTimeDashboard />
                </div>
              </div>

            </div>
          </section>

          {/* Sequential Sections */}
          <div className="flex flex-col gap-24">
            <LoginSection />
            <ProjectsCarousel />
            <HeroMapSection />
            <EventsSection />
            <NewsSection />
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
