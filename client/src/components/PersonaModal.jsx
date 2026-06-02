import { useState } from "react";
import { CloseIcon, TrashIcon } from "./Icons";

// 페르소나 만들기 / 수정하기 모달
export default function PersonaModal({ persona, onClose, onSave, onDelete }) {
  const isNew = !persona?.id;
  const [name, setName] = useState(persona?.name || "");
  const [systemPrompt, setSystemPrompt] = useState(persona?.systemPrompt || "");
  const [referenceDocs, setReferenceDocs] = useState(
    persona?.referenceDocs || ""
  );
  const [voiceEnabled, setVoiceEnabled] = useState(!!persona?.voiceEnabled);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        ...persona,
        name: name.trim(),
        systemPrompt: systemPrompt.trim(),
        referenceDocs: referenceDocs.trim(),
        voiceEnabled,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{isNew ? "새 페르소나 만들기" : "페르소나 수정"}</h2>
          <button className="icon-btn" onClick={onClose} title="닫기">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label>이름</label>
            <input
              className="text-input"
              placeholder="예: 취업 상담사, 학습 도우미"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
            />
          </div>

          <div className="field">
            <label>역할 설명 (시스템 프롬프트)</label>
            <textarea
              className="text-input area"
              placeholder="이 AI가 누구이고 어떻게 대답해야 하는지 설명하세요.&#10;예) 당신은 따뜻한 취업 상담사입니다. 항상 구체적인 예시와 함께 격려하며 답합니다."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={5}
            />
          </div>

          <div className="field">
            <label>
              참고 자료 <span className="muted">(선택)</span>
            </label>
            <textarea
              className="text-input area"
              placeholder="AI가 참고할 정보를 붙여넣으세요.&#10;예) 포트폴리오 내용, 학교/학과 정보, 자주 묻는 질문과 답 등"
              value={referenceDocs}
              onChange={(e) => setReferenceDocs(e.target.value)}
              rows={6}
            />
            <p className="field-help">
              여기 적은 내용을 AI가 먼저 참고해서 답해요 (간단한 RAG).
            </p>
          </div>

          <label className="switch-row">
            <input
              type="checkbox"
              checked={voiceEnabled}
              onChange={(e) => setVoiceEnabled(e.target.checked)}
            />
            <span>답변에 음성 읽기 버튼 표시</span>
          </label>
        </div>

        <div className="modal-foot">
          {!isNew && onDelete && (
            <button
              className="btn-ghost danger"
              onClick={() => onDelete(persona)}
            >
              <TrashIcon width={16} height={16} />
              삭제
            </button>
          )}
          <div className="modal-foot-right">
            <button className="btn-ghost" onClick={onClose}>
              취소
            </button>
            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={!name.trim() || saving}
            >
              {saving ? "저장 중…" : "저장"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
