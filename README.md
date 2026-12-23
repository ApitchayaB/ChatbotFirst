# IT Support AI Chatbot (HTML / GitHub Pages)

ระบบ Chatbot ถาม-ตอบและช่วยแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์สำหรับบุคลากรภายในองค์กร พัฒนาเป็นไฟล์ **Static HTML (`index.html`)** 100% รองรับการใช้งานทั้งบนคอมพิวเตอร์และ Smart Devices (มือถือ / แท็บเล็ต) โดยไม่ต้อง Login และไม่ต้องมี Backend Server

## วิธี Deploy บน GitHub Pages

1. เปิด Repository ของคุณบน GitHub: `https://github.com/ApitchayaB/ChatbotFirst`
2. ไปที่แท็บ **Settings** → เมนูด้านซ้ายเลือก **Pages**
3. ในหัวข้อ **Build and deployment**:
   - **Source:** เลือก `Deploy from a branch`
   - **Branch:** เลือก `main` และโฟลเดอร์ `/ (root)`
   - กด **Save**
4. รอประมาณ 1–2 นาที GitHub จะแสดง URL สำหรับเข้าใช้งาน (เช่น `https://apitchayab.github.io/ChatbotFirst/`)

## วิธีใช้งาน
1. เปิดหน้าเว็บ (หรือเปิดไฟล์ `index.html` ในเบราว์เซอร์ได้ทันที)
2. กดปุ่ม **API Key** มุมขวาบน แล้วใส่ **Gemini API Key** จาก [Google AI Studio](https://aistudio.google.com/apikey) (คีย์จะถูกบันทึกไว้ในเบราว์เซอร์ของผู้ใช้งานเท่านั้น)
3. พิมพ์คำถามด้าน IT หรือเลือกจากคำถามแนะนำเพื่อเริ่มใช้งานได้เลย
