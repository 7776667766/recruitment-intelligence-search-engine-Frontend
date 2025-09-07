import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useTranscriptStore from "../../store/useTranscriptionStore";
import useUserStore from "../../store/useAuthStore";
import FeatureUsageProgress from "../../common/FeatureUsageProgress";

function EvaluateTranscript({ mode = "create" }) {
  const navigate = useNavigate();
  const { interviewId } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptionReady, setSubscriptionReady] = useState(false);

  const { transcript, setTranscript, fetchTranscriptDetails, uploadTranscript } = useTranscriptStore();
  const { subscription, fetchSubscription, getFeatureUsage, getFeatureRemaining, checkFeatureAccess } = useUserStore();

  const featureKey = "transcript_analysis";

  // Step 1: Fetch subscription on mount
  useEffect(() => {
    const init = async () => {
      await fetchSubscription();
      setSubscriptionReady(true);
    };

    init();
  }, [fetchSubscription]);

  // Step 2: Fetch transcript if interviewId exists
  useEffect(() => {
    if (!interviewId) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        await fetchTranscriptDetails(interviewId);
      } catch (error) {
        console.error("Error fetching transcript:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [interviewId, fetchTranscriptDetails]);

  // ⛔ Don’t access feature data before subscription is ready
  if (!subscriptionReady) {
    return <div className="p-4">Loading subscription...</div>;
  }

  // ✅ Safe to access now
  const { used, limit } = getFeatureUsage(featureKey);

  const remaining = getFeatureRemaining(featureKey);
  const canUse = checkFeatureAccess(featureKey);
  const usagePercent = limit > 0 ? (used / limit) * 100 : 0;

  const handleSaveTranscript = async () => {
    setIsLoading(true);
    try {
      await uploadTranscript({ interviewId, transcript, navigate });
    } catch (error) {
      console.error("Error uploading transcript:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-zinc-50 m-0 p-4 min-h-screen">
      {/* Transcript Usage Box */}
      {mode === "create" && limit > 0 && (
        <FeatureUsageProgress
          featureName="Transcript Evaluation Limit"
          used={used}
          limit={limit}
          subscription={subscription}
        />
      )}

      {/* Transcript Input */}
      <div className="m-4">
        <div className="mt-8">
          <label htmlFor="transcript" className="block text-lg font-semibold text-gray-700 mb-2">
            Upload Transcript
          </label>
          <textarea
            id="transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Paste your interview transcript here..."
            className="w-full h-[400px] border border-gray-300 rounded-lg p-4 text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none shadow-sm"
            disabled={isLoading}
          />
        </div>

        <div className="flex gap-3 flex-wrap justify-center mt-6">
          <button
            className="w-[180px] h-[50px] border border-gray-300 rounded text-base font-bold bg-white hover:bg-gray-100 disabled:opacity-50"
            onClick={() => navigate(-1)}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            className="bg-[#1C1C1C] text-white w-[180px] h-[50px] rounded text-base font-bold hover:bg-black disabled:opacity-50 flex items-center justify-center"
            onClick={handleSaveTranscript}
            disabled={isLoading || !transcript.trim() || remaining <= 0}
          >
            {isLoading ? (
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              "Evaluate"
            )}
          </button>
        </div>

        {mode === "create" && remaining <= 0 && (
          <div className="mt-4 text-center">
            <a
              href="/subscription"
              className="inline-block px-5 py-2 bg-yellow text-white rounded-md hover:bg-yellow-600"
            >
              Upgrade Plan
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default EvaluateTranscript;
