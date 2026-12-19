// Unified API facade.
// Set VITE_USE_MOCK=true to run with the in-memory mock backend without a server.
import * as mockApi from "./mockApi";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const DEPARTMENTS = mockApi.DEPARTMENTS;
export const CATEGORIES = mockApi.CATEGORIES;

export const loginApi = mockApi.loginApi;
export const signupApi = mockApi.signupApi;
export const getMeApi = mockApi.getMeApi;
export const getIssues = mockApi.getIssues;
export const getPublicIssues = mockApi.getPublicIssues;
export const getIssueById = mockApi.getIssueById;
export const createIssue = mockApi.createIssue;
export const updateIssueStatus = mockApi.updateIssueStatus;
export const assignIssue = mockApi.assignIssue;
export const toggleUpvote = mockApi.toggleUpvote;
export const confirmResolution = mockApi.confirmResolution;
export const getWorkers = mockApi.getWorkers;
export const getNotifications = mockApi.getNotifications;
export const markNotificationRead = mockApi.markNotificationRead;
export const markAllNotificationsRead = mockApi.markAllNotificationsRead;
export const getDashboardStats = mockApi.getDashboardStats;
export const checkDuplicates = mockApi.checkDuplicates;
export const classifyPreview = mockApi.classifyPreview;
export const reverseGeocode = mockApi.reverseGeocode;
export const mergeIssues = mockApi.mergeIssues;
export const flagIssue = mockApi.flagIssue;
export const uploadImages = mockApi.uploadImages;
