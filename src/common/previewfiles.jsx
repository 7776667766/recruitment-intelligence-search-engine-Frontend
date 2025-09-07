import React from "react";
import { MdDeleteOutline } from "react-icons/md";
// import fileIcon from '../assets/file_icon.png';

function Preview_files({ files, setFiles }) {
  const handleRemoveFile = (fileIndex) => {
    const updatedFiles = [...files];
    updatedFiles.splice(fileIndex, 1);
    setFiles(updatedFiles);

    // Clear the file input to allow re-uploading the same file
    const fileInput = document.getElementById("fileUpload");
    if (fileInput) {
      fileInput.value = "";
    }
  };
  return (
    <div className="my-2">
      {files?.map((file, index) => (
        <div
          key={index}
          className="flex justify-between flex-wrap border-1 border-[#E7E7E7] items-center p-4 bg-white rounded-lg mb-2 shadow-sm"
        >
          <div className="flex items-center gap-3">
            {/* <img src={fileIcon} alt="PDF Icon" className="w-[37px] h-[37px]" /> */}
            <div>
              <h1 className="text-sm font-semibold">{file.name}</h1>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <MdDeleteOutline
            className="w-[22px] h-[22px] text-[#6D6D6D] cursor-pointer"
            onClick={() => handleRemoveFile(index)}
          />
        </div>
      ))}
    </div>
  );
}

export default Preview_files;
