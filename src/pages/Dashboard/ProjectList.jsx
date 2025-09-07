import React, { useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import useProjectStore from "../../store/useProjectStore";
import Cards from "../../common/cards";
import Loader from "../../components/Loader";
import useUserStore from "../../store/useAuthStore";
import toast from "react-hot-toast";

function ProjectList() {
  const navigate = useNavigate();

  const { user } = useUserStore();

  useEffect(() => {
    if (user && !user.planId) {
      toast.dismiss(); // close all toasts
      toast.error("No subscription plan found. Please select a plan to continue.");
      navigate("/subscription");
    }
  }, [user]);

  const { projects, fetchProjects, loading, error } = useProjectStore() || [];
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user?.planId) {
      fetchProjects();
    }
  }, [user?.planId]);

  const filteredProjects = projects?.filter(
    (project) =>
      project?.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="m-4">
      <div className="flex justify-between flex-wrap">
        <h1 className="text-xl font-bold">Projects List</h1>
        <button
          onClick={() => navigate("/create-project")}
          className="bg-black font-semibold text-white px-4 py-2 rounded-lg cursor-pointer"
        >
          Create Project
        </button>
      </div>

      <div className="bg-zinc-50">
        <div className="p-4 mt-2">
          <div className="m-5 flex justify-between flex-wrap">
            <h1 className="text-[20px] font-semibold text-[#25324B]">Total Projects : {filteredProjects?.length}</h1>
            <span className="relative text-gray-500">
              <input
                type="text"
                placeholder="Search Project by title or company"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-10 py-2 outline outline-1 outline-gray-300 rounded"
              />
              <CiSearch className="absolute top-2 left-2 text-2xl" />
            </span>
          </div>

          {loading && <Loader />}
          {/* {error && <p className="text-red-500 m-4">{error}</p>} */}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProjects?.map((project) => (
              <Cards key={project._id} project={project} />
            ))}
          </div>

          {!loading && filteredProjects?.length === 0 && <p className="m-4 text-gray-500">No projects found.</p>}
        </div>
      </div>
    </div>
  );
}

export default ProjectList;
