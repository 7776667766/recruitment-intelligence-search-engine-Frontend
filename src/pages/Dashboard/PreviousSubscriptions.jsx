import { Package } from "lucide-react";
import React from "react";

const PreviousSubscriptions = ({ payments = [], subscription }) => {
  const planHistory = subscription?.planHistory || [];

  return (
    <div className="space-y-6">
      <div className="border rounded-lg shadow-sm bg-white p-6">
        <div className="pb-4 border-b mb-6">
          <h2 className="text-xl font-semibold">Subscription History</h2>
          <p className="text-gray-500">Your previous subscription plans and usage</p>
        </div>

        {/* Plan History */}
        {planHistory.length > 0 ? (
          <div className="mb-8 space-y-4">
            <h3 className="text-lg font-semibold">Previous Plans</h3>
            {planHistory.map((item, i) => (
              <div key={i} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-lg capitalize">{item.planId?.name || "Unknown Plan"}</h4>
                  <span className="text-sm text-gray-500">
                    {new Date(item.startDate).toLocaleDateString()} -{" "}
                    {item.endDate ? new Date(item.endDate).toLocaleDateString() : "Present"}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  {item.featureUsages?.map((feature, j) => (
                    <div key={j} className="text-gray-700 text-sm capitalize">
                      <strong>{feature.featureKey.replace(/_/g, " ")}</strong>: {feature.used} /{" "}
                      {feature.limit === null ? "Unlimited" : feature.limit}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 mb-8">No previous subscription plans found.</p>
        )}

        {/* Payments History */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Payment History</h3>
          {payments.length === 0 && <p className="text-gray-500">No payment records found.</p>}

          <div className="space-y-6">
            {payments.map((p) => (
              <div key={p._id} className="border rounded-lg p-4 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-medium text-lg capitalize">{p.planDetails.name}</h3>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <Package className="h-4 w-4" />
                      Payment ID: {p._id}
                    </div>
                  </div>
                  <span
                    className={`capitalize px-3 py-1 rounded-full text-sm font-semibold ${
                      p.status === "succeeded"
                        ? "bg-green-100 text-green-800"
                        : p.status === "failed"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <div className="text-sm text-gray-500">Created</div>
                    <div className="font-medium">{new Date(p.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Amount</div>
                    <div className="font-medium">${p.planDetails.price.toFixed(2)}</div>
                  </div>
                  {/* <div className="flex gap-2 items-center md:justify-end">
                    <button
                      className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => alert(`Download invoice ${p._id}`)}
                    >
                      <Download className="h-4 w-4" />
                      Invoice
                    </button>
                    <button
                      className="inline-flex items-center gap-1 rounded-md px-3 py-1 text-sm text-blue-600 hover:underline"
                      onClick={() => alert("Contact support")}
                    >
                      <LifeBuoy className="h-4 w-4" />
                      Support
                    </button>
                  </div> */}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviousSubscriptions;
