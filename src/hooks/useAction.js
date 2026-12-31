import { useState } from "react";
import { useToast } from "../components/Toast";

/** Runs an action, holds the buttons while it does, and says so if it fails. */
export default function useAction() {
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);
  async function run(action, done) {
    setIsBusy(true);
    try {
      await action();
      if (done) toast(done);
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    } finally {
      setIsBusy(false);
    }
  }
  return [isBusy, run];
}
