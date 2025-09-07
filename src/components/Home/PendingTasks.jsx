// components/dashboard/PendingTasks.jsx
import React from "react";
import { Link } from "react-router-dom";

const PendingTasks = ({ tasks }) => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <div className="flex justify-between items-center">
      <h2 className="text-lg font-bold mb-4">Pending Tasks</h2>
      <Link to="/InterviewSchedule" className="text-blue-500 underline text-sm font-bold">
        See Details
      </Link>
    </div>
    {tasks.length === 0 ? (
      <p className="text-gray-500 text-sm">No Interviews Found.</p>
    ) : (
      <ul className="space-y-4">
        {tasks.map((task, index) => (
          <li key={index} className="flex border-b border-gray-200 pb-4">
            <div className="flex-shrink-0 bg-gray-50 p-2 rounded-md text-center mr-4 w-16">
              <span className="text-gray-500 text-sm block">{task.date}</span>
              <span className="text-gray-900 text-2xl font-bold block">{task.day}</span>
            </div>
            <div className="flex-grow">
              <span className="text-gray-900 font-semibold block text-[16px]">{task.title}</span>
              <span className="text-gray-500 text-[12px] font-medium block mt-1">{task.role}</span>
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
); 

export default PendingTasks;
