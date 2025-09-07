import React from "react";
import { CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from "@stripe/react-stripe-js";
import useUIStore from "../store/useUIStore";
import ButtonLoader from "./ButtonLoader";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import useUserStore from "../store/useAuthStore";
const BASEURL = import.meta.env.VITE_BASE_URL;

const elementOptions = {
  style: {
    base: {
      "fontSize": "16px",
      "color": "#333",
      "::placeholder": { color: "#999" },
    },
    invalid: {
      color: "#E25950",
    },
  },
};

function StripeCheckout({ clientSecret, amount, userId, planId }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const { buttonLoading, setButtonLoading, setError, setSuccess, clearAllErrors } = useUIStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    clearAllErrors();
    setButtonLoading(true);

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: {
            name: userId || "Anonymous",
          },
        },
      });

      if (error) {
        setError(error.message || "Payment failed. Please try again.");
      }
      if (paymentIntent?.status === "succeeded") {
        setSuccess("✅ Payment successful!");

        // ✅ Delay fetchUser to let the webhook do its job
        setTimeout(async () => {
          await useUserStore.getState().fetchUser();
          navigate("/");
        }, 3000); // 2 seconds is often enough
      }
    } catch (err) {
      console.error("Stripe error:", err);
      setError("Something went wrong during payment.");
    } finally {
      setButtonLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <label className="block text-[#333]">Card Number</label>
        <div className="p-3 border rounded bg-white">
          <CardNumberElement options={elementOptions} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <label className="block text-[#333]">Expiry Date</label>
          <div className="p-3 border rounded bg-white">
            <CardExpiryElement options={elementOptions} />
          </div>
        </div>
        <div className="space-y-3">
          <label className="block text-[#333]">CVC</label>
          <div className="p-3 border rounded bg-white">
            <CardCvcElement options={elementOptions} />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || buttonLoading}
        className="w-full bg-[#0072CF] text-white rounded-full p-3 text-lg"
      >
        {buttonLoading ? <ButtonLoader /> : `Pay $${amount}`}
      </button>
    </form>
  );
}

export default StripeCheckout;
