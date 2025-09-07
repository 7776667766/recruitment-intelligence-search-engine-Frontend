import React, { useState } from "react";
import CurrentSubscription from "./CurrentSubscription";
import PreviousSubscriptions from "./PreviousSubscriptions";
import { useSubscription } from "../../hooks/useSubscription";

export default function SubscriptionPage() {
  const { subscription, payments, refetchSubscription } = useSubscription();
  const [tab, setTab] = useState("current");

  return (
    <div className="container mx-auto py-10 space-y-8 px-4 max-w-4xl">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Subscription Management</h1>
        <p className="text-gray-600">Manage your subscription and view your usage history.</p>
      </div>

      {/* Tabs */}
      <div className="w-full max-w-md">
        <div className="grid grid-cols-2 border-b border-gray-300">
          <button
            onClick={() => setTab("current")}
            className={`py-2 font-medium text-center ${
              tab === "current" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Current Plan
          </button>
          <button
            onClick={() => setTab("history")}
            className={`py-2 font-medium text-center ${
              tab === "history" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Subscription History
          </button>
        </div>
      </div>

      {/* Tab content */}
      {tab === "current" && subscription && (
        <CurrentSubscription subscription={subscription} refetchSubscription={refetchSubscription} />
      )}
      {tab === "history" && <PreviousSubscriptions payments={payments} subscription={subscription} />}
    </div>
  );
}
