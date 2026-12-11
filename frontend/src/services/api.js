import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  withCredentials: true,
});

// ✅ Public routes — never attach token
const PUBLIC_ROUTES = ["users/login/", "users/register/"];

// ✅ Attach token to all protected routes
API.interceptors.request.use((config) => {
  const isPublic = PUBLIC_ROUTES.some((route) =>
    config.url.includes(route)
  );
  if (!isPublic) {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ✅ Student API calls
export const fetchQuestions = () => API.get("assessment/questions/");
export const submitAssessment = (data) => API.post("assessment/submit/", data);
export const getAssessmentResult = () => API.get("assessment/result/");
export const getRecommendations = () => API.get("assessment/recommendations/");
export const getRecommendedTasks = () => API.get("assessment/recommended-tasks/");
export const getSubmissionHistory = () => API.get("assessment/submission-history/");
export const getStudentAnalytics = () => API.get("assessment/analytics/");
// ✅ Chatbot
export const sendChatMessage = (message) =>
  API.post("assessment/chatbot/", { message });

// ✅ Mentor API calls
export const getMentorSubmissions = () =>
  API.get("assessment/mentor/submissions/");

export const saveMentorFeedback = (submissionId, data) =>
  API.post(`assessment/mentor/feedback/${submissionId}/`, data);

export const getMentorStudentProgress = () =>
  API.get("assessment/mentor/student-progress/");

// ✅ Portfolio — returns a PDF file
export const downloadPortfolio = () =>
  API.get("assessment/portfolio/", {
    responseType: "blob", // Important — tells axios to expect a file
  });

// ✅ Admin
export const getAdminStats = () =>
  API.get("assessment/admin-stats/");

export default API;