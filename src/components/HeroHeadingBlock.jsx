import { motion } from "framer-motion";
import { ArrowRight, BellRing, Sparkles } from "lucide-react";

const heroContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 140,
      damping: 20,
      mass: 0.9,
    },
  },
};

const animatedWord = "Nagar-सेतु";

const HeroHeadingBlock = ({ prefixText, wordText, scrollToSection }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={heroContainerVariants}
    className="text-center lg:text-left"
  >
    <motion.div
      variants={heroItemVariants}
      className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-blue-700 shadow-[0_8px_30px_rgba(37,99,235,0.08)] backdrop-blur-sm"
    >
      <Sparkles className="h-4 w-4" />
      Trusted civic services platform
    </motion.div>
    <motion.div variants={heroItemVariants} className="relative max-w-[42rem]">
      <div className="absolute -left-4 top-3 hidden h-20 w-20 rounded-full bg-blue-200/30 blur-2xl lg:block" />
      <h1 className="font-hero relative text-[1.72rem] font-normal leading-[1.2] sm:text-[2.08rem] lg:text-[2.5rem] xl:text-[2.78rem]">
        <span className="bg-[linear-gradient(135deg,#0f172a_0%,#1e40af_38%,#0891b2_74%,#059669_100%)] bg-clip-text text-transparent drop-shadow-[0_8px_32px_rgba(37,99,235,0.12)]">
          {prefixText}
        </span>
        <span className="relative inline-block min-w-[6.6ch] overflow-visible pt-[0.16em] pr-[0.14em] align-top">
          <span className="invisible bg-[linear-gradient(135deg,#0f172a_0%,#1e40af_38%,#0891b2_74%,#059669_100%)] bg-clip-text text-transparent">
            {animatedWord}
          </span>
          <span className="absolute inset-0 whitespace-nowrap overflow-visible bg-[linear-gradient(135deg,#0f172a_0%,#1e40af_38%,#0891b2_74%,#059669_100%)] bg-clip-text text-transparent">
            {wordText}
          </span>
        </span>
      </h1>
    </motion.div>
    <motion.p
      variants={heroItemVariants}
      className="mt-5 max-w-2xl text-base font-medium leading-8 text-slate-600 sm:text-lg sm:leading-9 lg:max-w-3xl"
    >
      AI powered municipal services platform
    </motion.p>

    <motion.div
      variants={heroItemVariants}
      className="mt-8 flex flex-col gap-3 sm:flex-row lg:justify-start"
    >
      <motion.button
        type="button"
        onClick={() => scrollToSection("#services")}
        whileHover={{
          scale: 1.02,
          y: -3,
          boxShadow: "0 22px 36px rgba(37,99,235,0.28)",
        }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
      >
        Explore Services
        <motion.span
          aria-hidden="true"
          whileHover={{ x: 4 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="inline-flex"
        >
          <ArrowRight className="h-4 w-4" />
        </motion.span>
      </motion.button>
      <button
        type="button"
        onClick={() => scrollToSection("#news")}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-sm transition hover:text-blue-700"
      >
        Latest Updates
        <BellRing className="h-4 w-4" />
      </button>
    </motion.div>
  </motion.div>
);

export default HeroHeadingBlock;
