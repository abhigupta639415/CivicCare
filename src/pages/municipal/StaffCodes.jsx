import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Copy, KeyRound } from "lucide-react";
import { cancelStaffCode, createStaffCode, getStaffCodes, isDemo } from "../../api";
import useAction from "../../hooks/useAction";
import { StaffCodeBadge, getCodeState } from "../../components/Badges";
import DataTable from "../../components/DataTable";
import Page from "../../components/Page";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { useToast } from "../../components/Toast";
import { formatDate } from "../../utils/format";
import { SERVER_ROLE, normalizeRoleKey } from "../../utils/roles";

const ROLES = ["electrician", "fieldworker"];

function CopyButton({ code, className = "btn-outline btn-sm" }) {
  const { t } = useTranslation();
  const toast = useToast();
  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={() =>
        navigator.clipboard.writeText(code).then(
          () => toast(t("staff.copied", { code })),
          () => toast(t("staff.copyFailed"), "error")
        )
      }
    >
      <Copy size={16} strokeWidth={2} aria-hidden="true" />
      {t("staff.copy")}
      <span className="sr-only">{code}</span>
    </button>
  );
}

/** The new code, large enough to read out, and what the person has to do with it. */
function NewCode({ item }) {
  const { t, i18n } = useTranslation();
  const role = t(`roles.${normalizeRoleKey(item.role)}`);
  return (
    <m.div className="new-code" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
      <KeyRound size={28} strokeWidth={1.7} aria-hidden="true" />
      <div>
        <p>
          <strong>{t("staff.ready")}</strong> {item.name ? `${role}, ${item.name}` : role}
        </p>
        <p className="new-code__code">{item.code}</p>
        <p>{t("staff.give", { role, date: formatDate(item.expiresAt, i18n.language) })}</p>
      </div>
      <CopyButton code={item.code} className="btn-primary" />
    </m.div>
  );
}

/** `newest` is the code that was made last, as long as it has not been cancelled. */
function CreateCode({ newest, onCreated }) {
  const { t } = useTranslation();
  const [isBusy, run] = useAction();
  const [role, setRole] = useState(ROLES[0]);
  const [name, setName] = useState("");

  return (
    <section className="panel staff-new" aria-labelledby="new-code">
      <div className="panel__head">
        <h2 id="new-code">{t("staff.newTitle")}</h2>
      </div>
      <div className="panel__body">
        <form
          className="staff-form"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              onCreated(await createStaffCode({ role: SERVER_ROLE[role], name: name.trim() }));
              setName("");
            });
          }}
        >
          <div className="field">
            <label htmlFor="code-role">{t("staff.role")}</label>
            <select id="code-role" className="select" value={role} onChange={(event) => setRole(event.target.value)}>
              {ROLES.map((key) => (
                <option key={key} value={key}>
                  {t(`roles.${key}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="code-name">{t("staff.name")}</label>
            <input
              id="code-name"
              className="input"
              value={name}
              maxLength={100}
              autoComplete="off"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <button type="submit" className={`btn btn-primary ${isBusy ? "is-busy" : ""}`} disabled={isBusy}>
            {t("staff.create")}
          </button>
        </form>
        <div role="status">
          <AnimatePresence mode="wait">{newest && <NewCode key={newest.id} item={newest} />}</AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/** A municipal officer makes a code for each new electrician or field worker, who registers with it. */
export default function StaffCodes() {
  const { t } = useTranslation();
  const [codes, setCodes] = useState(null);
  const [newest, setNewest] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, run] = useAction();

  const load = useCallback(() => {
    setError("");
    getStaffCodes()
      .then(setCodes)
      .catch((err) => setError(err.message));
  }, []);
  useEffect(load, [load]);

  const columns = [
    { key: "code", header: t("staff.code"), isLead: true, render: ({ code }) => <span className="table__title staff-code">{code}</span> },
    { key: "role", header: t("staff.role"), render: ({ role }) => t(`roles.${normalizeRoleKey(role)}`) },
    { key: "name", header: t("staff.for"), render: ({ name }) => name || "–" },
    { key: "state", header: t("staff.state"), render: (item) => <StaffCodeBadge item={item} /> },
    {
      key: "action",
      header: t("work.action"),
      className: "table__action",
      render: (item) => {
        const state = getCodeState(item);
        if (state === "used") return "–";
        return (
          <span className="staff-actions">
            {state === "open" && <CopyButton code={item.code} />}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={isBusy}
              onClick={() =>
                run(async () => {
                  await cancelStaffCode(item.id);
                  setCodes((list) => list.filter(({ id }) => id !== item.id));
                  setNewest((now) => (now?.id === item.id ? null : now));
                }, t("staff.removed", { code: item.code }))
              }
            >
              {t(state === "open" ? "staff.cancel" : "staff.remove")}
              <span className="sr-only">{item.code}</span>
            </button>
          </span>
        );
      },
    },
  ];

  return (
    <Page title={t("nav.staffCodes")} subtitle={t("staff.subtitle")}>
      <CreateCode
        newest={newest}
        onCreated={(item) => {
          setNewest(item);
          load();
        }}
      />
      {isDemo() && <p className="muted small staff-demo">{t("staff.demo")}</p>}
      {error && <LoadError message={error} onRetry={load} />}
      {!codes && !error && <Loading rows={3} />}
      {codes?.length === 0 && <EmptyState title={t("staff.emptyTitle")} text={t("staff.emptyText")} />}
      {codes?.length > 0 && (
        <section className="panel" aria-labelledby="all-codes">
          <div className="panel__head">
            <h2 id="all-codes">{t("staff.listTitle")}</h2>
          </div>
          <DataTable columns={columns} rows={codes} caption={t("staff.listTitle")} />
        </section>
      )}
    </Page>
  );
}
