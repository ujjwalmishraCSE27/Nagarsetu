import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Menu, Sparkles, X, ShieldCheck } from "lucide-react";
import { navLinks } from "../data/dummyData";

// Premium Spring Transition
const springConfig = { type: "spring", stiffness: 400, damping: 30 };

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  // Dynamic height/opacity based on scroll
  const navPadding = useTransform(scrollY, [0, 100], ["0.9rem", "0.55rem"]);
  const navBackground = useTransform(
    scrollY,
    [0, 100],
    ["rgba(255, 255, 255, 0.7)", "rgba(255, 255, 255, 0.9)"]
  );

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", updateScrolled);
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  const handleNavClick = (href) => {
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setIsOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] px-4 py-2 transition-all duration-500">
      <motion.nav
        style={{ backgroundColor: navBackground, paddingBlock: navPadding }}
        className={`relative mx-auto max-w-7xl w-full flex items-center justify-between rounded-[2rem] border border-white/40 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] backdrop-blur-xl transition-all duration-300 ${
          scrolled ? "border-blue-200/50 shadow-2xl" : ""
        }`}
      >
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-[2rem]">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              x: [-20, 20, -20],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1/2 -left-1/4 h-[200%] w-[100%] bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_50%)]"
          />
        </div>

        {/* LOGO SECTION */}
        <div className="flex items-center gap-3 pl-1">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative cursor-pointer group"
            onClick={() => handleNavClick("#home")}
          >
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 opacity-20 blur transition duration-1000 group-hover:opacity-40" />
            <div className="relative flex items-center gap-3 rounded-xl bg-white/80 p-1.5 pr-3">
              <img
                src="/log.png"
                alt="Logo"
                className="h-10 w-10 rounded-lg object-contain shadow-sm"
              />
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600/80 leading-none">
                  NagarSetu
                </span>
                <span className="text-[13px] font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
                  Prayagraj
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-full border border-slate-200/50">
          {navLinks.map((link) => (
            <motion.button
              key={link.href}
              onClick={() => handleNavClick(link.href)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-5 py-2 text-sm font-semibold text-slate-600 transition-all hover:text-blue-600"
            >
              <span className="relative z-10">{link.label}</span>
              <motion.div
                layoutId="nav-pill"
                className="absolute inset-0 z-0 rounded-full bg-white shadow-sm opacity-0 group-hover:opacity-100"
                transition={springConfig}
              />
            </motion.button>
          ))}
        </div>

        {/* ACTION BUTTON */}
        <div className="hidden md:flex items-center pr-2">
          <motion.button
            whileHover={{ scale: 1.02, translateY: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleNavClick("#login")}
            className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-slate-950 px-5 py-2 text-sm font-bold text-white transition-all hover:shadow-[0_10px_20px_-10px_rgba(30,41,59,0.5)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="relative z-10">Portal Login</span>
            <ArrowRight className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </motion.button>
        </div>

        {/* MOBILE TOGGLE */}
        <div className="md:hidden pr-4">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl bg-slate-100 text-slate-900"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* MOBILE OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/40 bg-white/90 backdrop-blur-2xl md:hidden"
          >
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 mb-4 text-blue-600 bg-blue-50 w-fit px-3 py-1 rounded-full">
                <Sparkles size={14} className="animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Digital Governance</span>
              </div>
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 text-left font-semibold text-slate-700 hover:bg-blue-600 hover:text-white transition-all group"
                >
                  {link.label}
                  <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
              <button 
                onClick={() => handleNavClick("#login")}
                className="w-full mt-4 p-4 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center gap-2"
              >
                <ShieldCheck size={18} />
                Access Portal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
