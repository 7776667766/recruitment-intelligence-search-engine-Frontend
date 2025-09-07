// Updated Candidates.jsx with enhanced navigation
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, Star, Flag, AlertTriangle, Home, ArrowLeft } from "lucide-react";
import Loader from "../../components/Loader";
import { IoArrowBack } from "react-icons/io5";
import { Document, Packer, Paragraph, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";

function Candidates() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [isDownloading, setIsDownloading] = useState(false);
  const [allCandidates, setAllCandidates] = useState([]);
  const [filteredCandidates, setFilteredCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState("");
  const [showDuplicatesOnly, setShowDuplicatesOnly] = useState(false);

  // Navigation Functions
  const getBreadcrumb = () => {
    const pathSegments = location.pathname.split("/").filter((segment) => segment);
    const breadcrumbs = [{ label: "Dashboard", path: "/", icon: Home }];

    // Add project context if available
    if (id) {
      breadcrumbs.push({
        label: "All Resumes",
        path: `/upload`,
      });
    }

    // Add current page
    breadcrumbs.push({
      label: "Evaluated Candidates",
      path: location.pathname,
      current: true,
    });

    return breadcrumbs;
  };

  const handleBackNavigation = () => {
    // Priority navigation logic
    if (id) {
      // If we have a project ID, go back to project details
      navigate(`/projects`);
    } else if (window.history.length > 1) {
      // Otherwise go back in history
      navigate(-1);
    } else {
      // Fallback to dashboard
      navigate("/dashboard");
    }
  };

  const handleNavigateToAnalysis = (candidateId) => {
    const mode = id ? "project" : "all";
    navigate(`/analysis/${candidateId}?mode=${mode}${id ? `&projectId=${id}` : ""}`);
  };

  const handleNavigateToProfile = (candidateId) => {
    navigate(`/candidate/${candidateId}${id ? `?projectId=${id}` : ""}`);
  };

  // Existing functions remain the same...
  useEffect(() => {
    const fetchCandidates = async () => {
      setLoading(true);
      try {
        const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/project/evaluted-candidates`, {
          projectId: id,
          page: 1,
          limit: 1000,
        });
        const candidates = res.data?.candidates || [];

        const processedCandidates = identifyDuplicates(candidates);
        setAllCandidates(processedCandidates);
      } catch (err) {
        console.error("Failed to fetch candidates", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, [id]);

  // ... (keeping all existing functions like downloadAsDocx, identifyDuplicates, etc.)

  const downloadAsDocx = async (candidate) => {
    if (!candidate) {
      alert("No candidate data available for export.");
      return;
    }

    setIsDownloading(true);

    try {
      const personalInfo = candidate.personalInfo || {};
      const transcript = (candidate.transcripts && candidate.transcripts[0]) || {};
      const evaluationData = transcript.evaluationData || {};
      const answersAnalysis = evaluationData.answers_analysis || [];

      const doc = new Document({
        styles: {
          paragraphStyles: [
            {
              id: "heading1",
              name: "Custom Heading 1",
              basedOn: "Normal",
              next: "Normal",
              quickFormat: true,
              run: { size: 36, bold: true, color: "000000" },
              paragraph: { spacing: { after: 300 }, alignment: AlignmentType.CENTER },
            },
            {
              id: "heading2",
              name: "Custom Heading 2",
              basedOn: "Normal",
              next: "Normal",
              quickFormat: true,
              run: { size: 28, bold: true, color: "000000" },
              paragraph: { spacing: { before: 200, after: 150 } },
            },
            {
              id: "heading3",
              name: "Custom Heading 3",
              basedOn: "Normal",
              next: "Normal",
              quickFormat: true,
              run: { size: 24, bold: true, color: "000000" },
              paragraph: { spacing: { after: 100 } },
            },
          ],
        },
        sections: [
          {
            properties: {
              page: {
                margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 },
              },
            },
            children: [
              new Paragraph({ text: personalInfo.fullName || "Candidate Name", style: "heading1" }),
              new Paragraph({ text: "Contact Information", style: "heading2" }),
              new Paragraph({ text: `Email: ${personalInfo.email || "N/A"}` }),
              new Paragraph({ text: `Phone: ${personalInfo.Phone_number || "N/A"}` }),
              new Paragraph({ text: `Location: ${personalInfo.address || "N/A"}`, spacing: { after: 200 } }),
              new Paragraph({ text: "Professional Summary", style: "heading2" }),
              new Paragraph({ text: evaluationData.summary || "No summary provided.", spacing: { after: 200 } }),
              new Paragraph({ text: "Key Strengths", style: "heading2" }),
              ...[...(candidate.strengths || []), ...(evaluationData.strengths || [])].map(
                (s) => new Paragraph({ text: s, bullet: { level: 0 }, spacing: { after: 50 } }),
              ),
              new Paragraph({ text: "Professional Experience", style: "heading2" }),
              ...(candidate.professionalExperience || []).flatMap((exp) => [
                new Paragraph({ text: `${exp.title || "Position"} - ${exp.company || "Company"}`, style: "heading3" }),
                new Paragraph({
                  text: `${exp.start_date || ""} – ${exp.end_date || "Present"}`,
                  spacing: { after: 100 },
                }),
                ...(exp.responsibilities || []).map(
                  (r) => new Paragraph({ text: r, bullet: { level: 0 }, spacing: { after: 50 } }),
                ),
                new Paragraph({ text: "", spacing: { after: 100 } }),
              ]),
              new Paragraph({ text: "Education / Certifications", style: "heading2" }),
              ...(candidate.education || []).flatMap((edu) => [
                new Paragraph({ text: edu.institution || "Institution", run: { bold: true } }),
                new Paragraph({ text: `${edu.degree || "Degree"}${edu.major ? ` in ${edu.major}` : ""}` }),
                new Paragraph({ text: `${edu.start_year || ""} - ${edu.end_year || ""}`, spacing: { after: 200 } }),
              ]),
              ...(answersAnalysis.length > 0
                ? [
                    new Paragraph({ text: "Interview Questions and Answers", style: "heading2" }),
                    ...answersAnalysis.flatMap((item) => {
                      const blocks = [
                        new Paragraph({ text: `Question: ${item.question || "N/A"}`, style: "heading3" }),
                        new Paragraph({ text: `Answer: ${item.answer || "N/A"}`, spacing: { after: 100 } }),
                      ];

                      if (item.strengths?.length > 0) {
                        blocks.push(new Paragraph({ text: "Strengths Identified:", run: { bold: true } }));
                        blocks.push(
                          ...item.strengths.map(
                            (s) => new Paragraph({ text: s, bullet: { level: 0 }, spacing: { after: 50 } }),
                          ),
                        );
                      }

                      if (item.weaknesses?.length > 0) {
                        blocks.push(new Paragraph({ text: "Weaknesses Identified:", run: { bold: true } }));
                        blocks.push(
                          ...item.weaknesses.map(
                            (w) => new Paragraph({ text: w, bullet: { level: 0 }, spacing: { after: 50 } }),
                          ),
                        );
                      }

                      if (item.ai_suggested_follow_up) {
                        blocks.push(
                          new Paragraph({
                            text: `Suggested Follow-up: ${item.ai_suggested_follow_up}`,
                            run: { italics: true },
                            spacing: { after: 150 },
                          }),
                        );
                      }

                      blocks.push(new Paragraph({ text: "", spacing: { after: 100 } }));
                      return blocks;
                    }),
                  ]
                : [
                    new Paragraph({ text: "Interview Questions and Answers", style: "heading2" }),
                    new Paragraph({
                      text: "No interview transcript available or answers analysis not completed.",
                      spacing: { after: 200 },
                    }),
                  ]),
              ...(candidate.latestNotes
                ? [
                    new Paragraph({ text: "Latest Notes", style: "heading2" }),
                    new Paragraph({ text: candidate.latestNotes, spacing: { after: 200 } }),
                  ]
                : []),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${personalInfo.fullName || "Candidate"}_Profile_Report.docx`);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Failed to generate Word document. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const identifyDuplicates = (candidates) => {
    const nameMap = new Map();
    const emptyNameCandidates = [];

    candidates.forEach((candidate) => {
      const fullName = candidate.personalInfo?.fullName;

      if (!fullName || fullName === "Unknown" || fullName === "NA") {
        emptyNameCandidates.push(candidate);
      } else {
        const normalizedName = fullName.toLowerCase().trim();
        if (nameMap.has(normalizedName)) {
          nameMap.get(normalizedName).push(candidate);
        } else {
          nameMap.set(normalizedName, [candidate]);
        }
      }
    });

    return candidates.map((candidate) => {
      const fullName = candidate.personalInfo?.fullName;
      let isDuplicate = false;
      let duplicateReason = "";

      if (fullName && fullName !== "Unknown" && fullName !== "NA") {
        const normalizedName = fullName.toLowerCase().trim();
        if (nameMap.has(normalizedName) && nameMap.get(normalizedName).length > 1) {
          isDuplicate = true;
          duplicateReason = "Name";
        }
      }

      if (!fullName || fullName === "Unknown" || fullName === "NA") {
        if (emptyNameCandidates.length > 1) {
          isDuplicate = true;
          duplicateReason = "Missing name";
        }
      }

      return {
        ...candidate,
        isDuplicate,
        duplicateReason,
      };
    });
  };

  const toggleDuplicateFlag = (candidateId) => {
    setAllCandidates((prev) =>
      prev.map((candidate) => {
        if (candidate._id === candidateId) {
          return {
            ...candidate,
            isDuplicate: !candidate.isDuplicate,
            duplicateReason: candidate.isDuplicate ? "" : "Manually flagged",
          };
        }
        return candidate;
      }),
    );
  };

  useEffect(() => {
    const term = searchTerm.trim().toLowerCase();
    let filtered = allCandidates.filter((candidate) => candidate?.personalInfo?.fullName?.toLowerCase().includes(term));

    if (showDuplicatesOnly) {
      filtered = filtered.filter((candidate) => candidate.isDuplicate);
    }

    setFilteredCandidates(filtered);
    setCurrentPage(1);
  }, [searchTerm, allCandidates, showDuplicatesOnly]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getCandidateScore = (candidate) => {
    if (candidate.aiFitScore?.score) {
      return ((candidate.aiFitScore.score / candidate.aiFitScore.total) * 5).toFixed(2);
    } else if (candidate.matchRate?.matchPercentage) {
      return ((candidate.matchRate.matchPercentage / 100) * 5).toFixed(2);
    }
    return "0.00";
  };

  const getBadgeColor = (stage = "") => {
    const normalized = stage.trim().toLowerCase();
    switch (normalized) {
      case "in review":
        return "bg-yellow-100 text-yellow-600";
      case "shortlisted":
        return "bg-blue-100 text-blue-600";
      case "declined":
        return "bg-red-100 text-red-600";
      case "hired":
        return "bg-green-100 text-green-600";
      case "interview":
        return "bg-indigo-100 text-indigo-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const paginatedCandidates = filteredCandidates.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleOpenNotes = (note) => {
    setSelectedNote(note);
    setShowNoteModal(true);
  };

  const handleCloseModal = () => {
    setShowNoteModal(false);
    setSelectedNote("");
  };

  const headerText =
    filteredCandidates.length > 0 && filteredCandidates[0].isEvaluated ? "AI Fit Score" : "Recommendation";

  return (
    <div className="bg-gray-50 p-4 sm:p-6 min-h-screen">
      <div className="w-full">
        {/* Navigation Header */}
        <div className="mb-6">
          {/* Back Button */}
          <button
            onClick={handleBackNavigation}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-sm mb-4">
            {getBreadcrumb().map((crumb, index) => (
              <React.Fragment key={crumb.path}>
                {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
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

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Evaluated Candidates</h1>
            <p className="text-sm text-gray-500">
              Total Applicants: {filteredCandidates.length}
              {allCandidates.filter((c) => c.isDuplicate).length > 0 && (
                <span className="ml-2 text-orange-500">
                  ({allCandidates.filter((c) => c.isDuplicate).length} profile duplicates)
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search Applicants"
                className="pl-10 pr-4 py-2 border rounded-md w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
            <div className="flex items-center">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="form-checkbox h-4 w-4 text-blue-600"
                  checked={showDuplicatesOnly}
                  onChange={() => setShowDuplicatesOnly(!showDuplicatesOnly)}
                />
                <span className="ml-2 text-sm text-gray-700">Show duplicates only</span>
              </label>
            </div>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : paginatedCandidates.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No evaluated candidates found.</div>
        ) : (
          <div className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="p-4 text-left text-sm font-medium text-gray-600">Full Name</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600">Score</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600">Hiring Stage</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600 hidden sm:table-cell">
                      {headerText}
                    </th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600 hidden sm:table-cell">Notes</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600 hidden md:table-cell">
                      Evaluation Date
                    </th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600 hidden md:table-cell">Profile</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600 hidden md:table-cell">
                      Post Interview
                    </th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600">Action</th>
                    <th className="p-4 text-left text-sm font-medium text-gray-600">Duplicate</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedCandidates.map((candidate, index) => (
                    <tr
                      key={candidate._id}
                      className={candidate.isDuplicate ? "bg-orange-50" : index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="p-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {candidate.isDuplicate && <AlertTriangle size={16} className="text-orange-500 mr-2" />}
                          <div className="text-blue-600 hover:text-blue-800 transition-colors">
                            {candidate.personalInfo?.fullName || "Unknown"}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Star size={16} className="text-yellow-400 mr-1 fill-yellow-400" />
                          <span>{getCandidateScore(candidate)}</span>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span
                          className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${getBadgeColor(candidate.status)}`}
                        >
                          {candidate.status}
                        </span>
                      </td>

                      <td className="p-4">
                        {candidate.isEvaluated ? (
                          <span>{candidate.aiFitScore?.score}</span>
                        ) : (
                          <span> {candidate.recommendation}</span>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                        <button
                          onClick={() => handleOpenNotes(candidate.latestNotes || "No notes")}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                          View Note
                        </button>
                      </td>
                      <td className="p-4 text-gray-500 hidden md:table-cell whitespace-nowrap">
                        {formatDate(candidate.createdAt)}
                      </td>

                      {/* Profile column (evaluation-related) */}
                      <td className="p-4 hidden md:table-cell">
                        {candidate.isEvaluated ? (
                          <button
                            onClick={() => downloadAsDocx(candidate)}
                            disabled={isDownloading}
                            className="flex items-center gap-2 bg-black hover:bg-blue-700 text-white px-5 py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            {isDownloading ? (
                              <>
                                <svg
                                  className="animate-spin h-5 w-5 text-white"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                Exporting...
                              </>
                            ) : (
                              <>Export as Word Doc</>
                            )}
                          </button>
                        ) : (
                          <span className="text-gray-500 italic">Not Evaluated</span>
                        )}
                      </td>

                      {/* Post Interview column (transcript/upload actions) */}
                      <td className="p-4 hidden md:table-cell">
                        {["Interview"].includes(candidate.status) && candidate.interview ? (
                          <div className="flex gap-3 text-sm">
                            <a
                              href={`/evaluateTranscript/${candidate.interview._id}`}
                              className="bg-[#F2BD23] hover:bg-[#fdbe01] text-white px-4 py-2 rounded transition-colors"
                            >
                              Upload Transcript
                            </a>
                            <a
                              href={`/view-profile/${candidate.interview._id}`}
                              className="bg-white hover:bg-[#E0E7FF] text-black border-2 px-4 py-2 rounded transition-colors"
                            >
                              View
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-500 italic">No Interview</span>
                        )}
                      </td>

                      <td className="p-4">
                        <button
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                          onClick={() => handleNavigateToAnalysis(candidate._id)}
                        >
                          View Analysis
                        </button>
                      </td>
                      <td className="p-4">
                        <button
                          className={`p-1 rounded ${candidate.isDuplicate ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"}`}
                          onClick={() => toggleDuplicateFlag(candidate._id)}
                          title={
                            candidate.isDuplicate
                              ? `Marked as duplicate: ${candidate.duplicateReason}`
                              : "Mark as duplicate"
                          }
                        >
                          <Flag size={16} className={candidate.isDuplicate ? "fill-orange-600" : ""} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-3 sm:px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between border-t gap-3">
              <div className="flex items-center">
                <span className="mr-2 text-xs sm:text-sm text-gray-600">View</span>
                <select
                  className="appearance-none border rounded pl-2 pr-6 py-1 text-xs sm:text-sm"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <span className="ml-2 sm:ml-4 text-xs sm:text-sm text-gray-600">Applicants per page</span>
              </div>

              <div className="flex items-center self-center sm:self-auto">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  className="p-1 border rounded mr-2"
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={16} className={currentPage === 1 ? "text-gray-300" : "text-gray-700"} />
                </button>
                <span className="text-xs sm:text-sm text-gray-600">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  className="p-1 border rounded ml-2"
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronRight
                    size={16}
                    className={currentPage === totalPages || totalPages === 0 ? "text-gray-300" : "text-gray-700"}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notes Modal */}
        {showNoteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md shadow-lg">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold">Notes</h3>
                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                  ×
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedNote}</p>
              </div>
              <div className="mt-4 text-right">
                <button onClick={handleCloseModal} className="px-4 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Candidates;
