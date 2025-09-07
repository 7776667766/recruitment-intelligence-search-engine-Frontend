import { useEffect, useState, useCallback } from "react";

export default function useFetch(apiFn, dependencies = [], options = {}) {
  const { immediate = true, onSuccess, onError } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFn();
      setData(res);
      if (onSuccess) onSuccess(res);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message;
      setError(msg);
      if (onError) onError(msg);
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    if (immediate) fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
