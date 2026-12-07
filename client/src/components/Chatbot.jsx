
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  Sparkles
} from "lucide-react";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! Welcome to Eventure Assistant. How can I help you today?"
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    const userMessage = {
      role: "user",
      text: message
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const history = messages
        .filter(item => item.text)
        .slice(-6)
        .map(item => ({
          role: item.role === "assistant" ? "model" : "user",
          text: item.text
        }));

      const result = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/chatbot/message`,
        {
          message,
          history
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = result.data;

      if (!data.success) {
        throw new Error(data.message || "Unable to get a response.");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: data.message || "",
          type: data.type,
          supportEmail: data.supportEmail || ""
        }
      ]);

    } catch (error) {
      console.error("Chatbot frontend error:", error);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: "I'm temporarily unavailable. Please try again later."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chatbot Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full 
          bg-gradient-to-r from-indigo-600 to-purple-600 text-white
          shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95
          transition-all duration-200 flex items-center justify-center"
          aria-label="Open Eventure Assistant"
        >
          <MessageCircle size={25} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6
          z-50 w-[calc(100vw-24px)] sm:w-[380px]
          h-[min(560px,calc(100dvh-110px))]
          bg-white rounded-2xl shadow-2xl border border-slate-200
          flex flex-col overflow-hidden"
        >

          {/* Header */}
          <div className="shrink-0 px-4 py-4 bg-gradient-to-r 
          from-indigo-600 to-purple-600 text-white flex 
          items-center justify-between">

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 
              flex items-center justify-center">
                <Bot size={23} />
              </div>

              <div>
                <h2 className="font-semibold text-base">
                  Eventure Assistant
                </h2>

                <div className="flex items-center gap-1.5 text-xs text-indigo-100">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Online
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full hover:bg-white/20 transition"
              aria-label="Close chatbot"
            >
              <X size={21} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 min-h-0 overflow-y-auto 
          scrollbar-hide bg-slate-50 px-3 sm:px-4 py-4">

            <div className="flex flex-col gap-4">

              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`flex ${
                    item.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {item.role === "assistant" && (
                    <div className="w-8 h-8 shrink-0 rounded-full 
                    bg-indigo-100 text-indigo-600 flex 
                    items-center justify-center mr-2 mt-1">
                      <Bot size={17} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] px-3.5 py-3 rounded-2xl 
                    text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      item.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-sm"
                        : "bg-white text-slate-700 border border-slate-200 shadow-sm rounded-bl-sm"
                    }`}
                  >

                    {item.text && (
                      <p>{item.text}</p>
                    )}

                    {/* Support Email */}
                    {item.type === "support" && item.supportEmail && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">
                          Contact our support team:
                        </p>

                        <a
                          href={`mailto:${item.supportEmail}`}
                          className="text-indigo-600 font-semibold 
                          hover:text-purple-600 underline break-all"
                        >
                          {item.supportEmail}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 
                  text-indigo-600 flex items-center justify-center">
                    <Bot size={17} />
                  </div>

                  <div className="bg-white border border-slate-200 
                  rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef}></div>
            </div>
          </div>

          {/* Input Area */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200">

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about Eventure..."
                maxLength={500}
                disabled={loading}
                className="flex-1 min-w-0 bg-slate-100 border 
                border-slate-200 rounded-xl px-4 py-3 text-sm
                text-slate-700 outline-none focus:border-indigo-400
                focus:ring-2 focus:ring-indigo-100 transition
                disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-11 h-11 shrink-0 rounded-xl 
                bg-gradient-to-r from-indigo-600 to-purple-600
                text-white flex items-center justify-center
                hover:from-indigo-700 hover:to-purple-700
                disabled:opacity-40 disabled:cursor-not-allowed
                transition"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>

            <p className="text-center text-[10px] text-slate-400 mt-2">
              <Sparkles size={10} className="inline mr-1" />
              Powered by Eventure AI Assistant
            </p>
          </div>

        </div>
      )}
    </>
  );
};

export default Chatbot;
