import React from "react";
import Avatar from "../../assets/Avatar.png";

const NotificationsPage = () => {
  return (
    <div className="w-full mx-auto p-4 bg-white">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-medium">Notifications (3 unread)</h2>
        <div className="flex items-center">
          <input type="checkbox" id="selectAll" className="mr-2" />
          <label htmlFor="selectAll" className="text-sm">
            Select all
          </label>
        </div>
      </div>
      <p className="text-gray-500 text-sm mb-6">Here is a list that show all the notifications.</p>

      <div className="mb-4">
        <h3 className="text-sm font-medium mb-3">Today</h3>

        <NotificationItem
          time="3min ago"
          message="Your payment invoice request has been approved by Admin"
          unread={true}
        />

        <NotificationItem
          time="10min ago"
          message="Your payment invoice request has been approved by Admin"
          unread={true}
        />

        <NotificationItem
          time="1hr ago"
          message="Your payment invoice request has been approved by Admin"
          unread={true}
        />

        <NotificationItem
          time="5hr ago"
          message="Your payment invoice request has been approved by Admin"
          unread={false}
        />
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3">Yesterday 18th November, 2022</h3>

        <NotificationItem
          time="1day ago"
          message="Your payment invoice request has been approved by Admin"
          unread={false}
        />

        <NotificationItem
          time="1day ago"
          message="Your payment invoice request has been approved by Admin"
          unread={false}
        />

        <NotificationItem
          time="1day ago"
          message="Your payment invoice request has been approved by Admin"
          unread={false}
        />
      </div>
    </div>
  );
};

const NotificationItem = ({ message, time, unread }) => {
  return (
    <div
      className={`flex items-center justify-between p-4 mb-2 rounded-lg ${unread ? "bg-gray-50" : "bg-white border border-gray-100"}`}
    >
      <div className="flex items-center flex-1">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 mr-3">
          <img src={Avatar} alt="Profile" className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-sm">{message}</p>
          <p className="text-xs text-gray-500 mt-1">{time}</p>
        </div>
      </div>

      <div className="flex items-center ml-4">
        {unread && <div className="w-2 h-2 bg-blue-500 rounded-full mr-4"></div>}
        <button className="text-gray-400 hover:text-gray-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default NotificationsPage;
