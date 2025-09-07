import React, { useState } from "react";
import logo from "../../assets/logo.png";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Loader2, CheckCircle2 } from "lucide-react";

const BASEURL = import.meta.env.VITE_BASE_URL;

const ResetSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Required"),
});

function ResetPassword() {
  const [emailSent, setEmailSent] = useState(false);
  const [lastEmail, setLastEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (values) => {
    try {
      setIsSubmitting(true);
      const res = await axios.post(`${BASEURL}/otp/reset-password/request`, {
        email: values.email.trim(),
      });

      localStorage.setItem("reset-email", values.email);
      setLastEmail(values.email);
      setEmailSent(true);
      toast.success(res.data.message || "Reset link sent!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send reset link");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!lastEmail) return;

    try {
      setIsResending(true);
      const res = await axios.post(`${BASEURL}/otp/reset-password/request`, {
        email: lastEmail.trim(),
      });

      toast.success("Reset link resent!");
    } catch (err) {
      toast.error("Failed to resend reset link");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-8 py-6">
        <img src={logo} alt="Rise Logo" className="h-16" />
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md text-center">
          <h1 className="text-3xl font-semibold mb-2">Reset Password</h1>
          {/* <p className="text-gray-600 mb-6">
            Enter the email you used to create your account and we ll send you a link to reset your password.
          </p> */}

          {/* ✅ After email sent success */}
          {emailSent ? (
            <div className="space-y-4">
              <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto" />
              <p className="text-green-700 font-medium">
                Reset link has been sent to <strong>{lastEmail}</strong>
              </p>
              <p className="text-sm text-gray-500">Didn’t get the email? You can resend it below.</p>

              <button
                onClick={handleResend}
                disabled={isResending}
                className="w-full bg-blue text-white py-2 px-4 rounded-md hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center"
              >
                {isResending ? <Loader2 className="animate-spin w-4 h-4" /> : "Resend Link"}
              </button>
            </div>
          ) : (
            // 📨 Show Form
            <Formik initialValues={{ email: "" }} validationSchema={ResetSchema} onSubmit={handleSubmit}>
              {({ errors, touched }) => (
                <Form>
                  <div className="mb-6 text-left">
                    <label htmlFor="email" className="block text-sm font-medium mb-1">
                      Registered Email
                    </label>
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-400"
                    />
                    {errors.email && touched.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors flex items-center justify-center"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Send Reset Link"}
                  </button>
                </Form>
              )}
            </Formik>
          )}

          {/* ⬅️ Back to login */}
          <Link
            to="/login"
            className="block w-full text-center py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 mt-6"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
