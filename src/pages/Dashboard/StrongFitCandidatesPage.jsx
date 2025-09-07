import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Avatar from "../../assets/Avatar.png";

const StrongFitCandidatesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate(); // Initialize navigation function
  const strongCandidates = [
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
    {
      name: "Munazza Arshad",
      role: "HR Manager (Paklogics)",
      image: Avatar,
    },
  ];

  return (
    <div className=" bg-gray-100 p-6 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h1
          className="text-[24px] font-semibold
 text-gray-800 text-center sm:text-left"
        >
          Strong Fit Candidates
        </h1>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-gray-100 p-4 rounded-lg gap-4">
        <div className="text-lg font-medium text-gray-800 text-center sm:text-left">Total Applicants: 19</div>

        <div className="flex flex-col sm:flex-row items-center w-full sm:w-auto gap-4">
          <div className="relative w-full sm:w-[300px]">
            <input
              type="text"
              placeholder="Search Applicants"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
          </div>

          <button
            className="px-5 py-3 border border-gray-300 rounded-lg bg-white text-gray-500 font-medium hover:bg-gray-200 w-full sm:w-auto"
            onClick={() => navigate("/choose-projects")}
          >
            Choose Project
          </button>
        </div>
      </div>

      <div className=" mt-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {strongCandidates
          .filter((candidate) => candidate.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((candidate, index) => (
            <div key={index} className="flex flex-col items-center gap-3 p-4">
              <img src={candidate.image} alt={candidate.name} className="w-20 h-20 rounded-full object-cover" />
              <div className="text-center">
                <p className="font-semibold text-gray-800">{candidate.name}</p>
                <p className="text-gray-500 text-sm">{candidate.role}</p>
                <Link to="/transcript-profile" className="text-blue-500 text-sm font-semibold mt-2 block">
                  View Profile
                </Link>
              </div>
            </div>
          ))}
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
        {/* Items Per Page Selector */}
        <div className="flex items-center gap-2">
          <span>View</span>
          <select className="border p-2 rounded-md">
            <option>10</option>
            <option>20</option>
            <option>50</option>
          </select>
          <span>Applicants per page</span>
        </div>

        {/* Pagination Button (Centered on Small Screens) */}
        <button className="bg-black text-white px-4 py-2 rounded-md w-full sm:w-auto">1</button>
      </div>
    </div>
  );
};

export default StrongFitCandidatesPage;
