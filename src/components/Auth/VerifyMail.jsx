import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import useUserStore from "../../store/useAuthStore";
import { useRef } from "react";

const VerifyEmail = () => {
  const hasShownToast = useRef(false);
  const [status, setStatus] = useState("Verifying...");
  const [failed, setFailed] = useState(false);
  const [resending, setResending] = useState(false);
  const [showSentMessage, setShowSentMessage] = useState(false);
  const [verificationComplete, setVerificationComplete] = useState(false);

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const from = searchParams.get("from"); // ✅ get flag like ?from=signup

  const navigate = useNavigate();
  const { user, fetchUser } = useUserStore();

  useEffect(() => {
    const cameFromSignup = from === "signup";

    if (!token) {
      if (cameFromSignup) {
        setShowSentMessage(true);
        setFailed(true);
        setStatus("Please check your email inbox to verify your account.");
      } else {
        setFailed(true);
        setStatus("We ve sent you a verification email, If email not found . Please resend the verification link.");
      }
      return;
    }

    const verifyEmail = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}/otp/verify-email?token=${token}`);
        if (!res.ok) throw new Error("Verification failed");

        setStatus("Email verified successfully! Redirecting...");
        if (!hasShownToast.current) {
          toast.success("Email verified!");
          hasShownToast.current = true;
        }

        setVerificationComplete(true);
      } catch (error) {
        setFailed(true);
        setStatus("Email verification failed.");
        if (!hasShownToast.current) {
          toast.error(error.message || "Verification failed due to timeout.");
          hasShownToast.current = true;
        }
      }
    };

    verifyEmail();
  }, [token]);

  const resendLink = async () => {
    if (!user?.email) {
      toast.error("User email not found. Please log in again.");
      return;
    }

    try {
      setResending(true);
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/otp/verify-email/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });

      if (!res.ok) throw new Error("Failed to resend verification email");

      toast.success("Verification link resent!");
    } catch (err) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setResending(false);
    }
  };

  // ✅ Handle navigation after email is verified and user is updated
  useEffect(() => {
    if (verificationComplete) {
      toast.dismiss();
      toast.error("No subscription plan found. Please select a plan to continue.");
      navigate("/subscription");
    }
  }, [verificationComplete, user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-md text-center">
        <h2 className="text-2xl font-semibold mb-4">Email Verification Send</h2>

        {showSentMessage && (
          <p className="text-green-700 font-medium mb-2">
            We ve sent you a verification email. Please check your inbox.
          </p>
        )}

        <p className="text-gray-700 mb-4">{status}</p>

        {failed && (
          <button
            onClick={resendLink}
            disabled={resending}
            className="mt-4 px-4 py-2 bg-blue text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
          >
            {resending ? <Loader2 className="animate-spin" size={18} /> : "Resend Verification Link"}
          </button>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
