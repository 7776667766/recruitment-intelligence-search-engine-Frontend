import React from "react";
import DescriptionIcon from "../../assets/descript.png";
import InformationIcon from "../../assets/Info.png";

const Stepper = ({ step }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 px-4 py-6 bg-gray-50 rounded-md space-y-4 sm:space-y-0 sm:space-x-4">
      {/* Step 1 */}
      <div className="flex items-center flex-1 min-w-0">
        <div
          className={`min-w-[3rem] min-h-[3rem] sm:w-16 sm:h-16 flex items-center justify-center rounded-full ${
            step === 0 ? "bg-yellow-500" : "bg-gray-200"
          }`}
        >
          <img src={DescriptionIcon} className="w-8 h-8 sm:w-12 sm:h-12" alt="step-1" />
        </div>
        <div className="ml-3 truncate">
          <p className={`text-sm ${step === 0 ? "text-black font-bold" : "text-gray-400"}`}>Step 1/2</p>
          <h1 className="font-bold text-sm sm:text-base truncate">Job Information</h1>
        </div>
      </div>

      {/* Connecting Line */}
      <div className="hidden sm:flex flex-1 mx-4 h-0.5 bg-gray-200 relative">
        {step === 1 && <div className="absolute inset-0 bg-yellow-500 w-full h-full"></div>}
      </div>

      {/* Step 2 */}
      <div className="flex items-center flex-1 min-w-0">
        <div
          className={`min-w-[3rem] min-h-[3rem] sm:w-12 sm:h-12 flex items-center justify-center rounded-full ${
            step === 1 ? "bg-yellow-500" : "bg-gray-200"
          }`}
        >
          <img src={InformationIcon} className="w-8 h-8 sm:w-12 sm:h-12" alt="step-2" />
        </div>
        <div className="ml-3 truncate">
          <p className={`text-sm ${step === 1 ? "text-black font-bold" : "text-gray-400"}`}>Step 2/2</p>
          <h1 className="font-bold text-sm sm:text-base truncate">Job Description</h1>
        </div>
      </div>
    </div>
  );
};

export default Stepper;
