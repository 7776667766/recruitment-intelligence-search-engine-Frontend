import { create } from "zustand";
import axios from "axios";
import { toast } from "react-hot-toast";

const BASEURL = import.meta.env.VITE_BASE_URL;

const useInterviewStore = create((set) => ({
  interviews: [],
  loading: false,
  error: null,

  // POST: Schedule Interview
  scheduleInterview: async (payload) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post(`${BASEURL}/interviews-schedule`, payload);
      toast.success("Interview scheduled successfully");
      set((state) => ({
        interviews: [...state.interviews, res.data.data],
        loading: false,
      }));
    } catch (err) {
      toast.error("Failed to schedule interview");
      set({ error: err.message, loading: false });
    }
  },

  getAllInterviews: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem("auth-token");

      const res = await axios.get(`${BASEURL}/interview/all-interviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ interviews: res.data.interviews, loading: false });
    } catch (err) {
      toast.error("Failed to load interviews");
      set({ error: err.message, loading: false });
    }
  },

  updateResumeStatus: async (statusPayload) => {
    set({ loading: true, error: null });
    try {
      await axios.post(`${BASEURL}/interviews-status`, statusPayload);
      toast.success("Resume status updated ");
      set({ loading: false });
    } catch (err) {
      toast.error("Failed to update status ");
      set({ error: err.message, loading: false });
    }
  },

  uploadTranscript: async (formData) => {
    set({ loading: true, error: null });
    try {
      await axios.post(`${BASEURL}/upload-interview-transcript`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Transcript uploaded successfully ");
      set({ loading: false });
    } catch (err) {
      toast.error("Transcript upload failed ");
      set({ error: err.message, loading: false });
    }
  },

  deleteInterview: async (interviewId) => {
    try {
      const res = await axios.post(`${BASEURL}/interview/delete-interview`, { interviewId });
      if (res.data.status === "success") {
        toast.success("Interview deleted");

        // Remove from local state
        set((state) => ({
          interviews: state.interviews.filter((data) => data.interview._id !== interviewId),
        }));
      }
    } catch (err) {
      toast.error("Failed to delete interview");
      console.error("Delete error:", err);
    }
  },
}));

export default useInterviewStore;
