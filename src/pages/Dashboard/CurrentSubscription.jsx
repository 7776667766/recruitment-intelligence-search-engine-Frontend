import React, { useState } from "react";
import { CheckCircle, XCircle, CalendarIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { withUI } from "../../utils/withUI";
import { callAPI } from "../../utils/callAPI";
import ButtonLoader from "../../components/ButtonLoader";
import CancelSubscriptionDialog from "./CancelSubscription";

const CurrentSubscription = ({ subscription, refetchSubscription }) => {
  const navigate = useNavigate();
  const [loadingCancel, setLoadingCancel] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const isFreePlan = subscription.planId?.isFree;
  const { startDate, endDate, nextRenewalDate, cancelAtPeriodEnd } = subscription;
  const enabledFeatures = subscription.planId?.features?.filter((f) => f.enabled) || [];

  const handleConfirmCancel = async () => {
    setLoadingCancel(true);
    try {
      const token = localStorage.getItem("auth-token");
      await withUI(
        () =>
          callAPI({
            method: "GET",
            endpoint: "/payment/cancel-subscription",
            headers: { Authorization: `Bearer ${token}` },
          }),
        {
          onSuccess: async () => {
            toast.success("Subscription will cancel at the end of current billing period.");
            setShowCancelModal(false);
            if (typeof refetchSubscription === "function") {
              await refetchSubscription(); // ✅ Refresh subscription data
            }
          },
        },
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to cancel subscription");
    } finally {
      setLoadingCancel(false);
    }
  };

  const getPlanStatusText = () => {
    if (isFreePlan) {
      const days = subscription.planId?.dayLimit || 0;
      const trialEnd = new Date(new Date(startDate).getTime() + days * 86400000);
      return `Ends at ${trialEnd.toLocaleDateString()}`;
    }
    if (cancelAtPeriodEnd && endDate) {
      return `Cancels at ${new Date(endDate).toLocaleDateString()}`;
    }
    if (nextRenewalDate) {
      return `Renews at ${new Date(nextRenewalDate).toLocaleDateString()}`;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="border rounded-lg shadow-sm p-6 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b">
          <div>
            <h2 className="text-2xl font-semibold capitalize">{subscription.planId?.name}</h2>
            <p className="text-gray-500">Your current subscription plan</p>
          </div>
          <span
            className={`capitalize px-3 py-1 rounded-full text-sm font-semibold ${
              subscription.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"
            }`}
          >
            {subscription.status}
          </span>
        </div>

        {/* Pricing & Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div>
            <div className="text-sm text-gray-500">Price</div>
            <div className="font-medium">
              {isFreePlan ? "Free" : `$${subscription.planId?.price?.toFixed(2)} / ${subscription.planId?.priceType}`}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Start Date</div>
            <div className="font-medium flex items-center">
              <CalendarIcon className="mr-2 h-5 w-5 text-gray-600" />
              {new Date(startDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="mt-4">
          <div className="text-sm text-gray-500">Plan Info</div>
          <div className="font-medium">{getPlanStatusText()}</div>
        </div>

        {/* Features */}
        <div className="mt-6">
          <h3 className="font-medium mb-2">Available Features</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {enabledFeatures.length === 0 && <li className="text-gray-500 italic">No enabled features available.</li>}
            {enabledFeatures.map((feature, i) => (
              <li key={i} className="flex items-center text-gray-700 capitalize">
                <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                <span>
                  {feature.featureKey.replace(/_/g, " ")}{" "}
                  <span className="text-xs text-gray-500">
                    ({feature.limit === null ? "Unlimited" : feature.limit})
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Usage */}
        <div className="mt-8">
          <h3 className="font-medium mb-2">Feature Usage</h3>
          {subscription.featureUsages.length === 0 ? (
            <p className="text-gray-500 italic">No usage data available.</p>
          ) : (
            <div className="space-y-3">
              {subscription.featureUsages.map((feature, i) => {
                const used = feature.used || 0;
                const limit = feature.limit;
                const percent = limit ? Math.min((used / limit) * 100, 100) : 0;

                return (
                  <div key={i}>
                    <div className="flex justify-between mb-1 text-sm text-gray-700 font-medium capitalize">
                      <span>{feature.featureKey.replace(/_/g, " ")}</span>
                      <span>{limit === null ? `${used} (Unlimited)` : `${used} / ${limit}`}</span>
                    </div>

                    {limit !== null && (
                      <div className="w-full bg-gray-200 rounded h-3 overflow-hidden">
                        <div className="h-3 bg-black rounded" style={{ width: `${percent}%` }} />
                      </div>
                    )}

                    {limit === null && (
                      <div className="w-full h-3 bg-gradient-to-r from-green-300 to-green-500 text-[10px] text-white rounded flex items-center justify-center">
                        ∞
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end pt-6 border-t space-x-4">
          {isFreePlan || cancelAtPeriodEnd ? (
            <button
              type="button"
              onClick={() => navigate("/subscription")}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {isFreePlan ? "Upgrade Plan" : "Update Plan"}
            </button>
          ) : (
            <button
              onClick={() => setShowCancelModal(true)}
              disabled={loadingCancel}
              className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <XCircle className="h-4 w-4" />
              {loadingCancel ? <ButtonLoader /> : "Cancel Subscription"}
            </button>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <CancelSubscriptionDialog
          cancelAt={new Date(nextRenewalDate || endDate || startDate)}
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleConfirmCancel}
          loading={loadingCancel}
        />
      )}
    </div>
  );
};

export default CurrentSubscription;
