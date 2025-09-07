import { create } from "zustand";
import axios from "axios";
import { toast } from "react-hot-toast";
import useProjectStore from "./useProjectStore";

const BASEURL = import.meta.env.VITE_BASE_URL;

const useUserStore = create((set, get) => {
  const storedToken = localStorage.getItem("auth-token");

  return {
    user: null,
    token: storedToken || null,
    userPlan: null,
    subscription: null,
    loading: false,
    error: null,
    kycData: null,
    hasFetchedSubscription: false,

    validToken: {
      validToken: false,
      dataFetched: false,
      isLoading: true,
    },

    register: async (formData, navigate) => {
      set({ loading: true, error: null });
      try {
        const res = await axios.post(`${BASEURL}/auth/signin`, formData);
        const { token, user } = res.data.data;

        localStorage.setItem("auth-token", token);

        set({
          user,
          token,
          userPlan: user.planId || null,
        });

        toast.success(res.data.message || "Registration successful");

        // Navigate based on email verification
        if (user.verified) {
          navigate("/subscription");
        } else {
          navigate("/verify-email");
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Registration failed");
        set({ error: err.message });
      } finally {
        set({ loading: false });
      }
    },

    login: async (credentials, navigate) => {
      set({ loading: true, error: null });
      try {
        const res = await axios.post(`${BASEURL}/auth/login`, credentials);

        // ✅ 2FA Required
        if (res.data?.status === "2fa-required") {
          localStorage.setItem("temp-2fa-token", res.data.token);
          navigate("/verify-2fa");
          return;
        }

        // ✅ Normal login
        const { token, user } = res.data.data;

        localStorage.setItem("auth-token", token);

        set({
          user,
          token,
          userPlan: user.planId || null,
        });

        if (user.verified) {
          navigate("/");
        } else {
          navigate("/verify-email");
        }

        await get().fetchUser();
        await get().fetchSubscription();

        toast.success("Login successful");
      } catch (err) {
        toast.error(err.response?.data?.message || "Login failed");
        set({ error: err.message });
      } finally {
        set({ loading: false });
      }
    },

    verify2FA: async (code, navigate) => {
      const tempToken = localStorage.getItem("temp-2fa-token");
      if (!tempToken) {
        toast.error("Session expired, please login again");
        navigate("/login");
        return;
      }

      try {
        const res = await axios.post(
          `${BASEURL}/otp/2fa/verify`,
          { code },
          {
            headers: { Authorization: `Bearer ${tempToken}` },
          },
        );

        const { token, user } = res.data.data;

        // Store token and user in localStorage for persistence
        localStorage.setItem("auth-token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.removeItem("temp-2fa-token");

        set({
          token,
          user,
          userPlan: user.planId || null,
        });

        await get().fetchUser();
        await get().fetchSubscription();
        toast.success("2FA verified — logged in");
        navigate("/");
      } catch (err) {
        toast.error(err.response?.data?.message || "Invalid or expired 2FA code");
      }
    },

    fetchUser: async () => {
      try {
        const token = get().token || localStorage.getItem("auth-token");
        if (!token) return;

        const res = await axios.get(`${BASEURL}/auth/user`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const user = res.data?.data?.user;
        if (user) {
          // Store user in both Zustand state and localStorage for persistence
          set({
            user,
            userPlan: user.planId || null,
          });
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        toast.error("Failed to refresh user data");
      }
    },

    autoLogin: async () => {
      set({ loading: true });
      const token = localStorage.getItem("auth-token");

      if (!token) {
        set({
          validToken: {
            validToken: false,
            dataFetched: true,
            isLoading: false,
          },
          loading: false,
        });
        return;
      }

      try {
        const res = await axios.post(
          `${BASEURL}/auth/user-auto-login-api`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const user = res.data?.data?.user;

        set({
          user,
          token,
          validToken: {
            validToken: true,
            dataFetched: true,
            isLoading: false,
          },
        });

        await get().fetchSubscription();
      } catch (err) {
        console.error("Auto-login failed:", err);
      } finally {
        set({ loading: false });
      }
    },

    checkToken: async () => {
      const token = localStorage.getItem("auth-token");

      if (!token) {
        set({
          validToken: { validToken: false, dataFetched: true, isLoading: false },
        });
        return;
      }

      set((state) => ({
        validToken: { ...state.validToken, isLoading: true },
      }));

      try {
        const res = await axios.get(`${BASEURL}/auth/auth/token-is-valid`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const isValid = res.data?.data?.valid === true;

        if (isValid) {
          set({
            validToken: {
              validToken: true,
              dataFetched: true,
              isLoading: false,
            },
          });
        } else {
          localStorage.removeItem("auth-token");
          localStorage.removeItem("user");
          localStorage.removeItem("userSubscription");
          set({
            token: null,
            user: null,
            subscription: null,
            validToken: {
              validToken: false,
              dataFetched: true,
              isLoading: false,
            },
          });
        }
      } catch (err) {
        localStorage.removeItem("auth-token");
        localStorage.removeItem("user");
        localStorage.removeItem("userSubscription");
        set({
          token: null,
          user: null,
          subscription: null,
          validToken: {
            validToken: false,
            dataFetched: true,
            isLoading: false,
          },
        });
      }
    },

    updateUserProfile: async (updatedData) => {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      try {
        const res = await axios.put(`${BASEURL}/auth/update-profile`, updatedData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const updatedUser = res.data.data;
        // Update user in both Zustand state and localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));
        set({ user: updatedUser });

        toast.success("Profile updated successfully");
      } catch (error) {
        console.error("Update failed:", error);
        toast.error(error?.response?.data?.message || "Profile update failed");
      }
    },

    uploadProfilePicture: async (file) => {
      const token = localStorage.getItem("auth-token");
      const user = get().user;
      if (!token || !user) return;

      try {
        const formData = new FormData();
        formData.append("profilePicture", file);
        formData.append("id", user._id || user.id);

        const res = await axios.post(`${BASEURL}/auth/upload-profile-picture`, formData, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });

        const updatedUser = { ...user, profilePicture: res.data.profilePictureUrl };
        // Update user in both Zustand state and localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));
        set({ user: updatedUser });

        toast.success("Profile picture updated!");
      } catch (err) {
        toast.error("Failed to upload profile picture");
      }
    },

    logout: () => {
      localStorage.removeItem("auth-token");

      set({
        user: null,
        token: null,
        kycData: null,
        subscription: null,
        error: null,
        loading: false,
        validToken: {
          validToken: false,
          dataFetched: false,
          isLoading: false,
        },
      });

      useProjectStore.getState().setProjects([]);
      useProjectStore.getState().setCurrentProject(null);

      toast.success("Logged out");
    },

    fetchSubscription: async () => {
      try {
        const token = get().token || localStorage.getItem("auth-token");
        if (!token) return;

        const res = await axios.get(`${BASEURL}/subscription/current-plan`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = res.data?.data;

        const subscription = data?.subscription;

        if (subscription) {
          set({ subscription, hasFetchedSubscription: true });
        }
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
      }
    },

    checkFeatureAccess: (featureKey) => {
      const subscription = get().subscription;
      if (!subscription || !Array.isArray(subscription.featureUsages)) return false;

      const feature = subscription.featureUsages.find((f) => f.featureKey === featureKey);
      if (!feature) return false;

      // Unlimited usage if limit is null
      if (feature.limit == null) return true;

      return feature.used < feature.limit;
    },

    getFeatureUsage: (featureKey) => {
      const subscription = get().subscription;

      // subscription should be an object, featureUsages is an array property
      if (!subscription || !Array.isArray(subscription.featureUsages)) {
        return { used: 0, limit: 0, remaining: 0 };
      }

      const feature = subscription.featureUsages.find((f) => f.featureKey === featureKey);
      if (!feature) {
        return { used: 0, limit: 0, remaining: 0 };
      }

      const used = feature.used || 0;
      const limit = feature.limit == null ? Infinity : feature.limit;
      const remaining = limit === Infinity ? Infinity : limit - used;

      return { used, limit, remaining };
    },

    getFeatureLimit: (featureKey) => {
      const subscription = get().subscription;
      if (!subscription || !Array.isArray(subscription.featureUsages)) return 0;

      const feature = subscription.featureUsages.find((f) => f.featureKey === featureKey);
      if (!feature) return 0;

      return feature.limit == null ? Infinity : feature.limit;
    },

    getFeatureRemaining: (featureKey) => {
      const subscription = get().subscription;
      if (!subscription || !Array.isArray(subscription.featureUsages)) return 0;

      const feature = subscription.featureUsages.find((f) => f.featureKey === featureKey);
      if (!feature) return 0;

      return feature.limit == null ? Infinity : feature.limit - feature.used;
    },

    incrementFeatureUsage: async (featureKey) => {
      const token = localStorage.getItem("auth-token");
      if (!token) return false;

      try {
        const res = await axios.post(
          `${BASEURL}/subscription/increment-usage`,
          { featureKey },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const updatedSubscription = res.data?.data?.subscription || res.data?.subscription || res.data;

        if (updatedSubscription) {
          set({ subscription: updatedSubscription });
        }

        return true;
      } catch (error) {
        console.error(`Failed to increment usage for ${featureKey}:`, error);
        return false;
      }
    },
  };
});

export default useUserStore;
