import React from "react";
import { isSubscriptionExpired } from "../utils/subscriptionUtils"; // Adjust import path as needed

const FeatureUsageProgress = ({ featureName, used, limit, subscription }) => {
  const expired = isSubscriptionExpired(subscription);
  console.log("expired 6", expired)
  const usagePercent = limit && limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  const remaining = limit == null ? Infinity : limit - used;

  return (
    <div className="mb-6 bg-white border border-gray-200 p-4 rounded-md shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-gray-700">{featureName}</h3>
        {expired ? (
          <span className="text-sm font-medium text-red-600">Subscription expired</span>
        ) : limit != null ? (
          <span className="text-sm font-medium">{limit === Infinity ? "Unlimited" : `${used} of ${limit} used`}</span>
        ) : (
          <span className="text-sm font-medium text-green-600">Unlimited</span>
        )}
      </div>

      {!expired && limit != null && limit !== Infinity && (
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
          <div
            className={`h-2.5 rounded-full ${
              usagePercent > 80 ? "bg-red-500" : usagePercent > 60 ? "bg-yellow-500" : "bg-green-500"
            }`}
            style={{ width: `${usagePercent}%` }}
          />
        </div>
      )}

      {/* Messages */}
      {expired ? (
        <p className="text-sm mt-2 text-red-600">
          Your subscription has expired. Please upgrade to access this feature.
        </p>
      ) : limit !== null && limit !== Infinity && remaining <= 2 ? (
        <p className={`text-sm mt-2 ${remaining === 0 ? "text-red-500" : "text-orange-500"}`}>
          {remaining === 0
            ? `You've reached your ${featureName.toLowerCase()} limit. Please upgrade your plan for more.`
            : `Only ${remaining} ${featureName.toLowerCase()}${remaining !== 1 ? "s" : ""} remaining on your current plan.`}
        </p>
      ) : null}
    </div>
  );
};

export default FeatureUsageProgress;
