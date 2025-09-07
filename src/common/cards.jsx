import React, { useState, useRef, useEffect } from "react";
import DOMPurify from "dompurify";
import { HiDotsHorizontal, HiOutlineBookmark } from "react-icons/hi";
import Rectangle from "../common/Rectangle 58.png";
import { useNavigate } from "react-router-dom";
import DeleteModal from "./deleteModel";
import useProjectStore from "../store/useProjectStore";

function JobCard({ project }) {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const deleteProject = useProjectStore((state) => state.deleteProject);

  const { jobTitle, companyName, jobDescription, typeOfEmployment } = project;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const menuItems = [
    {
      id: 1,
      label: "Evaluated Candidates",
      action: () => navigate(`/evaluate-candidates/${project._id}`),
    },
    {
      id: 2,
      label: "View Details",
      action: () => navigate(`/project-preview/${project._id}`),
    },
    { id: 3, label: "Edit Project", action: () => navigate(`/edit-project/${project._id}`) },
    { id: 4, label: "Delete Project", action: () => setIsModalOpen(true) },
  ];

  return (
    <div className="bg-white w-full max-w-[380px] h-auto rounded-lg shadow-sm">
      <div ref={menuRef} className="relative">
        <button className="absolute right-6 top-3" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <HiDotsHorizontal className="text-gray-500 hover:text-gray-700 text-lg" />
        </button>

        {isMenuOpen && (
          <ul className="absolute z-10 right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200">
            {menuItems.map((item, index) => (
              <li
                key={item.id}
                className={`px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer font-medium
                  ${index < menuItems.length - 1 ? "border-b border-gray-200" : ""}`}
                onClick={() => {
                  item.action();
                  setIsMenuOpen(false);
                }}
              >
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Header */}
      <div className="flex items-start mb-4 m-6 pt-1">
        <div className="mr-4">
          <img src={Rectangle} alt="logo" className="w-[47px] h-[49px] rounded" />
        </div>
        <div>
          <h2 className="text-[14px] font-semibold">{jobTitle}</h2>
          <div className="flex items-center mt-2 text-[12px]">
            <span className="font-medium">{companyName}</span>
            {/* <span className="ml-3 font-bold text-[10px]">{typeOfEmployment}</span> */}
          </div>
        </div>
      </div>

      <div className="m-6">
        <h3 className="text-[14px] font-bold mb-1">About the Job:</h3>
        <div
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobDescription) }}
          className="text-[10px] text-[#7C7C7C] line-clamp-3"
        />

        {/* <p className="text-[10px] text-[#7C7C7C] line-clamp-3">{jobDescription}</p> */}
      </div>

      {isModalOpen && (
        <DeleteModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          itemId={project._id}
          onDelete={(id, onSuccessClose) => deleteProject(id, onSuccessClose)}
        />
      )}

      <div className="m-6 flex justify-between items-center">
        <button
          className="w-[141px] h-[29px] text-[11.6px] font-medium border border-black rounded-lg py-1 hover:bg-black hover:text-white"
          onClick={() => navigate(`/evaluateform/${project._id}`)}
        >
          Evaluate Candidate
        </button>
        {/* <HiOutlineBookmark className="text-xl text-gray-500 hover:text-gray-700" /> */}
      </div>
    </div>
  );
}

export default JobCard;
