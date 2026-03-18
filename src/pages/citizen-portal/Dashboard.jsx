import { motion } from "framer-motion";
import { CreditCard, FileText, PlusCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { citizenBills } from "../../data/dummyData";
import BillCard from "./components/BillCard";
import ComplaintCard from "./components/ComplaintCard";
import { supabase } from "../../lib/supabaseClient";

const shellCard = "portal-card";

const CountUpNumber = ({ value, animateKey, className = "" }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (value === "..." || value === null || value === undefined) {
      setDisplayValue("...");
      return;
    }
    const target = Number(value);
    if (!Number.isFinite(target)) {
      setDisplayValue(value);
      return;
    }

    let frameId;
    const duration = 700;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(target * eased);
      setDisplayValue(nextValue);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setDisplayValue(0);
    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [value, animateKey]);

  return <span className={className}>{displayValue}</span>;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const dueBills = citizenBills.slice(0, 2);
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintError, setComplaintError] = useState("");
  const [hoveredStat, setHoveredStat] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchComplaints = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;

      if (!userId) {
        if (mounted) {
          setComplaintError("Please log in to view complaints.");
          setLoadingComplaints(false);
        }
        return;
      }

      const [activeResult, resolvedResult, rejectedResult] = await Promise.all([
        supabase
          .from("complaints")
          .select(
            "id,complaint_ref,category,department,ward,status,description,created_at,removed"
          )
          .eq("citizen_id", userId)
          .or("removed.is.null,removed.eq.false"),
        supabase
          .from("resolved_complaints")
          .select(
            "id,complaint_ref,category,department,ward,status,description,created_at,closed_at"
          )
          .eq("citizen_id", userId),
        supabase
          .from("rejected_complaints")
          .select(
            "id,complaint_ref,category,department,ward,status,description,created_at,closed_at"
          )
          .eq("citizen_id", userId),
      ]);

      if (!mounted) {
        return;
      }

      const combinedError =
        activeResult.error || resolvedResult.error || rejectedResult.error;

      if (combinedError) {
        setComplaintError(combinedError.message);
        setLoadingComplaints(false);
        return;
      }

      const mapRow = (item, source) => ({
        id: item.id,
        complaintRef: item.complaint_ref,
        title: `${item.category} - ${item.department}`,
        status:
          item.status ||
          (source === "resolved_complaints"
            ? "Resolved"
            : source === "rejected_complaints"
            ? "Rejected"
            : "Pending"),
        date: item.created_at?.slice(0, 10) || "",
        location: item.ward,
        sortDate: item.closed_at || item.created_at || "",
      });

      const mapped = [
        ...(activeResult.data || []).map((item) => mapRow(item, "complaints")),
        ...(resolvedResult.data || []).map((item) =>
          mapRow(item, "resolved_complaints")
        ),
        ...(rejectedResult.data || []).map((item) =>
          mapRow(item, "rejected_complaints")
        ),
      ]
        .sort((a, b) => (b.sortDate || "").localeCompare(a.sortDate || ""))
        .slice(0, 10);

      setComplaints(mapped);
      setLoadingComplaints(false);
    };

    fetchComplaints();

    return () => {
      mounted = false;
    };
  }, []);

  const recentComplaints = useMemo(() => complaints.slice(0, 3), [complaints]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "Pending").length;
    const rejected = complaints.filter((c) => c.status === "Rejected").length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;

    return [
      { label: "Total Complaints", value: total.toString(), helper: "All time" },
      { label: "Pending", value: pending.toString(), helper: "Needs review" },
      { label: "Rejected", value: rejected.toString(), helper: "Closed" },
      { label: "Resolved", value: resolved.toString(), helper: "Completed" },
    ];
  }, [complaints]);

  return (
    <div className="relative space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="portal-label portal-text-secondary">
            Citizen Portal
          </p>
          <h1 className="mt-2 portal-h1 portal-gradient-text">
            Prayagraj Nagar Nigam Services
          </h1>
          <p className="mt-2 max-w-2xl portal-body">
            File complaints, track progress, and pay bills from one place. (Prototype)
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => navigate("/portal/citizen/file-complaint")}
              className="group text-left portal-card portal-anim-1 portal-accent-blue"
            >
              <div className="h-full p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="portal-h3">File New Complaint</p>
                    <p className="mt-1 text-xs portal-text-secondary">
                      Raise a civic issue in minutes.
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl portal-icon-badge-blue">
                    <PlusCircle className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => navigate("/portal/citizen/track-complaints")}
              className="group text-left portal-card portal-anim-2 portal-accent-indigo"
            >
              <div className="h-full p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="portal-h3">Track Complaints</p>
                    <p className="mt-1 text-xs portal-text-secondary">
                      View status and timelines.
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl portal-icon-badge-indigo">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => navigate("/portal/citizen/bills")}
              className="group text-left portal-card portal-anim-3 portal-accent-emerald"
            >
              <div className="h-full p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="portal-h3">Pay Bills</p>
                    <p className="mt-1 text-xs portal-text-secondary">
                      Clear dues with reminders.
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl portal-icon-badge-emerald">
                    <CreditCard className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </motion.button>
          </div>

          <div className={`${shellCard} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="portal-label portal-text-secondary">Recent</p>
                <h2 className="mt-2 portal-h2 portal-section-heading">Latest complaints</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate("/portal/citizen/track-complaints")}
                className="portal-btn-secondary text-xs"
              >
                View all
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              {loadingComplaints ? (
                <p className="text-sm portal-text-secondary">Loading complaints...</p>
              ) : complaintError ? (
                <p className="text-sm portal-text-secondary">{complaintError}</p>
              ) : recentComplaints.length ? (
                recentComplaints.map((complaint) => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    onClick={() => navigate("/portal/citizen/track-complaints")}
                  />
                ))
              ) : (
                <p className="text-sm portal-text-secondary">
                  No complaints submitted yet.
                </p>
              )}
            </div>
          </div>

          <div className={`${shellCard} p-5`}>
            <p className="portal-label portal-text-secondary">Future-ready</p>
            <h2 className="mt-2 portal-h2 portal-section-heading">
              Scalable services
            </h2>
            <p className="mt-2 portal-body">
              Planned citizen services that will roll out with the next platform phase.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="portal-card p-4">
                <p className="portal-h3">Birth & death registration</p>
                <p className="mt-1 text-xs portal-text-secondary">
                  Digitized certificate requests and status tracking.
                </p>
              </div>
              <div className="portal-card p-4">
                <p className="portal-h3">Stamp registration</p>
                <p className="mt-1 text-xs portal-text-secondary">
                  Online slot booking and document verification.
                </p>
              </div>
              <div className="portal-card p-4 sm:col-span-2">
                <p className="portal-h3">Know property ID</p>
                <p className="mt-1 text-xs portal-text-secondary">
                  Search property records and locate assessment IDs.
                </p>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-5 lg:col-span-4">
          <div className={`${shellCard} p-5`}>
            <p className="portal-label portal-text-secondary">Snapshot</p>
            <h2 className="mt-2 portal-h2 portal-section-heading">Your stats</h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`portal-card p-4 ${
                    index === 0
                      ? "portal-metric-blue"
                      : index === 1
                      ? "portal-metric-amber"
                      : index === 2
                      ? "portal-metric-rose"
                      : "portal-metric-emerald"
                  }`}
                  onMouseEnter={() => setHoveredStat(index)}
                  onMouseLeave={() => setHoveredStat(null)}
                >
                  <p className="text-xs font-semibold portal-text-secondary">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-2 text-xl font-extrabold tracking-tight ${
                      index === 0
                        ? "portal-stat-blue"
                        : index === 1
                        ? "portal-stat-amber"
                        : index === 2
                        ? "portal-stat-rose"
                        : "portal-stat-emerald"
                    }`}
                  >
                    {loadingComplaints ? (
                      "..."
                    ) : (
                      <CountUpNumber
                        value={stat.value}
                        animateKey={hoveredStat === index ? `${index}-hover` : `${index}-idle`}
                      />
                    )}
                  </p>
                  <p className="mt-1 text-xs portal-text-muted">{stat.helper}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={`${shellCard} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="portal-label portal-text-secondary">Bills</p>
                <h2 className="mt-2 portal-h2 portal-section-heading">Due soon</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate("/portal/citizen/bills")}
                className="portal-btn-secondary text-xs"
              >
                See bills
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              {dueBills.map((bill) => (
                <BillCard key={bill.service} bill={bill} />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
