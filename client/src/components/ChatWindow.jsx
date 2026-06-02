import { useEffect, useRef } from "react";
import Message from "./Message";
import Composer from "./Composer";
import EmptyState from "./EmptyState";
import { MenuIcon, SettingsIcon } from "./Icons";

export default function ChatWindow({
  persona,
  messages,
  busy,
  onSend,
  onStop,
  onOpenSidebar,
  onOpenPersona,
  onSpeak,
}) {
  const scrollRef = useRef(null);

  // 새 메시지/스트리밍 시 자동 스크롤
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const isEmpty = messages.length === 0;

  return (
    <main className="chat-main">
      <header className="chat-header">
        <button
          className="icon-btn only-mobile"
          onClick={onOpenSidebar}
          title="메뉴"
        >
          <MenuIcon width={20} height={20} />
        </button>
        <div className="chat-header-title">
          <span className="header-dot" />
          {persona?.name || "AI"}
        </div>
        <button
          className="icon-btn"
          onClick={onOpenPersona}
          title="페르소나 설정"
        >
          <SettingsIcon width={18} height={18} />
        </button>
      </header>

      <div className="chat-scroll" ref={scrollRef}>
        {isEmpty ? (
          <EmptyState personaName={persona?.name} onPick={onSend} />
        ) : (
          <div className="msg-list">
            {messages.map((m, i) => (
              <Message
                key={m.id || i}
                role={m.role}
                content={m.content}
                showSpeak={persona?.voiceEnabled}
                onSpeak={onSpeak}
              />
            ))}
          </div>
        )}
      </div>

      <Composer
        onSend={onSend}
        disabled={busy}
        busy={busy}
        onStop={onStop}
      />
    </main>
  );
}
