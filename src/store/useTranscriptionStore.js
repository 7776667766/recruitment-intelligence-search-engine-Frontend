import { create } from "zustand";
import { toast } from "react-hot-toast";
import { withUI } from "../utils/withUI";
import { callAPI } from "../utils/callAPI";
import useUserStore from "./useAuthStore";
import axios from "axios";
const BASEURL = import.meta.env.VITE_BASE_URL;

const useTranscriptStore = create((set, get) => ({
  transcript: "",
  transcriptData: null,
  loading: false,

  setTranscript: (transcript) => set({ transcript }),
  setTranscriptData: (data) => set({ transcriptData: data }),

  fetchTranscriptDetails: async (id) => {
    set({ loading: true });

    await withUI(
      () =>
        callAPI({
          method: "GET",
          endpoint: `/interview/get-transcript-details/${id}`,
        }),
      {
        onSuccess: (res) => {
          const data = res.data;
          set({
            transcriptData: data,
            transcript: data?.transcriptUrl || "",
          });
        },
        onError: () => toast.error("Failed to fetch transcript details"),
        onFinally: () => set({ loading: false }),
      },
    );
  },

  uploadTranscript: async ({ interviewId, transcript, navigate }) => {
    const userStore = useUserStore.getState();
    const featureKey = "transcript_analysis";

    if (!transcript.trim()) {
      toast.error("Please enter a transcript");
      return;
    }

    const canUse = userStore.checkFeatureAccess(featureKey);
    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your transcript analysis limit (${used}/${limit}). Please upgrade your plan.`);
      navigate("/subscription");
      return;
    }

    // Use withUI for loading state management
    await withUI(
      async () => {
        const token = localStorage.getItem("auth-token");

        try {
          const response = await callAPI({
            method: "POST",
            endpoint: "/interview/upload-interview-transcript",
            payload: { interviewId, transcript },
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          });

          toast.success("Transcript saved successfully");

          // Track usage
          await userStore.incrementFeatureUsage(featureKey);

          navigate("/transcript-profile", {
            state: {
              transcriptData: response,
            },
          });

          return response;
        } catch (error) {
          toast.error("Failed to save transcript");
          throw error; // Important: rethrow the error so withUI can handle it
        }
      },
      {
        type: "loading", // Use full-screen loading
        onError: (error) => console.error("Transcript evaluation failed:", error),
      },
    );
  },
  fetchEvaluationCount: async () => {
    try {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      const response = await axios.get(`${BASEURL}/interview/evaluation/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ evaluationCount: response.data.count });
    } catch (error) {
      console.error("Error fetching project count:", error);
    }
  },
}));

export default useTranscriptStore;
