import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Mic } from "lucide-react";

const SpeechRecognition =
  typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/** Speak instead of typing. Listens in the language of the page, or the other one if asked to. */
export default function VoiceInputButton({ onTranscript, disabled = false }) {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState(i18n.language === "hi" ? "hi-IN" : "en-IN");
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState("");
  const recognition = useRef(null);

  useEffect(() => () => recognition.current?.abort(), []);

  if (!SpeechRecognition) return <p className="field__hint">{t("voice.unsupported")}</p>;

  function toggle() {
    setNotice("");
    if (isListening) {
      recognition.current?.stop();
      return;
    }
    const session = new SpeechRecognition();
    session.lang = language;
    session.onstart = () => setIsListening(true);
    session.onend = () => setIsListening(false);
    session.onerror = (event) => {
      setIsListening(false);
      if (event.error !== "aborted") setNotice(t(event.error === "not-allowed" ? "voice.denied" : "voice.failed"));
    };
    session.onresult = (event) => {
      const text = [...event.results].map((result) => result[0]?.transcript || "").join(" ").trim();
      if (text) onTranscript(text);
    };
    recognition.current = session;
    try {
      session.start();
    } catch {
      setNotice(t("voice.failed"));
    }
  }

  return (
    <div className="voice">
      <button type="button" className="btn btn-outline btn-sm voice__btn" data-listening={isListening} onClick={toggle} disabled={disabled}>
        {isListening ? (
          <span className="voice__bars" aria-hidden="true">
            <i /> <i /> <i /> <i />
          </span>
        ) : (
          <Mic size={17} strokeWidth={2} aria-hidden="true" />
        )}
        {t(isListening ? "voice.stop" : "voice.start")}
      </button>
      <label className="sr-only" htmlFor="voice-language">
        {t("voice.language")}
      </label>
      <select id="voice-language" className="select voice__language" value={language} disabled={isListening || disabled} onChange={(event) => setLanguage(event.target.value)}>
        <option value="hi-IN">हिन्दी</option>
        <option value="en-IN">English</option>
      </select>
      <span role="status" className="field__error">
        {notice}
      </span>
    </div>
  );
}
