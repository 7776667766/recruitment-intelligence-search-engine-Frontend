import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import useUserStore from "../../store/useAuthStore";

function SuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const verifySession = async () => {
      try {
        // Let Stripe webhook handle DB updates; we just wait & fetch user
        setTimeout(async () => {
          await useUserStore.getState().fetchUser();
          setLoading(false);
        }, 2500);
      } catch (err) {
        console.error("Session verification failed:", err);
        setLoading(false);
      }
    };

    if (sessionId) verifySession();
  }, [sessionId]);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
      {loading ? (
        <h2 className="text-xl text-gray-700">Finalizing your subscription...</h2>
      ) : (
        <>
          <h1 className="text-3xl font-bold text-green-600 mb-4">🎉 Payment Successful!</h1>
          <p className="text-gray-600 mb-6">
            Thank you! Your subscription is now active. You can start using your features.
          </p>
          <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700" onClick={() => navigate("/")}>
            Go to Dashboard
          </button>
        </>
      )}
    </div>
  );
}

export default SuccessPage;
