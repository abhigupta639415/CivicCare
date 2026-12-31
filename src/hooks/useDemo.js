import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../utils/demo";
import { getRoleHome } from "../utils/roles";

/** Opens the demo as one of the sample people, without anything to fill in. */
export default function useDemo() {
  const { login } = useAuth();
  const navigate = useNavigate();
  return async function openDemo(role) {
    await login({ email: DEMO_EMAIL[role], password: DEMO_PASSWORD });
    navigate(getRoleHome(role), { replace: true });
  };
}
