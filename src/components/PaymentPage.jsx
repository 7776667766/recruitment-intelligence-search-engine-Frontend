import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import StripeCheckout from "../components/StripeCheckout";
import useUIStore from "../store/useUIStore";
import { withUI } from "../utils/withUI";
import StatusMessage from "../components/StatusMessage";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function PaymentPage() {
  const { paymentId, planId } = useParams();
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const { setError, clearAllErrors } = useUIStore();

  useEffect(() => {
    const fetchPayment = async () => {
      await withUI(
        async () => {
          const res = await fetch(`${import.meta.env.VITE_BASE_URL}/payment/fetch-paymentIntend/${paymentId}`);
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Something went wrong");
          setClientSecret(data.data.clientSecret);
          setPaymentData(data.data);
        },
        {
          type: "loading",
          onError: (msg) => setError(msg),
          onSuccess: () => clearAllErrors(),
        },
      );
    };

    if (paymentId) fetchPayment();
  }, [paymentId]);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Complete Your Payment</h1>

        <StatusMessage />

        {/* {paymentData && (
          <div className="mb-8 border border-gray-200 rounded-lg p-6 shadow-sm bg-gray-50">
            <h2 className="text-xl font-semibold mb-3">Plan Summary</h2>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-medium">{paymentData?.planDetails?.name || "undefine"}</p>
                <p className="text-sm text-gray-600 mt-1">Plan ID: {paymentData?.planId || "undefine"}</p>
              </div>
              <div className="mt-4 sm:mt-0">
                <p className="text-xl font-bold">${paymentData?.planDetails?.price || "0"}</p>
              </div>
            </div>
          </div>
        )} */}

        {clientSecret && paymentData && (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripeCheckout {...paymentData} planId={planId} />
          </Elements>
        )}
      </div>
    </div>
  );
}

export default PaymentPage;
