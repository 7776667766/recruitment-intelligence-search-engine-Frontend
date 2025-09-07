import React, { useEffect, useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import DeleteModal from "../../common/deleteModel";
import axios from "axios"; // Make sure to install axios
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../store/useAuthStore";
const BASEURL = import.meta.env.VITE_BASE_URL;
import useUIStore from "../../store/useUIStore";
import { Link } from "react-router-dom";
import TwoFactorToggle from "../../components/Auth/TwoFactorToggle";

const SignupSchema = Yup.object().shape({
  name: Yup.string().min(2, "Too Short!").max(50, "Too Long!").required("Required"),
  email: Yup.string().email("Invalid email").required("Required"),
});

function ProfileDetails() {
  const { user, updateUserProfile, uploadProfilePicture, logout } = useUserStore();
  const { formLoading, setFormLoading } = useUIStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/forgot-password");
  };

  const [profilePicture, setProfilePicture] = useState(null);
  const [initialValues, setInitialValues] = useState({
    name: "",
    number: "",
    email: "",
    birthdate: "",
    gender: "",
  });

  useEffect(() => {
    if (user) {
      setInitialValues({
        name: user.name || "",
        number: user.phone || "",
        email: user.email || "",
        birthdate: "",
        gender: user.gender || "",
      });
      if (user.profilePicture) {
        setProfilePicture(user.profilePicture);
      }
    }
  }, [user]);

  const handleProfilePictureChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      await uploadProfilePicture(file);
    }
  };

  // const handleSubmit = async (values) => {
  //   const updateData = {
  //     ...values,
  //     phone: values.number,
  //     profilePicture: user?.profilePicture, // Already globally managed
  //   };

  //   if (updateData.password === "********") delete updateData.password;

  //   await updateUserProfile(updateData);
  // };

  const handleSubmit = async (values) => {
    try {
      setFormLoading(true);

      const updateData = {
        ...values,
        phone: values.number,
        profilePicture: user?.profilePicture,
      };

      if (updateData.password === "********") delete updateData.password;

      await updateUserProfile(updateData);
      toast.dismiss();
      toast.success("Profile udpdated successfully");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteProfile = async () => {
    try {
      const token = localStorage.getItem("auth-token");

      if (!token) {
        toast.error("Unauthorized. Please log in again.");
        return;
      }

      await axios.post(
        `${BASEURL}/auth/delete-profile`,
        { userId: user._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success("Account deleted successfully");

      logout(); // clear Zustand store + localStorage
      window.location.href = "/login"; // redirect
    } catch (error) {
      console.error("Error deleting profile:", error);
      toast.error(error?.response?.data?.message || "Failed to delete profile");
    }
  };

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">Basic Information</h2>
          <p className="text-gray-600">This is your personal information that you can update anytime.</p>
        </div>
        <button
          type="submit"
          form="profileForm"
          className={`bg-gray-900 text-white py-2 px-6 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 ${
            formLoading ? "opacity-70 cursor-not-allowed" : ""
          }`}
          disabled={formLoading}
        >
          {formLoading && (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          )}
          {formLoading ? "Updating..." : "Update Profile"}
        </button>
      </div>

      <div className="border-t border-gray-200 pt-6 pb-4">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-1/4 mb-4 md:mb-0">
            <h3 className="font-semibold mb-1">Profile Photo</h3>
            <p className="text-gray-600 text-sm">
              This image will be shown publicly as your profile picture, it will help recruiters recognize you!
            </p>
          </div>
          <div className="md:w-3/4 md:pl-8">
            <div className="relative w-24 h-24 bg-gray-200 flex items-center justify-center rounded">
              {profilePicture ? (
                <img src={profilePicture} alt="Profile" className="w-full h-full object-cover rounded" />
              ) : (
                <svg className="w-10 h-10 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="profilePictureUpload"
                onChange={handleProfilePictureChange}
              />
              <label
                htmlFor="profilePictureUpload"
                className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md cursor-pointer"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-1/4 mb-4 md:mb-0">
            <h3 className="font-semibold">Personal Details</h3>
          </div>
          <div className="md:w-3/4 md:pl-8">
            <Formik
              initialValues={initialValues}
              validationSchema={SignupSchema}
              onSubmit={handleSubmit}
              enableReinitialize={true}
            >
              {({ errors, touched }) => (
                <Form id="profileForm" className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">
                          Name <span className="text-red-500">*</span>
                        </label>
                        <Field name="name" className="w-full p-2 border border-gray-300 rounded" />
                        {errors.name && touched.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grfid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">
                          Phone Number <span className="text-red-500"></span>
                        </label>
                        <Field type="number" name="number" className="w-full p-2 border border-gray-300 rounded" />
                        {errors.number && touched.number && (
                          <p className="text-red-500 text-xs mt-1">{errors.number}</p>
                        )}
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <Field
                          name="email"
                          type="email"
                          readOnly // ✅ This prevents editing
                          className="w-full p-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed"
                        />
                        {errors.email && touched.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    {/* <div>
                      <label className="block font-semibold mb-1">Password (Optional)</label>
                      <Field
                        name="password"
                        type="password"
                        placeholder="Leave blank to keep current password"
                        className="w-full md:w-1/2 p-2 border border-gray-300 rounded"
                      />
                      {errors.password && touched.password && (
                        <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                      )}
                    </div> */}
                  </div>
                </Form>
              )}
            </Formik>
            <div className="flex flex-col md:flex-row justify-between mt-8">
              {/* <button className="text-gray-600 underline mb-4 md:mb-0">Change Password</button> */}
              <button
                className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors"
                onClick={() => setIsModalOpen(true)}
              >
                Close Account
              </button>

              <button onClick={handleClick} className="text-black underline py-2 px-4 rounded">
                Change Password
              </button>
            </div>
          </div>
        </div>
        <DeleteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onDelete={handleDeleteProfile} />
        <TwoFactorToggle />
      </div>
    </div>
  );
}

export default ProfileDetails;
