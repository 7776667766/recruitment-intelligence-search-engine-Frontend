import useUIStore from "../store/useUIStore";

export const withUI = async (fn, config = {}) => {
  const { setLoading, setFormLoading, setButtonLoading, setError, clearAllErrors } = useUIStore.getState();

  const { type = "loading", onSuccess, onError } = config;

  try {
    clearAllErrors();
    if (type === "loading") setLoading(true);
    if (type === "form") setFormLoading(true);
    if (type === "button") setButtonLoading(true);

    const result = await fn();
    if (onSuccess) onSuccess(result);
    return result;
  } catch (err) {
    const msg = err?.response?.data?.message || err.message || "Something went wrong";
    setError(msg);
    if (onError) onError(msg);
    throw err;
  } finally {
    if (type === "loading") setLoading(false);
    if (type === "form") setFormLoading(false);
    if (type === "button") setButtonLoading(false);
  }
};
