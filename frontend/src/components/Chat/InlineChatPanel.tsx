// frontend/src/components/Chat/InlineChatPanel.tsx
import { useRef, useEffect } from "react";
import { ChatMessage } from "../../hooks/useChat";
import { Send, MessageSquare } from "lucide-react";

interface InlineChatPanelProps {
  messages: ChatMessage[];
  inputMessage: string;
  lobby: boolean;
  partnerLeft: boolean;
  partnerTyping?: boolean;
  partnerName?: string | null;
  onInputChange: (value: string) => void;
  onSend: () => void;
}

export const InlineChatPanel = ({
  messages,
  inputMessage,
  lobby,
  partnerLeft,
  partnerTyping = false,
  partnerName,
  onInputChange,
  onSend
}: InlineChatPanelProps) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partnerTyping]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const displayName = partnerName || "Stranger";

  return (
    <div className="flex flex-col h-full bg-zinc-950/90 select-none">
      {/* Header */}
      <div className="p-3.5 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-white truncate">Chat with {displayName}</h3>
            <p className="text-[10px] text-zinc-400 truncate">
              {lobby ? "Waiting for partner..." : partnerLeft ? "Disconnected" : "Connected & Secure"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-zinc-950/60">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
            <div className="w-10 h-10 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500 mb-2">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-zinc-300 text-xs font-medium">Say hello to {displayName}!</p>
            <p className="text-zinc-500 text-[10px] mt-1">
              Real-time text chat is live
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => {
              if (msg.sender === 'system') {
                return (
                  <div key={idx} className="flex justify-center my-1.5">
                    <span className="text-[10px] bg-zinc-800/80 text-zinc-400 px-2.5 py-0.5 rounded-full border border-zinc-700/40 text-center">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isMe = msg.sender === 'me';

              return (
                <div
                  key={idx}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-sm ${
                      isMe
                        ? 'bg-indigo-600 text-white rounded-br-xs'
                        : 'bg-zinc-800 text-zinc-100 border border-zinc-700/60 rounded-bl-xs'
                    }`}
                  >
                    <p className="text-xs break-words leading-relaxed">{msg.text}</p>
                    <p
                      className={`text-[9px] mt-1 text-right ${
                        isMe ? 'text-indigo-200' : 'text-zinc-400'
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Stranger typing indicator bubble */}
            {partnerTyping && (
              <div className="flex justify-start">
                <div className="bg-zinc-800 border border-zinc-700/60 text-zinc-400 rounded-2xl px-3 py-1.5 flex items-center gap-1.5 shadow-sm">
                  <span className="text-[11px] text-zinc-400">{displayName} is typing</span>
                  <span className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Input Form */}
      <div className="p-2.5 bg-zinc-950 border-t border-zinc-800 shrink-0">
        <div className="flex gap-1.5 items-center">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={
              lobby || partnerLeft ? "Waiting..." : "Type message... (Enter)"
            }
            disabled={lobby || partnerLeft}
            className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 text-white rounded-xl focus:outline-none focus:border-indigo-500 disabled:bg-zinc-900/40 disabled:cursor-not-allowed text-xs placeholder-zinc-500"
          />
          <button
            onClick={onSend}
            disabled={!inputMessage.trim() || lobby || partnerLeft}
            className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
            title="Send"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
