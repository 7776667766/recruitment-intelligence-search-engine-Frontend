import { create } from "zustand";
import { toast } from "react-hot-toast";
import { callAPI } from "../utils/callAPI"; // adjust path
import { withUI } from "../utils/withUI";

const useUserPlanStore = create((set) => ({
  plans: [],
  loading: false,
  error: null,

  fetchPlans: async () => {
    await withUI(
      () =>
        callAPI({
          method: "GET",
          endpoint: "/auth/available",
        }),
      {
        onSuccess: (res) => {
          set({ plans: res || [] }); // assuming API returns array directly
        },
        onError: (errMsg) => {
          toast.error("Failed to fetch plans: " + errMsg);
          set({ error: errMsg });
        },
        // withUI handles loading states internally
      },
    );
  },

  clearPlans: () => {
    set({ plans: [], error: null });
  },
}));

export default useUserPlanStore;
