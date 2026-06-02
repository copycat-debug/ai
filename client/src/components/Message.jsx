import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SparkleIcon, SpeakerIcon } from "./Icons";

export default function Message({ role, content, onSpeak, showSpeak }) {
  const isUser = role === "user";

  return (
    <div className={`msg-row ${isUser ? "msg-user" : "msg-assistant"}`}>
      {!isUser && (
        <div className="msg-avatar" aria-hidden="true">
          <SparkleIcon width={16} height={16} />
        </div>
      )}

      <div className="msg-body">
        <div className={`msg-bubble ${isUser ? "bubble-user" : "bubble-ai"}`}>
          {isUser ? (
            <p className="msg-plain">{content}</p>
          ) : content ? (
            <div className="markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          ) : (
            <span className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </span>
          )}
        </div>

        {!isUser && showSpeak && content && (
          <button
            className="msg-tts"
            onClick={() => onSpeak(content)}
            title="소리내어 읽기"
          >
            <SpeakerIcon width={15} height={15} />
            <span>읽기</span>
          </button>
        )}
      </div>
    </div>
  );
}
