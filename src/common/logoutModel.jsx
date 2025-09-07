import React from "react";
import ButtonLoader from "../components/ButtonLoader";
import useUIStore from "../store/useUIStore";
import useUserStore from "../store/useAuthStore";

export default function LogoutModal({ isOpen, onClose }) {
  const { buttonLoading } = useUIStore(); // global loading control
  const { logout } = useUserStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg p-6 w-96 shadow-lg relative">
        {/* Close Button */}
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
          onClick={onClose}
          disabled={buttonLoading}
        >
          ❌
        </button>

        {/* Modal Content */}
        <h2 className="text-lg font-semibold text-center">Confirm Logout</h2>
        <p className="text-sm text-gray-600 text-center mt-2">Are you sure you want to log out of your account?</p>

        {/* Buttons */}
        <div className="flex justify-between mt-5">
          <button
            className="border border-gray-300 px-4 py-2 rounded-md w-1/2 mr-2 hover:bg-gray-50"
            onClick={onClose}
            disabled={buttonLoading}
          >
            Cancel
          </button>
          <button
            className="bg-yellow text-white px-4 py-2 rounded-md w-1/2 ml-2 flex justify-center items-center gap-2"
            onClick={() => logout(null, onClose)}
            disabled={buttonLoading}
          >
            {buttonLoading ? <ButtonLoader size={4} /> : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}
