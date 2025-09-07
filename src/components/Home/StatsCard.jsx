import React from "react";
import { Link } from "react-router-dom"; // <-- Import Link for routing

import BoxIconCrown from "../../assets/BoxIcon.png";
import BoxIcon2 from "../../assets/BoxIcon (2).png";
import BoxIcon3 from "../../assets/BoxIcon (3).png";
import BoxIcon4 from "../../assets/BoxIcon (4).png";

const StatsCard = ({ title, value, change, changeText, positive, link }) => {
  const getImageForTitle = (title) => {
    const imageMap = {
      "Open Positions": BoxIconCrown,
      "Candidates Evaluated": BoxIcon2,
      "Rejected Candidates": BoxIcon3,
      "Interview Scheduled": BoxIcon4,
    };

    return imageMap[title] || BoxIcon2;
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex justify-between items-center mb-2">
          <p className="text-[16px] font-medium text-gray-600">{title}</p>
          <div className="w-8 h-8 flex items-center justify-center rounded">
            <img src={getImageForTitle(title)} alt="icon" className="w-full h-full object-contain" />
          </div>
        </div>
        <p className="text-[20px] font-bold">{value}</p>
        {/* <div className="mt-2 text-[14px] font-medium">
          <span className={positive ? "text-green-600" : "text-red-600"}>{change}</span>
          <span className="text-xs text-gray-500 ml-1">{changeText}</span>
        </div> */}
      </div>

      {/* {link && ( */}
      <Link to={link} className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline">
        See Details →
      </Link>
      {/* )} */}
    </div>
  );
};

export default StatsCard;
