import { Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const shellCard = "portal-card";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;

      if (!userId) {
        if (isMounted) {
          setErrorMessage("No active session found. Please log in again.");
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "full_name,mobile_number,email,city,ward_area,ward_number,address,pin_code"
        )
        .eq("id", userId)
        .maybeSingle();

      if (!isMounted) {
        return;
      }

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      setProfile(data);
      setLoading(false);
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className={`lg:col-span-8 ${shellCard} p-6`}>
        <p className="portal-label portal-text-secondary">Profile</p>
        <h2 className="mt-2 portal-h2 portal-section-heading">
          {profile?.full_name || "Citizen Profile"}
        </h2>
        {errorMessage ? (
          <p className="mt-3 text-sm portal-text-secondary">{errorMessage}</p>
        ) : null}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="portal-card p-4">
            <p className="portal-label portal-text-secondary">Mobile</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold portal-text-primary">
              <Phone className="h-4.5 w-4.5 portal-text-muted" />
              {loading ? "Loading..." : profile?.mobile_number || "Not available"}
            </div>
          </div>

          <div className="portal-card p-4">
            <p className="portal-label portal-text-secondary">Email</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold portal-text-primary">
              <Mail className="h-4.5 w-4.5 portal-text-muted" />
              {loading ? "Loading..." : profile?.email || "Not provided"}
            </div>
          </div>

          <div className="portal-card p-4">
            <p className="portal-label portal-text-secondary">City</p>
            <p className="mt-2 text-sm font-semibold portal-text-primary">
              {loading ? "Loading..." : profile?.city || "Not available"}
            </p>
          </div>

          <div className="portal-card p-4">
            <p className="portal-label portal-text-secondary">Ward</p>
            <p className="mt-2 text-sm font-semibold portal-text-primary">
              {loading
                ? "Loading..."
                : `Ward ${profile?.ward_number || "--"} · ${profile?.ward_area || "--"}`}
            </p>
          </div>

          <div className="portal-card p-4 sm:col-span-2">
            <p className="portal-label portal-text-secondary">Address</p>
            <div className="mt-2 flex items-start gap-2 text-sm font-semibold portal-text-primary">
              <MapPin className="mt-0.5 h-4.5 w-4.5 portal-text-muted" />
              <div>
                <p>{loading ? "Loading..." : profile?.address || "Not available"}</p>
                <p className="mt-1 text-xs portal-text-secondary">
                  PIN: {loading ? "Loading..." : profile?.pin_code || "--"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside className={`lg:col-span-4 ${shellCard} p-6`}>
        <p className="portal-label portal-text-secondary">Actions</p>
        <h3 className="mt-2 portal-h2 portal-section-heading">Citizen services</h3>
        <ul className="mt-4 space-y-3 portal-body">
          <li>File complaints with ward based routing.</li>
          <li>Track complaint timelines and updates.</li>
          <li>View bills and payment history.</li>
        </ul>
      </aside>
    </div>
  );
};

export default ProfilePage;
