import {
  BarChart3,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { Bar, Line, Pie } from "react-chartjs-2";
import { useEffect, useMemo, useState } from "react";
import { adminAreaDistribution, adminPerformanceMetrics } from "../../data/dummyData";
import { chartDefaults } from "./chartConfig";
import ChartCard from "./components/ChartCard";
import MetricCard from "./components/MetricCard";
import { supabase } from "../../lib/supabaseClient";

/* ─────────────────────────── Design tokens (injected once) ──────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

  :root {
  --bg-base:       #f7f7fb;
  --bg-surface:    #ffffff;
  --bg-raised:     #f1f3fb;
  --bg-overlay:    rgba(255,255,255,0.78);

  --border:        rgba(15,23,42,0.10);
  --border-hover:  rgba(15,23,42,0.18);
  --border-accent: rgba(124,58,237,0.30);

  --text-primary:  #0f172a;
  --text-secondary:#475569;
  --text-muted:    #94a3b8;

  --accent:        #7c3aed;
  --accent-soft:   rgba(124,58,237,0.12);
  --accent-glow:   rgba(124,58,237,0.22);
  --green:         #10b981;
  --orange:        #f59e0b;
  --rose:          #f43f5e;
  --sky:           #0ea5e9;

  --radius-card:   16px;
  --radius-pill:   999px;
  --shadow-card:   0 0 0 1px var(--border), 0 8px 40px -8px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.10);
  --shadow-glow:   0 0 0 3px var(--accent-glow), 0 8px 32px var(--accent-glow);

  --font-display:  'Syne', sans-serif;
  --font-body:     'DM Sans', sans-serif;
  --ease-spring:   cubic-bezier(0.34,1.56,0.64,1);
  --ease-smooth:   cubic-bezier(0.25,0.46,0.45,0.94);
}

  /* ── Reset & base ── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; }

  .db-root {
    font-family: var(--font-body);
    background: var(--bg-base);
    min-height: 100vh;
    color: var(--text-primary);
    padding: 32px 28px 64px;
    position: relative;
    overflow-x: hidden;
  }

  /* ── Mesh gradient canvas ── */
  .db-mesh {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background:
      radial-gradient(ellipse 55% 35% at 15% 10%,  rgba(124,58,237,0.12) 0%, transparent 70%),
      radial-gradient(ellipse 45% 30% at 85% 5%,   rgba(14,165,233,0.10) 0%, transparent 65%),
      radial-gradient(ellipse 60% 40% at 70% 90%,  rgba(16,185,129,0.08)  0%, transparent 70%),
      radial-gradient(ellipse 50% 35% at 5%  80%,  rgba(244,63,94,0.06)  0%, transparent 65%);
  }

  .db-content { position: relative; z-index: 1; }

  /* ── Staggered entrance animations ── */
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.5; transform: scale(0.8); }
  }

  .db-root .db-header      { animation: fadeSlideUp 0.55s var(--ease-smooth) 0.05s both; }
  .db-root .db-metrics     { animation: fadeSlideUp 0.55s var(--ease-smooth) 0.15s both; }
  .db-root .db-charts-top  { animation: fadeSlideUp 0.55s var(--ease-smooth) 0.25s both; }
  .db-root .db-charts-bot  { animation: fadeSlideUp 0.55s var(--ease-smooth) 0.35s both; }

  /* ── Header ── */
  .db-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 32px;
    gap: 16px;
  }
  .db-header-left {}
  .db-title {
    font-family: var(--font-display);
    font-size: clamp(22px, 3vw, 28px);
    font-weight: 700;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    line-height: 1.1;
  }
  .db-subtitle {
    font-size: 13px;
    color: var(--text-secondary);
    margin-top: 4px;
    font-weight: 400;
    letter-spacing: 0.01em;
  }
  .db-subtitle strong {
    color: var(--accent);
    font-weight: 500;
  }

  /* Live badge */
  .db-live-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(16,185,129,0.12);
    border: 1px solid rgba(16,185,129,0.25);
    border-radius: var(--radius-pill);
    padding: 5px 12px;
    font-size: 11px;
    font-weight: 600;
    color: var(--green);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-top: 2px;
  }
  .db-live-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--green);
    animation: pulse-dot 2s ease-in-out infinite;
  }

  /* ── Metric cards grid ── */
  .db-metrics {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    margin-bottom: 24px;
  }

  /* We override MetricCard wrapper via a parent class trick */
  .db-metric-wrap {
    background: var(--bg-raised);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    padding: 22px 22px 20px;
    box-shadow: var(--shadow-card);
    transition: border-color 0.2s, transform 0.2s var(--ease-spring), box-shadow 0.2s;
    cursor: default;
    position: relative;
    overflow: hidden;
  }
  .db-metric-wrap::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-card);
    background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 60%);
    pointer-events: none;
  }
  .db-metric-wrap:hover {
    border-color: var(--border-hover);
    transform: translateY(-2px);
    box-shadow: 0 0 0 1px var(--border-hover), 0 16px 48px -8px rgba(0,0,0,0.65), 0 4px 12px rgba(0,0,0,0.4);
  }

  .db-metric-accent-bar {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    border-radius: var(--radius-card) var(--radius-card) 0 0;
  }

  .db-metric-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .db-metric-icon-wrap {
    width: 36px; height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .db-metric-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 6px;
  }
  .db-metric-value {
    font-family: var(--font-display);
    font-size: clamp(26px, 3.5vw, 34px);
    font-weight: 700;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    line-height: 1;
  }
  .db-metric-delta {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 6px;
    font-weight: 400;
  }

  /* ── Chart section grids ── */
  .db-charts-top {
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;
    margin-bottom: 16px;
    align-items: stretch;
  }
  @media (min-width: 1024px) {
    .db-charts-top { grid-template-columns: 2fr 1fr; }
  }

  .db-charts-bot {
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;
    align-items: stretch;
  }
  @media (min-width: 1024px) {
    .db-charts-bot { grid-template-columns: repeat(3, 1fr); }
  }

  /* ── Glass card ── */
  .db-glass-card {
    background: var(--bg-overlay);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    padding: 22px;
    box-shadow: var(--shadow-card);
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s;
    display: flex;
    flex-direction: column;
    min-height: 320px;
  }
  .db-glass-card::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-card);
    background: linear-gradient(135deg, rgba(15,23,42,0.03) 0%, transparent 50%);
    pointer-events: none;
  }
  .db-glass-card:hover { border-color: var(--border-hover); }

  /* ── Card headings ── */
  .db-card-title {
    font-family: var(--font-display);
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.01em;
    margin-bottom: 2px;
  }
  .db-card-subtitle {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 400;
    margin-bottom: 16px;
  }

  .db-chart-body {
    flex: 1;
    display: flex;
    align-items: center;
  }

  .db-chart-body canvas {
    max-height: 260px !important;
    width: 100% !important;
  }

  /* ── Trend toggle pills ── */
  .db-pill-group {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 16px;
  }
  .db-pill {
    border-radius: var(--radius-pill);
    border: 1px solid var(--border);
    padding: 5px 14px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--text-secondary);
    background: transparent;
    cursor: pointer;
    transition: all 0.18s var(--ease-smooth);
    font-family: var(--font-body);
  }
  .db-pill:hover {
    border-color: var(--border-accent);
    color: var(--accent);
    background: var(--accent-soft);
  }
  .db-pill--active {
    border-color: var(--accent);
    background: var(--accent);
    color: #fff;
    box-shadow: 0 0 16px var(--accent-glow);
  }
  .db-pill--active:hover {
    background: var(--accent);
    color: #fff;
    transform: scale(0.97);
  }
  .db-pill:active { transform: scale(0.95); }

  /* ── Performance metrics list ── */
  .db-perf-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: rgba(15,23,42,0.03);
    padding: 11px 16px;
    margin-bottom: 8px;
    transition: border-color 0.15s, background 0.15s;
  }
  .db-perf-row:last-child { margin-bottom: 0; }
  .db-perf-row:hover {
    border-color: var(--border-hover);
    background: rgba(15,23,42,0.05);
  }
  .db-perf-label { font-size: 12px; color: var(--text-secondary); font-weight: 400; }
  .db-perf-value {
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.01em;
  }

  /* ── Sector distribution bars ── */
  .db-sector-row { margin-bottom: 14px; }
  .db-sector-row:last-child { margin-bottom: 0; }
  .db-sector-meta {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .db-sector-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
  }
  .db-sector-count {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
    font-family: var(--font-display);
  }
  .db-bar-track {
    height: 4px;
    border-radius: 999px;
    background: rgba(15,23,42,0.08);
    overflow: hidden;
  }
  .db-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--accent), var(--sky));
    transition: width 0.8s var(--ease-spring);
    box-shadow: 0 0 8px rgba(124,58,237,0.25);
  }

  /* ── No data text ── */
  .db-empty {
    font-size: 12px;
    color: var(--text-muted);
    font-style: italic;
  }

  /* ── Divider ── */
  .db-divider {
    height: 1px;
    background: var(--border);
    margin: 14px 0;
  }

  /* ── Scrollbar ── */
  .db-root ::-webkit-scrollbar { width: 4px; height: 4px; }
  .db-root ::-webkit-scrollbar-track { background: transparent; }
  .db-root ::-webkit-scrollbar-thumb { background: var(--border-hover); border-radius: 999px; }
