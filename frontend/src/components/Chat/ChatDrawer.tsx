// frontend/src/components/Chat/ChatDrawer.tsx
import { useRef, useEffect } from "react";
import { ChatMessage } from "../../hooks/useChat";
import { X, Send, MessageSquare } from "lucide-react";

interface ChatDrawerProps {
  isOpen: boolean;
  messages: ChatMessage[];
  inputMessage: string;
  lobby: boolean;
  partnerLeft: boolean;
  partnerTyping?: boolean;
  onClose: () => void;
  onInputChange: (value: string) => void;
  onSend: () => void;
}

export const ChatDrawer = ({
  isOpen,
  messages,
  inputMessage,
  lobby,
  partnerLeft,
  partnerTyping = false,
  onClose,
  onInputChange,
  onSend
}: ChatDrawerProps) => {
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

  return (
    <>
      {/* Chat Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-zinc-900 border-l border-zinc-800 shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-zinc-950 text-white p-4 flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-semibold">Conversation</h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white hover:bg-zinc-800 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-950/70">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-12 h-12 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500 mb-3">
                <MessageSquare className="w-6 h-6" />
              </div>
              <p className="text-zinc-300 text-sm font-medium">Say hello to stranger!</p>
              <p className="text-zinc-500 text-xs mt-1">
                Be kind, respectful, and keep personal details private.
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={idx} className="flex justify-center my-2">
                      <span className="text-[11px] bg-zinc-800/70 text-zinc-400 px-3 py-1 rounded-full border border-zinc-700/40">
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
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-br-xs'
                          : 'bg-zinc-800 text-zinc-100 border border-zinc-700/60 rounded-bl-xs'
                      }`}
                    >
                      <p className="text-sm break-words leading-relaxed">{msg.text}</p>
                      <p
                        className={`text-[10px] mt-1 text-right ${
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

              {/* Stranger typing bubble */}
              {partnerTyping && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800 border border-zinc-700/60 text-zinc-400 rounded-2xl px-4 py-2.5 flex items-center gap-1.5 shadow-sm">
                    <span className="text-xs text-zinc-400">Stranger is typing</span>
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"></span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 bg-zinc-950 border-t border-zinc-800">
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={
                lobby || partnerLeft ? "Connect to stranger to chat..." : "Type a message... (Enter to send)"
              }
              disabled={lobby || partnerLeft}
              className="flex-1 px-4 py-2.5 bg-zinc-900 border border-zinc-800 text-white rounded-xl focus:outline-none focus:border-indigo-500 disabled:bg-zinc-900/40 disabled:cursor-not-allowed text-sm placeholder-zinc-500"
            />
            <button
              onClick={onSend}
              disabled={!inputMessage.trim() || lobby || partnerLeft}
              className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 sm:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
};