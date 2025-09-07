import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import useUserPlanStore from "../../store/userPlanStore";
import useUserStore from "../../store/useAuthStore";
import { useSubscriptionCheckout } from "../../hooks/useSubscriptionCheckout";
import { useSubscription } from "../../hooks/useSubscription";

function PlanCard({ plan, isSelected, disabled, onSelect, isCurrent, onCheckoutClick }) {
  const isDark = plan.name.toLowerCase().includes("ultimate");

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !disabled && onSelect(plan._id)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault();
          onSelect(plan._id);
        }
      }}
      className={`relative w-full sm:w-80 p-6 rounded-xl border cursor-pointer
        ${isSelected ? "border-black scale-105" : "border-gray-200"}
        ${isDark ? "bg-black text-white" : "bg-white"}
        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg"}
        shadow-md transition-all duration-300`}
      aria-pressed={isSelected}
      aria-disabled={disabled}
    >
      {/* ✅ Current Plan Tag */}
      {isCurrent && (
        <span className="absolute top-3 right-3 bg-blue-600 text-[#F2BD23] text-xs font-semibold px-2 py-1 rounded">
          Current Plan
        </span>
      )}

      <h2 className="text-xl font-semibold capitalize">{plan.name}</h2>

      <div className="text-2xl font-bold mt-2">
        {plan.isFree ? (
          <span>Free</span>
        ) : (
          <>
            ${plan.price.toFixed(2)} <span className="text-sm font-normal text-gray-400">/ {plan.priceType}</span>
          </>
        )}
      </div>

      {plan.isFree && plan.dayLimit && (
        <p className="mt-1 text-sm font-medium text-gray-500">
          Valid for <span className="font-semibold text-black">{plan.dayLimit}</span> days
        </p>
      )}

      <p className={`mt-4 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>{plan.description}</p>

      <ul className="mt-6 space-y-2 text-sm">
        {plan.features?.map(
          (f, i) =>
            f.enabled && (
              <li key={i} className="capitalize">
                ✅ {f.featureKey.replace(/_/g, " ")}{" "}
                <span className="text-xs text-gray-500">({f.limit === null ? "Unlimited" : f.limit})</span>
              </li>
            ),
        )}
      </ul>

      <button
        onClick={() => !disabled && onCheckoutClick(plan)}
        className={`mt-6 w-full py-2 rounded text-sm font-semibold transition
          ${isDark ? "bg-white text-black hover:bg-gray-200" : "bg-black text-white hover:bg-gray-800"}
          ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}
        disabled={disabled}
        aria-disabled={disabled}
      >
        {isSelected ? "Proceed to Checkout" : isCurrent ? "Current Plan" : "Choose Plan"}
      </button>
    </div>
  );
}

function Subscription() {
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const user = useUserStore((state) => state.user);
  const fetchUser = useUserStore((state) => state.fetchUser);
  const { plans, fetchPlans, loading } = useUserPlanStore();
  const { loadingCheckout, handleCheckout } = useSubscriptionCheckout();
  const { subscription } = useSubscription();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, []);

  const onCheckoutClick = async (plan) => {
    if (loadingCheckout) return;
    try {
      const result = await handleCheckout(user, plan);
      if (result?.isFreeTrial) {
        toast.success("Free trial activated!");
        await fetchUser();
        navigate("/");
      }
    } catch (err) {
      console.error("Checkout Error:", err);
      const message = err?.response?.data?.message || err?.message || "Checkout failed";
      toast.error(message);
    }
  };

  const hasUsedFreePlan = (plan) => {
    if (!subscription || !plan.isFree) return false;
    const usedInHistory = subscription.planHistory?.some((entry) => entry.planId?._id === plan._id);
    const isCurrentlyOnPlan = subscription.planId?._id === plan._id;
    return usedInHistory || isCurrentlyOnPlan;
  };

  if (loading) return <div className="text-center py-10">Loading plans...</div>;

  return (
    <div className="py-12 px-4 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-4">Choose a Plan</h1>
        <p className="text-center text-gray-600 max-w-xl mx-auto mb-8">
          Pick the best plan that fits your needs and start using the platform today.
        </p>

        <div className="flex flex-wrap justify-center gap-6">
          {plans.map((plan) => {
            const isSelected = plan._id === selectedPlanId;
            const disabled = loadingCheckout || (plan.isFree && hasUsedFreePlan(plan));
            const isCurrent = subscription?.planId?._id === plan._id;

            return (
              <PlanCard
                key={plan._id}
                plan={plan}
                isSelected={isSelected}
                isCurrent={isCurrent}
                disabled={disabled}
                onSelect={setSelectedPlanId}
                onCheckoutClick={onCheckoutClick}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Subscription;
