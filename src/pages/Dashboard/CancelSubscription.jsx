import { Clock } from "lucide-react";
import React from "react";
import ButtonLoader from "../../components/ButtonLoader";

const CancelSubscriptionDialog = ({ cancelAt, onClose, onConfirm, loading }) => {
  const cancelDate = cancelAt ? new Date(cancelAt).toLocaleDateString() : "N/A";

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-6 shadow-lg">
        <div>
          <h3 className="text-lg font-semibold">Cancel Subscription</h3>
          <p className="mt-2 text-gray-600">
            Are you sure you want to cancel your subscription? You&amp;ll lose access to premium features at the end of
            your current billing period.
          </p>
        </div>

        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-800 flex items-center gap-2">
          <Clock className="h-5 w-5" />
          <div>
            Subscription will end on: <span className="font-semibold">{cancelDate}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Keep Subscription
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-70"
          >
            {loading ? <ButtonLoader size="sm" /> : "Confirm Cancellation"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelSubscriptionDialog;
