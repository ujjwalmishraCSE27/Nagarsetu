import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import StackCarousel from "./StackCarousel";
import { stackCarouselImages } from "../data/dummyData";

const logoSwapTransition = {
  type: "spring",
  stiffness: 120,
  damping: 14,
  duration: 0.6,
};

const LogoSide = ({ src, alt, imageClassName = "" }) => (
  <div className="flex-1 p-1 sm:p-2">
    <div className="mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28 lg:h-32 lg:w-32">
      <img
        src={src}
        alt={alt}
        className={`h-full w-full rounded-[1.3rem] object-contain ${imageClassName}`}
      />
    </div>
  </div>
);
export const LogoSwapPanel = ({ className = "" }) => {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setFlipped((prev) => !prev);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`w-full [perspective:1000px] overflow-visible ${className}`}>
      <motion.div
        initial={{ rotateY: 0, scale: 1, boxShadow: "none" }}
        animate={{
          rotateY: flipped ? 180 : 0,
          scale: flipped ? 1.03 : 1,
          boxShadow: "none",
        }}
        transition={logoSwapTransition}
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        className="relative h-[220px] sm:h-[250px] lg:h-[280px]"
      >
        {/* Front Side */}
        <div
          style={{ backfaceVisibility: "hidden", transformStyle: "preserve-3d" }}
          className="absolute inset-0 flex items-center justify-center gap-4 sm:gap-6 -translate-x-2 sm:-translate-x-3"
        >
          <LogoSide
            src="/log.png"
            alt="NagarSetu logo"
            imageClassName="scale-[1.18]"
          />
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-cyan-500 to-emerald-500 text-xl font-black text-white shadow-[0_18px_40px_-18px_rgba(37,99,235,0.5)] sm:h-16 sm:w-16 sm:text-2xl">
            X
          </div>
          <LogoSide
            src="/gallery/prayagraj-nagar-nigam.png"
            alt="Prayagraj Nagar Nigam logo"
            imageClassName="scale-100"
          />
        </div>

        {/* Back Side */}
        <div
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            transformStyle: "preserve-3d",
          }}
          className="absolute inset-0 flex items-center justify-center gap-4 sm:gap-6 -translate-x-2 sm:-translate-x-3"
        >
          <LogoSide
            src="/gallery/prayagraj-nagar-nigam.png"
            alt="Prayagraj Nagar Nigam logo"
            imageClassName="scale-100"
          />
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-cyan-500 to-emerald-500 text-xl font-black text-white shadow-[0_18px_40px_-18px_rgba(37,99,235,0.5)] sm:h-16 sm:w-16 sm:text-2xl">
            X
          </div>
          <LogoSide
            src="/log.png"
            alt="NagarSetu logo"
            imageClassName="scale-[1.18]"
          />
        </div>
      </motion.div>
    </div>
  );
};

const HeroMediaBlock = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.75, delay: 0.08 }}
    className="mx-auto max-w-5xl overflow-hidden rounded-[1.5rem] bg-white/72 shadow-[0_18px_44px_-26px_rgba(15,23,42,0.16)] backdrop-blur-md"
  >
    <StackCarousel images={stackCarouselImages} />
  </motion.div>
);

export default HeroMediaBlock;
