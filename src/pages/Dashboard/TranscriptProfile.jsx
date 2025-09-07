import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Document, Paragraph, HeadingLevel, AlignmentType, Packer, ImageRun, Styles } from "docx";
import { saveAs } from "file-saver";
import { toast } from "react-hot-toast";
import useUIStore from "../../store/useUIStore";
import { withUI } from "../../utils/withUI";
import { logoBase64 } from "../../common/logoBase64";
import { Buffer } from "buffer";

function TranscriptProfile() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("analysis");
  const analysisRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showIrrelevantModal, setShowIrrelevantModal] = useState(false);
  const { loading } = useUIStore(); // Access the loading state from UIStore

  const transcriptData = location.state?.transcriptRecord || location.state?.transcriptData || {};
  const evaluationData = transcriptData.evaluationData || transcriptData.evaluation || {};
  const candidateData = location.state?.candidateData || transcriptData.candidateData || {};
  const answersAnalysis = evaluationData?.answers_analysis || [];
  const personalInfo = candidateData.personalInfo || {};

  useEffect(() => {
    if (evaluationData?.overall_fit_score === 0) {
      setShowIrrelevantModal(true);
    }
  }, [evaluationData?.overall_fit_score]);

  const downloadAsDocx = async () => {
    if (!analysisRef.current) return;

    await withUI(
      async () => {
        setIsDownloading(true);

        try {
          const doc = new Document({
            styles: {
              paragraphStyles: [
                {
                  id: "heading1",
                  name: "Custom Heading 1",
                  basedOn: "Normal",
                  next: "Normal",
                  quickFormat: true,
                  run: {
                    size: 36,
                    bold: true,
                    color: "000000",
                  },
                  paragraph: {
                    spacing: { after: 300 },
                    alignment: AlignmentType.CENTER,
                  },
                },
                {
                  id: "heading2",
                  name: "Custom Heading 2",
                  basedOn: "Normal",
                  next: "Normal",
                  quickFormat: true,
                  run: {
                    size: 28,
                    bold: true,
                    color: "000000",
                  },
                  paragraph: {
                    spacing: { before: 200, after: 150 },
                  },
                },
                {
                  id: "heading3",
                  name: "Custom Heading 3",
                  basedOn: "Normal",
                  next: "Normal",
                  quickFormat: true,
                  run: {
                    size: 24,
                    bold: true,
                    color: "000000",
                  },
                  paragraph: {
                    spacing: { after: 100 },
                  },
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
                  new Paragraph({
                    text: personalInfo?.fullName || "Candidate Name",
                    style: "heading1",
                  }),

                  new Paragraph({
                    text: "Contact Information",
                    style: "heading2",
                  }),
                  new Paragraph({ text: `Email: ${candidateData?.personalInfo?.email}` }),
                  new Paragraph({ text: `Phone: ${personalInfo?.phone || "NA"}` }),
                  new Paragraph({
                    text: `Location: ${personalInfo?.address || "Not provided"}`,
                    spacing: { after: 200 },
                  }),

                  new Paragraph({
                    text: "Professional Summary",
                    style: "heading2",
                  }),
                  new Paragraph({
                    text: evaluationData?.summary || "No summary provided.",
                    spacing: { after: 200 },
                  }),

                  new Paragraph({
                    text: "Professional Experience",
                    style: "heading2",
                  }),
                  ...(candidateData?.professionalExperience || []).flatMap((exp) => [
                    new Paragraph({
                      text: `${exp.title} - ${exp.company}`,
                      style: "heading3",
                    }),
                    new Paragraph({
                      text: `${exp.start_date} – ${exp.end_date}`,
                      spacing: { after: 100 },
                    }),
                    ...(exp.responsibilities || []).map(
                      (r) =>
                        new Paragraph({
                          text: r,
                          bullet: { level: 0 },
                          spacing: { after: 50 },
                        }),
                    ),
                    new Paragraph({ text: "" }),
                  ]),

                  new Paragraph({
                    text: "Education / Certifications",
                    style: "heading2",
                  }),
                  ...(candidateData?.education || []).flatMap((edu) => [
                    new Paragraph({ text: edu.institution, bold: true }),
                    new Paragraph({ text: `${edu.degree} in ${edu.major}` }),
                    new Paragraph({
                      text: `${edu.start_year} - ${edu.end_year}`,
                      spacing: { after: 200 },
                    }),
                  ]),

                  new Paragraph({
                    text: "Questions and Answers",
                    style: "heading2",
                  }),
                  ...(answersAnalysis || []).flatMap((item) => {
                    const blocks = [
                      new Paragraph({
                        text: `Question: ${item.question}`,
                        style: "heading3",
                      }),
                      new Paragraph({
                        text: `Answer: ${item.answer}`,
                        spacing: { after: 100 },
                      }),
                    ];

                    if (item.strengths?.length > 0) {
                      blocks.push(new Paragraph({ text: "Strengths:", bold: true }));
                      blocks.push(
                        ...item.strengths.map(
                          (s) =>
                            new Paragraph({
                              text: s,
                              bullet: { level: 0 },
                              spacing: { after: 50 },
                            }),
                        ),
                      );
                    }

                    if (item.weaknesses?.length > 0) {
                      blocks.push(new Paragraph({ text: "Weaknesses:", bold: true }));
                      blocks.push(
                        ...item.weaknesses.map(
                          (w) =>
                            new Paragraph({
                              text: w,
                              bullet: { level: 0 },
                              spacing: { after: 50 },
                            }),
                        ),
                      );
                    }

                    if (item.ai_suggested_follow_up) {
                      blocks.push(
                        new Paragraph({
                          text: `Suggested Follow-up: ${item.ai_suggested_follow_up}`,
                          italics: true,
                          spacing: { after: 150 },
                        }),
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
          toast.error("Failed to generate Word document.");
        }

        setIsDownloading(false);
      },
      {
        type: "button",
        onSuccess: () => toast.success("Document downloaded successfully"),
        onError: (error) => toast.error(`Download failed: ${error}`),
      },
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 max-w-6xl mx-auto p-4">
      {loading && (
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
            <span className="text-lg font-medium">Processing...</span>
          </div>
        </div>
      )}

      <div className="w-full lg:w-1/4 border border-gray-300 rounded-lg p-4 md:p-6 bg-white shadow-sm">
        <h2 className="text-[20px] md:text-2xl font-bold mb-4 md:mb-6">AI Fit Score</h2>
        <div className="text-2xl md:text-3xl font-bold mb-4">{evaluationData.overall_fit_score}/100</div>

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
          className="flex items-center justify-center gap-2 bg-black hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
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
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135
         5.824 3 7.938l3-2.647z"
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
              <h1 className="text-2xl font-bold text-gray-800 pdf-header">{personalInfo?.fullName}</h1>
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
                <strong>Email:</strong> {candidateData?.personalInfo?.email}
              </p>
              <p>
                <strong>Location:</strong> {personalInfo?.address || "not mentioned in resume"}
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
                    {exp.responsibilities.map((r, i) => (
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
            <div className="bg-white shadow rounded-lg p-6 mb-6 pdf-section">
              <h2 className="text-xl font-semibold mb-4 pdf-header">Questions and Answers</h2>
              {answersAnalysis?.length > 0 ? (
                answersAnalysis.map((item, index) => (
                  <div key={index} className="mb-8 pb-4 border-b break-inside-avoid-page">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Question: {item.question}</h3>
                    <div className="answer-container break-inside-avoid">
                      <p className="text-gray-600 mb-2">Answer: {item.answer}</p>

                      {item.strengths?.length > 0 && (
                        <div className="mt-2">
                          <p className="font-medium text-green-700">Strengths:</p>
                          <ul className="list-disc list-inside text-green-600 text-sm pdf-list-fix">
                            {item.strengths.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.weaknesses?.length > 0 && (
                        <div className="mt-2">
                          <p className="font-medium text-red-700">Weaknesses:</p>
                          <ul className="list-disc list-inside text-red-600 text-sm pdf-list-fix">
                            {item.weaknesses.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {item.ai_suggested_follow_up && (
                      <p className="italic text-blue-600 mt-2">Suggested Follow-up: {item.ai_suggested_follow_up}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No questions and answers found.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "resume" && (
          <div className="w-full h-full">
            <iframe src={candidateData.pdfUrl} width="100%" height="100%" title="Resume PDF" className="border-none" />
          </div>
        )}
      </div>

      {showIrrelevantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
            <h2 className="text-xl font-bold text-red-600 mb-4">Irrelevant Transcription</h2>
            <p className="text-gray-700 mb-6">
              You added irrelevant text to the job description. Please revise it before proceeding.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowIrrelevantModal(false)}
                className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
              >
                Dismiss
              </button>
              {/* <button
                onClick={() => {
                  // Optionally scroll or navigate
                  setShowIrrelevantModal(false);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Go Fix It
              </button> */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TranscriptProfile;
