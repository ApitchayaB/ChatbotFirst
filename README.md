# IT Support AI Chatbot

ระบบ Chatbot ถาม-ตอบและช่วยแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์สำหรับบุคลากรภายในองค์กร พัฒนาด้วย **Next.js (TypeScript)**, **Tailwind CSS** และ **Google Gemini AI API** รองรับการใช้งานแบบ Responsive ทั้งบนคอมพิวเตอร์และ Smart Devices (มือถือ / แท็บเล็ต) โดยไม่ต้อง Login

## ความสามารถหลัก
- **ไม่ต้อง Login:** บุคลากรในองค์กรสามารถเปิดหน้าเว็บและถาม-ตอบได้ทันที
- **เน้นแก้ปัญหาด้าน IT & คอมพิวเตอร์:** ใช้ Gemini AI พร้อม System Instruction เฉพาะทางด้าน IT Support
- **ตอบแบบ Real-time Streaming:** แสดงคำตอบต่อเนื่อง อ่านง่าย รองรับ Markdown และปุ่มคัดลอกคำสั่ง (Copy Code)
- **Responsive Design:** ใช้งานสะดวกทั้ง Desktop, Tablet และ Mobile

---

## วิธี Deploy ขึ้น Cloud ผ่าน GitHub (แนะนำ: Vercel)

1. **สร้าง Repository บน GitHub** และ Push โค้ดในโฟลเดอร์นี้ขึ้นไปที่ GitHub
2. **เชื่อมต่อกับ Vercel (หรือ Cloud Platform อื่น เช่น Render / Railway):**
   - เข้า [vercel.com](https://vercel.com) และเข้าสู่ระบบด้วย GitHub
   - กด **Add New Project** แล้วเลือก Repository ของโปรเจกต์นี้
3. **ตั้งค่า Environment Variable:**
   - ในหน้าตั้งค่าของ Project ให้เพิ่ม Environment Variable:
     - `GEMINI_API_KEY` = API Key จาก [Google AI Studio](https://aistudio.google.com/apikey)
     - *(ไม่บังคับ)* `GEMINI_MODEL` = `gemini-2.5-flash` (ค่าเริ่มต้น)
4. กด **Deploy** รอประมาณ 1–2 นาที ก็จะได้ URL สำหรับให้บุคลากรในองค์กรเข้าใช้งานได้ทันที

---

## วิธีรันทดสอบบนเครื่อง (Local Development)

1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```
2. คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วใส่ `GEMINI_API_KEY` ของคุณ:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ```
3. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   npm run dev
   ```
4. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`
