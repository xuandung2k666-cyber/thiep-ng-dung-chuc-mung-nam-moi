# Thiệp Chúc Mừng Năm Mới 2027 – 3D Interactive (Ng Dũng)

Website thiệp chúc mừng năm mới 2027 dạng 3D tương tác cao cấp bằng HTML5, CSS3 và JavaScript thuần.

## Cấu trúc thư mục

```text
NewYear2027/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── scenes.js
│   ├── fireworks.js
│   ├── animations.js
│   └── audio.js
├── assets/
│   ├── audio/
│   │   └── newyear.mp3
│   ├── images/
│   └── fonts/
└── README.md
```

## Hướng dẫn chạy dự án bằng VS Code Live Server

1. Mở thư mục `NewYear2027` bằng **Visual Studio Code**.
2. Cài đặt extension **Live Server** (nếu chưa có).
3. Mở file `index.html`, nhấn chuột phải và chọn **Open with Live Server** (hoặc nhấn nút **Go Live** ở góc dưới bên phải VS Code).
4. Trình duyệt sẽ tự động mở địa chỉ `http://127.0.0.1:5500/index.html`.

## Tùy chỉnh nhạc nền

- Đặt file nhạc MP3 của bạn vào `assets/audio/newyear.mp3` để phát nhạc riêng.
- Nếu chưa có file MP3, hệ thống âm thanh Web Audio API tích hợp sẵn sẽ tự động phát giai điệu chuông Tết vui tươi và hiệu ứng âm thanh 3D khi bạn nhấn **MỞ THIỆP NGAY**.

## Tính năng chính

- **5 cảnh 3D toàn màn hình**: Phong bì 3D → Thiệp mở dạng sách → Lời chúc Ng Dũng → Đại tiệc pháo hoa 2027 (chạm màn hình để bắn pháo hoa) → Chữ ký viết tay & nút xem lại.
- **Chuyển cảnh 3D thực tế**: `perspective: 1500px`, `preserve-3d`, `backface-visibility: hidden`, khóa chống bấm đúp khi đang chuyển cảnh.
- **Điều khiển tiện lợi**: Bật/tắt nhạc, tăng/giảm âm lượng, bật/tắt hiệu ứng, toàn màn hình và thanh tiến trình `SCENE 01/05`.
