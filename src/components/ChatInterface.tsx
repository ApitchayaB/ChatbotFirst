"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Laptop,
  MonitorCog,
  Printer,
  RotateCcw,
  Send,
  Square,
  User,
  Wifi,
} from "lucide-react";
import MarkdownMessage from "./MarkdownMessage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  {
    icon: Wifi,
    label: "Wi-Fi / อินเทอร์เน็ตใช้งานไม่ได้",
    prompt: "คอมพิวเตอร์เชื่อมต่อ Wi-Fi ได้ แต่เข้าเว็บไซต์ไม่ได้ ควรตรวจสอบและแก้ไขอย่างไร?",
  },
  {
    icon: Laptop,
    label: "คอมพิวเตอร์ช้าหรือค้าง",
    prompt: "โน้ตบุ๊กทำงานช้ามากและค้างบ่อย มีวิธีตรวจสอบและแก้ไขเบื้องต้นอย่างไร?",
  },
  {
    icon: Printer,
    label: "เครื่องพิมพ์ (Printer) ไม่ทำงาน",
    prompt: "สั่งพิมพ์เอกสารแล้วเครื่อง Printer ไม่ยอมพิมพ์ ควรเช็กจุดไหนบ้าง?",
  },
  {
    icon: MonitorCog,
    label: "ลืมรหัสผ่าน / เข้าโปรแกรมไม่ได้",
    prompt: "โปรแกรม Microsoft Outlook เปิดไม่ได้ หรือค้างหน้าโหลด ควรแก้ไขอย่างไร?",
  },
];

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const handleResetChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setMessages([]);
    setInput("");
    setError(null);
    setIsLoading(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setError(null);
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const assistantId = `assistant-${Date.now()}`;
    const updatedMessages = [...messages, userMessage];

    setMessages([
      ...updatedMessages,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error || `เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (${response.status})`
        );
      }

      if (!response.body) {
        throw new Error("ไม่ได้รับข้อมูลตอบกลับจากเซิร์ฟเวอร์");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: accumulated } : msg
          )
        );
      }

      if (!accumulated.trim()) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  ...msg,
                  content: "ขออภัย ระบบไม่สามารถสร้างคำตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
                }
              : msg
          )
        );
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return;
      }
      const errMsg =
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง";
      setError(errMsg);
      setMessages((prev) =>
        prev.filter((msg) => !(msg.id === assistantId && !msg.content))
      );
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-slate-50">
      {/* Header */}
      <header className="shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                IT Support AI
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                ถาม-ตอบและแก้ปัญหาด้านไอทีภายในองค์กร
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>เริ่มแชทใหม่</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-4">
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center justify-center py-8 text-center sm:py-14">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Bot className="h-8 w-8" />
              </div>
              <h2 className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl">
                สวัสดีครับ มีปัญหาด้านไอทีให้ช่วยดูแลไหมครับ?
              </h2>
              <p className="mb-8 max-w-lg text-sm text-slate-600 sm:text-base">
                พิมพ์คำถามเกี่ยวกับคอมพิวเตอร์ อินเทอร์เน็ต โปรแกรมสำนักงาน
                หรืออุปกรณ์ไอทีได้เลย ระบบพร้อมช่วยแนะนำวิธีแก้ไขทีละขั้นตอน
              </p>

              <div className="grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                {QUICK_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => sendMessage(item.prompt)}
                      className="flex min-h-[56px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/50 active:scale-[0.99]"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium text-slate-800">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 sm:gap-3 ${
                    isUser ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                      isUser
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-blue-600 shadow-sm"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4 sm:h-5 sm:w-5" />
                    ) : (
                      <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                      isUser
                        ? "rounded-tr-sm bg-blue-600 text-white shadow-sm"
                        : "rounded-tl-sm border border-slate-200 bg-white text-slate-800 shadow-sm"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap break-words text-sm sm:text-base leading-relaxed">
                        {msg.content}
                      </p>
                    ) : msg.content ? (
                      <MarkdownMessage content={msg.content} />
                    ) : (
                      <div className="flex items-center gap-1.5 py-1 text-slate-400">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Footer */}
      <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-slate-50 p-1.5 pl-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder="พิมพ์คำถามปัญหาไอทีหรือคอมพิวเตอร์ที่นี่..."
              className="max-h-36 flex-1 resize-none bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
              disabled={isLoading}
            />

            {isLoading ? (
              <button
                type="button"
                onClick={handleStop}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white transition hover:bg-rose-700 active:scale-95"
                aria-label="หยุดการตอบ"
                title="หยุดการตอบ"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300"
                aria-label="ส่งคำถาม"
                title="ส่งคำถาม"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>
          <p className="mt-1.5 text-center text-[11px] text-slate-400 sm:text-xs">
            ขับเคลื่อนโดย Google Gemini AI • หากเป็นปัญหาฮาร์ดแวร์หรือสิทธิ์ระบบ กรุณาติดต่อฝ่าย IT
          </p>
        </div>
      </footer>
    </div>
  );
}
