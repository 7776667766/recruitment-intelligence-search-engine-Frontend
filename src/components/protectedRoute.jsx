import { Navigate } from "react-router-dom";
import useUserStore from "../store/useAuthStore";
import Loader from "../components/Loader";
import { useEffect } from "react";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useUserStore();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
