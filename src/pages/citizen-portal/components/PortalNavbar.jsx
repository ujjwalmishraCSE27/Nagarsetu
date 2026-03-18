import { motion } from "framer-motion";
import { ArrowLeft, Bell, Menu, UserCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../../lib/supabaseClient";

const iconButtonClass =
  "portal-icon-btn focus:outline-none focus:ring-4 focus:ring-[rgba(139,92,246,0.25)]";

const PortalNavbar = ({ onOpenMenu, showBack, onBack, title, subtitle }) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchNotifications = async () => {
      if (!notificationsOpen) {
        return;
      }
      setLoadingNotifications(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;

      if (!userId) {
        if (mounted) {
          setNotifications([]);
          setLoadingNotifications(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("notifications")
        .select("id,title,message,created_at,is_read")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(6);

      if (!mounted) {
        return;
      }

      if (error) {
        setNotifications([]);
      } else {
        setNotifications(data || []);
      }
      setLoadingNotifications(false);
    };

    fetchNotifications();

    return () => {
      mounted = false;
    };
  }, [notificationsOpen]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications]
  );

  return (
    <div className="sticky top-0 z-50 portal-page-enter">
      <div className="relative overflow-visible portal-card">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.24),transparent_70%)] blur-3xl" />
          <div className="absolute right-[-6rem] top-[-5rem] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.2),transparent_70%)] blur-3xl" />
        </div>

        <div className="relative mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenMenu} className={iconButtonClass}>
              <Menu className="h-5 w-5" />
            </button>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight portal-text-primary">
                NagarSetu
              </p>
              <p className="text-[11px] font-medium portal-text-secondary">Citizen Portal</p>
            </div>
          </div>

          <div className="min-w-0 flex-1 px-2">
            <div className="mx-auto flex max-w-xl items-center justify-center gap-2">
              {showBack ? (
                <motion.button
                  type="button"
                  onClick={onBack}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="hidden items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass-light)] px-3 py-1.5 text-xs font-semibold portal-text-primary transition hover:bg-[var(--bg-glass-light)] sm:inline-flex"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to dashboard
                </motion.button>
              ) : null}

              <div className="min-w-0 text-center">
                <p className="truncate text-sm font-semibold portal-text-primary">{title}</p>
                {subtitle ? (
                  <p className="truncate text-[11px] font-medium portal-text-secondary">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              className={iconButtonClass}
              aria-label="Notifications"
              onClick={() => setNotificationsOpen((prev) => !prev)}
            >
              <Bell className="h-5 w-5" />
              {unreadCount ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[var(--accent-rose)] px-1 text-[10px] font-semibold text-[color:var(--text-primary)]">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            {notificationsOpen ? (
              <div className="absolute right-0 top-12 w-72 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] shadow-2xl">
                <div className="border-b border-[var(--border-subtle)] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] portal-text-secondary">
                    Notifications
                  </p>
                </div>
                <div className="max-h-72 overflow-auto p-3">
                  {loadingNotifications ? (
                    <p className="text-xs portal-text-secondary">Loading...</p>
                  ) : notifications.length ? (
                    notifications.map((note) => (
                      <div
                        key={note.id}
                        className="mb-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-glass-light)] px-3 py-2 text-xs portal-text-primary"
                      >
                        <p className="font-semibold portal-text-primary">{note.title}</p>
                        <p className="mt-1 text-[11px] portal-text-secondary">
                          {note.message}
                        </p>
                        <p className="mt-1 text-[10px] portal-text-muted">
                          {note.created_at?.slice(0, 10)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs portal-text-secondary">No notifications yet.</p>
                  )}
                </div>
              </div>
            ) : null}
            <Link to="/portal/citizen/profile" className={iconButtonClass} aria-label="Profile">
              <UserCircle2 className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortalNavbar;
