import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import HeroHeadingBlock from "./HeroHeadingBlock";
import HeroMediaBlock from "./hero/HeroMediaBlock";
import HeroMapSection from "./hero/HeroMapSection";

const floatingTransition = (duration) => ({
  duration,
  repeat: Infinity,
  repeatType: "mirror",
  ease: "easeInOut",
});

const animatedGradientTransition = {
  duration: 16,
  repeat: Infinity,
  ease: "linear",
};

const headingPrefix = "Welcome to ";
const animatedWord = "Nagar-सेतु";
const TYPE_SPEED = 40;
const BACK_SPEED = 25;
const BACK_DELAY = 2000;

const Hero = () => {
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
    if (prefixText.length !== headingPrefix.length) {
      return undefined;
    }

    let timeoutId;
    let current = 0;
    let deleting = false;
    let cancelled = false;

    const tick = () => {
      if (cancelled) {
        return;
      }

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
    <section
      id="home"
      className="relative overflow-hidden bg-[#f8fafc] px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(37,99,235,0.14),transparent_26%),radial-gradient(circle_at_85%_18%,rgba(56,189,248,0.16),transparent_24%),radial-gradient(circle_at_78%_78%,rgba(16,185,129,0.14),transparent_25%),radial-gradient(circle_at_35%_72%,rgba(99,102,241,0.10),transparent_22%)]" />
        <motion.div
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={animatedGradientTransition}
          className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.7),rgba(255,255,255,0.15))] bg-[length:200%_200%]"
        />

        <motion.div
          animate={{ x: [0, 30, -10], y: [0, -20, 10], scale: [1, 1.08, 0.98] }}
          transition={floatingTransition(18)}
          className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(96,165,250,0.7),rgba(37,99,235,0.18)_48%,transparent_72%)] blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -24, 12], y: [0, 18, -14], scale: [1, 1.05, 1] }}
          transition={floatingTransition(20)}
          className="absolute right-[-4rem] top-[-2rem] h-80 w-80 rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(45,212,191,0.6),rgba(14,165,233,0.18)_52%,transparent_74%)] blur-3xl"
        />
        <motion.div
          animate={{ x: [0, 18, -18], y: [0, -14, 20], scale: [1, 1.12, 0.96] }}
          transition={floatingTransition(22)}
          className="absolute bottom-[-6rem] left-[28%] h-80 w-80 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.28),rgba(16,185,129,0.20)_50%,transparent_72%)] blur-3xl"
        />

        <motion.div
          animate={{ rotateX: [0, 16, 0], rotateY: [0, -14, 0], y: [-10, 10, -10] }}
          transition={floatingTransition(10)}
          className="absolute right-[9%] top-[16%] h-28 w-28 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.34),rgba(59,130,246,0.12))] shadow-[0_30px_60px_-30px_rgba(37,99,235,0.28)] backdrop-blur-md"
        />
        <motion.div
          animate={{ rotateX: [0, -14, 0], rotateY: [0, 18, 0], y: [12, -10, 12] }}
          transition={floatingTransition(11.5)}
          className="absolute right-[22%] top-[34%] h-20 w-20 rounded-[1.6rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.3),rgba(34,211,238,0.16))] shadow-[0_24px_50px_-26px_rgba(14,165,233,0.28)] backdrop-blur-md"
        />
        <motion.div
          animate={{ rotateX: [0, 14, 0], rotateY: [0, 12, 0], y: [-8, 12, -8] }}
          transition={floatingTransition(12.5)}
          className="absolute right-[7%] top-[48%] h-32 w-32 rounded-[2.2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.28),rgba(16,185,129,0.16))] shadow-[0_30px_60px_-30px_rgba(16,185,129,0.24)] backdrop-blur-md"
        />
        <motion.div
          animate={{ y: [-10, 10, -10], rotate: [0, 8, 0] }}
          transition={floatingTransition(8)}
          className="absolute right-[16%] top-[26%] h-16 w-16 rounded-[40%] bg-[linear-gradient(135deg,rgba(37,99,235,0.10),rgba(6,182,212,0.16))] blur-xl"
        />
        <motion.div
          animate={{ y: [10, -8, 10], rotate: [0, -6, 0] }}
          transition={floatingTransition(9.5)}
          className="absolute right-[28%] top-[58%] h-14 w-14 rounded-[38%] bg-[linear-gradient(135deg,rgba(16,185,129,0.12),rgba(59,130,246,0.12))] blur-xl"
        />
        <motion.div
          animate={{ rotate: [0, 180, 360], scale: [1, 1.08, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute left-[10%] top-[14%] h-40 w-40 rounded-full border border-blue-200/40"
        />
      </div>

      <div className="section-shell relative">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)] lg:items-center xl:gap-10">
          <HeroHeadingBlock
            prefixText={prefixText}
            wordText={wordText}
            scrollToSection={scrollToSection}
          />
          <HeroMediaBlock />
        </div>
      </div>
    </section>
  );
};

export default Hero;
