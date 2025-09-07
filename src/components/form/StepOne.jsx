// StepOne.jsx
import React, { useState } from "react";

// const categories = ["Design", "Development", "Marketing", "Writing", "Other"];

const StepOne = ({
  formik,
  minSalary,
  maxSalary,
  setMinSalary,
  setMaxSalary,
  employmentTypes,
  setEmploymentTypes,
  selectedSkills,
  setSelectedSkills,
  loading,
}) => {
  const [newSkill, setNewSkill] = useState("");

  const handleEmploymentTypeChange = (type) => {
    setEmploymentTypes({
      ...employmentTypes,
      [type]: !employmentTypes[type],
    });
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setSelectedSkills([...selectedSkills, trimmed]);
      setNewSkill("");
    }
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (skillToRemove) => {
    setSelectedSkills(selectedSkills.filter((skill) => skill !== skillToRemove));
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Basic Information</h2>
        <p className="text-sm text-gray-500">This information will be used to create job description</p>
      </div>

      {/* Company Name */}

      <div className="border-b border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Company Name</h1>
          <p className="text-gray-500 text-sm">Add the company name</p>
        </div>
        <div className="w-full sm:w-2/3">
          <input
            type="text"
            name="companyName"
            value={formik.values.companyName}
            onChange={formik.handleChange}
            placeholder="e.g. Paklogics"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
            disabled={loading}
          />

          <p className="text-gray-400 text-xs mt-1">At least 20 characters</p>

          {formik.touched.companyName && formik.errors.companyName && (
            <p className="text-red-500 text-xs mt-1">{formik.errors.companyName}</p>
          )}
        </div>
      </div>

      {/* Job Title */}
      <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Job Title</h1>
          <p className="text-gray-500 text-sm">Job titles must describe one position</p>
        </div>
        <div className="w-full sm:w-2/3">
          <input
            type="text"
            name="jobTitle"
            value={formik.values.jobTitle}
            onChange={formik.handleChange}
            placeholder="e.g. UI/UX Designer"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
            disabled={loading}
          />
          <p className="text-gray-400 text-xs mt-1">At least 80 characters</p>

          {formik.touched.jobTitle && formik.errors.jobTitle && (
            <p className="text-red-500 text-xs mt-1">{formik.errors.jobTitle}</p>
          )}
        </div>
      </div>

      {/* Employment Types */}
      <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Type of Employment</h1>
          <p className="text-gray-500 text-sm">You can select multiple types of employment</p>
        </div>
        <div className="w-full sm:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries({
            fullTime: "Full-Time",
            partTime: "Part-Time",
            remote: "Remote",
            internship: "Internship",
            contract: "Contract",
            onsite: "OnSite",
          }).map(([key, label]) => (
            <label key={key} className="flex items-center">
              <input
                type="checkbox"
                checked={employmentTypes[key]}
                onChange={() => handleEmploymentTypeChange(key)}
                className="mr-2 h-4 w-4 border-gray-300 rounded focus:ring-yellow-500"
                disabled={loading}
              />
              <span className="text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Salary Range */}
      <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Salary (Optional)</h1>
          <p className="text-gray-500 text-sm">Specify estimated salary range (can be left blank)</p>
        </div>
        <div className="w-full sm:w-2/3">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center border border-gray-300 rounded-md p-2">
              <span className="mr-2 text-gray-500">$</span>
              <input
                type="number"
                value={minSalary}
                onChange={(e) => setMinSalary(Number(e.target.value))}
                className="w-20 text-center focus:outline-none"
                disabled={loading}
              />
            </div>
            <span>to</span>
            <div className="flex items-center border border-gray-300 rounded-md p-2">
              <span className="mr-2 text-gray-500">$</span>
              <input
                type="number"
                value={maxSalary}
                onChange={(e) => setMaxSalary(Number(e.target.value))}
                className="w-20 text-center focus:outline-none"
                disabled={loading}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Categories
      <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Category</h1>
          <p className="text-gray-500 text-sm">Select one job category</p>
        </div>
        <div className="w-full sm:w-2/3">
          <select
            name="category"
            value={formik.values.category}
            onChange={formik.handleChange}
            className="w-full p-3 pr-10 border border-gray-300 rounded-md appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-500"
            disabled={loading}
          >
            <option value="">Select Job Category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {formik.touched.category && formik.errors.category && (
            <p className="text-red-500 text-xs mt-1">{formik.errors.category}</p>
          )}
        </div>
      </div> */}

      {/* Skills */}
      {/* <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 mb-4 sm:mb-0 sm:pr-4">
          <h1 className="font-bold text-lg mb-1">Required Skills</h1>
          <p className="text-gray-500 text-sm">Add required skills for the job</p>
        </div>
        <div className="w-full sm:w-2/3">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="Type a skill and press Enter"
            className="w-full mb-3 p-2 border border-gray-300 rounded-md"
            disabled={loading}
          />
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill, idx) => (
              <span key={idx} className="bg-gray-100 px-3 py-1 rounded-full text-gray-700 text-sm flex items-center">
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="ml-1 text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default StepOne;
