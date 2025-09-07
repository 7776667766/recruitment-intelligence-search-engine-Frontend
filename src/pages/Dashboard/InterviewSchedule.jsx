import React, { useEffect, useState } from "react";
import useInterviewStore from "../../store/useInterviewStore";
import Avatar from "../../assets/icons/User-profile-Icon.png";
import { groupBy } from "lodash";

function InterviewSchedule() {
  const { interviews, getAllInterviews } = useInterviewStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDate, setFilterDate] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    getAllInterviews();
  }, []);

  const filteredInterviews = interviews.filter((item) => {
    const name = item.candidate?.personalInfo?.fullName?.toLowerCase() || "";
    const title = item.candidate?.jobTitle?.toLowerCase() || "";
    const company = item.candidate?.companyName?.toLowerCase() || "";
    const matchesSearch = [name, title, company].some((field) => field.includes(searchQuery.toLowerCase()));

    const interviewDate = new Date(item.interview?.interviewDateTime);
    const today = new Date();
    const interviewDateStr = interviewDate.toDateString();

    if (filterDate === "today") {
      return matchesSearch && interviewDateStr === today.toDateString();
    }

    if (filterDate === "week") {
      const weekFromNow = new Date();
      weekFromNow.setDate(today.getDate() + 7);
      return matchesSearch && interviewDate >= today && interviewDate <= weekFromNow;
    }

    return matchesSearch;
  });

  const groupedByDate = Object.entries(
    groupBy(filteredInterviews, (item) => new Date(item.interview.interviewDateTime).toDateString()),
  ).map(([date, items]) => ({
    date,
    candidates: items.map((item) => {
      const startDate = new Date(item.interview.interviewDateTime);
      const endDate = new Date(startDate.getTime() + item.interview.interviewDuration * 60000);

      return {
        id: item.interview._id,
        name: item.candidate?.personalInfo?.fullName || "Unknown",
        position: item.candidate?.jobTitle || "Unknown Role",
        company: item.candidate?.companyName || "Unknown Company",
        time: `${startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${endDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
        avatar: Avatar,
        status: item.interview.status || "pending",
      };
    }),
  }));

  const paginatedData = groupedByDate.slice(((currentPage - 1) * itemsPerPage) / 5, (currentPage * itemsPerPage) / 5);

  const handlePagination = (direction) => {
    if (direction === "prev" && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    } else if (direction === "next" && (currentPage * itemsPerPage) / 5 < groupedByDate.length) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="p-2 sm:p-4 bg-gray-50 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
        <h1 className="text-xl sm:text-2xl font-bold">Scheduled Interviews</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search..."
            className="border p-2 rounded w-full sm:w-auto"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="border p-2 rounded w-full sm:w-auto"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
          </select>
        </div>
      </div>

      {paginatedData.length > 0 ? (
        paginatedData.map((group) => (
          <div key={group.date} className="mb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">{group.date}</h2>
            {group.candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="bg-white rounded shadow p-3 sm:p-4 mb-2 flex flex-col sm:flex-row justify-between sm:items-center"
              >
                <div className="mb-2 sm:mb-0">
                  <h3 className="font-bold">{candidate.name}</h3>
                  <p className="text-sm text-gray-600">{candidate.position}</p>
                  <p className="text-xs text-gray-400">{candidate.company}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-sm font-medium">{candidate.time}</span>
                </div>
              </div>
            ))}
          </div>
        ))
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">No interviews found</p>
        </div>
      )}

      {/* Pagination controls */}
      {groupedByDate.length > 0 && (
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => handlePagination("prev")}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${currentPage === 1 ? "bg-gray-200 text-gray-500" : "bg-blue-500 text-white"}`}
          >
            Previous
          </button>
          <span>Page {currentPage}</span>
          <button
            onClick={() => handlePagination("next")}
            disabled={(currentPage * itemsPerPage) / 5 >= groupedByDate.length}
            className={`px-3 py-1 rounded ${(currentPage * itemsPerPage) / 5 >= groupedByDate.length ? "bg-gray-200 text-gray-500" : "bg-blue-500 text-white"}`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default InterviewSchedule;
