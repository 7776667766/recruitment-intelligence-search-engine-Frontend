import React, { useState, useEffect } from "react";
import StatsCard from "../../components/Home/StatsCard";
import CandidatesChart from "../../components/Home/CandidateChart";
import PendingTasks from "../../components/Home/PendingTasks";
import Avatar from "../../assets/Avatar.png";
import { Link } from "react-router-dom";

import axios from "axios";
import Loader from "../../components/Loader";
import useUserStore from "../../store/useAuthStore";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
const BASEURL = import.meta.env.VITE_BASE_URL;

export const DashboardHomePage = () => {
  const navigate = useNavigate();

  const { user } = useUserStore();

  useEffect(() => {
    if (user && !user.planId) {
      toast.dismiss();
      toast.error("No subscription plan found. Please select a plan to continue.");
      navigate("/subscription");
    }
  }, [user, navigate]);

  const [dashboardData, setDashboardData] = useState({
    stats: [],
    chartData: null,
    pendingTasks: [],
    candidates: [],
    recentActivity: [],
  });
  const [selectedMonth, setSelectedMonth] = useState("January");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const titleToLinkMap = {
    "Active job listings": "/projects",
    "Candidates Evaluated": "/upload",
    "Rejected Candidates": "/rejected-candidate",
    "Interview Scheduled": "/interviewSchedule",
  };

  const months = ["January", "February", "March", "April"];

  const chartOptions = {
    cutout: "70%",
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          boxWidth: 12,
          font: { size: 14 },
        },
      },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("auth-token");

        const response = await axios.get(`${BASEURL}/auth/overview`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setDashboardData(response.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center sm:text-left">
        Recruitment Overview: Jobs, Candidates & Workflow
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboardData.stats.map((stat, index) => (
          <StatsCard key={index} {...stat} link={titleToLinkMap[stat.title] || "#"} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <CandidatesChart
          chartData={dashboardData?.chartData}
          chartOptions={chartOptions}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
        />
        <PendingTasks tasks={dashboardData.pendingTasks} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mt-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
            <p className="text-gray-500 text-sm mb-4 font-bold">
              {new Date().toLocaleDateString("en-US", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </p>
          </div>
          <hr />
          {dashboardData.recentActivity.length === 0 ? (
            <p className="text-gray-500 text-sm">No Record Found.</p>
          ) : (
            <ul className="mt-6">
              {dashboardData.recentActivity.map((activity, index) => (
                <li key={index} className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">{activity.message}</span>
                  <span className="text-gray-500 text-sm">{activity.time}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
