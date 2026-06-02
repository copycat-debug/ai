import { SparkleIcon } from "./Icons";

const SUGGESTIONS = [
  "오늘 할 일을 정리하는 걸 도와줘",
  "이 주제를 쉽게 설명해줄래?",
  "면접에서 자주 나오는 질문 알려줘",
  "짧은 자기소개 문장을 다듬어줘",
];

export default function EmptyState({ personaName, onPick }) {
  return (
    <div className="empty-state">
      <div className="empty-badge">
        <SparkleIcon width={26} height={26} />
      </div>
      <h1 className="empty-title">
        안녕하세요, <span className="grad-text">{personaName || "AI"}</span>{" "}
        입니다
      </h1>
      <p className="empty-sub">무엇을 도와드릴까요?</p>

      <div className="suggestion-grid">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="suggestion-chip" onClick={() => onPick(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
