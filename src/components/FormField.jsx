export default function FormField({ id, label, required = false, hint = "", error = "", children }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      {label && (
        <label htmlFor={id}>
          {label} {required && <span className="req-mark" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <div className="field-hint">{hint}</div>}
      {error && (
        <div className="field-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
