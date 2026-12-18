# Bảo AI — Netlify starter

## Cấu trúc
- `public/`: website tĩnh
- `netlify/functions/chat.js`: máy chủ gọi Gemini; API key chỉ nằm ở Netlify
- `netlify.toml`: cấu hình deploy

## Đưa lên Netlify bằng điện thoại Android
1. Giải nén ZIP.
2. Tạo repository GitHub mới, ví dụ `bao-ai`.
3. Tải toàn bộ nội dung bên trong thư mục `bao-ai-netlify` lên repository, giữ nguyên cấu trúc `public/`, `netlify/functions/` và `netlify.toml`.
4. Trong Netlify chọn **Add new project** → **Import an existing project** → GitHub → chọn repository.
5. Build settings: Publish directory `public`; Functions directory `netlify/functions`. Build command để trống.
6. Deploy project.
7. Trong Netlify mở **Project configuration** → **Environment variables** → **Add a variable**.
   - Key: `GEMINI_API_KEY`
   - Value: dán API key lấy từ Google AI Studio.
   - Nếu có chọn scope, bật **Functions**.
8. Lưu biến môi trường rồi trigger deploy lại (Deploys → Trigger deploy).
9. Mở website `https://ten-site-cua-ban.netlify.app` và thử chat.

## Ghi chú
- Không đặt API key trong HTML, JavaScript phía trình duyệt, GitHub hoặc tin nhắn.
- Lịch sử được lưu bằng localStorage trên chính trình duyệt/thiết bị này; xóa dữ liệu trình duyệt có thể làm mất lịch sử. Đây chưa phải đồng bộ tài khoản/đám mây.
- Nút micro dùng nhận dạng giọng nói của trình duyệt (nếu được hỗ trợ); nút 🔊 Đọc dùng giọng đọc của thiết bị.
- Đây là bản mẫu cá nhân. Nếu chia sẻ công khai, cần thêm xác thực/giới hạn lượt gọi để tránh người khác dùng hết hạn mức API.
- Dịch vụ AI có thể có giới hạn hoặc chi phí tùy tài khoản và chính sách hiện hành.
