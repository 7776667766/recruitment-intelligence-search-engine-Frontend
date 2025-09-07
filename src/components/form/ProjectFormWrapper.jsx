import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import StepOne from "../../components/form/StepOne";
import Stepper from "../../components/form/Stepper";
import StepTwo from "../../components/form/StepTwo";
import useUIStore from "../../store/useUIStore";
import useProjectStore from "../../store/useProjectStore";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../store/useAuthStore";
import FeatureUsageProgress from "../../common/FeatureUsageProgress";

export default function ProjectFormWrapper({ mode = "create", initialData = null, projectId = null }) {
  const navigate = useNavigate();
  const { formLoading } = useUIStore();
  const [subscriptionReady, setSubscriptionReady] = useState(false);
  const { createProject, updateProject, projectsCount, fetchProjectsCount } = useProjectStore();

  // Use the new subscription-based methods
  const { subscription, fetchSubscription, getFeatureUsage, getFeatureRemaining } = useUserStore();

  // Step 1: Fetch subscription on mount
  useEffect(() => {
    const init = async () => {
      await fetchSubscription();
      setSubscriptionReady(true);
    };

    init();
  }, [fetchSubscription]);

  // Get feature usage data
  const featureKey = "create_project";
  const { used, limit } = getFeatureUsage(featureKey);
  const remaining = getFeatureRemaining(featureKey);

  const [step, setStep] = useState(0);
  const [minSalary, setMinSalary] = useState(initialData?.salaryRange?.min || 0);
  const [maxSalary, setMaxSalary] = useState(initialData?.salaryRange?.max || 0);
  const [selectedSkills, setSelectedSkills] = useState(initialData?.requiredSkills || []);
  const [employmentTypes, setEmploymentTypes] = useState(() => {
    const defaultTypes = {
      fullTime: false,
      partTime: false,
      remote: false,
      internship: false,
      contract: false,
      onsite: false,
    };

    if (initialData?.typeOfEmployment) {
      for (const key in defaultTypes) {
        const map = {
          fullTime: "Full-Time",
          partTime: "Part-Time",
          remote: "Remote",
          internship: "Internship",
          contract: "Contract",
          onsite: "OnSite",
        };
        defaultTypes[key] = initialData.typeOfEmployment.includes(map[key]);
      }
    }

    return defaultTypes;
  });

  useEffect(() => {
    if (mode === "create") {
      // Make sure we have the latest project count
      fetchProjectsCount();

      // Make sure we have the latest subscription data
      fetchSubscription();
    }
  }, [fetchProjectsCount, fetchSubscription, mode]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      companyName: initialData?.companyName || "",
      jobTitle: initialData?.jobTitle || "",
      category: initialData?.categories?.[0] || "",
      jobDescription: initialData?.jobDescription || "",
      intakeNotes: initialData?.intakeNotes || "",
    },
    validationSchema: Yup.object({
      companyName: Yup.string().min(3).required("Company name is required"),
      jobTitle: Yup.string().min(5).required("Job title is required"),
      jobDescription: Yup.string().required("Job description is required"),
    }),
    onSubmit: (values) => {
      const payload = {
        ...values,
        salaryRange: {
          min: minSalary,
          max: maxSalary,
        },
        skills: selectedSkills,
        employmentTypes,
      };

      if (mode === "edit" && projectId) {
        updateProject(projectId, payload, navigate);
      } else {
        createProject(payload, navigate);
      }
    },
  });

  const handleNext = async () => {
    const errors = await formik.validateForm();

    if (step === 0) {
      const requiredFields = ["companyName", "jobTitle", "category"];
      const hasErrors = requiredFields.some((field) => errors[field]);

      if (!hasErrors) {
        setStep(1);
      } else {
        formik.setTouched({
          companyName: true,
          jobTitle: true,
          category: true,
        });
      }
    } else {
      formik.handleSubmit();
    }
  };

  const handlePrev = () => step > 0 && setStep(step - 1);

  // Calculate percentage for progress bar

  return (
    <div className="bg-gray-100 p-4 sm:p-6 max-w-screen-xl mx-auto">
      {mode === "create" && (
        <FeatureUsageProgress featureName="Project Creation" used={used} limit={limit} subscription={subscription} />
      )}

      <Stepper step={step} />
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="bg-white rounded-lg shadow-sm border">
          {step === 0 && (
            <StepOne
              formik={formik}
              minSalary={minSalary}
              maxSalary={maxSalary}
              setMinSalary={setMinSalary}
              setMaxSalary={setMaxSalary}
              employmentTypes={employmentTypes}
              setEmploymentTypes={setEmploymentTypes}
              selectedSkills={selectedSkills}
              setSelectedSkills={setSelectedSkills}
              loading={formLoading}
            />
          )}

          {step === 1 && <StepTwo formik={formik} loading={formLoading} />}

          <div className="flex justify-between items-center p-6 bg-gray-50 rounded-b-lg">
            {step > 0 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100"
                disabled={formLoading}
              >
                Previous
              </button>
            ) : (
              <div />
            )}

            {step === 0 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 w-[151px] py-2 bg-black text-white rounded-md hover:bg-yellow-600"
                disabled={formLoading || (mode === "create" && remaining <= 0)}
              >
                {formLoading ? "Checking..." : "Next"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => formik.handleSubmit()}
                className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800"
                disabled={formLoading || (mode === "create" && remaining <= 0)}
              >
                {formLoading ? (
                  <div className="flex items-center">Saving...</div>
                ) : mode === "edit" ? (
                  "Update"
                ) : (
                  "Submit"
                )}
              </button>
            )}
          </div>
        </div>
      </form>

      {mode === "create" && remaining <= 0 && (
        <div className="mt-4 text-center">
          <a
            href="/subscription"
            className="inline-block px-5 py-2 bg-yellow text-white rounded-md hover:bg-yellow-600"
          >
            Upgrade Plan
          </a>
        </div>
      )}
    </div>
  );
}
