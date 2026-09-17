// frontend/src/hooks/useChat.ts
import { useState, useEffect, useRef } from "react";

export interface ChatMessage {
  text: string;
  sender: 'me' | 'stranger' | 'system';
  timestamp: number;
}

export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<number | null>(null);

  const addMessage = (text: string, sender: 'me' | 'stranger' | 'system') => {
    const newMessage: ChatMessage = {
      text,
      sender,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, newMessage]);

    if (sender === 'stranger' && !isChatOpen) {
      setUnreadCount((prev) => prev + 1);
    }
  };

  const clearMessages = () => {
    setMessages([]);
    setUnreadCount(0);
  };

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
    if (!isChatOpen) {
      setUnreadCount(0);
    }
  };

  const handleInputChange = (
    val: string,
    onTypingNotification?: (typing: boolean) => void
  ) => {
    setInputMessage(val);

    if (onTypingNotification) {
      if (!isTyping && val.trim().length > 0) {
        setIsTyping(true);
        onTypingNotification(true);
      }

      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = window.setTimeout(() => {
        setIsTyping(false);
        onTypingNotification(false);
      }, 1500);
    }
  };

  useEffect(() => {
    if (isChatOpen) {
      setUnreadCount(0);
    }
  }, [isChatOpen]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    messages,
    inputMessage,
    setInputMessage,
    handleInputChange,
    isChatOpen,
    unreadCount,
    addMessage,
    clearMessages,
    toggleChat
  };
};