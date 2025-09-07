import React from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const StepTwo = ({ formik, loading }) => {
  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Details</h2>
        <p className="text-sm text-gray-500">Add the description of the job, and intake notes.</p>
      </div>

      {/* Job Description */}
      <div className="border-b border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Job Description</h1>
          <p className="text-gray-500 text-sm">
            Job description must describe one position, outline the core responsibilities of the position, and outline
            your preferred candidate qualifications.
          </p>
          {formik.touched.jobDescription && formik.errors.jobDescription && (
            <p className="text-red-500 text-xs mt-1">{formik.errors.jobDescription}</p>
          )}
        </div>
        <div className="w-full mb-6 sm:w-2/3">
          <ReactQuill
            theme="snow"
            value={formik.values.jobDescription}
            onChange={(value) => formik.setFieldValue("jobDescription", value)}
            placeholder="Enter job description"
            className="bg-white rounded-md"
            readOnly={loading}
            style={{ height: "150px" }}
          />
          <div className="flex justify-between px-4 text-gray-400 text-xs mt-2"></div>
        </div>
      </div>

      {/* Intake Notes */}
      <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Intake Notes</h1>
          <p className="text-gray-500 text-sm">
            Add nice-to-have skills and qualifications for the role to encourage a more diverse set of candidates to
            apply.
          </p>
        </div>
        <div className="w-full  mb-6 sm:w-2/3">
          <ReactQuill
            theme="snow"
            value={formik.values.intakeNotes}
            onChange={(value) => formik.setFieldValue("intakeNotes", value)}
            placeholder="Enter intake notes"
            className="bg-white rounded-md"
            readOnly={loading}
            style={{ height: "150px" }}
          />
        </div>
      </div>
    </div>
  );
};

export default StepTwo;
