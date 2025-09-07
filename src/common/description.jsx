import React, { useState } from "react";
import DOMPurify from "dompurify";

function Description({ project, transcriptData }) {
  const [expanded, setExpanded] = useState(false);

  const handleToggle = () => setExpanded(!expanded);

  // if (!project || !transcriptData) return <div className="p-4 bg-white rounded shadow">Loading project...</div>;

  return (
    <div className="relative transition-all duration-500 h-auto bg-white p-4 rounded-xl shadow-md w-full">
      <span className="flex gap-2 items-center">
        <h1 className="text-base font-bold text-[#4A4B4A] my-2">
          {project?.companyName || transcriptData?.candidate?.companyName}
        </h1>
      </span>

      <h1 className="text-2xl font-bold">{project?.jobTitle || transcriptData?.candidate?.jobTitle}</h1>
      <p className="text-sm font-medium">
        (
        {transcriptData?.candidate?.typeOfEmployment?.join(", ") ||
          project?.typeOfEmployment?.join(", ") ||
          "Employment Type not set"}
        )
      </p>

      <h1 className="font-bold text-base my-2">About the job:</h1>
      {/* <p className="text-sm font-normal text-gray-700">
        {project?.jobDescription || transcriptData?.candidate?.jobDescription}
      </p> */}
      <div
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(project?.jobDescription || transcriptData?.candidate?.jobDescription),
        }}
        className="text-sm font-normal text-gray-700"
      />

      <h1 className="font-bold text-base mt-4">Notes from Intake</h1>
      {/* <p className="text-sm font-normal text-gray-600">{project?.intakeNotes || "No intake notes available."}</p> */}
      <div
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(project?.intakeNotes || "No intake notes available.") }}
        className="text-sm font-normal text-gray-700"
      />

      {/* <h1 className="font-bold text-base mt-4">Salary Range</h1>
      <p className="text-sm font-normal text-gray-600">
        ${transcriptData?.candidate.salaryRange?.min} - ${transcriptData?.candidate?.salaryRange?.max}
      </p> */}

      {/* <h1 className="font-bold text-base mt-4">Category</h1>
      <p className="text-sm font-normal text-gray-600">{project?.categories?.join(", ") || "N/A"}</p> */}

      {project?.requiredSkills?.length > 0 && (
        <>
          <h1 className="font-bold text-base mt-4">Required Skills</h1>
          <ul className="list-disc ml-5 text-sm text-gray-600">
            {project?.requiredSkills?.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>
        </>
      )}

      {/* <button
        onClick={handleToggle}
        className="absolute bottom-1 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-8 h-8 rounded-full bg-black text-white flex justify-center items-center"
      >
        {expanded ? "↑" : "↓"}
      </button> */}

      {/* {expanded && (
        <div className="text-sm text-gray-500 mt-2">
          <ul className="list-disc ml-4">
            <li>Focus on social media content development and publication.</li>
            <li>Design complex tasks and user experiences.</li>
          </ul>
        </div>
      )} */}
    </div>
  );
}

export default Description;
