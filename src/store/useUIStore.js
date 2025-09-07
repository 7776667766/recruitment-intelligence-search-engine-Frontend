import { create } from "zustand";

const useUIStore = create((set) => ({
  // Loaders
  loading: false,
  formLoading: false,
  buttonLoading: false,
  modalLoading: false,
  tableLoading: false,
  initLoading: false,
  customLoaders: {},

  // Errors
  error: null,
  success: null,
  warning: null,
  formError: null,
  apiErrors: {},
  validationErrors: {},
  customErrors: {},

  // Loader setters
  setLoading: (value) => set({ loading: value }),
  setFormLoading: (value) => set({ formLoading: value }),
  setButtonLoading: (value) => set({ buttonLoading: value }),
  setModalLoading: (value) => set({ modalLoading: value }),
  setTableLoading: (value) => set({ tableLoading: value }),
  setInitLoading: (value) => set({ initLoading: value }),
  setCustomLoader: (key, value) =>
    set((state) => ({
      customLoaders: { ...state.customLoaders, [key]: value },
    })),

  // Error setters
  setError: (msg) => set({ error: msg }),
  setSuccess: (msg) => set({ success: msg }),
  setWarning: (msg) => set({ warning: msg }),
  setFormError: (msg) => set({ formError: msg }),
  setApiError: (key, msg) =>
    set((state) => ({
      apiErrors: { ...state.apiErrors, [key]: msg },
    })),
  setValidationErrors: (errors) => set({ validationErrors: errors }),
  setCustomError: (key, msg) =>
    set((state) => ({
      customErrors: { ...state.customErrors, [key]: msg },
    })),

  // Resetters
  clearError: () => set({ error: null }),
  clearSuccess: () => set({ success: null }),
  clearWarning: () => set({ warning: null }),
  clearFormError: () => set({ formError: null }),
  clearApiError: (key) =>
    set((state) => {
      const updated = { ...state.apiErrors };
      delete updated[key];
      return { apiErrors: updated };
    }),
  clearAllErrors: () =>
    set({
      error: null,
      success: null,
      warning: null,
      formError: null,
      apiErrors: {},
      validationErrors: {},
      customErrors: {},
    }),
}));

export default useUIStore;
