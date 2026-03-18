import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabaseClient";

// Backend integration (Supabase auth + OTP verification) starts here.
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  MessageSquareText,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from "lucide-react";

const panelVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 18,
    },
  },
};

const loginHighlights = [
  {
    icon: Smartphone,
    title: "Mobile login",
    description: "Use your registered mobile number as the primary login identity.",
  },
  {
    icon: KeyRound,
    title: "Password access",
    description: "Secure your citizen account with your existing password.",
  },
  {
    icon: MessageSquareText,
    title: "OTP verification",
    description: "Request an OTP and enter it to verify secure access before continuing.",
  },
];

const playSuccessSound = () => {
  if (typeof window === "undefined") {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  const audioContext = new AudioContextClass();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(740, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(980, audioContext.currentTime + 0.18);
  gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.15, audioContext.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.4);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.42);

  oscillator.onended = () => {
    audioContext.close().catch(() => {});
  };
};

const CitizenLoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hasHandledSuccess = useRef(false);
  const otpRefs = useRef([]);
  const [showSuccess, setShowSuccess] = useState(Boolean(location.state?.registrationSuccess));
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [formData, setFormData] = useState({
    mobileNumber: location.state?.mobileNumber ?? "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [otpStatus, setOtpStatus] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const otpSlots = useMemo(() => [0, 1, 2, 3, 4, 5], []);

  useEffect(() => {
    if (!location.state?.registrationSuccess || hasHandledSuccess.current) {
      return;
    }

    hasHandledSuccess.current = true;
    playSuccessSound();

    const timer = window.setTimeout(() => {
      navigate(location.pathname, { replace: true, state: null });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.state, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleOtpChange = (index, value) => {
    const sanitized = value.replace(/\D/g, "").slice(-1);
    setOtpValues((current) => {
      const next = [...current];
      next[index] = sanitized;
      return next;
    });

    if (sanitized && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otpValues[index] && otpRefs.current[index - 1]) {
      otpRefs.current[index - 1].focus();
    }
  };

  const getPhoneE164 = (mobile) => {
    const digits = mobile.replace(/\D/g, "");
    if (digits.length === 10) {
      return `+91${digits}`;
    }
    if (digits.startsWith("91") && digits.length === 12) {
      return `+${digits}`;
    }
    return "";
  };

  const handleGetOtp = async () => {
    setSubmitError("");
    setOtpStatus("");

    const phone = getPhoneE164(formData.mobileNumber || "");
    if (!phone) {
      setSubmitError("Enter a valid 10-digit mobile number to receive OTP.");
      return;
    }

    setIsSendingOtp(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: "sms",
        shouldCreateUser: true,
      },
    });

    if (error) {
      const msg = error.message?.toLowerCase?.() || "";
      if (msg.includes("already been registered")) {
        setSubmitError(
          "This phone is already linked to another account. Please use the correct account or contact support."
        );
      } else {
        setSubmitError(error.message);
      }
      setIsSendingOtp(false);
      return;
    }

    setOtpStatus("OTP sent to your registered mobile number.");
    setIsSendingOtp(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    setOtpStatus("");

    const email = formData.mobileNumber
      ? `${formData.mobileNumber.trim()}@nagars.local`
      : "";
    const phone = getPhoneE164(formData.mobileNumber || "");
    const otpToken = otpValues.join("");

    if (!email || !formData.password || !phone) {
      setSubmitError("Enter your mobile number and password.");
      return;
    }

    if (otpToken.length !== 6) {
      setSubmitError("Enter the 6-digit OTP sent to your mobile.");
      return;
    }

    setIsSubmitting(true);

    const { error: otpError } = await supabase.auth.verifyOtp({
      phone,
      token: otpToken,
      type: "sms",
    });

    if (otpError) {
      setSubmitError(otpError.message);
      setIsSubmitting(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: formData.password,
    });

    if (error) {
      const msg = error.message?.toLowerCase?.() || "";
      if (msg.includes("email") && msg.includes("confirm")) {
        setSubmitError(
          "Email confirmation is enabled. Disable it in Supabase to use OTP + password."
        );
      } else {
        setSubmitError(error.message);
      }
      setIsSubmitting(false);
      return;
    }

    if (!data.session) {
      setSubmitError(
        "Login requires an active session. Disable email confirmation in Supabase and try again."
      );
      setIsSubmitting(false);
      return;
    }

    navigate("/portal/citizen");
    setIsSubmitting(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-5 flex items-center justify-between gap-4"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 portal-btn-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="hidden items-center gap-2 portal-badge portal-badge--progress sm:inline-flex">
            <ShieldCheck className="h-4 w-4" />
            Citizen access
          </div>
        </motion.div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <motion.aside
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="order-1 flex h-full flex-col portal-card p-6 lg:p-7 portal-anim-1"
          >
            <p className="portal-label portal-text-secondary">
              Citizen Login
            </p>
            <h1 className="mt-3 portal-h1 portal-gradient-text">
              Sign in to your NagarSetu citizen account
            </h1>
            <p className="mt-3 portal-body">
              Access complaint tracking, municipal notifications, and citizen services through your verified account.
            </p>

            <div className="mt-5 space-y-3">
              {loginHighlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-start gap-3 portal-card p-3.5">
                    <div className="rounded-xl bg-[var(--bg-glass-light)] p-2.5">
                      <Icon className="h-[18px] w-[18px] portal-text-primary" />
                    </div>
                    <div>
                      <h3 className="portal-h3">{item.title}</h3>
                      <p className="mt-0.5 portal-body">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-auto pt-5">
              <div className="portal-card p-4">
                <p className="portal-label portal-text-secondary">
                  Login checklist
                </p>
                <ul className="mt-2.5 space-y-1.5 portal-body">
                  <li>• Enter your registered mobile number</li>
                  <li>• Use your current password</li>
                  <li>• Click Get OTP and enter the code</li>
                </ul>
              </div>
            </div>
          </motion.aside>

          <motion.section
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            className="order-2 flex h-full flex-col portal-card p-6 lg:p-7 portal-anim-2"
          >
            <div className="mb-5">
              <div className="portal-login-orb portal-anim-1">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 portal-h2 portal-gradient-text">Citizen Login Form</h2>
              <p className="mt-1.5 portal-body">
                Enter your login details and verify with OTP to continue.
              </p>
            </div>

            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-start gap-3 portal-alert portal-alert--success"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold portal-text-primary">Registered successfully</p>
                  <p className="mt-1 text-sm leading-6 portal-text-secondary">
                    Your citizen account has been created. Please log in now to continue.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSuccess(false)}
                  className="text-sm font-semibold portal-text-primary transition"
                >
                  Dismiss
                </button>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="flex h-full flex-col space-y-4">
              {submitError ? (
                <div className="portal-alert portal-alert--error">
                  {submitError}
                </div>
              ) : null}
              <motion.label variants={itemVariants} className="flex flex-col gap-1.5">
                <span className="portal-label">
                  Mobile Number
                </span>
                <input
                  type="tel"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  placeholder="Enter registered mobile number"
                  className="portal-input h-10"
                />
              </motion.label>

              <motion.label variants={itemVariants} className="flex flex-col gap-1.5">
                <span className="portal-label">
                  Password
                </span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className="portal-input h-10"
                />
              </motion.label>

              <motion.div variants={itemVariants} className="portal-card p-4 portal-scale-in">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="portal-h3">OTP Verification</p>
                    <p className="mt-1 portal-body">
                      Request an OTP and enter the code below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGetOtp}
                    disabled={isSendingOtp}
                    className="portal-btn-secondary disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSendingOtp ? "Sending..." : "Get OTP"}
                  </button>
                </div>

                <div className="mt-4">
                  <span className="portal-label">
                    Write OTP
                  </span>
                  <div className="mt-2 flex gap-2 sm:gap-3">
                    {otpSlots.map((slot) => (
                      <input
                        key={slot}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={otpValues[slot]}
                        onChange={(event) => handleOtpChange(slot, event.target.value)}
                        onKeyDown={(event) => handleOtpKeyDown(slot, event)}
                        ref={(el) => {
                          otpRefs.current[slot] = el;
                        }}
                        className="portal-input h-10 w-10 text-center text-sm font-semibold sm:h-11 sm:w-11"
                      />
                    ))}
                  </div>
                  {otpStatus ? (
                    <p className="mt-2 text-xs font-semibold portal-text-secondary">
                      {otpStatus}
                    </p>
                  ) : null}
                </div>
              </motion.div>

              <div className="mt-auto pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 portal-btn-primary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <UserCheck className="h-4 w-4" />
                  {isSubmitting ? "Signing in..." : "Login as Citizen"}
                </button>
              </div>
            </form>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default CitizenLoginPage;





