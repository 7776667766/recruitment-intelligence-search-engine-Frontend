import React, { useState } from "react";
import logo from "../../assets/logo.png";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import useUserStore from "../../store/useAuthStore";
import useUIStore from "../../store/useUIStore";
import EyeToggle from "../../common/eyeIcon";

const SignupSchema = Yup.object().shape({
  fullName: Yup.string().min(2, "Too Short!").max(50, "Too Long!").required("Required"),
  email: Yup.string().email("Invalid email").required("Required"),
  password: Yup.string().required("No password provided.").min(8, "Password is too short - should be 8 chars minimum."),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm Password is required"),
  agreeToTerms: Yup.boolean().required("Required").oneOf([true], "You must agree to the terms and conditions"),
});

function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { formLoading, setFormLoading } = useUIStore();
  const navigate = useNavigate();
  const register = useUserStore((state) => state.register);

  const handleSubmit = async (values) => {
    try {
      setFormLoading(true);
      const payload = {
        name: values.fullName,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        role: "recruiter",
      };
      await register(payload, navigate);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-8 py-6">
        <img src={logo} alt="Rise Logo" className="h-16" />
        <p className="text-sm">
          Already have an account?
          <Link to="/login" className="font-semibold text-black ml-1">
            Sign in
          </Link>
        </p>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-semibold">Sign Up</h1>
            <p className="text-gray-600 mt-2">Sign up now to get started with an account</p>
          </div>

          <Formik
            initialValues={{
              fullName: "",
              email: "",
              password: "",
              confirmPassword: "",
              agreeToTerms: false,
            }}
            validationSchema={SignupSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched }) => (
              <Form>
                <div className="mb-4">
                  <label htmlFor="fullName" className="block text-sm font-medium text-left mb-1">
                    Full Name
                  </label>
                  <Field
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your Name"
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  {errors.fullName && touched.fullName && (
                    <p className="text-red-500 text-xs text-left mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm font-medium text-left mb-1">
                    Email
                  </label>
                  <Field
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  {errors.email && touched.email && (
                    <p className="text-red-500 text-xs text-left mt-1">{errors.email}</p>
                  )}
                </div>

                <div className="mb-4 relative">
                  <label htmlFor="password" className="block text-sm font-medium text-left mb-1">
                    Password
                  </label>
                  <Field
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••"
                    className="w-full p-2 border border-gray-300 rounded pr-10 focus:outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  <EyeToggle visible={showPassword} toggle={() => setShowPassword(!showPassword)} />
                  {errors.password && touched.password && (
                    <p className="text-red-500 text-xs text-left mt-1">{errors.password}</p>
                  )}
                </div>

                <div className="mb-6 relative">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-left mb-1">
                    Confirm Password
                  </label>
                  <Field
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••"
                    className="w-full p-2 border border-gray-300 rounded pr-10 focus:outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  <EyeToggle
                    visible={showConfirmPassword}
                    toggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                  {errors.confirmPassword && touched.confirmPassword && (
                    <p className="text-red-500 text-xs text-left mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                <div className="flex items-start mb-6">
                  <div className="flex items-start">
                    <Field
                      type="checkbox"
                      id="agreeToTerms"
                      name="agreeToTerms"
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded mt-1"
                    />
                  </div>
                  <label htmlFor="agreeToTerms" className="ml-2 block text-sm text-gray-500">
                    I agree to the{" "}
                    <a
                      href="https://userisenow.com/terms-and-conditions"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-black underline"
                    >
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href="https://userisenow.com/terms-and-conditions"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-black underline"
                    >
                      Privacy Policies
                    </a>{" "}
                    of the website
                  </label>
                </div>
                {errors.agreeToTerms && touched.agreeToTerms && (
                  <p className="text-red-500 text-xs text-left mt-1 mb-4">{errors.agreeToTerms}</p>
                )}

                <button
                  type="submit"
                  disabled={formLoading}
                  className={`w-full bg-black text-white py-2 px-4 rounded-md transition-colors ${
                    formLoading ? "opacity-70 cursor-not-allowed" : "hover:bg-gray-800"
                  }`}
                >
                  {formLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Signing up...
                    </span>
                  ) : (
                    "Sign up"
                  )}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
