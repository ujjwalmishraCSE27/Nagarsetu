import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Megaphone,
  RefreshCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabaseClient";

const AQI_LOCATION = {
  name: "Prayagraj",
  latitude: 25.4358,
  longitude: 81.8463,
};

const aqiBands = [
  { min: 0, max: 50, label: "Good", tone: "bg-emerald-500", text: "text-white" },
  { min: 51, max: 100, label: "Moderate", tone: "bg-lime-500", text: "text-slate-900" },
  { min: 101, max: 150, label: "Unhealthy (SG)", tone: "bg-amber-500", text: "text-white" },
  { min: 151, max: 200, label: "Unhealthy", tone: "bg-orange-500", text: "text-white" },
  { min: 201, max: 300, label: "Very Unhealthy", tone: "bg-rose-500", text: "text-white" },
  { min: 301, max: 500, label: "Hazardous", tone: "bg-rose-700", text: "text-white" },
];

const formatTime = (value) => {
  if (!value) return "--";
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const sparkleSpecs = [
  { id: 1, left: "8%", top: "14%", size: 5, delay: 0 },
  { id: 2, left: "22%", top: "46%", size: 3, delay: 1.2 },
  { id: 3, left: "42%", top: "18%", size: 4, delay: 0.6 },
  { id: 4, left: "64%", top: "36%", size: 3, delay: 0.9 },
  { id: 5, left: "78%", top: "12%", size: 5, delay: 1.6 },
  { id: 6, left: "86%", top: "54%", size: 4, delay: 0.3 },
 ];

const metricSpring = {
  type: "spring",
  stiffness: 140,
  damping: 18,
};

const RealTimeDashboard = () => {
  const [counts, setCounts] = useState({ total: 0, resolved: 0 });
  const [countsLoading, setCountsLoading] = useState(true);
  const [countsError, setCountsError] = useState("");
  const [aqiData, setAqiData] = useState({ value: null, updatedAt: null });
  const [aqiError, setAqiError] = useState("");
  const [mayorAction, setMayorAction] = useState(null);
  const [mayorError, setMayorError] = useState("");
  const [lastRefresh, setLastRefresh] = useState(null);

  const aqiStatus = useMemo(() => {
    const value = aqiData.value;
    if (value === null || Number.isNaN(value)) {
      return { label: "Unavailable", tone: "bg-slate-200", text: "text-slate-500" };
    }
    return (
      aqiBands.find((band) => value >= band.min && value <= band.max) ||
      { label: "Unknown", tone: "bg-slate-200", text: "text-slate-500" }
    );
  }, [aqiData.value]);

  useEffect(() => {
    let mounted = true;

    const fetchCounts = async () => {
      const [activeResult, resolvedResult, rejectedResult] = await Promise.all([
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .or("removed.is.null,removed.eq.false"),
        supabase
          .from("resolved_complaints")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("rejected_complaints")
          .select("id", { count: "exact", head: true }),
      ]);

      if (!mounted) return;

      const error = activeResult.error || resolvedResult.error || rejectedResult.error;
      if (error) {
        setCountsError("Live complaint totals are unavailable.");
        setCountsLoading(false);
        return;
      }

      const activeCount = activeResult.count ?? 0;
      const resolvedCount = resolvedResult.count ?? 0;
      const rejectedCount = rejectedResult.count ?? 0;

      setCounts({
        total: activeCount + resolvedCount + rejectedCount,
        resolved: resolvedCount,
      });
      setCountsLoading(false);
      setCountsError("");
      setLastRefresh(new Date().toISOString());
    };

    fetchCounts();

    const channel = supabase
      .channel("homepage-complaints")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "complaints" },
        fetchCounts
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "resolved_complaints" },
        fetchCounts
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rejected_complaints" },
        fetchCounts
      )
      .subscribe();

    const interval = setInterval(fetchCounts, 120000);

    return () => {
      mounted = false;
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchAqi = async () => {
      try {
        const response = await fetch(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${AQI_LOCATION.latitude}&longitude=${AQI_LOCATION.longitude}&current=us_aqi&timezone=auto`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch AQI");
        }
        const payload = await response.json();
        const value = payload?.current?.us_aqi ?? null;
        if (!mounted) return;
        setAqiData({ value, updatedAt: new Date().toISOString() });
        setAqiError("");
      } catch (error) {
        if (!mounted) return;
        setAqiError("AQI feed is offline.");
      }
    };

    fetchAqi();
    const interval = setInterval(fetchAqi, 300000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchMayorAction = async () => {
      const { data, error } = await supabase
        .from("mayor_actions")
        .select("id,title,summary,status,updated_at")
        .order("updated_at", { ascending: false })
        .limit(1);

      if (!mounted) return;

      if (error) {
        setMayorError("Mayor action feed unavailable.");
        return;
      }

      const latest = Array.isArray(data) ? data[0] : null;
      setMayorAction(latest || null);
      setMayorError("");
    };

    fetchMayorAction();

    const channel = supabase
      .channel("homepage-mayor-action")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mayor_actions" },
        fetchMayorAction
      )
      .subscribe();

    const interval = setInterval(fetchMayorAction, 180000);

    return () => {
      mounted = false;
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative h-full overflow-hidden rounded-[1.5rem] border border-slate-200/70 bg-gradient-to-br from-white via-white/90 to-cyan-50/70 p-4 shadow-[0_18px_44px_-26px_rgba(15,23,42,0.2)] backdrop-blur"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.28),rgba(56,189,248,0))] blur-2xl" />
        <div className="absolute -bottom-10 left-6 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(129,140,248,0.22),rgba(129,140,248,0))] blur-2xl" />
        {sparkleSpecs.map((sparkle) => (
          <motion.span
            key={sparkle.id}
            className="absolute rounded-full bg-white/80 shadow-[0_0_12px_rgba(56,189,248,0.65)]"
            style={{
              left: sparkle.left,
              top: sparkle.top,
              height: sparkle.size,
              width: sparkle.size,
            }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.9] }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: sparkle.delay,
            }}
          />
        ))}
      </div>

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-500">
            Real-time dashboard
          </p>
          <h3 className="mt-1 font-display text-[18px] font-semibold text-slate-950">
            City pulse overview
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Live civic signals for {AQI_LOCATION.name}.
          </p>
        </div>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white"
        >
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10"
          >
            <Activity className="h-3 w-3" />
          </motion.span>
          Live
        </motion.div>
      </div>

      <div className="relative mt-3 grid gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, ...metricSpring }}
          className="rounded-xl border border-slate-100 bg-white/80 p-3 shadow-[0_12px_32px_-20px_rgba(37,99,235,0.35)]"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Total complaints registered
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-slate-950">
                {countsLoading ? "..." : counts.total.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600/10 text-blue-700">
              <ClipboardList className="h-4 w-4" />
            </div>
          </div>
          {countsError ? (
            <p className="mt-2 text-xs text-rose-500">{countsError}</p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Sum of active, resolved, and rejected complaint tables.
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, ...metricSpring }}
          className="rounded-xl border border-slate-100 bg-white/80 p-3 shadow-[0_12px_32px_-20px_rgba(16,185,129,0.35)]"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Total complaints resolved
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-slate-950">
                {countsLoading ? "..." : counts.resolved.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">Resolved complaint archive.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, ...metricSpring }}
          className="rounded-xl border border-slate-100 bg-white/80 p-3 shadow-[0_12px_32px_-20px_rgba(245,158,11,0.35)]"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                AQI level (US AQI)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <p className="font-display text-2xl font-semibold text-slate-950">
                  {aqiData.value ?? "--"}
                </p>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${aqiStatus.tone} ${aqiStatus.text}`}
                >
                  {aqiStatus.label}
                </span>
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/10 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          {aqiError ? (
            <p className="mt-2 text-xs text-rose-500">{aqiError}</p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Updated at {formatTime(aqiData.updatedAt)} local time.
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, ...metricSpring }}
          className="rounded-xl border border-slate-100 bg-white/80 p-3 shadow-[0_12px_32px_-20px_rgba(99,102,241,0.35)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Mayor action
              </p>
              <p className="mt-2 text-[13px] font-semibold text-slate-900">
                {mayorAction?.title || "Awaiting mayor update"}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {mayorAction?.summary || "Latest decision will appear here once published."}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-700">
              <Megaphone className="h-4 w-4" />
            </div>
          </div>
          {mayorError ? (
            <p className="mt-2 text-xs text-rose-500">{mayorError}</p>
          ) : mayorAction?.status ? (
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Status: {mayorAction.status}
            </p>
          ) : null}
        </motion.div>
      </div>

      <div className="relative mt-3 flex items-center justify-between text-[11px] text-slate-400">
        <span>Auto-refreshes every few minutes.</span>
        <span className="inline-flex items-center gap-2">
          <RefreshCcw className="h-3 w-3" />
          {lastRefresh ? `Last sync ${formatTime(lastRefresh)}` : "Syncing..."}
        </span>
      </div>
    </motion.div>
  );
};

export default RealTimeDashboard;
