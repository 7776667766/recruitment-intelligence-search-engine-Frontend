import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

const BASEURL = import.meta.env.VITE_BASE_URL;

function QuestionsAnswersSection({ 
  answersAnalysis = [], 
  transcript = "", 
  interviewId,
  onQuestionsUpdated 
}) {
  const [editingMode, setEditingMode] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [promptText, setPromptText] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const toggleEditMode = () => {
    if (editingMode && selectedQuestions.length > 0) {
      setShowPromptModal(true);
    } else {
      setEditingMode((prev) => !prev);
      setSelectedQuestions([]);
    }
  };

  const handleCheckboxChange = (index) => {
    setSelectedQuestions((prev) => 
      prev.includes(index) 
        ? prev.filter((i) => i !== index) 
        : [...prev, index]
    );
  };

  const handleSelectAll = () => {
    if (selectedQuestions.length === answersAnalysis.length) {
      setSelectedQuestions([]);
    } else {
      setSelectedQuestions(answersAnalysis.map((_, idx) => idx));
    }
  };

  const handleModalSubmit = async () => {
    if (!promptText.trim()) {
      toast.error("Please enter instructions for the questions.");
      return;
    }
    
    if (!transcript) {
      toast.error("Transcript is required to update questions.");
      return;
    }

    if (!interviewId) {
      toast.error("Interview ID is required to save changes.");
      return;
    }

    setIsUpdating(true);
    
    try {
      // Step 1: Call AI service to get updated questions
      const questionsToUpdate = selectedQuestions.map((index) => ({
        question: answersAnalysis[index].question,
        instruction: promptText.trim()
      }));

      console.log("Calling AI service for question analysis...");
      const aiResponse = await axios.post("https://ai.use-rise.com/update_questions", {
        questions: questionsToUpdate,
        transcript: transcript
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (aiResponse.data.status !== "success" && aiResponse.status !== 200) {
        throw new Error(aiResponse.data.message || "AI service failed to analyze questions");
      }

      const updatedAnswers = aiResponse.data.question_answers || [];
      console.log("AI analysis completed:", updatedAnswers);

      // Step 2: Update local state with AI response
      const newAnswersAnalysis = [...answersAnalysis];
      
      selectedQuestions.forEach((selectedIndex, i) => {
        if (updatedAnswers[i]) {
          newAnswersAnalysis[selectedIndex] = {
            ...newAnswersAnalysis[selectedIndex],
            answer: updatedAnswers[i].answer || newAnswersAnalysis[selectedIndex].answer,
            strengths: updatedAnswers[i].strengths || [],
            weaknesses: updatedAnswers[i].weaknesses || [],
            ai_suggested_follow_up: updatedAnswers[i].ai_suggested_follow_up || 
              newAnswersAnalysis[selectedIndex].ai_suggested_follow_up
          };
        }
      });

      // Step 3: Sync with your database
      console.log("Syncing with database...");
      const dbSyncResponse = await axios.put(
        `${BASEURL}/interview/update-questions/${interviewId}`,
        {
          questions: newAnswersAnalysis,
          evaluationData: {
            // You can add any additional evaluation metrics here
            last_updated: new Date().toISOString(),
            updated_by_ai_prompt: promptText.trim()
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 15000
        }
      );

      if (dbSyncResponse.data.status !== "success") {
        console.warn("Database sync failed, but AI analysis succeeded");
        toast.error("Questions updated but failed to save to database. Please refresh the page.");
      } else {
        console.log("Database sync successful");
        toast.success("Questions updated and saved successfully!");
      }

      // Update parent component with new data
      if (onQuestionsUpdated) {
        onQuestionsUpdated(newAnswersAnalysis);
      }

    } catch (error) {
      console.error("Error updating questions:", error);
      
      let errorMessage = "An error occurred while updating questions";
      
      if (error.response?.status === 422) {
        errorMessage = "Invalid data format: " + (error.response?.data?.message || "Please check your input");
      } else if (error.response?.status === 404) {
        errorMessage = "Interview not found in database";
      } else if (error.response?.status === 400) {
        errorMessage = "Invalid request: " + (error.response?.data?.message || "Please check your data");
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = "Request timeout - please try again";
      } else {
        errorMessage = error.response?.data?.message || error.message || errorMessage;
      }
      
      toast.error(`Failed to update questions: ${errorMessage}`);
    } finally {
      setIsUpdating(false);
      setShowPromptModal(false);
      setEditingMode(false);
      setSelectedQuestions([]);
      setPromptText("");
    }
  };

  const handleModalCancel = () => {
    setShowPromptModal(false);
    setPromptText("");
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Questions and Answers</h2>
        <div className="flex gap-2">
          <button
            onClick={toggleEditMode}
            className="px-4 py-2 bg-blue text-white rounded-md hover:bg-blue-700 transition-colors"
            disabled={isUpdating}
          >
            {editingMode ? "Confirm Questions" : "Edit Questions"}
          </button>
          
          {/* Add refresh button to refetch latest data */}
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray text-white rounded-md hover:bg-gray-700 transition-colors"
            title="Refresh data from database"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Selection Controls */}
      {editingMode && (
        <div className="mb-4 p-4 bg-gray-50 rounded-md">
          <div className="flex justify-between items-center mb-2">
            <button
              onClick={handleSelectAll}
              className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors text-sm"
              disabled={isUpdating}
            >
              {selectedQuestions.length === answersAnalysis.length ? "Unselect All" : "Select All Questions"}
            </button>
            
            <div className="text-sm text-gray-600">
              {selectedQuestions.length} of {answersAnalysis.length} questions selected
            </div>
          </div>
          
          {!interviewId && (
            <div className="mt-2 p-2 bg-yellow-100 border border-yellow-400 rounded text-sm text-yellow-800">
              ⚠️ Warning: No interview ID provided. Changes won't be saved to database.
            </div>
          )}
        </div>
      )}

      {/* Questions List */}
      {answersAnalysis.length > 0 ? (
        <div className="space-y-4">
          {answersAnalysis.map((item, index) => (
            <div key={index} className={`border border-gray-200 rounded-lg p-4 ${
              selectedQuestions.includes(index) ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}>
              <div className="flex gap-3">
                {editingMode && (
                  <input
                    type="checkbox"
                    checked={selectedQuestions.includes(index)}
                    onChange={() => handleCheckboxChange(index)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    disabled={isUpdating}
                  />
                )}
                
                <div className="flex-1">
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      Question {index + 1}: {item.question}
                    </h3>
                    <p className="text-gray-700 mb-3 bg-gray-50 p-3 rounded">
                      <strong>Answer:</strong> {item.answer}
                    </p>
                  </div>

                  {item.strengths?.length > 0 && (
                    <div className="mb-3">
                      <h4 className="font-medium text-green-700 mb-2">✅ Strengths:</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {item.strengths.map((s, i) => (
                          <li key={i} className="text-green-600 text-sm">{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.weaknesses?.length > 0 && (
                    <div className="mb-3">
                      <h4 className="font-medium text-red-700 mb-2">❌ Weaknesses:</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {item.weaknesses.map((w, i) => (
                          <li key={i} className="text-red-600 text-sm">{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                 
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <div className="text-6xl mb-4">❓</div>
          <p>No questions and answers found.</p>
          <p className="text-sm mt-2">Questions will appear here after the interview is analyzed.</p>
        </div>
      )}

      {/* Modal */}
      {showPromptModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Update Selected Questions ({selectedQuestions.length})
              </h3>
{/*               
              <div className="mb-4 p-3 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-800">
                  🤖 AI will re-analyze the selected questions based on your instructions and sync changes with your database.
                </p>
              </div> */}
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instructions for AI Analysis:
                </label>
                <textarea
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  rows={6}
                  placeholder="Enter specific instructions for how the AI should analyze these questions. For example:

• 'Focus on technical skills and problem-solving approach'
• 'Evaluate communication skills and cultural fit'  
• 'Assess leadership potential and team collaboration'
• 'Look for specific technology experience'"
                  className="w-full border border-gray-300 rounded-md p-3 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  disabled={isUpdating}
                />
                <div className="text-xs text-gray-500 mt-1">
                  {promptText.length}/500 characters
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleModalCancel}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
                  disabled={isUpdating}
                >
                  Cancel
                </button>
                <button
                  onClick={handleModalSubmit}
                  className="px-4 py-2 bg-blue text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                  disabled={isUpdating || !promptText.trim()}
                >
                  {isUpdating ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    <>
                      🔄 Update & Save
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionsAnswersSection;