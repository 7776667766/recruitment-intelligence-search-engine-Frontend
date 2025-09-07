import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import useCandidateStore from "../../store/useCandidateStore";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useRef } from "react";
import useUserStore from "../../store/useAuthStore";
import { ChevronLeft, ChevronRight } from "lucide-react";
import queryString from "query-string"; // optional helper
import { IoArrowBack } from "react-icons/io5";
import FeatureUsageProgress from "../../common/FeatureUsageProgress";

function AnalysisReport({ mode = "create" }) {
  const [isLoading, setIsLoading] = useState(false);
  const { subscription, fetchSubscription, getFeatureUsage, getFeatureRemaining } = useUserStore();
  const [activeTab, setActiveTab] = useState("analysis");
  const [currentStep, setCurrentStep] = useState(0);
  const [notes, setNotes] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const textareaRef = useRef(null);
  const [currentCandidateIndex, setCurrentCandidateIndex] = useState(-1);
  const [projectCandidates, setProjectCandidates] = useState([]);
  const [showFullscreenResume, setShowFullscreenResume] = useState(false);
  const query = Object.fromEntries(new URLSearchParams(location.search));
  const [historyStack, setHistoryStack] = useState([]);
  const contextMode = query.mode || "project";

  const {
    fetchCandidateById,
    selectedCandidate,
    loading,
    fetchQuestions,
    questionCount,
    fetchQuestionsCount,
    fetchAllCandidates,
    candidates,
  } = useCandidateStore();

  const featureKey = "screening_question";
  const { used, limit } = getFeatureUsage(featureKey);
  const remaining = getFeatureRemaining(featureKey);

  const usagePercent = limit > 0 ? (used / limit) * 100 : 0;

  useEffect(() => {
    if (id) {
      fetchCandidateById(id);
      setHistoryStack((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  }, [id, fetchCandidateById]);

  useEffect(() => {
    if (contextMode === "all") {
      fetchAllCandidates();
    }
  }, [contextMode, fetchAllCandidates]);

  useEffect(() => {
    if (contextMode === "all" && candidates.length > 0 && id) {
      const index = candidates.findIndex((c) => c._id === id);
      setProjectCandidates(candidates);
      setCurrentCandidateIndex(index);
    }
  }, [candidates, contextMode, id]);

  useEffect(() => {
    const fetchProjectCandidates = async () => {
      try {
        const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/project/evaluted-candidates`, {
          projectId: selectedCandidate.projectId,
          page: 1,
          limit: 1000,
        });
        const data = res.data?.candidates || [];
        setProjectCandidates(data);
        const index = data.findIndex((c) => c._id === id);
        setCurrentCandidateIndex(index);
      } catch (err) {
        console.error("Failed to fetch project candidates", err);
      }
    };

    if (contextMode === "project" && selectedCandidate?.projectId) {
      fetchProjectCandidates();
    }
  }, [selectedCandidate, id, contextMode]);

  useEffect(() => {
    if (projectCandidates.length && id) {
      const index = projectCandidates.findIndex((c) => c._id === id);
      setCurrentCandidateIndex(index);
    }
  }, [projectCandidates, id]);

  const navigateToPrevious = () => {
    if (currentCandidateIndex > 0) {
      const prevId = projectCandidates[currentCandidateIndex - 1]?._id;
      if (prevId) navigate(`/analysis/${prevId}?mode=${contextMode}`);
    }
  };

  const navigateToNext = () => {
    if (currentCandidateIndex < projectCandidates.length - 1) {
      const nextId = projectCandidates[currentCandidateIndex + 1]?._id;
      if (nextId) navigate(`/analysis/${nextId}?mode=${contextMode}`);
    }
  };
  const steps = ["In-Review", "Shortlisted", "Interview", "Hired", "Declined"];

  const score = selectedCandidate?.aiFitScore?.score;
  const experience = selectedCandidate?.matchRate?.experience;
  const matchPercentage = selectedCandidate?.aiFitScore?.score;
  const recommendation = selectedCandidate?.matchRate?.recommendation;
  const strengthsPercent = selectedCandidate?.performanceMetrics?.strengths?.value;
  const weaknessPercent = selectedCandidate?.performanceMetrics?.weakness?.value;
  const gapPercent = selectedCandidate?.performanceMetrics?.gap?.value;
  const jobDescription = selectedCandidate?.jobDescription;
  const softSkills = selectedCandidate?.softSkills;
  const hardSkills = selectedCandidate?.hardSkills;
  const strengths = selectedCandidate?.strengths;
  const gaps = selectedCandidate?.gaps;
  const info = selectedCandidate?.personalInfo;
  const pdf = selectedCandidate?.pdfUrl;
  const projectId = selectedCandidate?.projectId;

  const handleGenerate = () => {
    const data = {
      unique_ID: id,
      gap_analysis: gaps?.[0] || "",
      job_description: jobDescription,
    };

    fetchQuestions(data, navigate);
  };

  const handleStatusUpdate = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/interview/interviews-status`, {
        status: steps[currentStep],
        candidateId: id,
        notes: notes,
      });

      if (response.data.status === "success") {
        toast.success(response.data.message || "Resume Status Updated Successfully");

        if (currentStep === 2) {
          navigate(`/schedule-interview/${id}`);
        } else {
          navigate(`/evaluate-candidates/${projectId}`);
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status.");
    } finally {
      setIsLoading(false);
    }
  };

  const openFullscreenResume = () => {
    setShowFullscreenResume(true);
  };

  const closeFullscreenResume = () => {
    setShowFullscreenResume(false);
  };

  const FullscreenResume = () => {
    if (!showFullscreenResume) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col">
        <div className="flex justify-between items-center px-6 py-4 bg-gray-900 text-white">
          <h3 className="text-lg font-medium">Resume: {info?.fullName || "Candidate"}</h3>
          <button onClick={closeFullscreenResume} className="text-white hover:text-gray-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <iframe src={pdf} width="100%" height="100%" title="Resume PDF" className="border-none" />
        </div>
      </div>
    );
  };

  return (
    <div>
      <FullscreenResume />
      <div className="max-w-6xl mx-auto mt-4 px-4">
        <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-gray-700 hover:text-black">
          <IoArrowBack className="text-xl sm:text-2xl mr-1" />
          <span className="text-sm sm:text-base">Back</span>
        </button>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4 max-w-6xl mx-auto mt-4 px-4">
        <button
          onClick={navigateToPrevious}
          disabled={currentCandidateIndex <= 0}
          className={`min-w-[140px] flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium ${
            currentCandidateIndex <= 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          <ChevronLeft size={16} className="mr-1" />
          Previous Candidate
        </button>

        <div className="text-sm text-gray-500 flex-1 text-center sm:text-left">
          {currentCandidateIndex >= 0 && projectCandidates.length > 0
            ? `Candidate ${currentCandidateIndex + 1} of ${projectCandidates.length}`
            : "Loading..."}
        </div>

        <button
          onClick={navigateToNext}
          disabled={currentCandidateIndex >= projectCandidates.length - 1 || currentCandidateIndex < 0}
          className={`min-w-[140px] flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium ${
            currentCandidateIndex >= projectCandidates.length - 1 || currentCandidateIndex < 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Next Candidate
          <ChevronRight size={16} className="ml-1" />
        </button>
      </div>

      {mode === "create" && limit > 0 && (
        <div className="mb-6 mx-14 mt-4">
          <FeatureUsageProgress
            featureName="Screening Questions Limit"
            used={used}
            limit={limit}
            subscription={subscription}
          />
        </div>
      )}
      {remaining === 0 && (
        <div className="mt-4 text-center">
          <a
            href="/subscription"
            className="inline-block px-5 py-2 bg-yellow text-white rounded-md hover:bg-yellow-600"
          >
            Upgrade Plan
          </a>
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-4 max-w-6xl mx-auto p-4">
        <div className="w-full lg:w-1/4 border border-gray-300 rounded-lg p-4 md:p-6 bg-white shadow-sm">
          <h2 className="text-[20px] md:text-2xl font-bold mb-4 md:mb-6">Overall AI Score</h2>
          <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto">
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <div className="text-[9px] md:text-[12px] text-gray-600">Evaluated Score</div>
              <div className="text-2xl md:text-3xl font-bold">{matchPercentage}%</div>
            </div>
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#e6f7f0" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#1eba68"
                strokeWidth="10"
                strokeDasharray="283"
                strokeDashoffset={283 - (matchPercentage / 100) * 283}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
          </div>
          <div className="mt-4">
            <div className="text-center text-gray-600 mb-2 text-xl font-bold">{recommendation}</div>
          </div>

          <div className="border-b border-gray-200 mb-4"></div>

          <div className="mb-4">
            <div className="mb-6">
              <div className="text-left text-sm text-gray-700">
                <h4 className="text-[16px] md:text-xl font-bold">Total Experience:</h4>
                {experience && <span className="text block">{experience}</span>}
              </div>
            </div>
            <div className="border-b border-gray-200 mb-4"></div>
          </div>
          <div className="mb-6">
            <div className="mb-4">
              <div className="text-sm mb-1">Strengths</div>
              <div className="flex gap-1 h-2 mb-1">
                <div className="bg-green-500" style={{ width: `${strengthsPercent}%` }}></div>
                <div className="bg-gray-200 flex-1"></div>
              </div>
            </div>
            <div className="mb-4">
              <div className="text-sm mb-1">Weakness</div>
              <div className="flex gap-1 h-2 mb-1">
                <div className="bg-red-500" style={{ width: `${weaknessPercent}%` }}></div>
                <div className="bg-gray-200 flex-1"></div>
              </div>
            </div>
            <div className="mb-4">
              <div className="text-sm mb-1">Gap</div>
              <div className="flex gap-1 h-2 mb-1">
                <div className="bg-yellow" style={{ width: `${gapPercent}%` }}></div>
                <div className="bg-gray-200 flex-1"></div>
              </div>
            </div>
          </div>
          <div className="mb-6">
            <h3 className="text-base md:text-lg font-semibold mb-3">Soft Skills</h3>
            <div className="flex flex-wrap gap-2">
              {softSkills?.map((skill, i) => (
                <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <button
            className="bg-[#1C1C1C] text-white w-full px-4 py-2 rounded text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Screening Questions"}
          </button>
        </div>
        <div className="w-full lg:w-3/4 border border-gray-300 rounded-lg bg-white shadow-sm">
          <div className="flex overflow-x-auto border-b border-gray-200">
            <button
              className={`px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap ${
                activeTab === "analysis" ? "border-b-2 border-[#F59E0B] text-gray-800" : "text-gray-500"
              }`}
              onClick={() => setActiveTab("analysis")}
            >
              Applicant Analysis
            </button>
            <button
              className={`px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap ${
                activeTab === "resume" ? "border-b-2 border-[#F59E0B] text-gray-800" : "text-gray-500"
              }`}
              onClick={() => setActiveTab("resume")}
            >
              Resume
            </button>
            <button
              className={`px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap ${
                activeTab === "hiring" ? "border-b-2 border-[#F59E0B] text-gray-800" : "text-gray-500"
              }`}
              onClick={() => setActiveTab("hiring")}
            >
              Hiring Stage
            </button>
          </div>
          {activeTab === "analysis" && (
            <div className="p-4 md:p-6">
              <div className="mb-6 md:mb-8">
                <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">Personal Info</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                  <div>
                    <div className="text-xs md:text-sm text-gray-500 mb-1">Full Name</div>
                    <div>{info?.fullName}</div>
                  </div>

                  <div>
                    <div className="text-xs md:text-sm text-gray-500 mb-1">Email</div>
                    <div>
                      <span className="text-gray-500">{info?.email}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs md:text-sm text-gray-500 mb-1">Phone</div>
                    <div>{info?.Phone_number}</div>
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <div className="text-xs md:text-sm text-gray-500 mb-1">Address</div>
                    <div className="break-words">{info?.address}</div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-200 mb-4 md:mb-6"></div>
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">Hard Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {hardSkills?.map((skill, i) => (
                    <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-xs md:text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">Strengths</h3>
                <ul className="space-y-2 md:space-y-3">
                  {strengths?.map((point, i) => (
                    <li key={i} className="flex">
                      <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                      <span className="text-sm md:text-base">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">Gaps</h3>
                <ul className="space-y-2 md:space-y-3">
                  {gaps?.map((point, i) => (
                    <li key={i} className="flex">
                      <span className="text-red-500 mr-2 flex-shrink-0">▲</span>
                      <span className="text-sm md:text-base">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          {activeTab === "resume" && (
            <div className="w-full h-[600px] relative">
              <iframe src={pdf} width="100%" height="100%" title="Resume PDF" className="border-none" />
              <button
                onClick={openFullscreenResume}
                className="absolute top-4 right-4 bg-white text-gray-700 shadow-md hover:bg-gray-100 rounded p-2"
                title="View in fullscreen"
              >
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
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
                </svg>
              </button>
            </div>
          )}
          {activeTab === "hiring" && (
            <div className="p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-semibold mb-6">Current Stage</h3>

              {/* Stage Buttons Scrollable on Small Screens */}
              <div className="flex mb-6 overflow-x-auto space-x-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                {steps.map((step, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentStep(index)}
                    className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex-1 text-center transition-all ${
                      index === currentStep ? "bg-[#FEF08A] text-black font-semibold" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {step}
                  </button>
                ))}
              </div>

              {/* Notes Section */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-medium">Notes</h4>
                  <button
                    className="text-sm text-blue-600 font-medium hover:underline"
                    onClick={() => textareaRef.current?.focus()}
                  >
                    + Add Notes
                  </button>
                </div>
                <textarea
                  ref={textareaRef}
                  className="w-full p-3 border rounded-md resize-none"
                  rows="3"
                  placeholder="Write details here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-6 justify-end">
                <button
                  className="border border-gray-300 bg-white rounded-md px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                  onClick={() => navigate(`/evaluate-candidates/${projectId}`)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  className="bg-black text-white rounded-md px-4 py-2 text-sm hover:bg-gray-800 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleStatusUpdate}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Processing...
                    </>
                  ) : currentStep === 2 ? (
                    "Schedule Interview"
                  ) : currentStep === steps.length - 1 ? (
                    "Finalize"
                  ) : (
                    "Continue"
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalysisReport;
