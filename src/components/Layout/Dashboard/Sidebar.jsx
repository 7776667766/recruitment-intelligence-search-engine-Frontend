import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IoMdMenu, IoMdClose } from "react-icons/io";
import Logo from "../../../assets/logo.png";
import ProjectsImg from "../../../assets/icon-wrapper (2).png";
import UploadImg from "../../../assets/icon-wrapper (3).png";
import ProfileImg from "../../../assets/icon-wrapper (4).png";
import SubscriptionImg from "../../../assets/icon-wrapper.png";
import RecuriterAvatar from "../../../assets/recuriter.png.png";
import useUserStore from "../../../store/useAuthStore";
import LogoutModal from "../../../common/logoutModel";
import useUIStore from "../../../store/useUIStore";

const sidebarList = [
  {
    name: "Dashboard",
    icon: SubscriptionImg,
    link: "/",
  },
  {
    name: "Projects List",
    icon: ProjectsImg,
    link: "/projects",
  },
  {
    name: "Upload Transcript",
    icon: UploadImg,
    link: "/all-transcripts",
  },
  {
    name: "Recruiter Profile",
    icon: RecuriterAvatar,
    link: "/profile",
  },
  {
    name: "Subscription",
    icon: ProfileImg,
    link: "/subscription",
  },
  // {
  //   name: "Notifications",
  //   icon: NotificationAvatar,
  //   link: "/notifications",
  // },
];

export const SideBarDashboard = () => {
  const location = useLocation();
  const { user, logout } = useUserStore();
  const { setButtonLoading } = useUIStore();
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = async (_, onClose) => {
    try {
      setButtonLoading(true);
      await logout();
      onClose();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setButtonLoading(false);
    }
  };

  return (
    <>
      <button
        className="fixed top-4 left-4 z-50 lg:hidden w-10 h-10 flex items-center justify-center bg-gray-200 rounded-full shadow-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <IoMdClose size={24} /> : <IoMdMenu size={24} />}
      </button>

      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsOpen(false)} />}

      <aside
        className={`fixed top-0 left-0 h-full z-50 bg-[#FFFFFF] shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:w-64`}
      >
        <div className="p-6 flex items-center justify-center">
          <img src={Logo} alt="Logo" className="h-16 w-auto" />
        </div>

        <nav className="flex-1 mt-4">
          <ul className="space-y-2">
            {sidebarList.map((item, index) => {
              const isActive = location.pathname === item.link;
              return (
                <li key={index}>
                  <Link
                    to={item.link}
                    className={`flex items-center py-3 px-6 cursor-pointer transition-all ${
                      isActive ? "bg-[#FFFBE6] text-black" : "text-gray-600 hover:bg-gray-100"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <img src={item.icon} alt={item.name} className="w-5 h-5 mr-4" />
                    <span className="text-base font-medium">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-6 mt-auto flex items-center justify-between border-t">
          <div className="flex items-center">
            {user?.profilePicture ? (
              <img src={user?.profilePicture} alt="User Profile" className="w-8 h-8 rounded-full mr-3" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-500"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.role}</p>
            </div>
          </div>
          <button className="text-gray-500" onClick={() => setShowLogoutModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        itemId="logout"
        onDelete={handleLogout}
      />
    </>
  );
};
