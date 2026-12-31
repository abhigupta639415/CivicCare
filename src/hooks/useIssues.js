import { useCallback, useEffect, useRef, useState } from "react";

/** Loads a list of reports, keeps the last good one on screen while it refreshes, and says what went wrong. */
export default function useIssues(fetchIssues) {
  const [issues, setIssues] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const turn = ++latest.current;
    setError("");
    try {
      const list = await fetchIssues();
      if (turn === latest.current) setIssues(list);
    } catch (err) {
      if (turn === latest.current) setError(err.message);
    }
  }, [fetchIssues]);

  useEffect(() => {
    refresh();
    return () => {
      latest.current += 1;
    };
  }, [refresh]);

  const replace = useCallback((updated) => {
    setIssues((list) => list?.map((issue) => (issue.id === updated.id ? updated : issue)) ?? list);
  }, []);

  return { issues, error, refresh, replace };
}
