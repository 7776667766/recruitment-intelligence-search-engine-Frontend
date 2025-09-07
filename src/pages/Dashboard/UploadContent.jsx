import React, { useEffect, useState, useMemo } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { MdOutlineFileDownload } from "react-icons/md";
import { FiSearch, FiChevronLeft, FiChevronRight, FiArrowLeft, FiHome } from "react-icons/fi";
import { toast } from "react-hot-toast";
import Avatar from "../../common/Rectangle 58.png";
import { useNavigate, useLocation } from "react-router-dom";
import useCandidateStore from "../../store/useCandidateStore";

function getBadgeClass(recommendation) {
  switch (recommendation) {
    case "Recommended":
      return "bg-green-100 text-green-600";
    case "Not Recommended":
      return "bg-red-100 text-red-600";
    case "Average":
      return "bg-orange-100 text-orange-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

// Function to capitalize candidate names
function formatCandidateName(name) {
  if (!name) return "N/A";
  return name.toUpperCase();
}

function UploadCandidate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchAllCandidates, candidates, loading, deleteCandidate } = useCandidateStore();
  const [deleting, setDeleting] = useState(null);

  // Search and pagination state
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterRecommendation, setFilterRecommendation] = useState("All");

  useEffect(() => {
    fetchAllCandidates();
  }, [fetchAllCandidates]);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterRecommendation]);

  const handleDeleteCandidate = async (candidateId) => {
    try {
      setDeleting(candidateId);
      await deleteCandidate(candidateId);
      await fetchAllCandidates();
    } catch (error) {
      toast.error("Failed to delete candidate");
      console.error("Delete candidate error:", error);
    } finally {
      setDeleting(null);
    }
  };

  // Filter and search candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const matchesSearch =
        candidate.personalInfo?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.matchRate?.experience?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter =
        filterRecommendation === "All" || candidate.matchRate?.recommendation === filterRecommendation;

      return matchesSearch && matchesFilter;
    });
  }, [candidates, searchTerm, filterRecommendation]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCandidates = filteredCandidates.slice(startIndex, endIndex);

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }

    return pages;
  };

  // Fixed breadcrumb function - no longer async
  const getBreadcrumb = () => {
    const pathSegments = location.pathname.split("/").filter((segment) => segment);
    const breadcrumbs = [{ label: "Home", path: "/", icon: FiHome }];

    // Add current page
    breadcrumbs.push({
      label: "Evaluated Candidates",
      path: location.pathname,
      current: true,
    });

    return breadcrumbs;
  };

  // Back navigation handler
  const handleBackNavigation = () => {
    // Check if there's a previous page in history
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      // Fallback to a default route (adjust as needed for your app)
      navigate("/dashboard"); // or wherever you want to go as default
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen p-4">
      <div className="bg-white p-4 rounded shadow-sm">
        <h1 className="text-2xl font-bold mb-2">Evaluated Candidates</h1>

        <div className="mb-6">
          {/* Back Button */}
          <button
            onClick={handleBackNavigation}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors group"
          >
            <FiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-sm mb-4">
            {getBreadcrumb().map((crumb, index) => (
              <React.Fragment key={crumb.path}>
                {index > 0 && <FiChevronRight className="w-4 h-4 text-gray-400" />}
                {crumb.current ? (
                  <span className="text-gray-800 font-medium flex items-center gap-1">
                    {crumb.icon && <crumb.icon className="w-4 h-4" />}
                    {crumb.label}
                  </span>
                ) : (
                  <button
                    onClick={() => navigate(crumb.path)}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                  >
                    {crumb.icon && <crumb.icon className="w-4 h-4" />}
                    {crumb.label}
                  </button>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Search and Filter Section */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Search Input */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search candidates by name or experience..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Dropdown */}
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filterRecommendation}
            onChange={(e) => setFilterRecommendation(e.target.value)}
          >
            <option value="All">All Recommendations</option>
            <option value="Recommended">Recommended</option>
            <option value="Not Recommended">Not Recommended</option>
          </select>

          {/* Items per page */}
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>

        {/* Results Summary */}
        {!loading && (
          <div className="mb-4 text-sm text-gray-600">
            Showing {Math.min(startIndex + 1, filteredCandidates.length)} to{" "}
            {Math.min(endIndex, filteredCandidates.length)} of {filteredCandidates.length} candidates
            {filteredCandidates.length !== candidates.length && ` (filtered from ${candidates.length} total)`}
          </div>
        )}

        {loading && <p className="text-center text-gray-500">Loading candidates...</p>}

        {!loading && filteredCandidates.length === 0 && searchTerm && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-2">No candidates found matching "{searchTerm}"</p>
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterRecommendation("All");
              }}
              className="text-blue-500 hover:text-blue-700 underline"
            >
              Clear search
            </button>
          </div>
        )}

        {!loading && candidates.length === 0 && (
          <p className="text-center text-gray-500">No evaluated candidates found.</p>
        )}

        {/* Candidates List */}
        {!loading &&
          currentCandidates.map((item) => (
            <div
              key={item._id}
              className="flex items-center gap-y-4 flex-wrap rounded justify-between p-3 bg-gray-50 my-2 relative"
            >
              {/* Disable interaction during deletion */}
              {deleting === item._id && (
                <div className="absolute inset-0 bg-white bg-opacity-50 z-10 flex items-center justify-center">
                  <p className="text-gray-600">Deleting...</p>
                </div>
              )}

              {/* LEFT: Candidate Info */}
              <div className="flex items-center flex-wrap gap-4">
                {item.profilePicture ? (
                  <img src={item.profilePicture} alt="user" className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 font-bold">
                    {(item.personalInfo?.fullName?.charAt(0) || "N").toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-base font-medium my-1">{formatCandidateName(item.personalInfo?.fullName)}</h2>
                  <p className="text-xs font-normal text-gray-500">{item.matchRate?.experience || "N/A"}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded text-sm font-medium ${getBadgeClass(item.matchRate?.recommendation)}`}
                >
                  {item.matchRate?.recommendation || "Not Evaluated"}
                </span>
              </div>

              {/* RIGHT: Actions */}
              <div className="flex items-center gap-5">
                <button
                  className="w-[100px] h-[33px] text-[12px] font-medium border-2 rounded-lg text-black cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => navigate(`/analysis/${item._id}?mode=all`)}
                  disabled={deleting === item._id}
                >
                  View Analysis
                </button>

                <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                  <MdOutlineFileDownload className="w-[27px] h-[27px] text-gray-400 hover:text-blue-500 transition-colors" />
                </a>

                <RiDeleteBin6Line
                  className={`w-[27px] h-[27px] cursor-pointer transition-colors ${
                    deleting === item._id ? "text-gray-300" : "text-gray-400 hover:text-red-500"
                  }`}
                  onClick={() => handleDeleteCandidate(item._id)}
                  disabled={deleting === item._id}
                />
              </div>
            </div>
          ))}

        {/* Pagination */}
        {!loading && filteredCandidates.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>

            <div className="flex items-center gap-2">
              {/* Previous Button */}
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  currentPage === 1
                    ? "border-gray-300 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FiChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => (
                  <React.Fragment key={index}>
                    {page === "..." ? (
                      <span className="px-3 py-2 text-gray-500">...</span>
                    ) : (
                      <button
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === page ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {page}
                      </button>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  currentPage === totalPages
                    ? "border-gray-300 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                Next
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadCandidate;
