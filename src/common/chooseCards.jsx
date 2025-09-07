import React, { useState, useRef, useEffect } from "react";
import { HiDotsHorizontal, HiOutlineBookmark } from "react-icons/hi";
import Rectangle from "../common/Rectangle 58.png";
import { useNavigate } from "react-router-dom";
import DeleteModal from "./deleteModel";

function ChooseCard() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div className="bg-white lg:w-[380px] lg:h-[340px]">
      <div ref={menuRef} className="relative">
        <label className="absolute right-6 top-6 cursor-pointer">
          <input type="checkbox" onChange={toggleMenu} />
          {/* <HiDotsHorizontal className="text-gray-500 hover:text-gray-700 text-lg" /> */}
        </label>
      </div>

      {/* Header with logo and title jb */}
      <div className="flex items-start mb-4 m-6 pt-1">
        <div className="flex-shrink-0 mr-4">
          <img src={Rectangle} alt="Company logo" className="w-[47px] h-[49px]  rounded" />
        </div>

        <div className="flex-grow ">
          <h2 className="w-[133px] h-[33px] text-[14px] font-semibold">Senior Product Designer - Growth</h2>
          <div className="flex items-center mt-2">
            <span className="font-medium text-[12px] w-[59px] h-[15px]">Paklogics</span>
            <span className="font-bold text-[10px] w-[49px] h-[12px]">Full-Time</span>
          </div>
          <p className="mt-1 h-[12px] w-[182px] text-[10px] font-medium text-[#666766]">
            # 4 More Openings at this company
          </p>
        </div>
      </div>

      {/* Job details section */}
      <div className="m-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-[14px] font-bold">About the Job:</h3>
        </div>

        <p
          className="font-medium
 text-[10px] w-[294px]  text-[10px] text-[#7C7C7C]"
        >
          At Google, we follow a simple but vital premise: Focus on the user and all else will follow. Google's
          Interaction Designers take complex tasks and make them intuitive and easy-to-use for billions of people around
          the globe. Throughout the design process.{" "}
          <button className="font-semibold text-black underline hover:no-underline">Read More</button>
        </p>
      </div>

      <DeleteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsModalOpen(false);
        }}
      />

      {/* Footer with actions */}
    </div>
  );
}

export default ChooseCard;
