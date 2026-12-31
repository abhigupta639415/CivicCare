// One way in to the data for the whole app. It comes from the server, except in two cases, when it
// is sample data kept in the browser: a build with VITE_USE_MOCK=true, and a visitor in the demo.
import { isDemoAccount } from "../utils/demo";
import * as mockApi from "./mockApi";
import * as realApi from "./client";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const usual = USE_MOCK ? mockApi : realApi;

/** Whether the person who is logged in is one of the sample people. */
export const isDemo = () => !USE_MOCK && (localStorage.getItem("civiccare_token") || "").startsWith(mockApi.TOKEN_PREFIX);

const call = (name) => (...args) => (isDemo() ? mockApi : usual)[name](...args);

export const { DEPARTMENTS, CATEGORIES } = usual;

export const loginApi = (details) => (isDemoAccount(details) ? mockApi : usual).loginApi(details);
export const signupApi = usual.signupApi;
export const forgotPasswordApi = usual.forgotPasswordApi;
export const resetPasswordApi = usual.resetPasswordApi;
export const getMeApi = call("getMeApi");
export const getIssues = call("getIssues");
export const getPublicIssues = call("getPublicIssues");
export const getIssueById = call("getIssueById");
export const createIssue = call("createIssue");
export const updateIssueStatus = call("updateIssueStatus");
export const assignIssue = call("assignIssue");
export const toggleUpvote = call("toggleUpvote");
export const confirmResolution = call("confirmResolution");
export const getWorkers = call("getWorkers");
export const getStaffCodes = call("getStaffCodes");
export const createStaffCode = call("createStaffCode");
export const cancelStaffCode = call("cancelStaffCode");
export const getNotifications = call("getNotifications");
export const markNotificationRead = call("markNotificationRead");
export const markAllNotificationsRead = call("markAllNotificationsRead");
export const getDashboardStats = call("getDashboardStats");
export const checkDuplicates = call("checkDuplicates");
export const classifyPreview = call("classifyPreview");
export const reverseGeocode = call("reverseGeocode");
export const mergeIssues = call("mergeIssues");
export const flagIssue = call("flagIssue");
export const uploadImages = call("uploadImages");
