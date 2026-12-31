import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useAuth } from "../../context/AuthContext";
import { assignIssue, getIssues, getWorkers } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import IssueCard from "../../components/IssueCard";
import IssueSheet, { WorkerPicker } from "../../components/IssueSheet";
import Page from "../../components/Page";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { byDeadline } from "../../utils/journey";
import { easeOut } from "../../components/Motion";

const fetchPending = () => getIssues({ status: "Pending" });

const canDo = (worker, issue) => (issue.department === "Electrical") === (worker.role === "electrician");

export default function AssignDepartments() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [workers, setWorkers] = useState([]);
  const { issues, error, refresh } = useIssues(fetchPending);
  const { selected, open, close } = useSelectedIssue(issues);

  useEffect(() => {
    getWorkers().then(setWorkers).catch(() => {});
  }, []);

  async function handleAssign(id, workerId) {
    await assignIssue(id, workerId);
    await refresh();
  }

  const waiting = [...(issues || [])].sort(byDeadline);
  const workersFor = (issue) => workers.filter((worker) => canDo(worker, issue));

  return (
    <Page title={t("nav.assignDepartments")} subtitle={issues ? t("assign.waiting", { count: waiting.length }) : t("assign.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && <EmptyState title={t("assign.emptyTitle")} text={t("assign.emptyText")} />}
      <ul className="cards">
        <AnimatePresence mode="popLayout" initial={false}>
          {waiting.map((issue) => (
            <m.li
              key={issue.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              /* Sent on its way: the card drives off the board */
              exit={{ x: "60vw", opacity: 0, transition: { duration: 0.5, ease: [0.6, 0, 0.85, 0.4] } }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              <IssueCard issue={issue} onOpen={open}>
                <div className="issue-card__action">
                  <WorkerPicker issue={issue} workers={workersFor(issue)} onAssign={handleAssign} />
                </div>
              </IssueCard>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} workers={workersFor(selected)} onClose={close} onAssign={handleAssign} />
        )}
      </AnimatePresence>
    </Page>
  );
}
