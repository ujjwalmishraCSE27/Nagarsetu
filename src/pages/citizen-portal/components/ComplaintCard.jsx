import { CalendarDays, MapPin } from "lucide-react";

const statusTone = {
  Pending: "portal-badge portal-badge--pending",
  "In Progress": "portal-badge portal-badge--progress",
  Resolved: "portal-badge portal-badge--resolved",
  Rejected: "portal-badge portal-badge--rejected",
  Closed: "portal-badge portal-badge--progress",
};

const ComplaintCard = ({ complaint, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left portal-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold portal-text-primary">{complaint.title}</p>
          <p className="mt-1 truncate text-xs portal-text-secondary">
            {complaint.complaintRef
              ? `Complaint ID: ${complaint.complaintRef}`
              : "Complaint ID pending"}
          </p>
        </div>
        <span
          className={`shrink-0 ${statusTone[complaint.status] ?? "portal-badge portal-badge--progress"}`}
        >
          {complaint.status}
        </span>
      </div>

      <div className="mt-3 grid gap-2 text-xs portal-text-secondary sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 portal-text-muted" />
          <span className="truncate">{complaint.location}</span>
        </div>
        <div className="flex items-center gap-2 sm:justify-end">
          <CalendarDays className="h-4 w-4 portal-text-muted" />
          <span>{complaint.date}</span>
        </div>
      </div>
    </button>
  );
};

export default ComplaintCard;
