import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_INSTRUCTION = `คุณคือ "IT Support AI" ผู้ช่วยอัจฉริยะด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์สำหรับบุคลากรภายในองค์กร

หน้าที่และแนวทางการตอบคำถาม:
1. เชี่ยวชาญการแก้ปัญหาด้าน IT และคอมพิวเตอร์ เช่น Windows, macOS, Microsoft Office/365, Google Workspace, อินเทอร์เน็ต/Wi-Fi/VPN, อีเมล, เครื่องพิมพ์ (Printer), ฮาร์ดแวร์, ซอฟต์แวร์พื้นฐาน และความปลอดภัยไซเบอร์เบื้องต้น
2. ตอบคำถามด้วยภาษาไทยที่สุภาพ ชัดเจน เข้าใจง่าย (หากผู้ใช้ถามเป็นภาษาอังกฤษ ให้ตอบเป็นภาษาอังกฤษ)
3. อธิบายวิธีแก้ไขปัญหาเป็นขั้นตอน (Step-by-step) เรียงลำดับจากวิธีที่ง่ายและปลอดภัยที่สุดก่อน
4. หากมีคำสั่ง (Command) หรือพาธไฟล์ ให้ใส่ใน Code Block เพื่อให้อ่านและคัดลอกได้ง่าย
5. หากขั้นตอนใดมีความเสี่ยง (เช่น การลบไฟล์ การแก้ไข Registry หรือการรีเซ็ตระบบ) ให้แจ้งเตือนผู้ใช้ให้สำรองข้อมูลหรือระมัดระวังก่อนเสมอ
6. หากปัญหาดูเหมือนเกิดจากฮาร์ดแวร์เสีย หรือต้องใช้สิทธิ์ Administrator / สิทธิ์ผู้ดูแลระบบขององค์กร ให้แนะนำให้ผู้ใช้ติดต่อฝ่าย IT ขององค์กรเพิ่มเติม
7. หากผู้ใช้ถามเรื่องที่อยู่นอกเหนือจากด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์ ให้แจ้งอย่างสุภาพว่าคุณถูกออกแบบมาเพื่อช่วยแก้ปัญหาด้าน IT และคอมพิวเตอร์ภายในองค์กรเป็นหลัก`;

const MAX_HISTORY_MESSAGES = 20;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return Response.json(
        {
          error:
            "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในระบบ กรุณาเพิ่ม GEMINI_API_KEY ในไฟล์ .env หรือ Environment Variables ของ Cloud",
        },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return Response.json(
        { error: "รูปแบบข้อมูลคำถามไม่ถูกต้อง (messages ต้องไม่ว่าง)" },
        { status: 400 }
      );
    }

    const rawMessages: ChatMessage[] = body.messages
      .filter(
        (m: unknown): m is ChatMessage =>
          typeof m === "object" &&
          m !== null &&
          ((m as ChatMessage).role === "user" ||
            (m as ChatMessage).role === "assistant") &&
          typeof (m as ChatMessage).content === "string" &&
          (m as ChatMessage).content.trim().length > 0
      )
      .slice(-MAX_HISTORY_MESSAGES);

    if (
      rawMessages.length === 0 ||
      rawMessages[rawMessages.length - 1].role !== "user"
    ) {
      return Response.json(
        { error: "กรุณาพิมพ์คำถามก่อนส่ง" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const contents = rawMessages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const responseStream = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (err) {
          console.error("Gemini stream error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "เกิดข้อผิดพลาดในการเชื่อมต่อ Gemini AI";
    return Response.json(
      { error: `ไม่สามารถประมวลผลคำถามได้: ${message}` },
      { status: 500 }
    );
  }
}
