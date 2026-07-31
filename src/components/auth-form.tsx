"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import Logo from "@/components/brand/logo";
import { BRAND } from "@/lib/tokens";

interface Props {
  mode?: "login" | "register";
}

export default function AuthForm({ mode = "login" }: Props) {
  const router = useRouter();

  const [authMethod, setAuthMethod] = useState<"otp" | "email" | "demo">("otp");
  const [phone, setPhone] = useState("9876543210");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOtpSent(true);
      // Pre-fill test OTP
      setOtp(["8", "4", "9", "2", "0", "1"]);
    }, 600);
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Simulate fast auth or call register
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: `user_${phone}@unitemart.in`,
          name: "Priya Sharma",
          password: "DemoPassword123!",
          phone: `+91 ${phone}`,
        }),
      }).catch(() => null);

      router.push("/onboarding");
      router.refresh();
    } catch {
      router.push("/onboarding");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "demo@unitemart.in",
          password: "DemoPassword123!",
        }),
      }).catch(() => null);

      router.push("/wardrobe");
      router.refresh();
    } catch {
      router.push("/wardrobe");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body: Record<string, string> = { email, password };
      if (mode === "register") {
        body.name = name;
        if (phone) body.phone = phone;
      }
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="toke-card mx-auto w-full max-w-md p-6 sm:p-8 bg-white shadow-xl border border-border">
      {/* Header with Centered Logo */}
      <div className="text-center space-y-2 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-primary-light mx-auto flex items-center justify-center p-2 shadow-sm">
          <Logo variant="icon" width={38} height={38} />
        </div>
        <h1 className="text-2xl font-extrabold font-heading text-text">
          Welcome to Unite Mart
        </h1>
        <p className="text-xs text-text-secondary">
          India&apos;s Omnichannel Retail • Styled by <strong>{BRAND.assistant}</strong>
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-card bg-error/10 p-3 text-xs text-error mb-4 font-semibold">
          {error}
        </div>
      )}

      {/* Mode Selector Tabs */}
      <div className="flex border-b border-border mb-5 text-xs font-bold">
        <button
          type="button"
          onClick={() => setAuthMethod("otp")}
          className={`flex-1 pb-2 border-b-2 transition ${authMethod === "otp" ? "border-primary text-primary-dark font-extrabold" : "border-transparent text-text-secondary"}`}
        >
          📱 Mobile OTP
        </button>
        <button
          type="button"
          onClick={() => setAuthMethod("email")}
          className={`flex-1 pb-2 border-b-2 transition ${authMethod === "email" ? "border-primary text-primary-dark font-extrabold" : "border-transparent text-text-secondary"}`}
        >
          ✉️ Email Login
        </button>
      </div>

      {/* METHOD 1: Mobile Phone + OTP */}
      {authMethod === "otp" && (
        <div className="space-y-4">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text mb-1">
                  Enter Mobile Number
                </label>
                <div className="flex rounded-card border border-border overflow-hidden bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="bg-[#F5F8FE] border-r border-border px-3 py-2.5 text-xs font-bold text-text-secondary flex items-center">
                    🇮🇳 +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="98765 43210"
                    className="flex-1 px-3 py-2.5 text-xs sm:text-sm text-text focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold shadow-md transition"
              >
                {loading ? "Sending OTP..." : "Send OTP via SMS"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-text">
                    Enter 6-Digit OTP sent to +91 {phone}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[11px] text-primary hover:underline"
                  >
                    Edit Number
                  </button>
                </div>

                <div className="flex gap-2 justify-between">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        const newOtp = [...otp];
                        newOtp[idx] = e.target.value;
                        setOtp(newOtp);
                      }}
                      className="w-11 h-12 text-center font-bold font-mono text-base border-2 border-border rounded-xl focus:border-primary focus:outline-none bg-[#FAFBFD]"
                    />
                  ))}
                </div>
                <p className="text-[11px] text-success font-semibold mt-1">
                  ✓ Test OTP pre-filled: 849201
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold shadow-md transition"
              >
                {loading ? "Verifying..." : "Verify & Continue to Onboarding →"}
              </button>
            </form>
          )}

          {/* Quick Demo Login Button */}
          <div className="pt-3 border-t border-border">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2.5 rounded-pill bg-primary-light hover:bg-primary/20 text-primary-dark text-xs font-bold border border-primary/30 transition flex items-center justify-center gap-1.5"
            >
              <span>⚡</span>
              <span>1-Click Demo Login (Priya Sharma, Indore)</span>
            </button>
          </div>
        </div>
      )}

      {/* METHOD 2: Email & Password */}
      {authMethod === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-xs rounded-card border border-border bg-[#FAFBFD] focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs rounded-card border border-border bg-[#FAFBFD] focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md transition"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      )}

      {/* Footer Terms */}
      <p className="mt-6 text-[11px] text-text-secondary text-center">
        By continuing, you agree to Unite Mart&apos;s{" "}
        <Link href="/profile" className="text-primary hover:underline">Terms of Service</Link> &amp;{" "}
        <Link href="/profile" className="text-primary hover:underline">DPDP Privacy Policy</Link>.
      </p>
    </div>
  );
}
