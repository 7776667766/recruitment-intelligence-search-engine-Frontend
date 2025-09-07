import React, { useState, useEffect } from "react";
import { Search, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Star } from "lucide-react";
import useCandidateStore from "../../store/useCandidateStore";

function RejectedCandidates() {
  const {
    fetchRejectedCandidates,
    totalRejectedCandidates,
    totalPages,
    currentPage,
    loading,
    error,
    rejectedCandidates,
  } = useCandidateStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");

  // Fetch candidates when dependencies change
  useEffect(() => {
    loadCandidates();
  }, [currentPage, itemsPerPage, sortBy, sortDirection]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCandidates();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadCandidates = async () => {
    try {
      await fetchRejectedCandidates({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        sortBy,
        sortDirection,
      });
    } catch (err) {
      console.error("Error loading candidates:", err);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Handle sort column click
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
  };

  // Handle items per page change
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
  };

  // Handle candidate deletion
  const handleDeleteCandidate = async (id) => {
    if (window.confirm("Are you sure you want to delete this candidate?")) {
      try {
        await deleteCandidate(id);
        loadCandidates(); // Refresh the list
      } catch (err) {
        console.error("Error deleting candidate:", err);
      }
    }
  };

  // Navigate to pages
  const goToPage = (page) => {
    fetchRejectedCandidates({
      page,
      limit: itemsPerPage,
      search: searchTerm,
      sortBy,
      sortDirection,
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Get the score from aiFitScore or matchRate
  const getCandidateScore = (candidate) => {
    if (candidate.aiFitScore && candidate.aiFitScore.score) {
      return ((candidate.aiFitScore.score / candidate.aiFitScore.total) * 5).toFixed(2);
    } else if (candidate.matchRate && candidate.matchRate.matchPercentage) {
      return ((candidate.matchRate.matchPercentage / 100) * 5).toFixed(2);
    }
    return "0.00";
  };

  // Get the latest status date from history
  const getStatusDate = (candidate) => {
    if (candidate.statusHistory && candidate.statusHistory.length > 0) {
      // Find the latest status change to "Declined"
      const declinedStatus = candidate.statusHistory
        .filter((status) => status.stage === "Declined")
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];

      if (declinedStatus) {
        return formatDate(declinedStatus.updatedAt);
      }
    }
    return formatDate(candidate.createdAt);
  };

  return (
    <div className="bg-gray-50 p-6 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">Rejected Candidates</h1>
            <p className="text-gray-500">Total Applicants : {totalRejectedCandidates}</p>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search Applicants"
              className="pl-10 pr-4 py-2 border rounded-md w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">Error: {error}</div>
        )}

        <div className="bg-white rounded-md shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">Loading candidates...</div>
          ) : rejectedCandidates.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No rejected candidates found.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="p-4 text-left text-sm font-medium text-gray-600">
                    <div className="flex items-center cursor-pointer">
                      <span>Full Name</span>
                      <ChevronDown size={16} className="ml-1" />
                    </div>
                  </th>
                  <th className="p-4 text-left text-sm font-medium text-gray-600">
                    <div className="flex items-center cursor-pointer">
                      <span>Score</span>
                      <ChevronDown size={16} className="ml-1" />
                    </div>
                  </th>
                  <th className="p-4 text-left text-sm font-medium text-gray-600">
                    <div className="flex items-center cursor-pointer">
                      <span>Hiring Stage</span>
                      <ChevronDown size={16} className="ml-1" />
                    </div>
                  </th>
                  <th className="p-4 text-left text-sm font-medium text-gray-600">
                    <div className="flex items-center cursor-pointer">
                      <span>Evaluation Date</span>
                      <ChevronDown size={16} className="ml-1" />
                    </div>
                  </th>
                  <th className="p-4 text-left text-sm font-medium text-gray-600">
                    <div className="flex items-center">
                      <span>Action</span>
                      <ChevronDown size={16} className="ml-1" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rejectedCandidates.map((candidate) => (
                  <tr key={candidate._id} className="border-b">
                    <td className="p-4">
                      <div className="flex items-center">
                        <span>{candidate.personalInfo?.fullName || "Unknown"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center">
                        <Star size={16} className="text-yellow-400 mr-1 fill-yellow-400" />
                        <span>{getCandidateScore(candidate)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-red-100 text-red-500 px-3 py-1 rounded-full text-sm">{candidate.status}</span>
                    </td>
                    <td className="p-4 text-gray-500">{getStatusDate(candidate)}</td>
                    <td className="p-4">
                      <div className="flex items-center">
                        <button
                          className="border border-gray-200 rounded px-4 py-1 text-sm mr-2"
                          onClick={() => (window.location.href = `/analysis/${candidate._id}`)}
                        >
                          See Analysis Report
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="px-4 py-3 flex items-center justify-between border-t">
            <div className="flex items-center">
              <span className="mr-2 text-sm text-gray-600">View</span>
              <div className="relative">
                <select
                  className="appearance-none border rounded pl-2 pr-6 py-1 text-sm"
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <ChevronDown size={14} className="absolute right-1 top-2 text-gray-500" />
              </div>
              <span className="ml-4 text-sm text-gray-600">Applicants per page</span>
            </div>

            <div className="flex items-center">
              <button
                onClick={() => goToPage(currentPage - 1)}
                className="p-1 border rounded mr-2"
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} className={currentPage === 1 ? "text-gray-300" : "text-gray-700"} />
              </button>

              <div className="flex">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-8 h-8 flex items-center justify-center ml-1 ${
                        pageNum === currentPage ? "bg-gray-900 text-white rounded-md" : ""
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                className="p-1 border rounded ml-2"
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} className={currentPage === totalPages ? "text-gray-300" : "text-gray-700"} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RejectedCandidates;
