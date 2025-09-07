import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import useUserStore from "../../store/useAuthStore";
import ButtonLoader from "../ButtonLoader";
import { withUI } from "../../utils/withUI";
import { callAPI } from "../../utils/callAPI";
import { toast } from "react-hot-toast";

const Verify2FA = () => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const navigate = useNavigate();
  const verify2FA = useUserStore((s) => s.verify2FA);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== 6) return;

    setLoading(true);
    await verify2FA(code, navigate);
    setLoading(false);
  };

  const handleResend = async () => {
    setCode("");
    const tempToken = localStorage.getItem("temp-2fa-token");
    if (!tempToken) {
      toast.error("Session expired. Please login again.");
      navigate("/login");
      return;
    }
    setLoading(true);
    const response = await withUI(
      () =>
        callAPI({
          method: "POST",
          endpoint: "/otp/2fa/send",
          headers: { Authorization: `Bearer ${tempToken}` },
        }),
      {
        onError: () => toast.error("Failed to resend code"),
      },
    );
    setLoading(false);
    if (response?.success) {
      toast.success("Verification code resent to your email.");
      startResendCooldown(30); // 30 second cooldown
    }
  };

  const startResendCooldown = (seconds) => {
    setResendCooldown(seconds);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-8 py-6">
        <img src={logo} alt="Logo" className="h-16" />
        <p className="text-sm text-gray-600">Secure Login</p>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md text-center">
          <h1 className="text-2xl font-semibold mb-2">Two-Factor Authentication</h1>
          <p className="text-gray-600 mb-6">Please enter the 6-digit code sent to your email.</p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full text-center text-lg tracking-widest border border-gray-300 rounded p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Enter code"
              required
            />

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className={`w-full bg-black text-white py-2 rounded-md transition-all ${
                loading ? "opacity-70 cursor-not-allowed" : "hover:bg-gray-800"
              }`}
            >
              {loading ? <ButtonLoader /> : "Verify and Login"}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-4">
            Didn’t get the code?{" "}
            <button
              onClick={handleResend}
              className="text-black font-medium hover:underline disabled:text-gray-400"
              disabled={loading || resendCooldown > 0}
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Verify2FA;
