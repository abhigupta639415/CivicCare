// Unified API facade.
// Set VITE_USE_MOCK=true to run entirely with the in-memory mock backend without a server.
import * as mockApi from "./mockApi";
import * as realApi from "./client";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const active = USE_MOCK ? mockApi : realApi;

export const DEPARTMENTS = active.DEPARTMENTS;
export const CATEGORIES = active.CATEGORIES;

export const loginApi = active.loginApi;
export const signupApi = active.signupApi;
export const forgotPasswordApi = active.forgotPasswordApi;
export const resetPasswordApi = active.resetPasswordApi;
export const getMeApi = active.getMeApi;
export const getIssues = active.getIssues;
export const getPublicIssues = active.getPublicIssues;
export const getIssueById = active.getIssueById;
export const createIssue = active.createIssue;
export const updateIssueStatus = active.updateIssueStatus;
export const assignIssue = active.assignIssue;
export const toggleUpvote = active.toggleUpvote;
export const confirmResolution = active.confirmResolution;
export const getWorkers = active.getWorkers;
export const getNotifications = active.getNotifications;
export const markNotificationRead = active.markNotificationRead;
export const markAllNotificationsRead = active.markAllNotificationsRead;
export const getDashboardStats = active.getDashboardStats;
export const checkDuplicates = active.checkDuplicates;
export const classifyPreview = active.classifyPreview;
export const reverseGeocode = active.reverseGeocode;
export const mergeIssues = active.mergeIssues;
export const flagIssue = active.flagIssue;
export const uploadImages = active.uploadImages;
