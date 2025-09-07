import { create } from "zustand";
import { toast } from "react-hot-toast";
import { callAPI } from "../utils/callAPI";
import { withUI } from "../utils/withUI";
import useUserStore from "./useAuthStore";
import axios from "axios";
const BASEURL = import.meta.env.VITE_BASE_URL;

const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  projectsCount: 0,

  setProjects: (projects) => set({ projects }),
  setCurrentProject: (project) => set({ currentProject: project }),

  fetchProjects: async () => {
    const token = localStorage.getItem("auth-token");

    await withUI(
      () =>
        callAPI({
          method: "GET",
          endpoint: "/project/all",
          headers: { Authorization: `Bearer ${token}` },
        }),
      {
        onSuccess: (res) => {
          const projects = res.data || [];
          set({
            projects,
            projectsCount: projects.length,
          });
        },
        onError: () => toast.error("Failed to fetch projects"),
      },
    );
  },

  fetchProjectById: async (id) => {
    await withUI(
      () =>
        callAPI({
          method: "POST",
          endpoint: "/project/get-project-by-id",
          payload: { projectId: id },
        }),
      {
        onSuccess: (res) => set({ currentProject: res.data }),
        onError: () => toast.error("Failed to fetch project"),
      },
    );
  },

  createProject: async (projectData, navigate) => {
    const userStore = useUserStore.getState();

    // Check if user can create another project
    const featureKey = "create_project";
    const canCreate = userStore.checkFeatureAccess(featureKey);

    if (!canCreate) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(
        `You've reached your project limit (${used}/${limit}). Please upgrade your plan to create more projects.`,
      );
      navigate("/subscription");
      return;
    }

    const token = localStorage.getItem("auth-token");

    const formattedPayload = {
      companyName: projectData.companyName,
      jobTitle: projectData.jobTitle,
      typeOfEmployment: Object.entries(projectData.employmentTypes)
        .filter(([_, value]) => value)
        .map(([key]) => {
          const map = {
            fullTime: "Full-Time",
            partTime: "Part-Time",
            remote: "Remote",
            internship: "Internship",
            contract: "Contract",
            onsite: "OnSite",
          };
          return map[key];
        }),
      salaryRange: projectData.salaryRange,
      categories: [projectData.category],
      requiredSkills: projectData.skills,
      jobDescription: projectData.jobDescription,
      intakeNotes: projectData.intakeNotes,
    };

    await withUI(
      () =>
        callAPI({
          method: "POST",
          endpoint: "/project/create",
          payload: formattedPayload,
          headers: { Authorization: `Bearer ${token}` },
        }),
      {
        type: "form",
        onSuccess: async (res) => {
          // Increment feature usage count
          await userStore.incrementFeatureUsage(featureKey);

          set((state) => ({
            projects: [...state.projects, res.data],
            projectsCount: state.projectsCount + 1,
          }));

          toast.success("Project created successfully ✅");
          navigate("/projects");
        },
        onError: () => toast.error("Create failed ❌"),
      },
    );
  },

  fetchProjectsCount: async () => {
    try {
      const token = localStorage.getItem("auth-token");
      if (!token) return;

      const response = await axios.get(`${BASEURL}/project/projects/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ projectsCount: response.data.count });
    } catch (error) {
      console.error("Error fetching project count:", error);
    }
  },

  deleteProject: async (projectId, onSuccess) => {
    await withUI(
      () =>
        callAPI({
          method: "POST",
          endpoint: "/project/delete-project",
          payload: { projectId },
        }),
      {
        type: "button",
        onSuccess: () => {
          set((state) => ({
            projects: state.projects.filter((p) => p._id !== projectId),
            projectsCount: state.projectsCount - 1,
          }));
          toast.success("Project deleted");
          if (onSuccess) onSuccess();
        },
        onError: () => toast.error("Delete failed"),
      },
    );
  },

  updateProject: async (projectId, projectData, navigate) => {
    const formattedPayload = {
      companyName: projectData.companyName,
      jobTitle: projectData.jobTitle,
      typeOfEmployment: Object.entries(projectData.employmentTypes)
        .filter(([_, value]) => value)
        .map(([key]) => {
          const map = {
            fullTime: "Full-Time",
            partTime: "Part-Time",
            remote: "Remote",
            internship: "Internship",
            contract: "Contract",
            onsite: "OnSite",
          };
          return map[key];
        }),
      salaryRange: projectData.salaryRange,
      categories: [projectData.category],
      requiredSkills: projectData.skills,
      jobDescription: projectData.jobDescription,
      intakeNotes: projectData.intakeNotes,
    };

    await withUI(
      () =>
        callAPI({
          method: "POST",
          endpoint: "/project/update-project",
          payload: {
            projectId,
            ...formattedPayload,
          },
        }),
      {
        type: "form",
        onSuccess: (res) => {
          set((state) => ({
            projects: state.projects.map((p) => (p._id === projectId ? res.data : p)),
          }));
          toast.success("Project updated successfully");
          navigate("/projects");
        },
        onError: () => toast.error("Update failed"),
      },
    );
  },

  // Other feature-specific methods with subscription checks
  evaluateResume: async (resumeData) => {
    const userStore = useUserStore.getState();
    const featureKey = "resume_evaluation";

    // Check if user can use this feature
    const canUse = userStore.checkFeatureAccess(featureKey);

    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your resume evaluation limit (${used}/${limit}). Please upgrade your plan.`);
      return null;
    }

    // Implementation for resume evaluation...
    // After successful API call:
    await userStore.incrementFeatureUsage(featureKey);
    return result;
  },

  createScreeningQuestion: async (questionData) => {
    const userStore = useUserStore.getState();
    const featureKey = "screening_question";

    // Check if user can use this feature
    const canUse = userStore.checkFeatureAccess(featureKey);

    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your screening question limit (${used}/${limit}). Please upgrade your plan.`);
      return null;
    }

    // Implementation for creating screening question...
    // After successful API call:
    await userStore.incrementFeatureUsage(featureKey);
    return result;
  },

  editQuestion: async (questionData) => {
    const userStore = useUserStore.getState();
    const featureKey = "edit_question";

    // Check if user can use this feature
    const canUse = userStore.checkFeatureAccess(featureKey);

    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your question editing limit (${used}/${limit}). Please upgrade your plan.`);
      return null;
    }

    // Implementation for editing question...
    // After successful API call:
    await userStore.incrementFeatureUsage(featureKey);
    return result;
  },

  downloadProfile: async (profileId) => {
    const userStore = useUserStore.getState();
    const featureKey = "download_profile";

    // Check if user can use this feature
    const canUse = userStore.checkFeatureAccess(featureKey);

    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your profile download limit (${used}/${limit}). Please upgrade your plan.`);
      return null;
    }

    // Implementation for profile download...
    // After successful API call:
    await userStore.incrementFeatureUsage(featureKey);
    return result;
  },

  scheduleInterview: async (interviewData) => {
    const userStore = useUserStore.getState();
    const featureKey = "interview_scheduling";

    // Check if user can use this feature
    const canUse = userStore.checkFeatureAccess(featureKey);

    if (!canUse) {
      const { used, limit } = userStore.getFeatureUsage(featureKey);
      toast.error(`You've reached your interview scheduling limit (${used}/${limit}). Please upgrade your plan.`);
      return null;
    }

    // Implementation for interview scheduling...
    // After successful API call:
    await userStore.incrementFeatureUsage(featureKey);
    return result;
  },
}));

export default useProjectStore;