`;

/* ── Accent colour map ─────────────────────────────────────────────────────────── */
const ACCENT_MAP = {
  "bg-blue-600":   { bar: "linear-gradient(90deg,#3b82f6,#6366f1)", icon: "rgba(99,102,241,0.18)", iconColor: "#818cf8" },
  "bg-orange-500": { bar: "linear-gradient(90deg,#f97316,#fb923c)", icon: "rgba(249,115,22,0.15)",   iconColor: "#fb923c" },
  "bg-rose-500":   { bar: "linear-gradient(90deg,#f43f5e,#fb7185)", icon: "rgba(244,63,94,0.15)",    iconColor: "#fb7185" },
  "bg-emerald-500":{ bar: "linear-gradient(90deg,#22c55e,#4ade80)", icon: "rgba(34,197,94,0.15)",    iconColor: "#4ade80" },
};

const iconMap = { LayoutDashboard, FileText, Users, CheckCircle2, BarChart3 };

/* ══════════════════════════════ COMPONENT ══════════════════════════════════════ */
const Dashboard = () => {
  /* ── ALL ORIGINAL STATE & LOGIC — UNTOUCHED ── */
  const [complaints, setComplaints] = useState([]);
  const [resolvedComplaints, setResolvedComplaints] = useState([]);
  const [rejectedComplaints, setRejectedComplaints] = useState([]);
  const [trendView, setTrendView] = useState("day");
  const [dashboardMetrics, setDashboardMetrics] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    let mounted = true;
    const fetchComplaints = async () => {
      const [activeResult, resolvedResult, rejectedResult] = await Promise.all([
        supabase.from("complaints").select("department,status,created_at,ward,removed").or("removed.is.null,removed.eq.false"),
        supabase.from("resolved_complaints").select("department,status,created_at,closed_at,ward"),
        supabase.from("rejected_complaints").select("department,status,created_at,closed_at,ward"),
      ]);
      if (!mounted) return;
      const combinedError = activeResult.error || resolvedResult.error || rejectedResult.error;
      if (combinedError) { setLoadingComplaints(false); return; }
      const activeList   = activeResult.data   || [];
      const resolvedList = resolvedResult.data || [];
      const rejectedList = rejectedResult.data || [];
      setComplaints(activeList);
      setResolvedComplaints(resolvedList);
      setRejectedComplaints(rejectedList);
      const now = new Date();
      const startToday = new Date(now); startToday.setHours(0,0,0,0);
      const startYesterday = new Date(startToday); startYesterday.setDate(startYesterday.getDate()-1);
      const endYesterday = new Date(startToday);
      const totalToday     = activeList.filter(i => i.created_at && new Date(i.created_at) >= startToday).length;
      const totalYesterday = activeList.filter(i => { if(!i.created_at) return false; const c=new Date(i.created_at); return c>=startYesterday && c<endYesterday; }).length;
      const deltaPercent = totalYesterday===0 ? (totalToday>0?100:0) : Math.round(((totalToday-totalYesterday)/totalYesterday)*100);
      const deltaLabel   = totalYesterday===0&&totalToday===0 ? "No change from yesterday" : `${deltaPercent>=0?"+":""}${deltaPercent}% from yesterday`;
      const pendingCount  = activeList.filter(i => i.status==="Pending"||i.status==="In Progress").length;
      const rejectedCount = rejectedList.length;
      const resolvedCount = resolvedList.length;
      setDashboardMetrics([
        { title:"Total Complaints", value:activeList.length+resolvedCount+rejectedCount, delta:deltaLabel,          helper:"Overall volume",      accent:"bg-blue-600",    icon:"LayoutDashboard" },
        { title:"Pending",          value:pendingCount,                                   delta:"Awaiting action",   helper:"Active workload",     accent:"bg-orange-500",  icon:"FileText"        },
        { title:"Rejected",         value:rejectedCount,                                  delta:"Needs review",      helper:"Closed as invalid",   accent:"bg-rose-500",    icon:"Users"           },
        { title:"Resolved",         value:resolvedCount,                                  delta:"Completed",         helper:"Closed successfully", accent:"bg-emerald-500", icon:"CheckCircle2"    },
      ]);
      setLoadingComplaints(false);
    };
    fetchComplaints();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchAdmin = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId      = sessionData?.session?.user?.id;
      const sessionUser = sessionData?.session?.user;
      const email       = sessionUser?.email || "";
      const phoneDigits = (sessionUser?.phone || "").replace(/\D/g,"");
      const storedAdminId = typeof window !== "undefined" ? sessionStorage.getItem("admin_id") : "";
      let profile = null;
      if (userId) { const { data } = await supabase.from("admin_officers").select("full_name").eq("auth_user_id",userId).maybeSingle(); profile = data||profile; }
      if (!profile&&storedAdminId) { const { data } = await supabase.from("admin_officers").select("full_name").ilike("admin_id",storedAdminId).maybeSingle(); profile = data||profile; }
      if (!profile&&email)        { const { data } = await supabase.from("admin_officers").select("full_name").ilike("email",email).maybeSingle(); profile = data||profile; }
      if (!profile&&phoneDigits)  { const { data } = await supabase.from("admin_officers").select("full_name").ilike("mobile_number",`%${phoneDigits}`).maybeSingle(); profile = data||profile; }
      if (mounted) setAdminName(profile?.full_name||"");
    };
    fetchAdmin();
    return () => { mounted = false; };
  }, []);

  const trendData = useMemo(() => {
    const range = trendView==="sixHour"?4:7;
    const anchors = Array.from({length:range},(_,idx)=>{ const d=new Date(); if(trendView==="sixHour"){d.setHours(d.getHours()-(range-1-idx)*6);d.setMinutes(0,0,0);}else{d.setDate(d.getDate()-(range-1-idx));d.setHours(0,0,0,0);} return d; });
    const labels = trendView==="sixHour" ? anchors.map(d=>{const s=d.getHours().toString().padStart(2,"0");const e=((d.getHours()+6)%24).toString().padStart(2,"0");return`${s}:00-${e}:00`;}) : anchors.map(d=>d.toLocaleDateString("en-US",{weekday:"short"}));
    const totalCounts=Array(range).fill(0); const resolvedCounts=Array(range).fill(0); const pendingCounts=Array(range).fill(0);
    const matchBucket=(dv,a)=>{ if(!dv) return false; const diff=dv-a; return trendView==="sixHour" ? diff>=0&&diff<6*3600000 : diff>=0&&diff<86400000; };
    complaints.forEach(i=>{ if(!i.created_at) return; const c=new Date(i.created_at); anchors.forEach((a,idx)=>{ if(matchBucket(c,a)){totalCounts[idx]+=1;if(i.status==="Pending"||i.status==="In Progress")pendingCounts[idx]+=1;} }); });
    resolvedComplaints.forEach(i=>{ const d=new Date(i.closed_at||i.created_at); anchors.forEach((a,idx)=>{ if(matchBucket(d,a)){totalCounts[idx]+=1;resolvedCounts[idx]+=1;} }); });
    rejectedComplaints.forEach(i=>{ const d=new Date(i.closed_at||i.created_at); anchors.forEach((a,idx)=>{ if(matchBucket(d,a)) totalCounts[idx]+=1; }); });
    return { labels, datasets:[
      { label:"Total",    data:totalCounts,    borderColor:"#6366f1", backgroundColor:"rgba(99,102,241,0.12)", tension:0.4, fill:true },
      { label:"Resolved", data:resolvedCounts, borderColor:"#22c55e", backgroundColor:"rgba(34,197,94,0.08)",  tension:0.4, fill:false },
      { label:"Pending",  data:pendingCounts,  borderColor:"#f97316", backgroundColor:"rgba(249,115,22,0.08)", tension:0.4, fill:false },
    ]};
  }, [complaints, resolvedComplaints, rejectedComplaints, trendView]);

  const departmentData = useMemo(() => {
    const combined = [...complaints,...resolvedComplaints,...rejectedComplaints];
    const counts = combined.reduce((acc,i)=>{ const k=i.department||"Other"; acc[k]=(acc[k]||0)+1; return acc; },{});
    const labels=Object.keys(counts); const values=Object.values(counts);
    const palette=["#6366f1","#38bdf8","#22c55e","#f97316","#facc15","#94a3b8"];
    return { labels:labels.length?labels:["No data"], datasets:[{ data:values.length?values:[1], backgroundColor:labels.length?labels.map((_,i)=>palette[i%palette.length]):["#4b4f68"], borderWidth:0, hoverBorderWidth:2, hoverBorderColor:"rgba(255,255,255,0.2)" }]};
  }, [complaints, resolvedComplaints, rejectedComplaints]);

  const volumeData = useMemo(() => {
    const range=trendView==="sixHour"?4:7;
    const anchors=Array.from({length:range},(_,idx)=>{ const d=new Date(); if(trendView==="sixHour"){d.setHours(d.getHours()-(range-1-idx)*6);d.setMinutes(0,0,0);}else{d.setDate(d.getDate()-(range-1-idx));d.setHours(0,0,0,0);} return d; });
    const labels=trendView==="sixHour"?anchors.map(d=>{const s=d.getHours().toString().padStart(2,"0");const e=((d.getHours()+6)%24).toString().padStart(2,"0");return`${s}:00-${e}:00`;}):anchors.map(d=>d.toLocaleDateString("en-US",{weekday:"short"}));
    const totalCounts=Array(range).fill(0);const resolvedCounts=Array(range).fill(0);const pendingCounts=Array(range).fill(0);
    const matchBucket=(dv,a)=>{ if(!dv)return false;const diff=dv-a;return trendView==="sixHour"?diff>=0&&diff<6*3600000:diff>=0&&diff<86400000; };
    complaints.forEach(i=>{ if(!i.created_at)return;const c=new Date(i.created_at);anchors.forEach((a,idx)=>{ if(matchBucket(c,a)){totalCounts[idx]+=1;if(i.status==="Pending"||i.status==="In Progress")pendingCounts[idx]+=1;} }); });
    resolvedComplaints.forEach(i=>{ const d=new Date(i.closed_at||i.created_at);anchors.forEach((a,idx)=>{ if(matchBucket(d,a)){totalCounts[idx]+=1;resolvedCounts[idx]+=1;} }); });
    rejectedComplaints.forEach(i=>{ const d=new Date(i.closed_at||i.created_at);anchors.forEach((a,idx)=>{ if(matchBucket(d,a)) totalCounts[idx]+=1; }); });
    return { labels, datasets:[
      { label:"Total",    data:totalCounts,    backgroundColor:"rgba(99,102,241,0.65)",  borderRadius:6, borderSkipped:false },
      { label:"Resolved", data:resolvedCounts, backgroundColor:"rgba(34,197,94,0.65)",   borderRadius:6, borderSkipped:false },
      { label:"Pending",  data:pendingCounts,  backgroundColor:"rgba(249,115,22,0.65)",  borderRadius:6, borderSkipped:false },
    ]};
  }, [complaints, resolvedComplaints, rejectedComplaints, trendView]);

  /* ── Sector distribution (original logic — untouched) ── */
  const sectorCounts = complaints.reduce((acc, item) => {
    if (!item.ward) return acc;
    const wardName = item.ward.split("(")[0].trim();
    const key = wardName || item.ward;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topSectors = Object.entries(sectorCounts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const maxSector = topSectors[0]?.[1] || 1;

  /* ═══════════════════════════ RENDER ═══════════════════════════════════════════ */
  return (
    <>
      {/* Inject styles once */}
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div className="db-root">
        {/* Ambient mesh gradient */}
        <div className="db-mesh" aria-hidden="true" />

        <div className="db-content">

          {/* ── Header ── */}
          <header className="db-header">
            <div className="db-header-left">
              <h1 className="db-title">Officer Dashboard</h1>
              <p className="db-subtitle">
                Welcome back{adminName ? <>, <strong>{adminName}</strong></> : ""}
              </p>
            </div>
            <span className="db-live-badge">
              <span className="db-live-dot" />
              Live
            </span>
          </header>

          {/* ── Metric cards ── */}
          <section className="db-metrics">
            {(dashboardMetrics.length ? dashboardMetrics : []).map((metric) => {
              const Icon = iconMap[metric.icon] ?? LayoutDashboard;
              const theme = ACCENT_MAP[metric.accent] ?? ACCENT_MAP["bg-blue-600"];
              return (
                <div className="db-metric-wrap" key={metric.title}>
                  {/* top accent bar */}
                  <div className="db-metric-accent-bar" style={{ background: theme.bar }} />

                  <div className="db-metric-header">
                    <div>
                      <p className="db-metric-label">{metric.title}</p>
                      <p className="db-metric-value">{metric.value ?? "—"}</p>
                      <p className="db-metric-delta">{metric.delta}</p>
                    </div>
                    <div className="db-metric-icon-wrap" style={{ background: theme.icon }}>
                      <Icon size={16} color={theme.iconColor} strokeWidth={1.8} />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* ── Top chart row ── */}
          <section className="db-charts-top">

            {/* Trend line chart */}
            <div className="db-glass-card">
              <p className="db-card-title">Complaint Trends</p>
              <p className="db-card-subtitle">
                {trendView === "sixHour" ? "6-hour resolution trends (last 24h)" : "Daily resolution trends"}
              </p>

              {/* Trend toggle — original onClick intact */}
              <div className="db-pill-group">
                {[{ id:"day", label:"Day Wise" }, { id:"sixHour", label:"6-Hour Wise" }].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrendView(opt.id)}
                    className={`db-pill${trendView === opt.id ? " db-pill--active" : ""}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="db-chart-body">
                <Line data={trendData} options={chartDefaults} />
              </div>
            </div>

            {/* Department pie */}
            <div className="db-glass-card">
              <p className="db-card-title">Complaints by Department</p>
              <p className="db-card-subtitle">Distribution across all departments</p>
              <div className="db-chart-body">
                <Pie data={departmentData} options={chartDefaults} />
              </div>
            </div>

          </section>

          {/* ── Bottom chart row ── */}
          <section className="db-charts-bot">

            {/* Volume bar chart */}
            <div className="db-glass-card">
              <p className="db-card-title">Complaint Volume</p>
              <p className="db-card-subtitle">
                {trendView === "sixHour" ? "Last 24 hours by 6h window" : "Last 7 days"}
              </p>
              <div className="db-chart-body">
                <Bar data={volumeData} options={chartDefaults} />
              </div>
            </div>

            {/* Performance metrics */}
            <div className="db-glass-card">
              <p className="db-card-title">Performance Metrics</p>
              <p className="db-card-subtitle">Key resolution indicators</p>
              <div className="db-divider" />
              <div>
                {adminPerformanceMetrics.map((metric) => (
                  <div className="db-perf-row" key={metric.label}>
                    <span className="db-perf-label">{metric.label}</span>
                    <span className="db-perf-value">{metric.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sector distribution */}
            <div className="db-glass-card">
              <p className="db-card-title">Sector Distribution</p>
              <p className="db-card-subtitle">Top wards by active complaints</p>
              <div className="db-divider" />

              {!topSectors.length ? (
                <p className="db-empty">No sector data available.</p>
              ) : (
                topSectors.map(([label, value]) => (
                  <div className="db-sector-row" key={label}>
                    <div className="db-sector-meta">
                      <span className="db-sector-name">{label}</span>
                      <span className="db-sector-count">{value}</span>
                    </div>
                    <div className="db-bar-track">
                      <div
                        className="db-bar-fill"
                        style={{ width: `${Math.min((value / maxSector) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

          </section>
        </div>
      </div>
    </>
  );
};

export default Dashboard;


