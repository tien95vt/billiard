# 🎱 Bida Phăng – Libre Tự Do

Game carom billiards (bida phăng) không lỗ, viết bằng **React + Vite + Canvas API**.

## Cách chạy

```bash
cd billiard-game
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`

## Cấu trúc project

```
billiard-game/
├── index.html
├── package.json              # "type": "module" (ESM)
├── vite.config.js            # Vite + @tailwindcss/vite plugin
└── src/
    ├── main.jsx              # Entry point
    ├── App.jsx               # Root component – quản lý game state
    ├── constants.js          # Hằng số: canvas, physics, ball config
    ├── components/
    │   ├── GameCanvas.jsx    # Canvas + game loop + mouse events
    │   ├── Scoreboard.jsx    # Hiển thị điểm số
    │   ├── StatusBar.jsx     # Thông báo trạng thái
    │   ├── Controls.jsx      # Nút Ván Mới
    │   └── Legend.jsx        # Chú thích bi + hướng dẫn
    ├── hooks/
    │   └── useGameLoop.js    # Custom hook: requestAnimationFrame loop
    ├── utils/
    │   ├── physics.js        # integrate, wallBounce, resolveCollision…
    │   └── draw.js           # drawTable, drawBall, drawAimGuide…
    └── styles/
        └── index.css         # Tailwind v4 @import + @theme tokens + reset
```

## Tech stack

- **React 18** + **Vite 5**
- **Tailwind CSS v4** (cấu hình qua `@theme` trong `src/styles/index.css` — không cần `tailwind.config.js`)
- **Canvas API** cho phần vẽ bàn bida và physics

## Luật chơi (Libre Tự Do)

- Bàn **không có lỗ** (carom billiards)
- 3 bi: **Bi Trắng** (cue), **Bi Đỏ**, **Bi Vàng**
- Nhấn & kéo chuột từ bi trắng để nhắm và tích lực
- Thả chuột để đánh
- **Ghi điểm**: bi trắng phải chạm đủ **cả hai bi mục tiêu** trong một cú

## Scripts

| Lệnh              | Mô tả                    |
|-------------------|--------------------------|
| `npm run dev`     | Khởi động dev server     |
| `npm run build`   | Build production         |
| `npm run preview` | Preview bản build        |
