import { useState } from "react";
import { callAPI } from "../utils/callAPI";
import { withUI } from "../utils/withUI";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export function useSubscriptionCheckout() {
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  const handleCheckout = async (userData, selectedPlan) => {
    setLoadingCheckout(true);
    try {
      if (!userData) throw new Error("Please login again.");

      const token = localStorage.getItem("auth-token");
      const userId = userData.id || userData._id;
      const email = userData.email;
      const planId = selectedPlan._id;

      // Always send userId, email, planId
      const response = await withUI(
        () =>
          callAPI({
            method: "POST",
            endpoint: "/payment/create-checkout-session",
            payload: { userId, email, planId },
            headers: { Authorization: `Bearer ${token}` },
          }),
        {
          onError: () => {
            // Optional: global error handling
          },
        },
      );

      // Backend response for free plan activation might be different (no sessionId)
      if (response.isFreeTrial) {
        return { isFreeTrial: true };
      }

      if (!response.sessionId) {
        throw new Error("Stripe sessionId missing from server response");
      }

      // Paid plan: redirect to Stripe checkout
      const stripe = await stripePromise;
      await stripe.redirectToCheckout({ sessionId: response.sessionId });

      return { isFreeTrial: false };
    } finally {
      setLoadingCheckout(false);
    }
  };

  return { loadingCheckout, handleCheckout };
}
