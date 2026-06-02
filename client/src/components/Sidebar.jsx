import { useState } from "react";
import {
  PlusIcon,
  TrashIcon,
  SunIcon,
  MoonIcon,
  LogoutIcon,
  EditIcon,
  SparkleIcon,
  CloseIcon,
} from "./Icons";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({
  open,
  onClose,
  personas,
  activePersona,
  onSelectPersona,
  onNewPersona,
  onEditPersona,
  conversations,
  activeConvId,
  onSelectConv,
  onNewChat,
  onDeleteConv,
}) {
  const { theme, toggle } = useTheme();
  const { user, logOut } = useAuth();
  const [personaOpen, setPersonaOpen] = useState(false);

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? "show" : ""}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-mark">
              <SparkleIcon width={18} height={18} />
            </span>
            <span className="brand-name">Copycat</span>
            <button className="icon-btn only-mobile" onClick={onClose}>
              <CloseIcon width={18} height={18} />
            </button>
          </div>

          <button className="new-chat-btn" onClick={onNewChat}>
            <PlusIcon width={18} height={18} />새 대화
          </button>

          {/* 페르소나 선택 */}
          <div className="persona-select">
            <button
              className="persona-current"
              onClick={() => setPersonaOpen((v) => !v)}
            >
              <span className="persona-dot" />
              <span className="persona-name-text">
                {activePersona?.name || "페르소나 선택"}
              </span>
              <span className="chev">{personaOpen ? "▲" : "▼"}</span>
            </button>

            {personaOpen && (
              <div className="persona-dropdown">
                {personas.map((p) => (
                  <div
                    key={p.id}
                    className={`persona-item ${
                      p.id === activePersona?.id ? "active" : ""
                    }`}
                  >
                    <button
                      className="persona-pick"
                      onClick={() => {
                        onSelectPersona(p);
                        setPersonaOpen(false);
                      }}
                    >
                      {p.name}
                    </button>
                    <button
                      className="icon-btn tiny"
                      title="수정"
                      onClick={() => {
                        onEditPersona(p);
                        setPersonaOpen(false);
                      }}
                    >
                      <EditIcon width={14} height={14} />
                    </button>
                  </div>
                ))}
                <button
                  className="persona-add"
                  onClick={() => {
                    onNewPersona();
                    setPersonaOpen(false);
                  }}
                >
                  <PlusIcon width={15} height={15} />새 페르소나
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 대화 목록 */}
        <div className="conv-list">
          <p className="conv-label">대화 내역</p>
          {conversations.length === 0 && (
            <p className="conv-empty">아직 대화가 없어요</p>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`conv-item ${c.id === activeConvId ? "active" : ""}`}
              onClick={() => onSelectConv(c.id)}
            >
              <span className="conv-title">{c.title || "새 대화"}</span>
              <button
                className="icon-btn tiny conv-del"
                title="삭제"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteConv(c.id);
                }}
              >
                <TrashIcon width={14} height={14} />
              </button>
            </div>
          ))}
        </div>

        {/* 하단: 테마 + 유저 */}
        <div className="sidebar-bottom">
          <button className="row-btn" onClick={toggle}>
            {theme === "dark" ? (
              <SunIcon width={18} height={18} />
            ) : (
              <MoonIcon width={18} height={18} />
            )}
            {theme === "dark" ? "라이트 모드" : "다크 모드"}
          </button>

          <div className="user-row">
            <div className="user-avatar">
              {(user?.email || "U")[0].toUpperCase()}
            </div>
            <span className="user-email" title={user?.email}>
              {user?.email}
            </span>
            <button className="icon-btn" title="로그아웃" onClick={logOut}>
              <LogoutIcon width={18} height={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
