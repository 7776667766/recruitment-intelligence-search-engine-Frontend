import { useState, useEffect, useCallback } from "react";
import { callAPI } from "../utils/callAPI";
import { withUI } from "../utils/withUI";

export function useSubscription() {
  const [subscription, setSubscription] = useState(null);
  const [payments, setPayments] = useState([]);

  const fetchSubscription = useCallback(async () => {
    const token = localStorage.getItem("auth-token");
    await withUI(
      () =>
        callAPI({
          method: "GET",
          endpoint: "/subscription/history",
          headers: { Authorization: `Bearer ${token}` },
        }),
      {
        onSuccess: (res) => {
          setSubscription(res.subscription);
          setPayments(res.payments);
        },
        onError: () => {
          // optionally handle error globally or locally
        },
      },
    );
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  return {
    subscription,
    payments,
    refetchSubscription: fetchSubscription, // ✅ Return for manual refresh
  };
}
