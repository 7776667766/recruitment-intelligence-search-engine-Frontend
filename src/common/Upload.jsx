import React, { useEffect, useState } from "react";
import PreviewFiles from "./previewfiles";
import { useParams, useNavigate } from "react-router-dom";
import useCandidateStore from "../store/useCandidateStore";
import UploadIcon from "../assets/icons/upload-icon.png";
import useUserStore from "../store/useAuthStore";
import useUIStore from "../store/useUIStore"; // Import the UI store
import FeatureUsageProgress from "./FeatureUsageProgress";

function Upload({ project, mode = "create" }) {
  const navigate = useNavigate();
  const { id: projectId } = useParams();
  const [files, setFiles] = useState([]);

  // Get loading state from UI store instead of candidate store
  const { loading } = useUIStore();
  const { uploadResumes, resumeCount, fetchResumeCount } = useCandidateStore();

  const jobTitle = project?.jobTitle;
  const jobDescription = project?.jobDescription;

  const { subscription, fetchSubscription, getFeatureUsage, getFeatureRemaining } = useUserStore();

  const featureKey = "resume_evaluation";
  const { used, limit } = getFeatureUsage(featureKey);
  const remaining = getFeatureRemaining(featureKey);

  const usagePercent = limit > 0 ? (used / limit) * 100 : 0;

  useEffect(() => {
    if (mode === "create") {
      fetchResumeCount();
      fetchSubscription();
    }
  }, [fetchSubscription, mode, fetchResumeCount]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    if (files.length + selectedFiles.length > 3) {
      alert("You can upload a maximum of 3 files.");
      event.target.value = "";

      return;
    }

    setFiles([...files, ...selectedFiles]);
    event.target.value = "";
  };

  const handleUpload = () => {
    if (!projectId) {
      alert("Project ID is missing.");
      return;
    }

    if (files.length === 0) {
      alert("Please select at least one file.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("resumes", file));
    formData.append("job_title", jobTitle);
    formData.append("projectId", projectId);
    formData.append("job_description", jobDescription);

    uploadResumes(formData, navigate, projectId);
  };

  return (
    <div className="relative">
      {/* Global loading overlay */}
      {/* {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-4">
            <svg
              className="animate-spin h-8 w-8 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="text-lg font-medium">Evaluating resumes...</span>
          </div>
        </div>
      )} */}

      {mode === "create" && limit > 0 && (
        <FeatureUsageProgress
          featureName="Resumes Evaluation Limit"
          used={used}
          limit={limit}
          subscription={subscription}
        />
      )}

      <h1 className="font-bold text-lg mt-5">Resume Upload</h1>
      <p className="text-sm mt-2 font-normal text-[#6D6D6D]">
        Add your resumes here, and you can upload up to 3 files max
      </p>

      <div className="mt-2 w-full bg-white border-2 border-dashed border-[#1C1C1C] rounded-lg p-8 flex flex-col items-center justify-center space-y-4">
        {/* Upload Icon */}
        <img src={UploadIcon} alt="Upload" className="w-10 h-10" />

        <p className="text-center font-medium">Drag your file(s) to start uploading</p>

        <span className="text-gray-400">OR</span>

        <input
          type="file"
          className="hidden"
          id="fileUpload"
          multiple
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
        />

        <label
          htmlFor="fileUpload"
          className="bg-black text-white px-4 py-2 rounded-md text-sm cursor-pointer hover:bg-gray-800 transition"
        >
          Browse files
        </label>
      </div>

      <PreviewFiles files={files} setFiles={setFiles} />

      <div className="flex gap-3 flex-wrap justify-center mt-4">
        <button
          className="w-[180px] h-[50px] border rounded text-base font-bold cursor-pointer bg-white"
          onClick={() => navigate(`/projects`)}
        >
          Cancel
        </button>
        <button
          className="bg-[#1C1C1C] text-white w-[180px] h-[50px] rounded text-base font-bold cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleUpload}
          disabled={loading || (mode === "create" && remaining <= 0)}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Evaluating...
            </>
          ) : (
            "Evaluate"
          )}
        </button>
      </div>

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
    </div>
  );
}

export default Upload;
