import { create } from "zustand";
import axios from "axios";
import { toast } from "react-hot-toast";
import useUserStore from "./useAuthStore";
import { withUI } from "../utils/withUI";

const BASEURL = import.meta.env.VITE_BASE_URL;

const useCandidateStore = create((set, get) => ({
  candidates: [],
  rejectedCandidates: [],
  totalRejectedCandidates: 0,
  totalPages: 1,
  currentPage: 1,
  selectedCandidate: null,
  questions: [],
  resumeCount: 0,
  questionCount: 0,
  loading: false,
  error: null,

  uploadResumes: async (formData, navigate, projectId) => {
    const userStore = useUserStore.getState();
    const featureKey = "resume_evaluation";

    await withUI(
      async () => {
        try {
          const token = localStorage.getItem("auth-token");

          const response = await axios.post(`${BASEURL}/resume/:projectId/upload`, formData, {
            headers: { "Content-Type": "multipart/form-data", "Authorization": `Bearer ${token}` },
          });

          await userStore.incrementFeatureUsage(featureKey);

          set((state) => ({ resumeCount: state.resumeCount + 1 }));

          toast.success("Resumes uploaded successfully");
          navigate(`/evaluate-candidates/${projectId}`);

          return response.data;
        } catch (err) {
          const errorMessage = err.response?.data?.message;

          throw new Error(errorMessage); 
        }
      },
      {
        type: "loading", 
        onError: (errorMessage) => toast.error(errorMessage),
      },
    );
  },

  fetchResumeCount: async () => {
    try {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      const response = await axios.get(`${BASEURL}/resume/resumes/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ resumeCount: response.data.count });
    } catch (error) {
      console.error("Error fetching resume count:", error);
    }
  },

  fetchAllCandidates: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      const res = await axios.get(`${BASEURL}/resume/all-candidates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ candidates: res.data.data, loading: false });
    } catch (err) {
      toast.error("Failed to fetch candidates");
      set({ error: err.message, loading: false });
    }
  },

  fetchCandidateById: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`${BASEURL}/resume/candidates/${id}`);
      set({ selectedCandidate: res.data.data, loading: false });
    } catch (err) {
      toast.error("Failed to fetch candidate");
      set({ error: err.message, loading: false });
    }
  },

  deleteCandidate: async (candidateId) => {
    set({ loading: true, error: null });
    try {
      await axios.post(`${BASEURL}/resume/delete`, { candidateId });
      toast.success("Candidate deleted Successfully");
      set({ loading: false });
    } catch (err) {
      toast.error("Failed to delete candidate ");
      set({ error: err.message, loading: false });
    }
  },

  fetchQuestions: async (data, navigate) => {
    set({ loading: true, error: null });
    try {
      const userStore = useUserStore.getState();

      const featureKey = "screening_question";
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      const remaining = userStore.getFeatureRemaining(featureKey);

      if (limit > 0 && remaining <= 0) {
        toast.error(
          `You've reached your screening question limit (${used}/${limit}). Please upgrade your plan for more questions.`,
        );
        navigate("/subscription");
        return;
      }

      const token = localStorage.getItem("auth-token");

      const response = await axios.post(
        `${BASEURL}/resume/get-all-questions`,
        {
          unique_ID: data.unique_ID,
          job_description: data.job_description,
          gap_analysis: data.gap_analysis,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        },
      );

      await userStore.incrementFeatureUsage(featureKey);

      set((state) => ({ questionCount: state.questionCount + 1 }));

      toast.success(response.data.message);
      navigate(`/screening-questions/${response.data.data._id}`);

      return response.data;
    } catch (err) {
      const errorMessage = err?.response?.data?.message || err.message || "An unexpected error occurred.";
      toast.error(errorMessage);
      set({ error: errorMessage, loading: false });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  fetchQuestinsById: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`${BASEURL}/resume/get-questions-by-Id/${id}`);
      set({ selectedCandidate: res.data.data, loading: false });
    } catch (err) {
      toast.error("Failed to fetch candidate");
      set({ error: err.message, loading: false });
    }
  },

  fetchQuestionsCount: async () => {
    try {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      const response = await axios.get(`${BASEURL}/resume/questions/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ questionCount: response.data.count });
    } catch (error) {
      console.error("Error fetching questions count:", error);
    }
  },

  deleteQuestion: async (questionKey) => {
    const state = get();
    const candidateId = state.selectedCandidate?._id;

    if (!candidateId) {
      console.error("Candidate ID is missing");
      return;
    }

    try {
      const response = await axios.post(`${BASEURL}/resume/questions-delete`, {
        questionSetId: candidateId,
        questionKey,
      });

      if (response.data.status === "success") {
        toast.success(response.data.message || "Question deleted successfully");
      } else {
        const errMsg = response.data.message || "Failed to delete question";
        toast.error(errMsg);
        console.error("Delete error:", errMsg);
        throw new Error(errMsg);
      }
    } catch (error) {
      const errMsg =
        error?.response?.data?.message || error?.message || "An unknown error occurred while deleting the question.";
      toast.error(errMsg);
      console.error("API delete failed:", error);
      throw new Error(errMsg);
    }
  },

  fetchRejectedCandidates: async (options = {}) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem("auth-token");

      if (!token) return;

      const params = new URLSearchParams();

      if (options.page) params.append("page", options.page);
      if (options.limit) params.append("limit", options.limit);
      if (options.search) params.append("search", options.search);
      if (options.sortBy) params.append("sortBy", options.sortBy);
      if (options.sortDirection) params.append("sortDirection", options.sortDirection);

      const res = await axios.get(`${BASEURL}/interview/rejected-candidate/`, {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      set({
        rejectedCandidates: res.data.data.candidates,
        totalRejectedCandidates: res.data.data.pagination.total,
        totalPages: res.data.data.pagination.pages,
        currentPage: res.data.data.pagination.page,
        loading: false,
      });

      return res.data;
    } catch (err) {
      toast.error("Failed to fetch rejected candidates");
      set({ error: err.message, loading: false });
      throw err;
    }
  },
}));

export default useCandidateStore;
