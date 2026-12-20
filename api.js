
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const checkBackendHealth = async () => {
  try {
    const response = await API.get("/api/health");
    return response.data;
  } catch (error) {
    console.error("Backend connection failed:", error);
    throw error;
  }
};
export const extractResumeText = async (file) => {
  const formData = new FormData();

  formData.append("resume", file);

  try {
    const response = await API.post(
      "/api/extract-resume",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Resume extraction failed:", error);
    console.error("Backend error message:", error.response?.data);
    console.error("HTTP status:", error.response?.status);
    throw error;
  }
};
export const analyzeResume = async (
  resumeText,
  jobRole,
  jobDescription
) => {
  const response = await API.post("/api/analyze-resume", {
    resume_text: resumeText,
    job_role: jobRole,
    job_description: jobDescription,
  });

  return response.data;
};
export const getAnalyses = async () => {
  const response = await API.get("/api/analyses");
  return response.data;
};
export default API;
