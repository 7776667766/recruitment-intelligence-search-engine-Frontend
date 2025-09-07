import { useEffect, useState, useMemo } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { SideBarDashboard } from "./Sidebar";
import { DashboardNavbar } from "./Navbar";
import Loader from "../../Loader";
import useUIStore from "../../../store/useUIStore";
import useUserStore from "../../../store/useAuthStore";
import StatusMessage from "../../StatusMessage";
import toast from "react-hot-toast";

export const DashboardLayot = () => {
  const [loadingState, setLoadingState] = useState(false);
  const location = useLocation();
  const {
    loading,
    formLoading,
    initLoading,
    buttonLoading,
    modalLoading,
    tableLoading,
    customLoaders,
    clearAllErrors,
  } = useUIStore();

  const navigate = useNavigate();
  const { token, user, validToken, checkToken, subscription } = useUserStore();

  useEffect(() => {
    if (validToken.dataFetched && token) {
      setLoadingState(false);
    } else if (validToken.dataFetched && (!token || !validToken.validToken)) {
      navigate("/login");
    }
  }, [validToken, token, navigate]);

  useEffect(() => {
    clearAllErrors();
  }, [location.pathname]);

  useEffect(() => {
    if (!validToken.dataFetched) {
      checkToken();
    }
  }, [checkToken, validToken.dataFetched]);

  const isAnyLoading = useMemo(() => {
    const customLoaderActive = Object.values(customLoaders).some(Boolean);
    return loading || formLoading || initLoading || buttonLoading || modalLoading || tableLoading || customLoaderActive;
  }, [loading, formLoading, initLoading, buttonLoading, modalLoading, tableLoading, customLoaders]);

  if (validToken.isLoading || loadingState) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader />
      </div>
    );
  }
  return (
    <div className="flex h-screen overflow-hidden">
      <SideBarDashboard />
      <main className="flex-1 overflow-auto">
        <DashboardNavbar />
        <Outlet />
        <StatusMessage />
      </main>

      {isAnyLoading && (
        <div className="absolute top-0 left-0 w-full z-50">
          <Loader />
        </div>
      )}
    </div>
  );
};

export default DashboardLayot;
