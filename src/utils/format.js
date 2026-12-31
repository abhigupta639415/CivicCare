const locale = (language) => (language?.startsWith("hi") ? "hi-IN-u-nu-latn" : "en-IN");

/** 24 Dec */
export const formatDate = (value, language) =>
  value ? new Date(value).toLocaleDateString(locale(language), { day: "numeric", month: "short" }) : "";

/** 24 December 2026 */
export const formatFullDate = (value, language) =>
  new Date(value).toLocaleDateString(locale(language), { day: "numeric", month: "long", year: "numeric" });

/** 24 Dec, 6:05 pm */
export const formatDateTime = (value, language) =>
  value
    ? new Date(value).toLocaleString(locale(language), {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

/** 3 days ago */
export function formatAgo(value, language, now = Date.now()) {
  if (!value) return "";
  const minutes = Math.round((new Date(value).getTime() - now) / 60000);
  const say = new Intl.RelativeTimeFormat(locale(language), { numeric: "auto" });
  if (Math.abs(minutes) < 60) return say.format(minutes, "minute");
  if (Math.abs(minutes) < 60 * 24) return say.format(Math.round(minutes / 60), "hour");
  return say.format(Math.round(minutes / 1440), "day");
}
