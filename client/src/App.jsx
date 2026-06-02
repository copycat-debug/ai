import { useEffect, useRef, useState } from "react";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import PersonaModal from "./components/PersonaModal";
import { streamChat, buildSystemMessage } from "./lib/chatApi";
import { useSpeechSynthesis } from "./hooks/useSpeechSynthesis";
import { DEFAULT_MODEL } from "./config";
import {
  fetchPersonas,
  createPersona,
  updatePersona,
  deletePersona,
  fetchConversations,
  createConversation,
  deleteConversation,
  touchConversation,
  fetchMessages,
  addMessage,
} from "./lib/firestore";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="boot-screen">
        <div className="boot-spinner" />
      </div>
    );
  }
  if (!user) return <Login />;
  return <ChatApp uid={user.uid} />;
}

function ChatApp({ uid }) {
  const [personas, setPersonas] = useState([]);
  const [activePersona, setActivePersona] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [personaModal, setPersonaModal] = useState(null); // null | {} | persona

  const abortRef = useRef(null);
  const { speak } = useSpeechSynthesis();

  // 초기 로딩: 페르소나 + 대화목록
  useEffect(() => {
    (async () => {
      const [ps, cs] = await Promise.all([
        fetchPersonas(uid),
        fetchConversations(uid),
      ]);
      setPersonas(ps);
      const savedId = localStorage.getItem("activePersonaId");
      const picked = ps.find((p) => p.id === savedId) || ps[0] || null;
      setActivePersona(picked);
      setConversations(cs);
    })();
  }, [uid]);

  useEffect(() => {
    if (activePersona?.id)
      localStorage.setItem("activePersonaId", activePersona.id);
  }, [activePersona]);

  // 대화 선택 → 메시지 로딩
  const handleSelectConv = async (convId) => {
    if (busy) handleStop();
    setActiveConvId(convId);
    setSidebarOpen(false);
    const msgs = await fetchMessages(uid, convId);
    setMessages(msgs);
  };

  const handleNewChat = () => {
    if (busy) handleStop();
    setActiveConvId(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  const handleStop = () => {
    if (abortRef.current) abortRef.current.abort();
  };

  // 메시지 전송 + 스트리밍
  const handleSend = async (text) => {
    if (busy || !activePersona) return;
    const userMsg = { role: "user", content: text };

    const history = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role, content: m.content }));
    const sys = buildSystemMessage(activePersona);
    const payload = [sys, ...history, { role: "user", content: text }].filter(
      Boolean
    );

    setMessages((prev) => [...prev, userMsg, { role: "assistant", content: "" }]);
    setBusy(true);

    // 대화방 없으면 생성
    let convId = activeConvId;
    try {
      if (!convId) {
        convId = await createConversation(uid, {
          title: text.slice(0, 30),
          persona: activePersona,
        });
        setActiveConvId(convId);
      }
    } catch (e) {
      /* 생성 실패해도 대화는 진행 */
    }

    const controller = new AbortController();
    abortRef.current = controller;

    let acc = "";
    try {
      await streamChat({
        messages: payload,
        model: DEFAULT_MODEL,
        signal: controller.signal,
        onToken: (_chunk, full) => {
          acc = full;
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: full };
            return next;
          });
        },
      });
    } catch (e) {
      if (e.name !== "AbortError") {
        acc = "";
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            content: "[오류] " + e.message,
          };
          return next;
        });
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }

    // Firestore 저장
    try {
      if (convId) {
        await addMessage(uid, convId, userMsg);
        if (acc) await addMessage(uid, convId, { role: "assistant", content: acc });
        await touchConversation(uid, convId);
        setConversations(await fetchConversations(uid));
      }
    } catch (e) {
      /* 저장 실패는 조용히 무시 */
    }

    if (acc && activePersona.voiceEnabled) speak(acc);
  };

  // ---- 페르소나 CRUD ----
  const handleSavePersona = async (data) => {
    if (data.id) {
      await updatePersona(uid, data.id, data);
      setPersonas((prev) =>
        prev.map((p) => (p.id === data.id ? { ...p, ...data } : p))
      );
      if (activePersona?.id === data.id)
        setActivePersona((prev) => ({ ...prev, ...data }));
    } else {
      const created = await createPersona(uid, data);
      const refreshed = await fetchPersonas(uid);
      setPersonas(refreshed);
      const match =
        refreshed.find((p) => p.name === created.name) ||
        refreshed[refreshed.length - 1];
      setActivePersona(match);
    }
    setPersonaModal(null);
  };

  const handleDeletePersona = async (persona) => {
    if (personas.length <= 1) {
      alert("페르소나는 최소 1개 이상 있어야 해요.");
      return;
    }
    if (!confirm(`'${persona.name}' 페르소나를 삭제할까요?`)) return;
    await deletePersona(uid, persona.id);
    const rest = personas.filter((p) => p.id !== persona.id);
    setPersonas(rest);
    if (activePersona?.id === persona.id) setActivePersona(rest[0]);
    setPersonaModal(null);
  };

  const handleDeleteConv = async (convId) => {
    if (!confirm("이 대화를 삭제할까요?")) return;
    await deleteConversation(uid, convId);
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (activeConvId === convId) {
      setActiveConvId(null);
      setMessages([]);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        personas={personas}
        activePersona={activePersona}
        onSelectPersona={setActivePersona}
        onNewPersona={() => setPersonaModal({})}
        onEditPersona={(p) => setPersonaModal(p)}
        conversations={conversations}
        activeConvId={activeConvId}
        onSelectConv={handleSelectConv}
        onNewChat={handleNewChat}
        onDeleteConv={handleDeleteConv}
      />

      <ChatWindow
        persona={activePersona}
        messages={messages}
        busy={busy}
        onSend={handleSend}
        onStop={handleStop}
        onOpenSidebar={() => setSidebarOpen(true)}
        onOpenPersona={() =>
          setPersonaModal(activePersona || {})
        }
        onSpeak={speak}
      />

      {personaModal && (
        <PersonaModal
          persona={personaModal.id ? personaModal : null}
          onClose={() => setPersonaModal(null)}
          onSave={handleSavePersona}
          onDelete={handleDeletePersona}
        />
      )}
    </div>
  );
}
