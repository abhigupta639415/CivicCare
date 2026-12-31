import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useAuth } from "../../context/AuthContext";
import { getIssues, updateIssueStatus } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import IssuePhoto from "../../components/IssuePhoto";
import IssueSheet from "../../components/IssueSheet";
import Milestone from "../../components/Milestone";
import Page from "../../components/Page";
import { PriorityBadge, StatusBadge } from "../../components/Badges";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { byDeadline, getAddress, getDeadline } from "../../utils/journey";
import { urgencyColor } from "../../utils/categories";

const fetchTasks = async () => {
  const mine = await getIssues({ assignedTo: "me" });
  return mine.filter((issue) => issue.status !== "Resolved").sort(byDeadline);
};

/** Today's work for an electrician or a field worker, with whatever is due first at the top. */
export default function WorkerTasks() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { issues, error, refresh } = useIssues(fetchTasks);
  const { selected, open, close } = useSelectedIssue(issues);

  async function handleUpdateStatus(id, status, note, extras) {
    await updateIssueStatus(id, status, note, { ...extras, actorName: user.name });
    await refresh();
  }

  return (
    <Page title={t("nav.myTasks")} subtitle={issues ? t("tasks.count", { count: issues.length }) : t(`tasks.${user.role}`)}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading shape="rows" />}
      {issues?.length === 0 && <EmptyState title={t("tasks.emptyTitle")} text={t("tasks.emptyText")} />}
      <ol className="tasks">
        <AnimatePresence mode="popLayout" initial={false}>
          {(issues || []).map((issue) => {
            const deadline = getDeadline(issue);
            return (
              <m.li key={issue.id} layout exit={{ x: "60vw", opacity: 0, transition: { duration: 0.45 } }}>
                <article className="task">
                  <Milestone
                    color={deadline?.isLate ? "var(--pin-high)" : urgencyColor(issue)}
                    value={deadline?.value ?? "?"}
                    unit={deadline ? t(`sla.stone.${deadline.isLate ? "late" : "left"}.${deadline.unit}`, { count: deadline.value }) : ""}
                  />
                  <div className="task__text">
                    <h2 className="issue-card__title">
                      <button type="button" onClick={() => open(issue)}>
                        {issue.title}
                      </button>
                    </h2>
                    <p className="muted">{getAddress(issue)}</p>
                    <div className="sheet__badges" style={{ marginTop: "0.5rem" }}>
                      <PriorityBadge priority={issue.priority} />
                      <StatusBadge status={issue.status} />
                    </div>
                  </div>
                  <IssuePhoto issue={issue} className="task__photo" />
                </article>
              </m.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} onUpdateStatus={handleUpdateStatus} />
        )}
      </AnimatePresence>
    </Page>
  );
}
