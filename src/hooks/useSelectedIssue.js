import { useCallback } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

/**
 * The open report lives in the address (?issue=CC-202501), so it can be linked to and the Back
 * button closes it.
 */
export default function useSelectedIssue(issues) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const id = params.get("issue");
  const selected = (id && issues?.find((issue) => issue.id === id || issue._id === id)) || null;

  const open = useCallback(
    (issue) => {
      const next = new URLSearchParams(params);
      next.set("issue", issue.id);
      setParams(next, { state: { openedHere: true }, preventScrollReset: true });
    },
    [params, setParams]
  );

  const close = useCallback(() => {
    if (state?.openedHere) {
      navigate(-1);
      return;
    }
    const next = new URLSearchParams(params);
    next.delete("issue");
    setParams(next, { replace: true });
  }, [navigate, params, setParams, state]);

  return { selected, open, close };
}
