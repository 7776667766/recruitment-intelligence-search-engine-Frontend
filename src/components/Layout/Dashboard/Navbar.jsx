import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import useUserStore from "../../../store/useAuthStore";
import SubScriptionImg from "../../../assets/icon-wrapper (4).png";

export const DashboardNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, autoLogin, logout } = useUserStore();

  const toggleModal = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const token = localStorage.getItem("auth-token");
    if (token && !user) {
      autoLogin();
    }
  }, [user, autoLogin]);

  // ✅ Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="h-[80px] bg-[#FFFFFF] flex items-center justify-between px-6 shadow-sm border-b relative">
      <div className="flex items-center ml-10 gap-4" />

      <div className="flex items-center gap-4">
        <button
          onClick={toggleModal}
          className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center"
        >
          {user?.profilePicture ? (
            <img src={user.profilePicture} alt="User" className="w-full h-full object-cover rounded-full" />
          ) : (
            <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 10a4 4 0 100-8 4 4 0 000 8zm-6 8a6 6 0 1112 0H4z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-6 top-20 w-64 bg-white rounded-lg shadow-lg border z-10 animate-fade-in"
        >
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              {/* <div className="w-10 h-10 rounded-full overflow-hidden bg-yellow-100 flex items-center justify-center text-sm font-bold text-yellow-800">
                {user?.profilePicture ? (
                  <img src={user.profilePicture} alt="User" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-6 h-6 text-yellow-800" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 10a4 4 0 100-8 4 4 0 000 8zm-6 8a6 6 0 1112 0H4z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div> */}

              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800 truncate">{user?.name || "User"}</p>
                <p className="text-xs text-gray-500">
                  Plan: <span className="capitalize">{user?.planId?.name || "Free"}</span>
                </p>
              </div>

              <Link
                to="/subscription"
                className="text-xs font-semibold bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
              >
                Upgrade
              </Link>
            </div>
          </div>

          <div className="py-2">
            <Link to="/profile" className="flex items-center px-4 py-3 hover:bg-gray-50">
              <svg className="h-5 w-5 mr-3 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Settings
            </Link>

            <Link to="/subscription-settings" className="flex items-center px-4 py-3 hover:bg-gray-50">
              <img src={SubScriptionImg} alt="Subscription" className="h-5 w-5 mr-3" />
              Subscription Settings
            </Link>

            <button onClick={logout} className="flex items-center px-4 py-3 hover:bg-gray-50 w-full text-left">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-3 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Sign out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
