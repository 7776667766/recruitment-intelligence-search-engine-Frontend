import Cards from "../../common/cards";
import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import ChooseCard from "../../common/chooseCards";

function ChooseProject() {
  const [data, setdata] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const navigate = useNavigate();

  return (
    <>
      <div className="m-4">
        {/* margin to add spaces */}
        <div className="flex justify-between flex-wrap">
          {/* top div */}
          <h1 className="text-xl font-bold">Projects List</h1>
          <button
            // onClick={() => navigate("/create-project")} // Navigate on click
            className="bg-black font-semibold text-white px-4 py-2 rounded-lg cursor-pointer"
          >
            Choose Project
          </button>
        </div>

        <div className="bg-zinc-50">
          <div className="p-4 mt-2">
            {/* inner margin */}
            <div className="m-5 flex justify-between flex-wrap">
              {/* inner div above cards */}

              <h1 className="w-[177px] h-[24px] text-[20px] font-semibold leading-[120%]  text-[#25324B]">
                Total Projects : 19
              </h1>
              <span className=" relative text-gray-500">
                <input
                  type="text"
                  placeholder="Search Project"
                  className="px-10 py-2 outline outline-1 outline-gray-300 rounded"
                />
                <CiSearch className="absolute top-2 left-2 text-2xl" />
              </span>
            </div>
            {/* cards div */}
            <div className="grid grid-col-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {/* card  */}
              {data.map(() => (
                <ChooseCard />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ChooseProject;
