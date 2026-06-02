import { useEffect, useRef, useState } from "react";
import { MicIcon, SendIcon, StopIcon } from "./Icons";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";

export default function Composer({ onSend, disabled, busy, onStop }) {
  const [text, setText] = useState("");
  const taRef = useRef(null);

  const { supported, listening, interim, toggle } = useSpeechRecognition({
    onResult: (t) => setText((prev) => (prev ? prev + " " + t : t)),
  });

  // textarea 높이 자동 조절
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [text, interim]);

  const submit = () => {
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value);
    setText("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="composer">
      <div className={`composer-box ${listening ? "is-listening" : ""}`}>
        <textarea
          ref={taRef}
          className="composer-input"
          placeholder={
            listening ? "듣고 있어요…" : "무엇이든 물어보세요 (Shift+Enter 줄바꿈)"
          }
          value={listening && interim ? text + " " + interim : text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
        />

        <div className="composer-actions">
          {supported && (
            <button
              className={`icon-btn mic-btn ${listening ? "active" : ""}`}
              onClick={toggle}
              title={listening ? "녹음 중지" : "음성 입력"}
              type="button"
            >
              <MicIcon width={18} height={18} />
            </button>
          )}

          {busy ? (
            <button
              className="icon-btn send-btn stop"
              onClick={onStop}
              title="생성 중지"
              type="button"
            >
              <StopIcon width={18} height={18} />
            </button>
          ) : (
            <button
              className="icon-btn send-btn"
              onClick={submit}
              disabled={!text.trim() || disabled}
              title="보내기"
              type="button"
            >
              <SendIcon width={18} height={18} />
            </button>
          )}
        </div>
      </div>
      <p className="composer-hint">
        Copycat은 실수할 수 있어요. 중요한 정보는 한 번 더 확인하세요.
      </p>
    </div>
  );
}
