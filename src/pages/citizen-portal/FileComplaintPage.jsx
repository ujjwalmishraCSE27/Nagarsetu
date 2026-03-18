import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Building2, ImagePlus, MapPin, Send } from "lucide-react";
import { wardDirectory } from "../../data/dummyData";
import { supabase } from "../../lib/supabaseClient";

const shellCard = "portal-card";

const inputClass = "portal-input h-11 w-full";

const FileComplaintPage = () => {
  const API_BASE = import.meta.env.VITE_SERVER_URL || "http://localhost:5050";
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [wardQuery, setWardQuery] = useState("");
  const [showWardList, setShowWardList] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  const [selectedUrgency, setSelectedUrgency] = useState("");
  const [selectedSeriousness, setSelectedSeriousness] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const fileInputRef = useRef(null);
  const submitInFlightRef = useRef(false);
  const departments = useMemo(
    () => [
      "Public Works Department",
      "Sanitation & Waste",
      "Water Supply",
      "Street Lighting",
      "Parks & Horticulture",
    ],
    []
  );
  const categories = useMemo(() => ["Personal", "Social"], []);
  const urgencyOptions = useMemo(
    () => ["Low", "Medium", "High", "Immediate"],
    []
  );
  const seriousnessOptions = useMemo(
    () => ["Low", "Medium", "High", "Critical"],
    []
  );
  const wardOptions = useMemo(
    () =>
      wardDirectory.map((ward) => ({
        label: `${ward.ward} - ${ward.name}`,
        value: ward.ward,
        area: ward.name,
      })),
    []
  );

  const filteredWards = useMemo(() => {
    const query = wardQuery.trim().toLowerCase();
    if (!query) {
      return wardOptions;
    }
    return wardOptions.filter(
      (ward) =>
        ward.label.toLowerCase().includes(query) ||
        ward.area.toLowerCase().includes(query)
    );
  }, [wardOptions, wardQuery]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || submitInFlightRef.current) {
      return;
    }
    setSubmitError("");
    setSubmitSuccess("");

    if (!selectedCategory || !selectedDepartment || !selectedWard || !description.trim()) {
      setSubmitError("Please complete category, department, ward, and description.");
      return;
    }

    submitInFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;

      if (!userId) {
        setSubmitError("Please log in again to submit a complaint.");
        return;
      }

      const createResponse = await fetch(`${API_BASE}/api/complaints/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          citizen_id: userId,
          category: selectedCategory,
          department: selectedDepartment,
          ward: selectedWard,
          description: description.trim(),
          urgency: selectedUrgency,
          seriousness: selectedSeriousness,
          is_anonymous: isAnonymous,
        }),
      });

      const createPayload = await createResponse.json();
      if (!createResponse.ok) {
        setSubmitError(createPayload?.error || "Unable to create complaint.");
        return;
      }

      const complaint = createPayload?.complaint;

      const files = fileInputRef.current?.files
        ? Array.from(fileInputRef.current.files)
        : [];

      if (complaint?.id && files.length) {
        for (const file of files) {
          const filePath = `${userId}/${complaint.id}/${Date.now()}-${file.name}`;
          const { error: uploadError } = await supabase.storage
            .from("complaint-images")
            .upload(filePath, file);

          if (uploadError) {
            setSubmitError(uploadError.message);
            return;
          }

          const { error: imageError } = await supabase.from("complaint_images").insert({
            complaint_id: complaint.id,
            file_path: filePath,
            uploaded_by: userId,
          });

          if (imageError) {
            setSubmitError(imageError.message);
            return;
          }
        }
      }

      const complaintRef = complaint?.complaint_ref || "CPL-NEW";

      await supabase.from("notifications").insert({
        user_id: userId,
        title: "Complaint registered",
        message: `Your complaint ${complaintRef} was registered successfully.`,
        is_read: false,
      });

      setSubmitSuccess(
        `Complaint submitted successfully. Your Complaint ID: ${complaintRef}`
      );
      setSubmitted(true);
      setSelectedCategory("");
      setSelectedDepartment("");
      setDescription("");
      setSelectedWard("");
      setSelectedUrgency("");
      setSelectedSeriousness("");
      setWardQuery("");
      setIsAnonymous(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      window.setTimeout(() => setSubmitted(false), 2400);
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleAiDescribe = async () => {
    if (aiLoading || !description.trim()) {
      if (!description.trim()) {
        setAiError("Please enter a short note before using AI.");
      }
      return;
    }
    setAiError("");
    setAiLoading(true);

    try {
      const response = await fetch("/api/ai/format", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaint: description.trim(),
        }),
      });

      let payload = null;
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        try {
          payload = await response.json();
        } catch (parseError) {
          payload = null;
        }
      } else {
        const textPayload = await response.text();
        payload = textPayload ? { text: textPayload } : null;
      }

      if (!response.ok) {
        setAiError(payload?.error || "AI service failed. Please try again.");
        return;
      }

      if (payload?.text) {
        setDescription(payload.text);
      } else {
        setAiError("AI service returned an empty response. Please try again.");
      }
    } catch (error) {
      setAiError(error.message || "AI service failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className={`lg:col-span-8 ${shellCard} p-6`}>
        <p className="portal-label portal-text-secondary">New request</p>
        <h2 className="mt-2 portal-h2 portal-section-heading">File a complaint</h2>
        <p className="mt-2 portal-body">
          Submit the issue with location and a brief description. (UI only)
        </p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="portal-label">Category</span>
            <select
              className={inputClass}
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2">
            <span className="portal-label">Department</span>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 portal-text-muted" />
              <select
                className={`${inputClass} pl-11`}
                value={selectedDepartment}
                onChange={(event) => setSelectedDepartment(event.target.value)}
              >
                <option value="" disabled>
                  Select department
                </option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="grid gap-2 sm:col-span-2">
            <span className="flex items-center justify-between portal-label">
              Description
              <button
                type="button"
                onClick={handleAiDescribe}
                disabled={aiLoading}
                className="portal-btn-secondary text-[11px] uppercase tracking-wide disabled:cursor-not-allowed disabled:opacity-60"
              >
                {aiLoading ? "Polishing..." : "Describe with AI"}
              </button>
            </span>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
              {selectedCategory ? (
                <span className="portal-badge portal-badge--progress">
                  Category: {selectedCategory}
                </span>
              ) : null}
              {selectedDepartment ? (
                <span className="portal-badge portal-badge--resolved">
                  Department: {selectedDepartment}
                </span>
              ) : null}
              {selectedWard ? (
                <span className="portal-badge portal-badge--pending">
                  Ward: {selectedWard}
                </span>
              ) : null}
            </div>
            <textarea
              rows={6}
              className="portal-input min-h-[140px]"
              placeholder="Describe the issue briefly"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {aiLoading ? (
              <div className="relative overflow-hidden portal-alert portal-alert--info text-xs font-semibold">
                <span className="relative z-10 portal-text-primary">NagarSetu AI working...</span>
                <div className="pointer-events-none absolute inset-0 animate-[pulse_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
            ) : null}
          </label>

          <label className="grid gap-2 sm:col-span-2">
            <span className="portal-label">Ward</span>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 portal-text-muted" />
              <input
                type="text"
                value={wardQuery}
                onChange={(event) => setWardQuery(event.target.value)}
                onFocus={() => setShowWardList(true)}
                onBlur={() => {
                  window.setTimeout(() => setShowWardList(false), 120);
                }}
                className={`${inputClass} pl-11`}
                placeholder="Search ward from list"
              />
              {showWardList ? (
                <div className="absolute z-10 mt-2 max-h-48 w-full overflow-auto portal-card p-2 text-sm portal-text-primary shadow-xl">
                  {filteredWards.length ? (
                    filteredWards.map((ward) => (
                      <button
                        key={ward.value}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          const selected = `${ward.area} (${ward.label})`;
                          setWardQuery(selected);
                          setSelectedWard(selected);
                          setShowWardList(false);
                        }}
                        className="flex w-full items-start rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-glass-light)]"
                      >
                        <span className="text-sm font-semibold portal-text-primary">{ward.area}</span>
                        <span className="ml-2 text-xs portal-text-secondary">
                          {ward.label}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2 text-sm portal-text-secondary">
                      No matching wards found.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </label>

          <label className="grid gap-2">
            <span className="portal-label">Urgency</span>
            <select
              className={inputClass}
              value={selectedUrgency}
              onChange={(event) => setSelectedUrgency(event.target.value)}
            >
              <option value="">Select urgency</option>
              {urgencyOptions.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2">
            <span className="portal-label">Seriousness</span>
            <select
              className={inputClass}
              value={selectedSeriousness}
              onChange={(event) => setSelectedSeriousness(event.target.value)}
            >
              <option value="">Select seriousness</option>
              {seriousnessOptions.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-3 portal-card px-4 py-3 text-sm portal-text-primary sm:col-span-2">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(event) => setIsAnonymous(event.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-default)] bg-[var(--bg-glass-light)] text-[color:var(--accent-primary)] focus:ring-2 focus:ring-[rgba(139,92,246,0.4)]"
            />
            <span className="text-sm portal-text-secondary">
              Submit this complaint anonymously
            </span>
          </label>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 portal-upload-zone px-4 py-3 text-sm font-semibold portal-text-primary sm:col-span-1"
          >
            <ImagePlus className="h-5 w-5" />
            Upload image
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 portal-btn-primary disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-1"
          >
            <Send className="h-5 w-5" />
            {isSubmitting ? "Submitting..." : "Submit complaint"}
          </button>

          {submitError ? (
            <div className="portal-alert portal-alert--error sm:col-span-2">
              {submitError}
            </div>
          ) : null}

          {submitSuccess ? (
            <div className="portal-alert portal-alert--success sm:col-span-2">
              {submitSuccess}
            </div>
          ) : null}

          {aiError ? (
            <div className="portal-alert portal-alert--warning sm:col-span-2">
              {aiError}
            </div>
          ) : null}

          <motion.div
            initial={false}
            animate={{ opacity: submitted ? 1 : 0, y: submitted ? 0 : 10 }}
            className="sm:col-span-2"
          >
            <div className="portal-alert portal-alert--success">
              Complaint submitted (prototype). You can track it from the Track page.
            </div>
          </motion.div>
        </form>
      </section>

      <aside className={`lg:col-span-4 ${shellCard} p-6`}>
        <p className="portal-label portal-text-secondary">Tips</p>
        <h3 className="mt-2 portal-h2 portal-section-heading">For faster resolution</h3>
        <ul className="mt-4 space-y-3 portal-body">
          <li>Share a clear landmark and ward area in location.</li>
          <li>Keep description short and specific.</li>
          <li>Select correct category for auto-routing.</li>
        </ul>
      </aside>
    </div>
  );
};

export default FileComplaintPage;
