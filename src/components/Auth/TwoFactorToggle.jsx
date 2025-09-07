import React, { useState } from "react";
import { withUI } from "../../utils/withUI";
import { callAPI } from "../../utils/callAPI";
import useUserStore from "../../store/useAuthStore";
import ButtonLoader from "../ButtonLoader";

const TwoFactorToggle = () => {
  const { user, token, setUser } = useUserStore();
  const [enabled, setEnabled] = useState(user?.twoFactorEnabled || false);
  const [loading, setLoading] = useState(false);
  const handleToggle = async () => {
    setLoading(true);
    const newValue = !enabled;

    try {
      const response = await withUI(
        () =>
          callAPI({
            method: "PATCH",
            endpoint: "/otp/2fa/toggle",
            payload: { enable: newValue },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        {
          onError: () => {
            // Optional: show a toast or UI message
          },
        },
      );

      if (response?.success) {
        const updatedUser = { ...user, twoFactorEnabled: newValue };
        setEnabled(newValue);
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser)); // <-- Add this line
      }
    } catch (error) {
      // Optional: additional error handling
      console.error("2FA toggle failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-sm mt-10">
      <h3 className="text-lg font-semibold mb-2">Two-Factor Authentication</h3>
      <p className="text-sm text-gray-600 mb-4">
        {enabled
          ? "2FA is currently enabled for your account."
          : "2FA is currently disabled. Enable it for extra security."}
      </p>
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`px-4 py-2 rounded text-white ${
          enabled ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"
        }`}
      >
        {loading ? <ButtonLoader /> : enabled ? "Disable 2FA" : "Enable 2FA"}
      </button>
    </div>
  );
};

export default TwoFactorToggle;
