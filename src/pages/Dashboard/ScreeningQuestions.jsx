import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import useCandidateStore from "../../store/useCandidateStore"; // Adjust path if needed
import axios from "axios"; // Make sure axios is imported
import jsPDF from "jspdf";
import "jspdf-autotable"; // this adds autoTable to jsPDF's prototype

const BASEURL = import.meta.env.VITE_BASE_URL;

function ScreeningQuestions() {
  const { id } = useParams();
  const { fetchQuestinsById, deleteQuestion, selectedCandidate, loading } = useCandidateStore();

  const [questions, setQuestions] = useState([]);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackPrompt, setFeedbackPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [originalQuestions, setOriginalQuestions] = useState({});
  const [updatedQuestions, setUpdatedQuestions] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (id) fetchQuestinsById(id);
  }, [id, fetchQuestinsById]);

  useEffect(() => {
    if (selectedCandidate?.questions) {
      const parsed = Object.entries(selectedCandidate.questions).map(([key, value], index) => ({
        key, // key like question_1, question_2
        number: index + 1,
        text: value,
      }));
      setQuestions(parsed);

      // Store original questions for reference
      const originals = {};
      Object.entries(selectedCandidate.questions).forEach(([key, value]) => {
        originals[key] = value;
      });
      setOriginalQuestions(originals);
    }
  }, [selectedCandidate]);

  const handleDelete = async (questionKey) => {
    try {
      await deleteQuestion(questionKey);
      setQuestions((prev) => prev.filter((q) => q.key !== questionKey));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleSubmitFeedback = async () => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("auth-token");

      const previousQuestionsText = questions.map((q) => `${q.number}. ${q.text}`).join("\n\n");

      const response = await axios.post(
        `${BASEURL}/resume/update-questions-api`,
        {
          unique_ID: id,
          job_description: selectedCandidate?.job_description || "",
          gap_analysis: selectedCandidate?.gap_analysis || "",
          previous_questions: previousQuestionsText,
          user_feedback: feedbackPrompt,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.status === "success") {
        setUpdatedQuestions(response.data.data.questions);

        setFeedbackPrompt("");
        setShowFeedbackForm(false);
      }
    } catch (error) {
      console.error("Feedback submission failed", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptUpdates = () => {
    if (updatedQuestions) {
      const parsed = Object.entries(updatedQuestions).map(([key, value], index) => ({
        key,
        number: index + 1,
        text: value,
      }));
      setQuestions(parsed);
      setUpdatedQuestions(null);
    }
  };

  const handleRejectUpdates = () => {
    setUpdatedQuestions(null);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      // Create new PDF document
      const doc = new jsPDF();

      // Add title
      const title = selectedCandidate?.name
        ? `Screening Questions for ${selectedCandidate.name}`
        : "Screening Questions";

      doc.setFontSize(16);
      doc.text(title, 20, 20);

      // Add job description summary if available
      if (selectedCandidate?.jobDescription) {
        doc.setFontSize(12);
        doc.text("Job Description Summary:", 20, 30);

        // Extract text from HTML job description (basic approach)
        const jobDescText =
          selectedCandidate.jobDescription
            .replace(/<[^>]*>/g, "") // Remove HTML tags
            .substring(0, 200) + "..."; // Truncate for space

        doc.setFontSize(10);
        const splitJobDesc = doc.splitTextToSize(jobDescText, 170);
        doc.text(splitJobDesc, 20, 35);
      }

      // Add gap analysis if available
      if (selectedCandidate?.gapAnalysis) {
        const yPos = selectedCandidate?.jobDescription ? 50 : 30;
        doc.setFontSize(12);
        doc.text("Gap Analysis:", 20, yPos);

        const gapAnalysisText = selectedCandidate.gapAnalysis
          .replace(/"/g, "") // Remove quotes
          .substring(0, 200); // Truncate for space

        doc.setFontSize(10);
        const splitGapAnalysis = doc.splitTextToSize(gapAnalysisText, 170);
        doc.text(splitGapAnalysis, 20, yPos + 5);
      }

      // Add date
      const today = new Date();
      const dateStr = today.toLocaleDateString();
      doc.setFontSize(10);
      doc.text(`Generated on: ${dateStr}`, 20, doc.internal.pageSize.height - 10);

      // Add questions as a table
      const startY = selectedCandidate?.gapAnalysis || selectedCandidate?.jobDescription ? 65 : 30;

      // Create table data
      const tableData = questions.map((q) => [q.number, q.text]);

      // Add table to document
      doc.autoTable({
        startY: startY,
        head: [["#", "Question"]],
        body: tableData,
        headStyles: { fillColor: [66, 133, 244], textColor: 255 },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: "auto" },
        },
        margin: { top: 20, right: 20, bottom: 20, left: 20 },
        didDrawPage: function (data) {
          // Add page number at the bottom
          const pageNumber = doc.internal.getNumberOfPages();
          doc.setFontSize(8);
          doc.text(`Page ${pageNumber}`, data.settings.margin.left, doc.internal.pageSize.height - 5);
        },
      });

      // Save PDF
      const fileName = selectedCandidate?.name
        ? `${selectedCandidate.name.replace(/\s/g, "_")}_Screening_Questions.pdf`
        : "Screening_Questions.pdf";

      doc.save(fileName);
    } catch (error) {
      console.error("PDF export failed", error);
      alert("Failed to export questions to PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-4 bg-white min-h-screen">
      <div className="flex justify-between items-center mb-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Screening Questions</h1>
          <p className="text-gray-500 text-sm">Review and export AI-generated screening questions</p>
        </div>
        {questions.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0 w-full">
              <button
                onClick={() => setShowFeedbackForm(true)}
                className="bg-black text-white px-4 py-2 rounded w-full sm:w-auto"
              >
                Refine Questions
              </button>

              <button
                className="bg-black text-white px-4 py-2 rounded w-full sm:w-auto flex items-center justify-center"
                onClick={handleExportPDF}
                disabled={isExporting}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
                {isExporting ? "Exporting..." : "Export PDF"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feedback form */}
      {showFeedbackForm && (
        <div className="bg-blue-50 p-4 mb-6 rounded-lg border border-blue-200">
          <h2 className="text-lg font-semibold mb-2">Refine These Questions</h2>
          <p className="text-gray-600 mb-3">
            Provide guidance on how you'd like to improve these questions. For example: "Make questions more focused on
            practical experience" or "Add questions about team collaboration"
          </p>
          <textarea
            className="w-full border rounded p-3 mb-3 min-h-24"
            placeholder="Enter your feedback here..."
            value={feedbackPrompt}
            onChange={(e) => setFeedbackPrompt(e.target.value)}
          />
          <div className="flex flex-wrap space-x-3">
            <button
              onClick={handleSubmitFeedback}
              disabled={isSubmitting || !feedbackPrompt.trim()}
              className={`px-4 py-2 rounded ${
                isSubmitting || !feedbackPrompt.trim() ? "bg-gray-300 text-gray-500" : "bg-blue"
              }`}
            >
              {isSubmitting ? "Processing..." : "Submit Feedback"}
            </button>
            <button
              onClick={() => setShowFeedbackForm(false)}
              className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Updated questions comparison view */}
      {updatedQuestions && (
        <div className="bg-green-50 p-4 mb-6 rounded-lg border border-green-200">
          <h2 className="text-lg font-semibold mb-2">Updated Questions</h2>
          <p className="text-gray-600 mb-3">Review the updated questions based on your feedback:</p>

          <div className="space-y-4 mb-4">
            {Object.entries(updatedQuestions).map(([key, value], index) => (
              <div key={key} className="bg-white p-3 rounded border">
                <p className="font-medium">
                  {index + 1}. {value}
                </p>
                {originalQuestions[key] && originalQuestions[key] !== value && (
                  <p className="text-sm text-gray-500 mt-1">
                    <span className="italic">Original: </span>
                    {originalQuestions[key]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleAcceptUpdates}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded"
            >
              Apply These Updates
            </button>
            <button
              onClick={handleRejectUpdates}
              className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded"
            >
              Keep Original Questions
            </button>
          </div>
        </div>
      )}

      {loading && <p className="text-center py-4">Loading questions...</p>}

      {/* List of current questions */}
      {!loading && questions.length > 0 && (
        <div>
          {questions.map((q) => (
            <div key={q.key} className="bg-gray-50 p-4 rounded mb-4">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-medium">{q.number}. </span>
                  {q.text}
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-500 hover:text-gray-700" onClick={() => handleDelete(q.key)}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && questions.length === 0 && (
        <p className="text-center py-6 text-gray-500">No screening questions available.</p>
      )}
    </div>
  );
}

export default ScreeningQuestions;
