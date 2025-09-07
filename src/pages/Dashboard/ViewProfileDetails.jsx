import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Document, Packer, Paragraph, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";
import axios from "axios";
import QuestionsAnswersSection from "../../components/QuestionsAnswersSection";
import { Profiler } from "react";
import { toast } from "react-hot-toast";
const BASEURL = import.meta.env.VITE_BASE_URL;

function ViewProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("analysis");
  const analysisRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profileData, setProfileData] = useState(null);
  console.log("profileData", profileData)
  const [currentAnswersAnalysis, setCurrentAnswersAnalysis] = useState([]);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${BASEURL}/interview/get-profile-details/${id}`);

        if (response.data.status === "success") {
          setProfileData(response.data.data);
          // Set initial answers analysis
          const evaluationData = response.data.data.evaluationData || response.data.data.evaluation || {};
          setCurrentAnswersAnalysis(evaluationData?.answers_analysis || []);
        } else {
          setError("Failed to fetch profile data");
        }
      } catch (err) {
        setError(err.response?.data?.message || "An error occurred while fetching profile data");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProfileData();
    }
  }, [id]);

  // Extract data from API response
  const transcriptData = profileData || {};
  const evaluationData = transcriptData.evaluationData || transcriptData.evaluation || {};
  const candidateData = transcriptData.candidate || {};
  const answersAnalysis = evaluationData?.answers_analysis || [];
  const overallFitScore = evaluationData.aiFitScore?.score || evaluationData.overall_fit_score || 0;
  const transcript = profileData?.content || 0;
  const personalInfo = candidateData.personalInfo || {};
  // const interviewId = candidateData?.data._id

  const downloadAsDocx = async () => {
    if (!analysisRef.current) return;
    setIsDownloading(true);

    try {
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              new Paragraph({
                text: personalInfo?.fullName || "Candidate Name",
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
              }),

              new Paragraph({
                text: `Skills: ${(candidateData?.hardSkills || []).join(", ")}`,
              }),

              new Paragraph({ text: "" }),
              new Paragraph({ text: "Contact Information", heading: HeadingLevel.HEADING_2 }),
              new Paragraph({ text: `Email: ${candidateData?.email || "Not provided"}` }),
              new Paragraph({ text: `Location: ${personalInfo?.address || "Not provided"}` }),

              new Paragraph({ text: "" }),
              new Paragraph({ text: "Professional Summary", heading: HeadingLevel.HEADING_2 }),
              new Paragraph({ text: evaluationData?.summary || "No summary provided." }),

              new Paragraph({ text: "" }),
              new Paragraph({ text: "Key Strengths", heading: HeadingLevel.HEADING_2 }),
              ...(candidateData?.strengths || []).map((s) => new Paragraph({ text: `${s}`, bullet: { level: 0 } })),

              new Paragraph({ text: "" }),
              new Paragraph({ text: "Professional Experience", heading: HeadingLevel.HEADING_2 }),
              ...(candidateData?.professionalExperience || []).flatMap((exp) => [
                new Paragraph({
                  text: `${exp.title} - ${exp.company}`,
                  heading: HeadingLevel.HEADING_3,
                }),
                new Paragraph({ text: `${exp.start_date} – ${exp.end_date}` }),
                ...(exp.responsibilities || []).map((r) => new Paragraph({ text: ` ${r}`, bullet: { level: 0 } })),
                new Paragraph({ text: "" }),
              ]),

              new Paragraph({ text: "Education / Certifications", heading: HeadingLevel.HEADING_2 }),
              ...(candidateData?.education || []).flatMap((edu) => [
                new Paragraph({ text: edu.institution, bold: true }),
                new Paragraph({ text: `${edu.degree} in ${edu.major}` }),
                new Paragraph({ text: `${edu.start_year} - ${edu.end_year}` }),
                new Paragraph({ text: "" }),
              ]),

              new Paragraph({ text: "Questions and Answers", heading: HeadingLevel.HEADING_2 }),
              ...(answersAnalysis || []).flatMap((item) => {
                const blocks = [
                  new Paragraph({ text: `Question: ${item.question}`, heading: HeadingLevel.HEADING_3 }),
                  new Paragraph({ text: `Answer: ${item.answer}` }),
                ];

                if (item.strengths?.length > 0) {
                  blocks.push(new Paragraph({ text: "Strengths:", bold: true }));
                  blocks.push(...item.strengths.map((s) => new Paragraph({ text: ` ${s}`, bullet: { level: 0 } })));
                }

                if (item.weaknesses?.length > 0) {
                  blocks.push(new Paragraph({ text: "Weaknesses:", bold: true }));
                  blocks.push(...item.weaknesses.map((w) => new Paragraph({ text: ` ${w}`, bullet: { level: 0 } })));
                }

                if (item.ai_suggested_follow_up) {
                  blocks.push(
                    new Paragraph({ text: `Suggested Follow-up: ${item.ai_suggested_follow_up}`, italics: true }),
                  );
                }

                blocks.push(new Paragraph({ text: "" }));
                return blocks;
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${personalInfo?.fullName || "Candidate"}_Analysis_Report.docx`);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Failed to generate Word document.");
    }

    setIsDownloading(false);
  };

  const handleQuestionsUpdated = (updatedAnswersAnalysis) => {
    setCurrentAnswersAnalysis(updatedAnswersAnalysis);
    // Optionally update the main profileData state
    setProfileData((prevData) => ({
      ...prevData,
      evaluationData: {
        ...prevData.evaluationData,
        answers_analysis: updatedAnswersAnalysis,
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-10 w-10 text-blue-500 mb-4"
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
          <p className="text-lg font-medium">Loading profile data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          {/* <h2 className="text-red-700 text-xl font-bold mb-4">Profile Not Found</h2> */}
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 max-w-6xl mx-auto p-4">
      <div className="w-full lg:w-1/4 border border-gray-300 rounded-lg p-4 md:p-6 bg-white shadow-sm">
        <h2 className="text-[20px] md:text-2xl font-bold mb-4 md:mb-6">AI Fit Score</h2>
        <div className="text-2xl md:text-3xl font-bold mb-4">
          {evaluationData.overall_fit_score || overallFitScore}/100
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3">Evaluation Metrics</h3>
          {Object.entries(evaluationData?.evaluation_metrics || {}).map(([key, value]) => (
            <div key={key} className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1 capitalize">
                <span>{key.replace(/_/g, " ")}</span>
                <span>{value}%</span>
              </div>
              <div className="flex gap-1 h-2">
                <div className="bg-green-500 rounded-l rounded-r" style={{ width: `${value}%` }}></div>
                <div className="bg-gray-200" style={{ width: `${100 - value}%` }}></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-6">
          <h3 className="text-base md:text-lg font-semibold mb-3">Soft Skills</h3>
          <div className="flex flex-wrap gap-2">
            {(candidateData.softSkills || []).slice(0, 4).map((skill, index) => (
              <span key={index} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={downloadAsDocx}
          disabled={isDownloading}
          className="flex items-center justify-center gap-2 bg-black hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors w-full"
        >
          {isDownloading ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-white"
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
              Exporting...
            </>
          ) : (
            <>
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export as Word Doc
            </>
          )}
        </button>
      </div>

      <div className="w-full lg:w-3/4 border border-gray-300 rounded-lg bg-white shadow-sm">
        <div className="flex overflow-x-auto border-b border-gray-200">
          <button
            className={`px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap ${
              activeTab === "analysis" ? "border-b-2 border-yellow-400 text-gray-800" : "text-gray-500"
            }`}
            onClick={() => setActiveTab("analysis")}
          >
            Applicant Analysis
          </button>
          <button
            className={`px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap ${
              activeTab === "resume" ? "border-b-2 border-yellow-400 text-gray-800" : "text-gray-500"
            }`}
            onClick={() => setActiveTab("resume")}
          >
            Resume
          </button>
        </div>
        {activeTab === "analysis" && (
          <div className="p-4 md:p-6 pdf-container" ref={analysisRef}>
            {/* 1. Candidate Name + Skills */}
            <div className="bg-gradient-to-r from-pink-100 via-purple-100 to-purple-200 rounded-lg mb-6 p-4 md:p-6 break-inside-avoid">
              <h1 className="text-2xl font-bold text-gray-800 pdf-header">{personalInfo?.fullName || "Candidate"}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                {candidateData?.hardSkills?.map((skill, index) => (
                  <span key={index} className="bg-white/50 px-2 py-1 rounded-full text-sm text-gray-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {/* 2. Contact Details */}
            <div className="bg-white shadow rounded-lg p-6 mb-6 break-inside-avoid pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Contact Information</h2>
              <p>
                <strong>Email:</strong> {candidateData?.personalInfo?.email || "Not provided"}
              </p>
              <p>
                <strong>Location:</strong> {personalInfo?.address || "Not provided"}
              </p>
            </div>
            {/* 3. Summary */}
            <div className="bg-white shadow rounded-lg p-6 mb-6 break-inside-avoid pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Professional Summary</h2>
              <p className="text-sm text-gray-700">{evaluationData?.summary || "No summary provided."}</p>
            </div>
            {/* 4. Strengths */}
            <div className="bg-white shadow rounded-lg p-6 mb-6 break-inside-avoid pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Key Strengths</h2>
              <ul className="list-disc list-inside text-green-600 text-sm pdf-list-fix">
                {candidateData?.strengths?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
            {/* 5. Professional Experience */}
            <div className="bg-white shadow rounded-lg p-6 mb-6 break-inside-avoid pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Professional Experience</h2>
              {candidateData?.professionalExperience?.map((exp, index) => (
                <div key={index} className="mb-4 border-b pb-4 break-inside-avoid">
                  <h3 className="font-bold text-gray-800">
                    {exp.title} - {exp.company}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {exp.start_date} – {exp.end_date}
                  </p>
                  <ul className="list-disc list-inside text-sm mt-2 pdf-list-fix">
                    {exp.responsibilities?.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {/* 6. Education */}
            <div className="bg-white shadow rounded-lg p-6 mb-6 break-inside-avoid pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Education / Certifications</h2>
              {candidateData?.education?.map((edu, index) => (
                <div key={index} className="mb-4 break-inside-avoid">
                  <p className="font-semibold text-gray-700">{edu.institution}</p>
                  <p className="text-sm text-gray-600">
                    {edu.degree} in {edu.major}
                  </p>
                  <p className="text-sm text-gray-500">
                    {edu.start_year} - {edu.end_year}
                  </p>
                </div>
              ))}
            </div>
            {/* 7. Questions and Answers with improved page break handling */}
            <QuestionsAnswersSection
              answersAnalysis={currentAnswersAnalysis}
              transcript={transcript}
              onQuestionsUpdated={handleQuestionsUpdated}
              interviewId={id}
            />{" "}
          </div>
        )}

        {activeTab === "resume" && (
          <div className="w-full h-[700px]">
            {candidateData.pdfUrl ? (
              <iframe
                src={candidateData.pdfUrl}
                width="100%"
                height="100%"
                title="Resume PDF"
                className="border-none"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">Resume PDF not available</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewProfile;
