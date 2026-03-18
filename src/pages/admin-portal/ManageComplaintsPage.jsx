import { Fragment, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { wardDirectory } from "../../data/dummyData";

/* ─── Google Fonts injected once ─── */
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Cabinet+Grotesk:wght@400;500;700;800;900&display=swap";
if (!document.head.querySelector("[data-nagarsetu-fonts]")) {
  fontLink.setAttribute("data-nagarsetu-fonts", "1");
  document.head.appendChild(fontLink);
}

/* ─── Design tokens ─── */
const css = `
  @keyframes ns-bg-shift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .ns-page {
    font-family: 'Cabinet Grotesk', sans-serif; min-height: 100vh;
    background: linear-gradient(-45deg, #eef2ff, #e0f2fe, #f0fdf4, #fdf4ff, #fff7ed);
    background-size: 400% 400%;
    animation: ns-bg-shift 14s ease infinite;
  }
  .ns-heading { font-family: 'Bricolage Grotesque', sans-serif; }

  /* Glass card */
  .ns-card {
    background: rgba(255,255,255,0.82);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.7); border-radius: 22px;
    box-shadow: 0 4px 28px rgba(15,23,42,0.07), 0 1px 4px rgba(15,23,42,0.04);
    transition: box-shadow 0.3s ease, transform 0.3s ease, border-color 0.3s ease;
    position: relative; overflow: hidden;
  }
  .ns-card::before {
    content: ''; position: absolute; inset: 0; border-radius: 22px; opacity: 0;
    background: linear-gradient(120deg, rgba(99,102,241,0.06) 0%, rgba(59,130,246,0.04) 50%, rgba(139,92,246,0.06) 100%);
    transition: opacity 0.3s ease; pointer-events: none;
  }
  .ns-card:hover::before { opacity: 1; }
  .ns-card:hover { box-shadow: 0 12px 48px rgba(15,23,42,0.13); transform: translateY(-2px); border-color: rgba(99,102,241,0.2); }

  /* Pill badge */
  .ns-badge {
    display: inline-flex; align-items: center;
    padding: 3px 12px; border-radius: 999px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.02em;
    border: 1px solid transparent;
  }

  /* Tab buttons */
  @keyframes ns-tab-glow {
    0%,100% { box-shadow: 0 6px 20px rgba(37,99,235,0.35); }
    50%      { box-shadow: 0 6px 28px rgba(37,99,235,0.6), 0 0 0 4px rgba(37,99,235,0.1); }
  }
  .ns-tab {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 20px; border-radius: 999px;
    font-family: 'Cabinet Grotesk', sans-serif; font-size: 12px; font-weight: 700;
    letter-spacing: 0.04em; border: 1.5px solid transparent;
    cursor: pointer; transition: all 0.25s ease;
  }
  .ns-tab-active {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
    background-size: 200% 200%; color: #fff; border-color: #2563eb;
    animation: ns-tab-glow 2.5s ease-in-out infinite;
  }
  .ns-tab-inactive { background: rgba(255,255,255,0.9); color: #64748b; border-color: #e2e8f0; }
  .ns-tab-inactive:hover { border-color: #93c5fd; color: #2563eb; background: #eff6ff; transform: translateY(-1px); }

  /* Table row hover */
  .ns-tr { transition: background 0.18s ease; }
  .ns-tr:hover { background: linear-gradient(90deg,#f0f6ff,#f8faff); }

  /* Priority dot */
  .ns-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; }
  @keyframes ns-dot-blink { 0%,100%{opacity:1;transform:scale(1);} 50%{opacity:0.5;transform:scale(1.6);} }
  .ns-dot-pulse { animation: ns-dot-blink 1.5s ease-in-out infinite; }

  /* CTA buttons */
  @keyframes ns-btn-shift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .ns-btn-primary {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 9px 22px; border-radius: 999px;
    background: linear-gradient(135deg, #3b82f6, #2563eb, #6366f1, #2563eb);
    background-size: 300% 300%;
    color: #fff; font-size: 12px; font-weight: 700;
    font-family: 'Bricolage Grotesque', sans-serif; letter-spacing: 0.04em;
    border: none; cursor: pointer;
    box-shadow: 0 6px 20px rgba(37,99,235,0.3);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    animation: ns-btn-shift 4s ease infinite;
  }
  .ns-btn-primary:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 12px 32px rgba(37,99,235,0.45); }

  .ns-btn-ghost {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 9px 22px; border-radius: 999px;
    background: rgba(255,255,255,0.9); color: #475569; font-size: 12px; font-weight: 600;
    font-family: 'Bricolage Grotesque', sans-serif;
    border: 1.5px solid #e2e8f0; cursor: pointer;
    transition: all 0.22s ease;
  }
  .ns-btn-ghost:hover { border-color: #93c5fd; color: #2563eb; background: #eff6ff; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(37,99,235,0.12); }

  .ns-btn-emerald {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 9px 22px; border-radius: 999px;
    background: linear-gradient(135deg, #10b981, #059669, #0d9488, #059669);
    background-size: 300% 300%;
    color: #fff; font-size: 12px; font-weight: 700;
    font-family: 'Bricolage Grotesque', sans-serif; letter-spacing: 0.04em;
    border: none; cursor: pointer;
    box-shadow: 0 6px 20px rgba(5,150,105,0.3);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    animation: ns-btn-shift 5s ease infinite;
  }
  .ns-btn-emerald:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 12px 32px rgba(5,150,105,0.42); }

  .ns-btn-rose {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 9px 22px; border-radius: 999px;
    background: linear-gradient(135deg, #f43f5e, #e11d48, #be123c);
    background-size: 300% 300%;
    color: #fff; font-size: 12px; font-weight: 700;
    font-family: 'Bricolage Grotesque', sans-serif; letter-spacing: 0.04em;
    border: none; cursor: pointer;
    box-shadow: 0 6px 20px rgba(225,29,72,0.3);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    animation: ns-btn-shift 4.5s ease infinite;
  }
  .ns-btn-rose:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(225,29,72,0.42); }

  /* Expand panel spring */
  @keyframes ns-slide-down {
    from { opacity: 0; transform: translateY(-12px) scaleY(0.97); }
    to   { opacity: 1; transform: translateY(0) scaleY(1); }
  }
  .ns-expand { animation: ns-slide-down 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards; transform-origin: top; }

  /* Modal backdrop fade */
  @keyframes ns-backdrop-in { from{opacity:0;} to{opacity:1;} }
  .ns-modal-backdrop {
    position: fixed; inset: 0; z-index: 50;
    display: flex; align-items: center; justify-content: center;
    background: rgba(15,23,42,0.55); backdrop-filter: blur(10px);
    padding: 16px; animation: ns-backdrop-in 0.2s ease forwards;
  }
  @keyframes ns-modal-in {
    from { opacity:0; transform: translateY(24px) scale(0.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .ns-modal-enter { animation: ns-modal-in 0.3s cubic-bezier(0.34,1.4,0.64,1) forwards; }

  /* Input/select */
  .ns-input {
    height: 44px; width: 100%;
    border-radius: 12px; border: 1.5px solid #e2e8f0;
    background: #f8fafc; padding: 0 14px;
    font-size: 13px; color: #1e293b; font-family: 'Cabinet Grotesk', sans-serif;
    outline: none; transition: border 0.18s ease, box-shadow 0.18s ease;
  }
  .ns-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }

  .ns-textarea {
    width: 100%; border-radius: 12px; border: 1.5px solid #e2e8f0;
    background: #f8fafc; padding: 10px 14px;
    font-size: 13px; color: #1e293b; font-family: 'Cabinet Grotesk', sans-serif;
    outline: none; resize: none;
    transition: border 0.18s ease, box-shadow 0.18s ease;
  }
  .ns-textarea:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }

  /* Animated hero gradient */
  @keyframes ns-hero-shift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .ns-hero-bg {
    background: linear-gradient(-60deg, #dbeafe, #ede9fe, #e0f2fe, #fdf4ff, #dbeafe);
    background-size: 300% 300%;
    animation: ns-hero-shift 8s ease infinite;
  }

  /* Section label */
  .ns-label {
    font-family: 'Bricolage Grotesque', sans-serif; font-size: 10px; font-weight: 700;
    letter-spacing: 0.12em; text-transform: uppercase; color: #94a3b8;
  }

  /* Score ring pulse with glow */
  @keyframes ns-ring-pulse {
    0%,100% { opacity:1; filter:drop-shadow(0 0 0px transparent); }
    50%      { opacity:0.85; filter:drop-shadow(0 0 8px rgba(99,102,241,0.45)); }
  }
  .ns-ring-pulse { animation: ns-ring-pulse 2.4s ease-in-out infinite; }

  /* Shimmer loading */
  @keyframes ns-shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  .ns-shimmer {
    background: linear-gradient(90deg,#f1f5f9 25%,#e8edf5 50%,#f1f5f9 75%);
    background-size: 600px 100%;
    animation: ns-shimmer 1.6s infinite linear; border-radius: 6px;
  }

  /* Floating orbs */
  @keyframes ns-orb-float {
    0%,100% { transform:translateY(0) scale(1); }
    50%      { transform:translateY(-18px) scale(1.06); }
  }
  .ns-orb { position:absolute; border-radius:50%; filter:blur(70px); pointer-events:none; animation:ns-orb-float 7s ease-in-out infinite; }
  .ns-orb-2 { animation-delay:-3.5s; animation-duration:9s; }
  .ns-orb-3 { animation-delay:-1.5s; animation-duration:11s; }

  /* Row entrance stagger */
  @keyframes ns-row-in {
    from { opacity:0; transform:translateX(-6px); }
    to   { opacity:1; transform:translateX(0); }
  }
  .ns-row-anim { animation:ns-row-in 0.3s ease forwards; opacity:0; }

  /* Gradient text */
  .ns-gradient-text {
    background: linear-gradient(135deg,#2563eb 0%,#6366f1 50%,#8b5cf6 100%);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  }

  /* Pulsing pending status */
  @keyframes ns-status-pulse {
    0%,100% { box-shadow:0 0 0 0 rgba(249,115,22,0.5); }
    50%      { box-shadow:0 0 0 4px rgba(249,115,22,0); }
  }
  .ns-pending-dot { animation:ns-status-pulse 1.8s ease-in-out infinite; }
`;

if (!document.head.querySelector("[data-nagarsetu-css]")) {
  const styleTag = document.createElement("style");
  styleTag.setAttribute("data-nagarsetu-css", "1");
  styleTag.textContent = css;
  document.head.appendChild(styleTag);
}

/* ─── Status / Priority tokens ─── */
const statusTokens = {
  Pending:     { bg: "#fff7ed", text: "#c2410c", border: "#fed7aa", dot: "#f97316" },
  "In Progress":{ bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe", dot: "#3b82f6" },
  Resolved:    { bg: "#f0fdf4", text: "#15803d", border: "#bbf7d0", dot: "#22c55e" },
  Closed:      { bg: "#f8fafc", text: "#475569", border: "#e2e8f0", dot: "#94a3b8" },
  Rejected:    { bg: "#fff1f2", text: "#be123c", border: "#fecdd3", dot: "#f43f5e" },
};

const priorityTokens = {
  High:   { bg: "#fff1f2", text: "#be123c", border: "#fecdd3", dot: "#f43f5e" },
  Medium: { bg: "#fffbeb", text: "#b45309", border: "#fde68a", dot: "#f59e0b" },
  Low:    { bg: "#f0fdf4", text: "#15803d", border: "#bbf7d0", dot: "#22c55e" },
};

const StatusBadge = ({ status }) => {
  const t = statusTokens[status] || statusTokens["Pending"];
  const isPending = status === "Pending";
  return (
    <span className="ns-badge" style={{ background: t.bg, color: t.text, borderColor: t.border }}>
      <span className={`ns-dot ${isPending ? "ns-pending-dot" : ""}`} style={{ background: t.dot }} />
      {status}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const t = priorityTokens[priority] || priorityTokens["Medium"];
  const isHigh = priority === "High";
  return (
    <span className="ns-badge" style={{ background: t.bg, color: t.text, borderColor: t.border }}>
      <span className={`ns-dot ${isHigh ? "ns-dot-pulse" : ""}`} style={{ background: t.dot }} />
      {priority}
    </span>
  );
};

/* ─── Main Component ─── */
const ManageComplaintsPage = () => {
  const [openId, setOpenId] = useState(null);
  const [complainantInfo, setComplainantInfo] = useState({});
  const [complainantLoading, setComplainantLoading] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolvedRows, setResolvedRows] = useState([]);
  const [rejectedRows, setRejectedRows] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [errorMessage, setErrorMessage] = useState("");
  const [replyText, setReplyText] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const [activeOfficer, setActiveOfficer] = useState(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionTarget, setActionTarget] = useState(null);
  const [actionView, setActionView] = useState("list");
  const [parshadNotified, setParshadNotified] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [aiSummary, setAiSummary] = useState({});
  const [aiLoading, setAiLoading] = useState({});
  const [aiReplyLoading, setAiReplyLoading] = useState({});
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [contractors, setContractors] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [assignForm, setAssignForm] = useState({
    taskType: "COMPLAINT",
    contractorId: "",
    contractorCode: "",
    title: "",
    department: "",
    ward: "",
    priority: "Medium",
    budgetAllocated: "",
    deadline: "",
    notes: "",
  });

  const createTaskRef = () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "TSK-";
    for (let i = 0; i < 5; i += 1) result += alphabet[Math.floor(Math.random() * alphabet.length)];
    return result;
  };

  const parshadDirectory = wardDirectory.reduce((acc, ward) => {
    acc[ward.ward] = { name: ward.councilor, contact: ward.contact, address: ward.address };
    return acc;
  }, {});

  const rejectionReasons = ["Invalid Complain","Lack of Credibility","Already Addressed","Not in work zone"];

  const departmentOptions = useMemo(() => {
    const set = new Set();
    rows.forEach((row) => { if (row.department) set.add(row.department); });
    return ["All", ...Array.from(set)];
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const deptOk = departmentFilter === "All" || row.department === departmentFilter;
      const priorityOk = priorityFilter === "All" || row.priority === priorityFilter;
      return deptOk && priorityOk;
    });
  }, [rows, departmentFilter, priorityFilter]);

  const toggleRow = (row) => {
    const targetId = row?.id;
    if (!targetId) return;
    setOpenId((current) => {
      const next = current === targetId ? null : targetId;
      if (next && !complainantLoading[targetId]) fetchComplainantInfo(targetId, row);
      return next;
    });
    setReplyText("");
    setActionStatus("");
  };

  const API_BASE = import.meta.env.VITE_SERVER_URL || "http://localhost:5050";

  const formatWithAi = async (text) => {
    const response = await fetch(`${API_BASE}/api/ai/format`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ complaint: text }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "AI formatting failed.");
    return data?.text || data?.result || data?.message || "";
  };

  const summarizeWithAi = async (text) => {
    const response = await fetch(`${API_BASE}/api/ai/summarize`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: text }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "AI summarization failed.");
    return { text: data?.text || data?.result || data?.message || "", invalid: Boolean(data?.invalid) };
  };

  const fetchComplainantInfoFromSupabase = async (complaintId, row) => {
    let citizenId = row?.citizenId || null;
    let isAnonymous = typeof row?.isAnonymous === "boolean" ? row.isAnonymous : null;

    if (!citizenId || isAnonymous === null) {
      const tables = ["complaints", "resolved_complaints", "rejected_complaints"];
      for (const table of tables) {
        const { data } = await supabase
          .from(table)
          .select("citizen_id,is_anonymous")
          .eq("id", complaintId)
          .maybeSingle();
        if (data) {
          citizenId = data.citizen_id || citizenId;
          if (typeof data.is_anonymous === "boolean") {
            isAnonymous = data.is_anonymous;
          }
          break;
        }
      }
    }

    if (isAnonymous) {
      return { is_anonymous: true, name: "Anonymous", contact: "N/A" };
    }

    if (!citizenId) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name,email,mobile_number")
      .eq("id", citizenId)
      .maybeSingle();

    if (profileError) {
      return null;
    }

    return {
      is_anonymous: false,
      name: profile?.full_name || "Citizen",
      contact: `${profile?.email || "N/A"} | ${profile?.mobile_number || "N/A"}`,
    };
  };

  const fetchComplainantInfo = async (complaintId, row) => {
    try {
      setComplainantLoading((prev) => ({ ...prev, [complaintId]: true }));
      const response = await fetch(`${API_BASE}/api/admin/complaint-details`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint_id: complaintId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Unable to fetch complainant details.");
      setComplainantInfo((prev) => ({ ...prev, [complaintId]: data }));
    } catch (error) {
      try {
        const fallback = await fetchComplainantInfoFromSupabase(complaintId, row);
        if (fallback) {
          setComplainantInfo((prev) => ({ ...prev, [complaintId]: fallback }));
        } else {
          throw new Error(error?.message || "Unable to fetch complainant details.");
        }
      } catch (fallbackError) {
        setComplainantInfo((prev) => ({
          ...prev,
          [complaintId]: {
            is_anonymous: false,
            name: "Unable to load",
            contact: "N/A",
            error: true,
            errorMessage: fallbackError?.message || "Unable to fetch complainant details.",
          },
        }));
      }
    } finally {
      setComplainantLoading((prev) => ({ ...prev, [complaintId]: false }));
    }
  };

  const refreshComplaints = async (mountedGuard = () => true) => {
    const [activeResult, resolvedResult, rejectedResult] = await Promise.all([
      supabase.from("complaints").select("id,complaint_ref,citizen_id,department,ward,status,priority,priority_score,ai_priority_score,ai_priority_label,ai_priority_reasoning,description,created_at,removed")
        .or("removed.is.null,removed.eq.false").order("created_at", { ascending: false }),
      supabase.from("resolved_complaints").select("id,complaint_ref,citizen_id,department,ward,status,priority,priority_score,description,created_at,closed_at").order("closed_at", { ascending: false }),
      supabase.from("rejected_complaints").select("id,complaint_ref,citizen_id,department,ward,status,priority,priority_score,description,created_at,closed_at").order("closed_at", { ascending: false }),
    ]);
    if (!mountedGuard()) return;
    const combinedError = activeResult.error || resolvedResult.error || rejectedResult.error;
    if (combinedError) { setErrorMessage(combinedError.message); setLoading(false); return; }
    const mapRow = (item) => ({
      id: item.id, complaintRef: item.complaint_ref, citizenId: item.citizen_id,
      department: item.department, ward: item.ward, status: item.status || "Pending",
      priority: item.priority || "Medium", priorityScore: item.priority_score ?? null,
      aiPriorityScore: item.ai_priority_score ?? null, aiPriorityLabel: item.ai_priority_label || null,
      aiPriorityReasoning: item.ai_priority_reasoning || null, description: item.description,
      date: item.created_at?.slice(0, 10) || "", imageUrl: null,
    });
    const mapArchiveRow = (item) => ({
      id: item.id, complaintRef: item.complaint_ref, citizenId: item.citizen_id,
      department: item.department, ward: item.ward, status: item.status || "Resolved",
      priority: item.priority || "Medium", priorityScore: item.priority_score ?? null,
      description: item.description, date: item.closed_at?.slice(0, 10) || item.created_at?.slice(0, 10) || "",
    });
    const mapped = (activeResult.data || []).map((item) => mapRow(item));
    const complaintIds = mapped.map((item) => item.id);
    if (complaintIds.length) {
      const { data: imageRows } = await supabase.from("complaint_images").select("complaint_id,file_path").in("complaint_id", complaintIds);
      const firstImages = (imageRows || []).reduce((acc, img) => { if (!acc[img.complaint_id]) acc[img.complaint_id] = img.file_path; return acc; }, {});
      const signedUrls = await Promise.all(Object.entries(firstImages).map(async ([complaintId, path]) => {
        const { data: signed } = await supabase.storage.from("complaint-images").createSignedUrl(path, 60 * 60);
        return { complaintId, url: signed?.signedUrl || null };
      }));
      const urlMap = signedUrls.reduce((acc, item) => { acc[item.complaintId] = item.url; return acc; }, {});
      mapped.forEach((item) => { item.imageUrl = urlMap[item.id] || null; });
    }
    setRows(mapped);
    setResolvedRows((resolvedResult.data || []).map((item) => mapArchiveRow(item)));
    setRejectedRows((rejectedResult.data || []).map((item) => mapArchiveRow(item)));
    setLoading(false);
  };

  useEffect(() => { let mounted = true; refreshComplaints(() => mounted); return () => { mounted = false; }; }, []);

  useEffect(() => {
    let mounted = true;
    const fetchContractors = async () => {
      const { data, error } = await supabase.from("contractors").select("id,contractor_id,name,phone,email,ward,wards,expertise").order("name", { ascending: true });
      if (!mounted) return;
      if (!error) setContractors(data || []);
    };
    fetchContractors();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchOfficer = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      if (!userId) return;
      let { data, error } = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").eq("auth_user_id", userId).maybeSingle();
      if (!data) {
        const sessionUser = sessionData?.session?.user;
        const email = sessionUser?.email || "";
        const phoneDigits = (sessionUser?.phone || "").replace(/\D/g, "");
        if (email) { const fallback = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").ilike("email", email).maybeSingle(); data = fallback.data || data; error = fallback.error || error; }
        if (!data && phoneDigits) { const fallback = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").ilike("mobile_number", `%${phoneDigits}`).maybeSingle(); data = fallback.data || data; error = fallback.error || error; }
      }
      if (!mounted) return;
      if (!error && data) setActiveOfficer(data);
    };
    fetchOfficer();
    return () => { mounted = false; };
  }, []);

  const handleReply = async (row) => {
    if (!replyText.trim()) { setActionStatus("Write a reply before sending."); return; }
    const officerName = activeOfficer?.full_name || "Municipal Officer";
    const officerDesignation = activeOfficer?.designation || "Officer";
    const officerContact = activeOfficer?.mobile_number || activeOfficer?.email || "N/A";
    const footer = `\n\nOfficer: ${officerName}\nDesignation: ${officerDesignation}\nContact: ${officerContact}`;
    const { error } = await supabase.from("notifications").insert({ user_id: row.citizenId, title: `Update on ${row.complaintRef || "your complaint"}`, message: `${replyText.trim()}${footer}`, is_read: false });
    if (error) { setActionStatus(error.message); return; }
    setActionStatus("Reply sent to citizen.");
    setReplyText("");
  };

  const handleSummarize = async (row) => {
    if (!row?.description) return;
    setAiLoading((prev) => ({ ...prev, [row.id]: true }));
    try {
      const result = await summarizeWithAi(row.description);
      if (result.invalid || result.text.includes("STATUS: INVALID_DESCRIPTION")) {
        setAiSummary((prev) => ({ ...prev, [row.id]: "AI cannot summarize this description (invalid or too vague)." }));
        return;
      }
      setAiSummary((prev) => ({ ...prev, [row.id]: result.text || "No summary returned." }));
    } catch (error) {
      setAiSummary((prev) => ({ ...prev, [row.id]: error?.message || "AI summarize failed." }));
    } finally {
      setAiLoading((prev) => ({ ...prev, [row.id]: false }));
    }
  };

  const handleAiReply = async (row) => {
    if (!row?.description) { setActionStatus("Description is required to generate a reply."); return; }
    setAiReplyLoading((prev) => ({ ...prev, [row.id]: true }));
    try { const text = await formatWithAi(row.description); setReplyText(text); }
    catch (error) { setActionStatus(error?.message || "AI reply failed."); }
    finally { setAiReplyLoading((prev) => ({ ...prev, [row.id]: false })); }
  };

  const renderAiSummary = (text) => {
    if (!text) return null;
    if (text.includes("AI cannot summarize") || text.includes("STATUS: INVALID_DESCRIPTION")) {
      return (
        <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 12, background: "#fffbeb", border: "1px solid #fde68a", fontSize: 13, color: "#92400e" }}>
          {text}
        </div>
      );
    }
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const headingStyles = { "Core Issue:": "#1d4ed8", "Location:": "#059669", "Impact:": "#b45309" };
    return (
      <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 14, background: "linear-gradient(135deg,#f0f9ff,#f8fafc)", border: "1px solid #bae6fd", fontSize: 13, color: "#334155" }}>
        {lines.map((line, idx) => {
          const label = Object.keys(headingStyles).find((k) => line.startsWith(k));
          if (!label) return <p key={idx} style={{ margin: "4px 0" }}>{line}</p>;
          const value = line.slice(label.length).trim() || "Not specified";
          return (
            <p key={idx} style={{ margin: "4px 0" }}>
              <span style={{ fontWeight: 700, color: headingStyles[label], marginRight: 6, fontFamily: "'Bricolage Grotesque',sans-serif" }}>{label}</span>
              {value}
            </p>
          );
        })}
      </div>
    );
  };

  const openAssignModal = (row) => {
    setAssignTarget(row);
    setAssignForm({ taskType: "COMPLAINT", contractorId: "", contractorCode: "", title: `Complaint ${row.complaintRef || row.id}`, department: row.department, ward: row.ward, priority: row.priority || "Medium", budgetAllocated: "", deadline: "", notes: row.description || "" });
    setAssignModalOpen(true);
  };

  const submitAssignTask = async () => {
    if (!assignTarget) return;
    if (!assignForm.contractorId) { setActionStatus("Select a contractor to assign."); return; }
    const contractor = contractors.find((c) => c.id === assignForm.contractorId);
    const { data: sessionData } = await supabase.auth.getSession();
    const officerId = sessionData?.session?.user?.id || null;
    const officerName = activeOfficer?.full_name || "Municipal Officer";
    const officerDesignation = activeOfficer?.designation || "Officer";
    const { error: taskError } = await supabase.from("tasks").insert({
      task_ref: createTaskRef(), complaint_id: assignForm.taskType === "COMPLAINT" ? assignTarget.id : null, task_type: assignForm.taskType,
      contractor_id: assignForm.contractorId, contractor_code: contractor?.contractor_id || assignForm.contractorCode,
      title: assignForm.title, department: assignForm.department, ward: assignForm.ward, priority: assignForm.priority, status: "Assigned",
      assigned_by: officerId, assigned_by_name: officerName, assigned_by_designation: officerDesignation,
      budget_allocated: assignForm.budgetAllocated ? Number(assignForm.budgetAllocated) : null,
      deadline: assignForm.deadline || null, notes: assignForm.notes || null,
    });
    if (taskError) { setActionStatus(taskError.message); return; }
    if (assignForm.taskType === "COMPLAINT") {
      const { error: complaintError } = await supabase.from("complaints").update({ status: "In Progress" }).eq("id", assignTarget.id);
      if (complaintError) { setActionStatus(complaintError.message); return; }
    }
    setAssignModalOpen(false); setActionStatus("Task assigned successfully."); await refreshComplaints();
  };

  const handleReview = (row) => { setReviewTarget(row); setActionTarget(row); setActionView("review"); setActionStatus(""); setActionModalOpen(true); };

  const openRejectModal = (row) => { setRejectTarget(row); setRejectReason(""); setRejectModalOpen(true); };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectReason) { setActionStatus("Select a rejection reason."); return; }
    await applyReviewStatus(rejectTarget, "Rejected", rejectReason);
    setRejectModalOpen(false); setRejectTarget(null); setRejectReason("");
  };

  const resolveOfficerMeta = async () => {
    if (activeOfficer?.full_name) {
      const email = activeOfficer.email || "N/A"; const mobile = activeOfficer.mobile_number || "N/A";
      return { name: activeOfficer.full_name, role: activeOfficer.designation || "Officer", contact: `${email} | ${mobile}`, adminId: activeOfficer.admin_id || null };
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    const userEmail = sessionData?.session?.user?.email || "";
    const userPhoneDigits = (sessionData?.session?.user?.phone || "").replace(/\D/g, "");
    const storedAdminId = typeof window !== "undefined" ? sessionStorage.getItem("admin_id") : "";
    let profile = null;
    if (userId) { const { data } = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").eq("auth_user_id", userId).maybeSingle(); profile = data || profile; }
    if (!profile && userEmail) { const { data } = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").ilike("email", userEmail).maybeSingle(); profile = data || profile; }
    if (!profile && userPhoneDigits) { const { data } = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").ilike("mobile_number", `%${userPhoneDigits}`).maybeSingle(); profile = data || profile; }
    if (!profile && storedAdminId) { const { data } = await supabase.from("admin_officers").select("admin_id,full_name,designation,mobile_number,email").ilike("admin_id", storedAdminId).maybeSingle(); profile = data || profile; }
    const email = profile?.email || "N/A"; const mobile = profile?.mobile_number || "N/A";
    return { name: profile?.full_name || "Municipal Officer", role: profile?.designation || "Officer", contact: `${email} | ${mobile}`, adminId: profile?.admin_id || storedAdminId || null };
  };

  const moveComplaintToArchive = async (row, tableName, finalStatus, officerMeta) => {
    const { data: fullRow, error: fetchError } = await supabase.from("complaints").select("*").eq("id", row.id).maybeSingle();
    if (fetchError || !fullRow) { setActionStatus(fetchError?.message || "Unable to locate complaint."); return false; }
    const payload = {
      complaint_id: fullRow.id, complaint_ref: fullRow.complaint_ref, citizen_id: fullRow.citizen_id, category: fullRow.category,
      department: fullRow.department, ward: fullRow.ward, description: fullRow.description, status: finalStatus,
      priority: fullRow.priority, priority_score: fullRow.priority_score, created_at: fullRow.created_at,
      closed_at: new Date().toISOString(), officer_name: officerMeta?.name || fullRow.officer_name,
      officer_role: officerMeta?.role || fullRow.officer_role, officer_contact: officerMeta?.contact || fullRow.officer_contact,
      officer_admin_id: officerMeta?.adminId || fullRow.officer_admin_id,
    };
    if (finalStatus === "Rejected") {
      payload.rejection_reason = officerMeta?.rejectionReason || fullRow.rejection_reason || null;
    }
    if (tableName === "resolved_complaints") { payload.rating = fullRow.rating; payload.rating_submitted_at = fullRow.rating_submitted_at; }
    const { error: insertError } = await supabase.from(tableName).insert(payload);
    if (insertError) { setActionStatus(insertError.message); return false; }
    const { error: deleteImagesError } = await supabase.from("complaint_images").delete().eq("complaint_id", row.id);
    if (deleteImagesError) { setActionStatus(deleteImagesError.message); return false; }
    const { data: deletedRows, error: deleteError } = await supabase.from("complaints").delete().eq("id", row.id).select("id");
    if (deleteError) { setActionStatus(deleteError.message); return false; }
    if (!deletedRows || deletedRows.length === 0) { setActionStatus("Delete blocked by database policy. Update RLS for complaints."); return false; }
    return true;
  };

  const applyReviewStatus = async (row, status, reason = "") => {
    const target = row || reviewTarget || actionTarget;
    if (!target) { setActionStatus("No complaint selected."); return; }
    const nextStatus = status === "Accepted" ? "In Progress" : status === "Closed" ? "Resolved" : status === "Rejected" ? "Rejected" : status;
    const officerMeta = await resolveOfficerMeta();
    const { name: officerName, role: officerDesignation, contact: officerContact, adminId: officerAdminId } = officerMeta;
    if (nextStatus === "Resolved" || nextStatus === "Rejected") {
      const { error: updateError } = await supabase.from("complaints").update({ status: nextStatus, officer_name: officerName, officer_role: officerDesignation, officer_contact: officerContact, officer_admin_id: officerAdminId || null, rejection_reason: nextStatus === "Rejected" ? reason || null : null }).eq("id", target.id);
      if (updateError) { setActionStatus(updateError.message); return; }
      const tableName = nextStatus === "Resolved" ? "resolved_complaints" : "rejected_complaints";
      const moved = await moveComplaintToArchive(target, tableName, nextStatus, { ...officerMeta, rejectionReason: reason || null });
      if (moved) { setActionStatus(`${nextStatus} complaint archived.`); setActionModalOpen(false); await refreshComplaints(); }
      return;
    }
    const { error } = await supabase.from("complaints").update({ status: nextStatus, officer_name: officerName, officer_role: officerDesignation, officer_contact: officerContact, officer_admin_id: officerAdminId || null }).eq("id", target.id);
    if (error) { setActionStatus(error.message); return; }
    setActionStatus(`Status updated to ${nextStatus}.`); setActionModalOpen(false); await refreshComplaints();
  };

  const handleTakeAction = (row) => { setActionTarget(row); setActionView("list"); setParshadNotified(false); setActionModalOpen(true); };

  const applyAction = async (actionLabel) => {
    if (!actionTarget) return;
    const officerMeta = await resolveOfficerMeta();
    const { name: officerName, role: officerDesignation, contact: officerContact, adminId: officerAdminId } = officerMeta;
    const moved = await moveComplaintToArchive(actionTarget, "resolved_complaints", "Resolved", { name: officerName, role: officerDesignation, contact: officerContact, adminId: officerAdminId });
    if (!moved) return;
    setActionStatus(`Action taken: ${actionLabel}`); setActionModalOpen(false); await refreshComplaints();
  };

  const getWardKey = (wardLabel) => {
    if (!wardLabel) return "";
    const match = wardLabel.match(/Ward\s*\d+/i);
    return match?.[0] || wardLabel;
  };

  /* ─── Archive table ─── */
  const renderArchiveTable = (title, entries, emptyText, accent) => (
    <div className="ns-card" style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <p className="ns-label" style={{ marginBottom: 4 }}>{title}</p>
          <h2 className="ns-heading" style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: 0 }}>{title}</h2>
        </div>
        <span className="ns-badge" style={{ background: accent.bg, color: accent.text, borderColor: accent.border, fontSize: 13, padding: "5px 16px" }}>
          {entries.length} records
        </span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ minWidth: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["Complaint ID","Department","Ward","Status","Closed On"].map((h) => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#94a3b8", borderBottom: "1.5px solid #f1f5f9" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: "24px 16px", color: "#94a3b8", fontSize: 13 }}>Loading records…</td></tr>
            ) : entries.length ? (
              entries.map((row) => (
                <tr key={row.id} className="ns-tr" style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "14px 16px", fontFamily: "monospace", fontWeight: 600, color: "#1e293b", fontSize: 12 }}>{row.complaintRef || row.id}</td>
                  <td style={{ padding: "14px 16px", fontWeight: 600, color: "#334155" }}>{row.department}</td>
                  <td style={{ padding: "14px 16px", color: "#64748b" }}>{row.ward}</td>
                  <td style={{ padding: "14px 16px" }}><StatusBadge status={row.status} /></td>
                  <td style={{ padding: "14px 16px", color: "#94a3b8" }}>{row.date || "N/A"}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={5} style={{ padding: "32px 16px", color: "#94a3b8", fontSize: 13 }}>{emptyText}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const tabOptions = [
    { id: "active",   label: "Active",   count: rows.length },
    { id: "resolved", label: "Resolved", count: resolvedRows.length },
    { id: "rejected", label: "Rejected", count: rejectedRows.length },
  ];

  /* ════════════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════════════ */
  return (
    <div className="ns-page" style={{ padding: "28px 32px", maxWidth: 1360, margin: "0 auto" }}>

      {/* ── Hero header ── */}
      <div className="ns-card ns-hero-bg" style={{ padding: "32px 36px", marginBottom: 24, position: "relative", overflow: "hidden" }}>
        <div className="ns-orb" style={{ width: 280, height: 280, background: "#3b82f6", top: -80, right: -60, opacity: 0.13 }} />
        <div className="ns-orb ns-orb-2" style={{ width: 200, height: 200, background: "#8b5cf6", bottom: -60, right: 200, opacity: 0.11 }} />
        <div className="ns-orb ns-orb-3" style={{ width: 160, height: 160, background: "#06b6d4", top: 20, left: 300, opacity: 0.09 }} />
        <div style={{ position: "relative" }}>
          <p className="ns-label" style={{ marginBottom: 8 }}>Municipality Admin Portal</p>
          <h1 className="ns-heading" style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.02em" }}>
            Manage <span className="ns-gradient-text">Complaints</span>
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 6, fontWeight: 400 }}>
            Track, assign, and resolve citizen complaints across all wards in real time.
          </p>
        </div>
      </div>

      {/* ── Tabs + Filters ── */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 20 }}>
        {tabOptions.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
            className={`ns-tab ${activeTab === tab.id ? "ns-tab-active" : "ns-tab-inactive"}`}>
            {tab.label}
            <span style={{ borderRadius: 999, padding: "2px 8px", fontSize: 11, fontWeight: 700,
              background: activeTab === tab.id ? "rgba(255,255,255,0.25)" : "#f1f5f9",
              color: activeTab === tab.id ? "#fff" : "#64748b" }}>
              {tab.count}
            </span>
          </button>
        ))}
        {/* Filters */}
        <div style={{ marginLeft: "auto", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          {[
            { label: "Department", value: departmentFilter, options: departmentOptions, onChange: (e) => setDepartmentFilter(e.target.value) },
            { label: "Priority", value: priorityFilter, options: ["All","High","Medium","Low"], onChange: (e) => setPriorityFilter(e.target.value) },
          ].map((f) => (
            <label key={f.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "#64748b", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              {f.label}
              <select value={f.value} onChange={f.onChange}
                style={{ height: 36, borderRadius: 999, border: "1.5px solid #e2e8f0", background: "#fff", padding: "0 14px", fontSize: 12, fontWeight: 600, color: "#334155", cursor: "pointer", outline: "none" }}>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          ))}
        </div>
      </div>

      {/* ── Active table ── */}
      {activeTab === "active" ? (
        <div className="ns-card" style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ minWidth: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", position: "sticky", top: 0, zIndex: 10 }}>
                  {["Complaint ID","Department","Ward","Status","Priority","Date",""].map((h, i) => (
                    <th key={i} style={{ padding: "13px 18px", textAlign: i === 6 ? "right" : "left", fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#94a3b8", borderBottom: "1.5px solid #f1f5f9", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ padding: "32px 18px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[1,2,3].map((i) => <div key={i} className="ns-shimmer" style={{ height: 18, width: "100%", borderRadius: 8 }} />)}
                    </div>
                  </td></tr>
                ) : errorMessage ? (
                  <tr><td colSpan={7} style={{ padding: "32px 18px", color: "#be123c", fontSize: 13 }}>{errorMessage}</td></tr>
                ) : filteredRows.length ? (
                  filteredRows.map((row, idx) => (
                    <Fragment key={row.id}>
                      <tr className="ns-tr ns-row-anim" style={{ borderBottom: "1px solid #f1f5f9", animationDelay: `${idx * 40}ms` }}>
                        <td style={{ padding: "14px 18px", fontFamily: "monospace", fontWeight: 700, color: "#1e293b", fontSize: 12 }}>{row.complaintRef || row.id}</td>
                        <td style={{ padding: "14px 18px", fontWeight: 600, color: "#334155" }}>{row.department}</td>
                        <td style={{ padding: "14px 18px", color: "#64748b" }}>{row.ward}</td>
                        <td style={{ padding: "14px 18px" }}><StatusBadge status={row.status} /></td>
                        <td style={{ padding: "14px 18px" }}><PriorityBadge priority={row.priority} /></td>
                        <td style={{ padding: "14px 18px", color: "#94a3b8" }}>{row.date}</td>
                        <td style={{ padding: "14px 18px", textAlign: "right" }}>
                          <button type="button" onClick={() => toggleRow(row)}
                            style={{ fontSize: 12, fontWeight: 700, fontFamily: "'Bricolage Grotesque',sans-serif", color: "#2563eb", background: openId === row.id ? "#eff6ff" : "transparent", border: "1.5px solid", borderColor: openId === row.id ? "#bfdbfe" : "transparent", borderRadius: 999, padding: "5px 14px", cursor: "pointer", transition: "all 0.15s ease" }}>
                            {openId === row.id ? "Collapse ↑" : "Details →"}
                          </button>
                        </td>
                      </tr>

                      {/* ── Expanded panel ── */}
                      {openId === row.id && (
                        <tr style={{ borderBottom: "2px solid #e0e7ff" }}>
                          <td colSpan={7} style={{ padding: "0 18px 24px" }}>
                            <div className="ns-expand" style={{ marginTop: 16, borderRadius: 18, background: "linear-gradient(135deg,#f8faff 0%,#f0f4ff 100%)", border: "1.5px solid #e0e7ff", padding: "24px 28px" }}>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>

                                {/* Col 1: Description */}
                                <div>
                                  <p className="ns-label" style={{ marginBottom: 8 }}>Description</p>
                                  <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.65 }}>{row.description}</p>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                                    <button type="button" onClick={() => handleSummarize(row)}
                                      style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 999, border: "1.5px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8", fontSize: 12, fontWeight: 700, fontFamily: "'Bricolage Grotesque',sans-serif", cursor: "pointer", transition: "all 0.15s" }}>
                                      {aiLoading[row.id] ? "✦ Summarizing…" : "✦ Summarize with AI"}
                                    </button>
                                    {aiSummary[row.id] && <span style={{ fontSize: 11, color: "#22c55e", fontWeight: 700, alignSelf: "center" }}>✓ Ready</span>}
                                  </div>
                                  {aiSummary[row.id] ? renderAiSummary(aiSummary[row.id]) : null}

                                  {/* Evidence */}
                                  <div style={{ marginTop: 20 }}>
                                    <p className="ns-label" style={{ marginBottom: 10 }}>Evidence</p>
                                    {row.imageUrl ? (
                                      <div style={{ borderRadius: 14, overflow: "hidden", border: "1.5px solid #e2e8f0", boxShadow: "0 4px 16px rgba(15,23,42,0.08)" }}>
                                        <img src={row.imageUrl} alt="Evidence" style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
                                      </div>
                                    ) : (
                                      <div style={{ borderRadius: 14, border: "1.5px dashed #cbd5e1", background: "#f8fafc", padding: "20px 16px", textAlign: "center", fontSize: 12, color: "#94a3b8" }}>
                                        No image uploaded
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Col 2: Complainant + AI Score */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                  {/* Complainant */}
                                  <div style={{ borderRadius: 14, background: "#fff", border: "1.5px solid #e2e8f0", borderLeft: "4px solid #3b82f6", padding: "16px 18px", boxShadow: "0 2px 10px rgba(15,23,42,0.05)" }}>
                                    <p className="ns-label" style={{ marginBottom: 8 }}>Complainant</p>
                                    {complainantLoading[row.id] ? (
                                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                        <div className="ns-shimmer" style={{ height: 14, width: "70%" }} />
                                        <div className="ns-shimmer" style={{ height: 12, width: "50%" }} />
                                      </div>
                                    ) : complainantInfo[row.id]?.error ? (
                                      <p style={{ fontSize: 12, color: "#be123c" }}>{complainantInfo[row.id]?.errorMessage}</p>
                                    ) : complainantInfo[row.id]?.is_anonymous ? (
                                      <p style={{ fontSize: 12, color: "#94a3b8", fontStyle: "italic" }}>User requested anonymity</p>
                                    ) : (
                                      <>
                                        <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{complainantInfo[row.id]?.name || "Citizen"}</p>
                                        <p style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>{complainantInfo[row.id]?.contact || "N/A"}</p>
                                      </>
                                    )}
                                  </div>

                                  {/* AI Score */}
                                  <div style={{ borderRadius: 14, background: "#fff", border: "1.5px solid #e2e8f0", padding: "16px 18px", boxShadow: "0 2px 10px rgba(15,23,42,0.05)" }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                                      <p className="ns-label">AI Priority Score</p>
                                      <span className="ns-badge" style={{
                                        background: row.aiPriorityLabel?.startsWith("HIGH") ? "#fff1f2" : row.aiPriorityLabel === "MEDIUM" ? "#fffbeb" : "#f0fdf4",
                                        color: row.aiPriorityLabel?.startsWith("HIGH") ? "#be123c" : row.aiPriorityLabel === "MEDIUM" ? "#b45309" : "#15803d",
                                        borderColor: row.aiPriorityLabel?.startsWith("HIGH") ? "#fecdd3" : row.aiPriorityLabel === "MEDIUM" ? "#fde68a" : "#bbf7d0",
                                      }}>
                                        {row.aiPriorityLabel || "LOW"}
                                      </span>
                                    </div>
                                    {typeof row.aiPriorityScore === "number" ? (
                                      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                                        <div style={{ position: "relative", width: 100, height: 100, flexShrink: 0 }}>
                                          <svg viewBox="0 0 100 100" className="ns-ring-pulse" style={{ width: "100%", height: "100%" }}>
                                            <defs>
                                              <linearGradient id={`pGrad-${row.id}`} x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0%" stopColor={row.aiPriorityLabel?.startsWith("HIGH") ? "#fb7185" : row.aiPriorityLabel === "MEDIUM" ? "#fbbf24" : "#34d399"} />
                                                <stop offset="100%" stopColor={row.aiPriorityLabel?.startsWith("HIGH") ? "#f43f5e" : row.aiPriorityLabel === "MEDIUM" ? "#f59e0b" : "#10b981"} />
                                              </linearGradient>
                                            </defs>
                                            <circle cx="50" cy="50" r="42" stroke="#f1f5f9" strokeWidth="10" fill="none" />
                                            <circle cx="50" cy="50" r="42" stroke={`url(#pGrad-${row.id})`} strokeWidth="10" fill="none" strokeLinecap="round"
                                              strokeDasharray={`${2 * Math.PI * 42}`}
                                              strokeDashoffset={`${2 * Math.PI * 42 - (2 * Math.PI * 42 * row.aiPriorityScore) / 100}`} />
                                          </svg>
                                          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                            <span style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Bricolage Grotesque',sans-serif", color: "#0f172a" }}>{row.aiPriorityScore}</span>
                                            <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600 }}>/100</span>
                                          </div>
                                        </div>
                                        <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.8 }}>
                                          <p style={{ fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif", marginBottom: 4 }}>Factors</p>
                                          <p>Type: {row.department || "—"}</p>
                                          <p>Ward: {row.ward || "—"}</p>
                                          <p>Urgency: {row.priority || "—"}</p>
                                        </div>
                                      </div>
                                    ) : (
                                      <p style={{ fontSize: 12, color: "#94a3b8" }}>Not scored yet</p>
                                    )}
                                    {row.aiPriorityReasoning && (
                                      <p style={{ marginTop: 10, fontSize: 11, color: "#64748b", lineHeight: 1.6, padding: "8px 10px", background: "#f8fafc", borderRadius: 8 }}>
                                        {row.aiPriorityReasoning}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Col 3: Reply + Actions */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                  {/* Reply */}
                                  <div style={{ borderRadius: 14, background: "#fff", border: "1.5px solid #e2e8f0", padding: "16px 18px", boxShadow: "0 2px 10px rgba(15,23,42,0.05)" }}>
                                    <p className="ns-label" style={{ marginBottom: 10 }}>Reply to Citizen</p>
                                    <textarea rows={3} value={replyText} onChange={(e) => setReplyText(e.target.value)}
                                      className="ns-textarea" placeholder="Write a reply to be sent as notification…" />
                                    <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                                      <button type="button" onClick={() => handleReply(row)} className="ns-btn-primary" style={{ fontSize: 11 }}>
                                        Send Reply
                                      </button>
                                      <button type="button" onClick={() => handleAiReply(row)} className="ns-btn-ghost" style={{ fontSize: 11 }}>
                                        {aiReplyLoading[row.id] ? "Generating…" : "✦ Generate with AI"}
                                      </button>
                                    </div>
                                  </div>

                                  {/* Actions */}
                                  <div style={{ borderRadius: 14, background: "#fff", border: "1.5px solid #e2e8f0", padding: "16px 18px", boxShadow: "0 2px 10px rgba(15,23,42,0.05)" }}>
                                    <p className="ns-label" style={{ marginBottom: 12 }}>Actions</p>
                                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                      <button type="button" onClick={() => handleReview(row)} className="ns-btn-ghost" style={{ width: "100%", justifyContent: "center", fontSize: 12 }}>
                                        Review Complaint
                                      </button>
                                      <button type="button" onClick={() => openAssignModal(row)} className="ns-btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: 12 }}>
                                        Assign Contractor
                                      </button>
                                      <button type="button" onClick={() => handleTakeAction(row)} className="ns-btn-emerald" style={{ width: "100%", justifyContent: "center", fontSize: 12 }}>
                                        Take Action
                                      </button>
                                    </div>
                                  </div>

                                  {actionStatus && (
                                    <div style={{ padding: "10px 14px", borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", fontSize: 12, fontWeight: 600, color: "#15803d" }}>
                                      {actionStatus}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                ) : (
                  <tr><td colSpan={7} style={{ padding: "48px 18px", textAlign: "center", color: "#94a3b8", fontSize: 13 }}>No complaints found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "resolved" ? (
        renderArchiveTable("Resolved Complaints", resolvedRows, "No resolved complaints yet.", { bg: "#f0fdf4", text: "#15803d", border: "#bbf7d0" })
      ) : (
        renderArchiveTable("Rejected Complaints", rejectedRows, "No rejected complaints yet.", { bg: "#fff1f2", text: "#be123c", border: "#fecdd3" })
      )}

      {/* ══════════════ ACTION MODAL ══════════════ */}
      {actionModalOpen && (
        <div className="ns-modal-backdrop">
          <div className="ns-modal-enter" style={{ width: "100%", maxWidth: 480, borderRadius: 24, overflow: "hidden", boxShadow: "0 32px 80px rgba(15,23,42,0.35)" }}>
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 60%,#2563eb 100%)", padding: "28px 32px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.07)", top: -60, right: -40 }} />
              <p className="ns-label" style={{ color: "rgba(255,255,255,0.65)", marginBottom: 4 }}>Complaint Management</p>
              <h3 className="ns-heading" style={{ fontSize: 22, fontWeight: 800, color: "#fff", margin: 0 }}>Take Action</h3>
              <p style={{ marginTop: 6, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>Select the action to initiate for this complaint.</p>
            </div>
            {/* Body */}
            <div style={{ background: "#fff", padding: "24px 32px" }}>
              {actionView === "review" ? (
                <>
                  <p className="ns-label" style={{ marginBottom: 12 }}>Review Action</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                      { label: "✓ Accept", action: () => applyReviewStatus(reviewTarget || actionTarget, "Accepted"), color: "#059669", bg: "#f0fdf4", border: "#bbf7d0" },
                      { label: "⊘ Close", action: () => applyReviewStatus(reviewTarget || actionTarget, "Closed"), color: "#475569", bg: "#f8fafc", border: "#e2e8f0" },
                      { label: "✕ Reject", action: () => { setActionModalOpen(false); openRejectModal(actionTarget); }, color: "#be123c", bg: "#fff1f2", border: "#fecdd3" },
                    ].map((item) => (
                      <button key={item.label} type="button" onClick={item.action}
                        style={{ padding: "12px 20px", borderRadius: 12, border: `1.5px solid ${item.border}`, background: item.bg, color: item.color, fontSize: 13, fontWeight: 700, fontFamily: "'Bricolage Grotesque',sans-serif", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : actionView === "parshad" ? (
                (() => {
                  const wardKey = getWardKey(actionTarget?.ward);
                  const parshad = wardKey ? parshadDirectory[wardKey] : null;
                  return (
                    <>
                      <p className="ns-label" style={{ marginBottom: 12 }}>Ward Parshad Contact</p>
                      <div style={{ borderRadius: 14, background: "#f8fafc", border: "1.5px solid #e2e8f0", padding: "18px 20px" }}>
                        {parshadNotified ? (
                          <div style={{ display: "flex", gap: 12, alignItems: "center", color: "#059669" }}>
                            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>✓</div>
                            <div><p style={{ fontWeight: 700, fontSize: 14 }}>Notification sent</p><p style={{ fontSize: 12, color: "#64748b" }}>Parshad has been notified.</p></div>
                          </div>
                        ) : (
                          <>
                            <p style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>{parshad?.name || "Not available"}</p>
                            <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Ward: {wardKey || "—"}</p>
                            <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>Contact: {parshad?.contact || "Not available"}</p>
                            <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>Address: {parshad?.address || "Not available"}</p>
                            <button type="button" onClick={() => setParshadNotified(true)} className="ns-btn-emerald" style={{ marginTop: 14, fontSize: 12 }}>
                              Ask for Report
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  );
                })()
              ) : (
                <>
                  <p className="ns-label" style={{ marginBottom: 12 }}>Quick Actions</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                      { label: "🔍 Send Audit Team",         action: () => applyAction("Sent Audit team") },
                      { label: "🚔 Call Police",             action: () => applyAction("Call Police") },
                      { label: "🚑 Call Ambulance",          action: () => applyAction("Call Ambulance") },
                      { label: "📋 Ask Ward Parshad Report", action: () => setActionView("parshad") },
                    ].map((item) => (
                      <button key={item.label} type="button" onClick={item.action}
                        style={{ padding: "12px 20px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 13, fontWeight: 600, fontFamily: "'Bricolage Grotesque',sans-serif", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = "#bfdbfe"; e.currentTarget.style.background = "#eff6ff"; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#f8fafc"; }}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            {/* Footer */}
            <div style={{ background: "#f8fafc", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9" }}>
              {actionView === "parshad" ? (
                <button type="button" onClick={() => setActionView("list")} className="ns-btn-ghost" style={{ fontSize: 12 }}>← Back</button>
              ) : <span />}
              <button type="button" onClick={() => setActionModalOpen(false)} className="ns-btn-ghost" style={{ fontSize: 12 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ ASSIGN MODAL ══════════════ */}
      {assignModalOpen && (
        <div className="ns-modal-backdrop">
          <div className="ns-modal-enter" style={{ width: "100%", maxWidth: 680, borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: "0 32px 80px rgba(15,23,42,0.3)" }}>
            <div style={{ padding: "28px 36px", borderBottom: "1.5px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p className="ns-label" style={{ color: "#2563eb", marginBottom: 4 }}>Task Assignment</p>
                <h3 className="ns-heading" style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: 0 }}>Create Task for Contractor</h3>
                <p style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>Fill all task details before assigning.</p>
              </div>
              <button type="button" onClick={() => setAssignModalOpen(false)} className="ns-btn-ghost" style={{ fontSize: 12 }}>Close</button>
            </div>
            <div style={{ padding: "24px 36px", maxHeight: "65vh", overflowY: "auto" }}>
              {/* Task type */}
              <div style={{ marginBottom: 20 }}>
                <p className="ns-label" style={{ marginBottom: 10 }}>Task Type</p>
                <div style={{ display: "flex", gap: 10 }}>
                  {[{ label: "Complaint-related", value: "COMPLAINT" }, { label: "Officer-assigned", value: "OFFICER" }].map((opt) => (
                    <button key={opt.value} type="button" onClick={() => setAssignForm((p) => ({ ...p, taskType: opt.value }))}
                      style={{ padding: "9px 20px", borderRadius: 999, border: "1.5px solid", fontSize: 12, fontWeight: 700, fontFamily: "'Bricolage Grotesque',sans-serif", cursor: "pointer", transition: "all 0.15s",
                        background: assignForm.taskType === opt.value ? "#2563eb" : "#f8fafc",
                        color: assignForm.taskType === opt.value ? "#fff" : "#64748b",
                        borderColor: assignForm.taskType === opt.value ? "#2563eb" : "#e2e8f0",
                        boxShadow: assignForm.taskType === opt.value ? "0 6px 20px rgba(37,99,235,0.3)" : "none" }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* Contractor */}
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Select Contractor
                  <select value={assignForm.contractorId} onChange={(e) => { const v = e.target.value; const sel = contractors.find((c) => c.id === v); setAssignForm((p) => ({ ...p, contractorId: v, contractorCode: sel?.contractor_id || "" })); }} className="ns-input" style={{ height: 44, paddingLeft: 12 }}>
                    <option value="">Choose contractor…</option>
                    {contractors.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.contractor_id})</option>)}
                  </select>
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Task Title
                  <input value={assignForm.title} onChange={(e) => setAssignForm((p) => ({ ...p, title: e.target.value }))} className="ns-input" />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Department
                  <input value={assignForm.department} onChange={(e) => setAssignForm((p) => ({ ...p, department: e.target.value }))} disabled={assignForm.taskType === "COMPLAINT"} className="ns-input" style={{ opacity: assignForm.taskType === "COMPLAINT" ? 0.6 : 1 }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Ward
                  <input value={assignForm.ward} onChange={(e) => setAssignForm((p) => ({ ...p, ward: e.target.value }))} disabled={assignForm.taskType === "COMPLAINT"} className="ns-input" style={{ opacity: assignForm.taskType === "COMPLAINT" ? 0.6 : 1 }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Priority
                  <select value={assignForm.priority} onChange={(e) => setAssignForm((p) => ({ ...p, priority: e.target.value }))} className="ns-input" style={{ height: 44 }}>
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                  Deadline
                  <input type="date" value={assignForm.deadline} onChange={(e) => setAssignForm((p) => ({ ...p, deadline: e.target.value }))} className="ns-input" />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif", gridColumn: "1 / -1" }}>
                  Budget Allocation (INR)
                  <input type="number" value={assignForm.budgetAllocated} onChange={(e) => setAssignForm((p) => ({ ...p, budgetAllocated: e.target.value }))} className="ns-input" placeholder="e.g. 25000" />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#334155", fontFamily: "'Bricolage Grotesque',sans-serif", gridColumn: "1 / -1" }}>
                  Notes
                  <textarea rows={3} value={assignForm.notes} onChange={(e) => setAssignForm((p) => ({ ...p, notes: e.target.value }))} className="ns-textarea" />
                </label>
              </div>
            </div>
            <div style={{ padding: "18px 36px", borderTop: "1.5px solid #f1f5f9", display: "flex", gap: 12, alignItems: "center" }}>
              <button type="button" onClick={submitAssignTask} className="ns-btn-primary">Assign Task</button>
              <button type="button" onClick={() => setAssignModalOpen(false)} className="ns-btn-ghost">Cancel</button>
              {actionStatus && <span style={{ fontSize: 12, color: "#2563eb", fontWeight: 600 }}>{actionStatus}</span>}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ REJECT MODAL ══════════════ */}
      {rejectModalOpen && (
        <div className="ns-modal-backdrop">
          <div className="ns-modal-enter" style={{ width: "100%", maxWidth: 440, borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: "0 32px 80px rgba(15,23,42,0.3)" }}>
            <div style={{ padding: "28px 32px", borderBottom: "1.5px solid #fff1f2", background: "linear-gradient(135deg,#fff1f2,#fff)" }}>
              <p className="ns-label" style={{ color: "#e11d48", marginBottom: 4 }}>Reject Complaint</p>
              <h3 className="ns-heading" style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: 0 }}>Select a Reason</h3>
              <p style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>The selected reason will be shown to the citizen.</p>
            </div>
            <div style={{ padding: "20px 32px", display: "flex", flexDirection: "column", gap: 10 }}>
              {rejectionReasons.map((reason) => (
                <button key={reason} type="button" onClick={() => setRejectReason(reason)}
                  style={{ padding: "12px 18px", borderRadius: 12, border: "1.5px solid", textAlign: "left", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
                    background: rejectReason === reason ? "#fff1f2" : "#f8fafc",
                    color: rejectReason === reason ? "#be123c" : "#334155",
                    borderColor: rejectReason === reason ? "#f43f5e" : "#e2e8f0" }}>
                  {rejectReason === reason ? "● " : "○ "}{reason}
                </button>
              ))}
              {actionStatus && <p style={{ fontSize: 12, color: "#be123c", fontWeight: 600 }}>{actionStatus}</p>}
            </div>
            <div style={{ padding: "18px 32px", borderTop: "1.5px solid #f1f5f9", display: "flex", gap: 12 }}>
              <button type="button" onClick={confirmReject} className="ns-btn-rose">Confirm Reject</button>
              <button type="button" onClick={() => setRejectModalOpen(false)} className="ns-btn-ghost">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageComplaintsPage;
