import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function VoiceInputButton({ onTranscript, disabled = false }) {
  const [lang, setLang] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const recRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recRef.current) {
        try {
          recRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  if (!SpeechRecognition) {
    return (
      <span className="muted-sm" role="status">
        Voice input is not supported in this browser — type your description instead.
      </span>
    );
  }

  function toggleListen() {
    setNotice("");
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = false;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = (e) => {
      setListening(false);
      setNotice(
        e.error === "not-allowed"
          ? "Microphone permission denied. Please allow mic access."
          : "Could not capture voice note. Please try again."
      );
    };
    rec.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || "")
        .join(" ")
        .trim();
      if (transcript) onTranscript(transcript, lang);
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
      setNotice("Voice recognition could not start.");
    }
  }

  return (
    <div className="voice-controls">
      <select
        aria-label="Voice input language"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="voice-lang-select"
        disabled={listening || disabled}
      >
        <option value="en-IN">English (IN)</option>
        <option value="hi-IN">हिन्दी (Hindi)</option>
      </select>
      <button
        type="button"
        className={`btn btn-sm ${listening ? "btn-danger" : "btn-outline"}`}
        onClick={toggleListen}
        disabled={disabled}
      >
        {listening ? (
          <>
            <Square size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Stop Recording</span>
          </>
        ) : (
          <>
            <Mic size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Voice Note</span>
          </>
        )}
      </button>
      {notice && <span className="muted-sm">{notice}</span>}
    </div>
  );
}
