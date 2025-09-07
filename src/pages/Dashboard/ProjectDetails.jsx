import { IoArrowBack } from "react-icons/io5";
import { FaCheckCircle } from "react-icons/fa";
import DOMPurify from "dompurify";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import useProjectStore from "../../store/useProjectStore";

export default function ProjectPreview() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentProject, fetchProjectById, loading, error } = useProjectStore();

  useEffect(() => {
    if (id) {
      fetchProjectById(id);
    }
  }, [id]);

  if (loading) return <p className="text-center mt-10">Loading project...</p>;
  if (error) return <p className="text-center text-red-500 mt-10">{error}</p>;
  if (!currentProject) return <p className="text-center mt-10">No project found.</p>;

  const {
    companyName,
    jobTitle,
    jobDescription,
    typeOfEmployment,
    createdAt,
    salaryRange,
    categories,
    requiredSkills,
  } = currentProject;

  return (
    <div className="bg-gray-50 min-h-screen flex justify-center py-4 sm:py-10 px-4 sm:px-6">
      <div className="max-w-6xl w-full">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <IoArrowBack className="text-xl sm:text-2xl cursor-pointer text-gray-700" onClick={() => navigate(-1)} />
          <div>
            <h1 className="font-semibold text-lg sm:text-xl text-gray-800">Company: {companyName}</h1>
            <p className="text-gray-500">
              {categories?.join(" • ")} • {typeOfEmployment?.join(", ")}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 md:p-8 rounded-lg shadow-lg">
          <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-800">{jobTitle}</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="md:col-span-2">
              <h2 className="font-semibold text-lg mb-2 text-gray-800">Description</h2>
              <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobDescription) }} />

              <h2 className="font-semibold text-lg mb-2 text-gray-800">Intake Notes</h2>
              <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentProject.intakeNotes) }} />
            </div>

            <div className="p-4 sm:p-6 rounded-lg mt-6 md:mt-0">
              <h2 className="font-semibold text-lg mb-4 text-gray-800">About this role</h2>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-gray-700">
                  <span>Date Created</span>
                  <span className="font-bold">{new Date(createdAt).toDateString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Job Type</span>
                  <span
                    className="text-sm font-bold text-right"
                    dangerouslySetInnerHTML={{
                      __html: (() => {
                        if (!typeOfEmployment || typeOfEmployment.length === 0) {
                          return "Employment Type not set";
                        }
                        const half = Math.ceil(typeOfEmployment.length / 2);
                        const firstLine = typeOfEmployment.slice(0, half).join(", ");
                        const secondLine = typeOfEmployment.slice(half).join(", ");
                        return `${firstLine}<br />${secondLine}`;
                      })(),
                    }}
                  />
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Salary</span>
                  <span className="font-bold">
                    ${salaryRange?.min?.toLocaleString()} - ${salaryRange?.max?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* <h2 className="font-semibold text-lg mb-2 text-gray-800">Categories</h2> */}
              {/* <div className="flex flex-wrap gap-2 mb-6">
                {categories?.map((cat, index) => (
                  <span
                    key={index}
                    className="bg-gray-200 text-gray-800 px-3 sm:px-4 py-1 sm:py-2 rounded-md text-sm sm:text-base"
                  >
                    {cat}
                  </span>
                ))}
              </div> */}

              {/* <h2 className="font-semibold text-lg mb-2 text-gray-800">Required Skills</h2> */}
              {/* <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3">
                {requiredSkills?.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-200 text-gray-800 px-2 sm:px-4 py-1 sm:py-2 rounded-md text-center text-sm sm:text-base"
                  >
                    {skill}
                  </span>
                ))}
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
