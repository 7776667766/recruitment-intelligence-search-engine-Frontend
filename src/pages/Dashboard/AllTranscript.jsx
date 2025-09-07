import React, { useEffect, useState } from "react";
import Avatar from "../../assets/Avatar.png";
import { useNavigate } from "react-router-dom";
import useInterviewStore from "../../store/useInterviewStore";
import DeleteModal from "../../common/deleteModel";
import Loader from "../../components/Loader";
import useUserStore from "../../store/useAuthStore";
import toast from "react-hot-toast";

function AllTranscript() {
  const { user } = useUserStore();

  useEffect(() => {
    if (user && !user.planId) {
      toast.dismiss();
      toast.error("No subscription plan found. Please select a plan to continue.");
      navigate("/subscription");
    }
  }, [user]);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);
  const navigate = useNavigate();
  const { getAllInterviews, interviews, loading, deleteInterview } = useInterviewStore();

  useEffect(() => {
    getAllInterviews();
  }, []);

  const groupedInterviews = interviews?.reduce((acc, interviewData) => {
    const interviewDate = new Date(interviewData.interview.interviewDateTime).toLocaleDateString();

    if (!acc[interviewDate]) {
      acc[interviewDate] = [];
    }

    acc[interviewDate].push({
      id: interviewData.interview._id,
      name: interviewData.candidate?.personalInfo?.fullName || "Unknown Candidate",
      role: interviewData.candidate?.jobTitle || "N/A",
      company: interviewData.candidate?.companyName || "N/A",
      time: new Date(interviewData.interview.interviewDateTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      transcriptUrl: interviewData.interview.transcriptUrl,
      calendarEventLink: interviewData.interview.calendarEventLink,
      matchRate: interviewData.candidate?.matchRate?.matchPercentage,
      aiFitScore: interviewData.candidate?.aiFitScore?.score,
      resumeUrl: interviewData.candidate?.pdfUrl,
    });

    return acc;
  }, {});

  const handleDeleteInterview = async (id, closeModal) => {
    await deleteInterview(id);
    closeModal();
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4">
      <div className="w-full mx-auto">
        {loading && <Loader />}

        {!loading &&
          groupedInterviews &&
          Object.entries(groupedInterviews).map(([date, interviews]) => (
            <div key={date} className="mb-6">
              <h2 className="text-sm font-medium text-gray-700 mb-2">{date}</h2>

              {interviews.map((interview) => (
                <div key={interview.id} className="bg-white rounded-lg mb-2 p-4 shadow-sm">
                  <div className="flex justify-between items-start flex-wrap">
                    {/* Profile Info */}
                    <div className="flex space-x-3 items-center">
                      {interview.profilePicture ? (
                        <img
                          src={interview.profilePicture}
                          alt="user"
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 font-bold">
                          {(interview.name?.charAt(0) || "N").toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h3 className="font-medium text-gray-900">{interview.name}</h3>
                        <p className="text-sm text-gray-600">
                          {interview.role} @ {interview.company}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Match %: <span className="font-semibold">{interview.matchRate || "N/A"}%</span> | AI Fit
                          Score: <span className="font-semibold">{interview.aiFitScore || "N/A"}</span>
                        </p>

                        <div className="flex flex-wrap gap-4 mt-2">
                          {interview.resumeUrl && (
                            <a
                              href={interview.resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-500 hover:underline"
                            >
                              View Resume
                            </a>
                          )}

                          {interview.calendarEventLink && (
                            <a
                              href={interview.calendarEventLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-green-600 hover:underline"
                            >
                              Calendar Event
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 mt-4 md:mt-0">
                      <span className="text-sm text-gray-600 mr-6">{interview.time}</span>
                      <button
                        className="bg-white hover:bg-gray-50 text-black font-bold border border-black rounded px-3 py-1 text-sm"
                        onClick={() => {
                          navigate(`/evaluateTranscript/${interview.id}`);
                        }}
                      >
                        Upload Transcript
                      </button>
                      <button
                        className="bg-white hover:bg-gray-50 text-black font-bold border border-black rounded px-3 py-1 text-sm"
                        onClick={() => {
                          navigate(`/view-profile/${interview.id}`);
                        }}
                      >
                        View Transcript
                      </button>
                      <button
                        className="text-red-500 ml-4 hover:text-red-700"
                        onClick={() => {
                          setSelectedInterviewId(interview.id);
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Interview"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {!loading && (!groupedInterviews || Object.keys(groupedInterviews).length === 0) && (
          <p className="text-center text-gray-600">No interviews found</p>
        )}

        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          itemId={selectedInterviewId}
          onDelete={handleDeleteInterview}
        />
      </div>
    </div>
  );
}

export default AllTranscript;
