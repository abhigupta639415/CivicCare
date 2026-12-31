// The demo runs on sample data inside the browser. It never touches the server, so the password
// below is no secret: it opens nothing but the sample data.
export const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO !== "false";
export const DEMO_PASSWORD = "Demo@1234";
export const DEMO_EMAIL = {
  citizen: "citizen@civiccare.com",
  municipal: "municipal@civiccare.com",
  electrician: "electrician@civiccare.com",
  fieldworker: "fieldworker@civiccare.com",
};

export function isDemoAccount({ email, password }) {
  return SHOW_DEMO && password === DEMO_PASSWORD && Object.values(DEMO_EMAIL).includes(email.trim().toLowerCase());
}
