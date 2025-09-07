import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import { format, parseISO, addMinutes, startOfDay } from "date-fns";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const BASEURL = import.meta.env.VITE_BASE_URL;

const InterviewScheduler = () => {
  const { id, projectId } = useParams();
  const navigate = useNavigate();

  const [candidateData, setCandidateData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(true);

  const generateICSContent = (interviewData) => {
    const { interviewDate, interviewTime, interviewDuration, interviewDetails, candidateName, candidateEmail } =
      interviewData;

    if (!interviewDate || !interviewTime) {
      toast.error("Interview date or time is missing. Please select time or date");
    }

    // Create start and end datetime
    const startDateTime = new Date(`${interviewDate}T${interviewTime}:00`);
    const endDateTime = addMinutes(startDateTime, interviewDuration);

    // Format dates for ICS (YYYYMMDDTHHMMSSZ format in UTC)
    const formatICSDate = (date) => {
      return date
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    };

    const startDateTimeUTC = formatICSDate(startDateTime);
    const endDateTimeUTC = formatICSDate(endDateTime);
    const createdDateTime = formatICSDate(new Date());

    // Generate unique ID for the event
    const eventId = `interview-${id}-${Date.now()}@yourcompany.com`;

    // ICS content
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Your Company//Interview Scheduler//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${eventId}`,
      `DTSTART:${startDateTimeUTC}`,
      `DTEND:${endDateTimeUTC}`,
      `DTSTAMP:${createdDateTime}`,
      `SUMMARY:Interview with ${candidateName}`,
      `DESCRIPTION:Interview scheduled with ${candidateName}${candidateEmail ? ` (${candidateEmail})` : ""}${interviewDetails ? `\\n\\nDetails: ${interviewDetails.replace(/\n/g, "\\n")}` : ""}`,
      `LOCATION:Online/Office (TBD)`,
      "STATUS:CONFIRMED",
      "SEQUENCE:0",
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "DESCRIPTION:Interview Reminder",
      "ACTION:DISPLAY",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    return icsContent;
  };

  // Function to download ICS file
  const downloadICSFile = (interviewData) => {
    const icsContent = generateICSContent(interviewData);
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `interview-${candidateData?.personalInfo?.fullName?.replace(/\s+/g, "-") || "candidate"}-${interviewData.interviewDate}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // Function to generate Google Calendar URL
  const generateGoogleCalendarUrl = (interviewData) => {
    const { interviewDate, interviewTime, interviewDuration, interviewDetails, candidateName, candidateEmail } =
      interviewData;

    if (!interviewDate || !interviewTime) {
      toast.error("Interview date or time is missing. Please select time or date");
    }

    const startDateTime = new Date(`${interviewDate}T${interviewTime}:00`);
    const endDateTime = addMinutes(startDateTime, interviewDuration);

    // Format for Google Calendar (YYYYMMDDTHHMMSSZ)
    const formatGoogleDate = (date) => {
      return date
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    };

    const startFormatted = formatGoogleDate(startDateTime);
    const endFormatted = formatGoogleDate(endDateTime);

    const title = encodeURIComponent(`Interview with ${candidateName}`);
    const details = encodeURIComponent(
      `Interview scheduled with ${candidateName}${candidateEmail ? ` (${candidateEmail})` : ""}${
        interviewDetails ? `\n\nDetails: ${interviewDetails}` : ""
      }`,
    );

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startFormatted}/${endFormatted}&details=${details}&location=Online/Office%20(TBD)`;
  };

  // Formik validation schema with fixed date validation

  const validationSchema = Yup.object({
    interviewDate: Yup.date()
      .required("Interview date is required")
      .test("not-past-date", "Interview date cannot be in the past", function (value) {
        if (!value) return true;
        const today = startOfDay(new Date());
        const selectedDate = startOfDay(new Date(value));
        return selectedDate >= today;
      }),
    interviewTime: Yup.string()
      .required("Interview time is required")
      .test("valid-time-for-today", "Interview time must be in the future for today's date", function (value) {
        const { interviewDate } = this.parent;
        if (!interviewDate || !value) return true;

        const today = startOfDay(new Date());
        const selectedDate = startOfDay(new Date(interviewDate));

        if (selectedDate.getTime() === today.getTime()) {
          const [hours, minutes] = value.split(":").map(Number);
          const now = new Date();
          const selectedDateTime = new Date();
          selectedDateTime.setHours(hours, minutes, 0, 0);

          return selectedDateTime > now;
        }

        return true;
      }),
    interviewDuration: Yup.number().required("Duration is required").positive("Duration must be positive"),
    interviewDetails: Yup.string().max(500, "Details must be less than 500 characters"),
  });
  // Initial form values
  const initialValues = {
    interviewDate: format(new Date(), "yyyy-MM-dd"), // Set today as default date
    interviewTime: "",
    interviewDuration: 30,
    interviewDetails: "",
  };

  // Fetch candidate data
  useEffect(() => {
    const fetchCandidateData = async () => {
      setIsFetchingData(true);
      try {
        const token = localStorage.getItem("auth-token");
        const response = await axios.get(`${BASEURL}/resume/candidates/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.status === "success") {
          setCandidateData(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching candidate data:", error);
        toast.error("Could not fetch candidate data");
      } finally {
        setIsFetchingData(false);
      }
    };

    if (id) fetchCandidateData();
  }, [id, projectId]);

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting }) => {
    setIsLoading(true);

    try {
      const token = localStorage.getItem("auth-token");
      const dateTimeString = `${values.interviewDate}T${values.interviewTime}:00`;
      const startDateTime = new Date(dateTimeString);
      const endDateTime = addMinutes(startDateTime, values.interviewDuration);

      // Format the request body according to the backend requirements
      const response = await axios.post(
        `${BASEURL}/interview/interviews-schedule`,
        {
          candidateId: id,
          projectId: projectId,
          interviewDateTime: dateTimeString, // Combined date and time as required by backend
          interviewDuration: values.interviewDuration,
          interviewers: [], // Removed interviewers field as requested
          interviewDetails: values.interviewDetails,
          startTime: values.interviewTime,
          endTime: format(endDateTime, "HH:mm"),
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        },
      );

      if (response.data.status === "success") {
        toast.success("Interview scheduled successfully");

        // Update candidate status
        await axios.post(
          `${BASEURL}/interview/interviews-status`,
          {
            status: "Interview",
            candidateId: id,
            notes: `Interview scheduled for ${format(parseISO(`${values.interviewDate}T${values.interviewTime}:00`), "PPpp")}`,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        navigate(`/all-transcripts/`);
      } else {
        toast.error(response.data.message || "Failed to schedule interview");
      }
    } catch (error) {
      console.error("Error scheduling interview:", error);
      if (error.response && error.response.data) {
        toast.error(error.response.data.message || "Failed to schedule interview");
      } else {
        toast.error("Failed to schedule interview");
      }
    } finally {
      setIsLoading(false);
      setSubmitting(false);
    }
  };

  // Loading state UI
  if (isFetchingData) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 h-16 w-16 mb-4">
            <div className="h-16 w-16 rounded-full border-4 border-white border-t-transparent animate-spin"></div>
          </div>
          <h2 className="text-xl font-medium text-gray-700">Loading candidate data...</h2>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Schedule Interview</h1>
        <p className="text-gray-600">Set up an interview time for your candidate</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
        {candidateData && (
          <div className="mb-8 pb-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Candidate Profile</h2>
              <span className="px-4 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                {candidateData?.jobTitle || "Position Not Specified"}
              </span>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg">
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                    {candidateData?.personalInfo?.fullName?.charAt(0) || "?"}
                  </div>
                </div>
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-gray-800">
                    {candidateData?.personalInfo?.fullName || "Not provided"}
                  </h3>
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-gray-500 mr-2"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      <span className="text-gray-700">
                        {candidateData?.personalInfo?.email || "Email not provided"}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-gray-500 mr-2"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                      </svg>
                      <span className="text-gray-700">
                        {candidateData?.personalInfo?.Phone_number || "Phone not provided"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
          {({ values, isSubmitting, touched, errors }) => (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Interview Details</h2>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="interviewDate" className="block text-sm font-medium text-gray-700 mb-1">
                        Interview Date <span className="text-red-500">*</span>
                      </label>
                      <Field
                        id="interviewDate"
                        name="interviewDate"
                        type="date"
                        className={`w-full px-4 py-3 border ${
                          touched.interviewDate && errors.interviewDate ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:ring-blue-500 focus:border-blue-500`}
                        min={today}
                      />
                      <ErrorMessage name="interviewDate" component="div" className="mt-1 text-sm text-red-600" />
                    </div>

                    <div>
                      <label htmlFor="interviewTime" className="block text-sm font-medium text-gray-700 mb-1">
                        Interview Time <span className="text-red-500">*</span>
                      </label>
                      <Field
                        id="interviewTime"
                        name="interviewTime"
                        type="time"
                        className={`w-full px-4 py-3 border ${
                          touched.interviewTime && errors.interviewTime ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:ring-blue-500 focus:border-blue-500`}
                      />
                      <ErrorMessage name="interviewTime" component="div" className="mt-1 text-sm text-red-600" />
                      {values.interviewDate === today && (
                        <p className="mt-1 text-sm text-amber-600">
                          For today's date, please select a time in the future.
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="interviewDuration" className="block text-sm font-medium text-gray-700 mb-1">
                        Duration (minutes) <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as="select"
                        id="interviewDuration"
                        name="interviewDuration"
                        className={`w-full px-4 py-3 border ${
                          touched.interviewDuration && errors.interviewDuration ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:ring-blue-500 focus:border-blue-500`}
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={45}>45 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={90}>1.5 hours</option>
                        <option value={120}>2 hours</option>
                      </Field>
                      <ErrorMessage name="interviewDuration" component="div" className="mt-1 text-sm text-red-600" />
                    </div>

                    <div>
                      <label htmlFor="interviewDetails" className="block text-sm font-medium text-gray-700 mb-1">
                        Interview Details
                      </label>
                      <Field
                        as="textarea"
                        id="interviewDetails"
                        name="interviewDetails"
                        rows={5}
                        className={`w-full px-4 py-3 border ${
                          touched.interviewDetails && errors.interviewDetails ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:ring-blue-500 focus:border-blue-500`}
                        placeholder="Add any additional information about the interview (agenda, preparation instructions, etc.)"
                      />
                      <ErrorMessage name="interviewDetails" component="div" className="mt-1 text-sm text-red-600" />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Interview Summary</h2>

                    {values.interviewDate || values.interviewTime ? (
                      <div className="space-y-6">
                        <div className="bg-white rounded-lg p-5 shadow-sm">
                          <div className="flex items-center mb-4">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-blue-600"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">Selected Date & Time</h3>
                            </div>
                          </div>
                          <div className="ml-12">
                            {values.interviewDate ? (
                              <p className="text-gray-700">
                                {format(parseISO(values.interviewDate), "EEEE, MMMM d, yyyy")}
                                {values.interviewTime && ` at ${values.interviewTime}`}
                              </p>
                            ) : (
                              <p className="text-gray-500">No date selected</p>
                            )}
                          </div>
                        </div>

                        <div className="bg-white rounded-lg p-5 shadow-sm">
                          <div className="flex items-center mb-4">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-blue-600"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">Duration & Details</h3>
                            </div>
                          </div>
                          <div className="ml-12">
                            <p className="text-gray-700">Duration: {values.interviewDuration} minutes</p>
                            {values.interviewDetails && (
                              <p className="text-gray-700 mt-2">{values.interviewDetails.length > 80 ? "..." : ""}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-12 w-12 text-gray-400 mx-auto mb-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <p className="text-gray-600">Select date and time to see interview details</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="ml-12 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    const interviewData = {
                      interviewDate: values.interviewDate,
                      interviewTime: values.interviewTime,
                      interviewDuration: values.interviewDuration,
                      interviewDetails: values.interviewDetails,
                      candidateName: candidateData?.personalInfo?.fullName || "Candidate",
                      candidateEmail: candidateData?.personalInfo?.email || "",
                    };
                    downloadICSFile(interviewData);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  📥 Download Calendar File (.ics)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const interviewData = {
                      interviewDate: values.interviewDate,
                      interviewTime: values.interviewTime,
                      interviewDuration: values.interviewDuration,
                      interviewDetails: values.interviewDetails,
                      candidateName: candidateData?.personalInfo?.fullName || "Candidate",
                      candidateEmail: candidateData?.personalInfo?.email || "",
                    };
                    window.open(generateGoogleCalendarUrl(interviewData), "_blank");
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-md transition-colors"
                >
                  🗓️ Add to Google Calendar
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-8 justify-end">
                <button
                  type="button"
                  className="border border-gray-300 bg-white rounded-lg px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => navigate(`/evaluate-candidates/${projectId}`)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue to-indigo-600 text-white rounded-lg px-6 py-3 text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-colors"
                  disabled={isLoading || isSubmitting}
                >
                  {isLoading || isSubmitting ? (
                    <div className="flex items-center">
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Scheduling...
                    </div>
                  ) : (
                    "Schedule Interview"
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default InterviewScheduler;
