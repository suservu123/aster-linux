# Aster cho Linux (plugin Decky Loader)

Thay màn Home trong Game Mode của Steam bằng màn Home theo phong cách [Aster](https://github.com/LoZazaMastro/Aster):
ảnh nền toàn màn hình, logo game, hàng ô game, giờ chơi và trailer chạy phía sau.

> **Trạng thái: bản thử nghiệm.** v0.1.0 đã cài và chạy trong Game Mode thật nhưng bố cục bị vỡ.
> Từ v0.1.1, trailer đã phát được trong Game Mode. Tiếng trailer và hiệu ứng mở game (v0.1.2) mới
> thử với Steam giả lập.

## Cài đặt

1. Tải [aster-linux.zip](https://github.com/suservu123/aster-linux/releases/download/v0.1.2/aster-linux.zip) về máy Linux.
2. Trong Game Mode, mở menu `…` → Decky → bánh răng → bật **Developer mode**.
3. Mở tab **Developer** → **Install Plugin from ZIP File** → chọn file vừa tải.

Cần Decky Loader bản mới (có `@decky/api`).

## Điều khiển

| Nút | Việc |
|---|---|
| Trái / phải | Chọn game |
| A | Mở trang game, hoặc Thư viện ở ô cuối |
| X | Chơi ngay (game đã cài) |
| Lên | Chuyển focus cho Steam xử lý |

Trong menu Decky → Aster có bốn công tắc: dùng màn Home của Aster, phát trailer, tiếng trailer và hiệu ứng mở game.

Hiệu ứng mở game hiện khoảng 5 giây rồi tự tắt, và tắt ngay nếu Steam cần hỏi hoặc báo lỗi. Bay logo chỉ có khi mở
game từ màn Home (nút X); mở từ nơi khác thì logo hiện thẳng ở giữa.

## Nếu có lỗi

- Khi giao diện gặp lỗi lúc hiển thị, plugin tự trả lại Home gốc của Steam.
- Vẫn hỏng: tắt "Dùng màn Home của Aster" hoặc gỡ plugin trong Decky.
- Không có trailer: máy phải truy cập được `store.steampowered.com` và `*.steamstatic.com`. Một số nhà mạng chặn cửa hàng Steam.
- Log có tiền tố `[Aster]` trong console của Steam (CEF debugging).

## Khác với Aster gốc

- Chỉ có màn Home. Không có Spotify, Discord, phim, giả lập, cửa hàng khác hay màn cài đặt của Aster.
- Các mục khác trên Home gốc của Steam (tin mới, bạn bè, gợi ý) không hiện khi plugin bật.
- Menu Steam, menu `…`, thanh trên và thanh gợi ý nút vẫn là của Steam.
- Hiển thị 20 game gần nhất. Game ngoài Steam có ô nhưng không có trailer.
- Trailer dài tối đa khoảng 30 giây, phát một lần.
- Dữ liệu lấy từ kho nội bộ của giao diện Steam, nên một bản cập nhật Steam có thể làm hỏng plugin.

Plugin không có backend: mọi thứ chạy trong giao diện Steam, nên không có thêm tiến trình Python hay Rust.

## Phát triển

```
npm install
npm run package   # test, build và tạo aster-linux.zip
```

## Giấy phép và ghi công

GPL-3.0-or-later, xem [LICENSE](LICENSE).

- Thiết kế, bố cục, CSS và chuyển động của màn Home dựa trên **Aster** của
  [LoZazaMastro](https://github.com/LoZazaMastro/Aster) (GPL-3.0-or-later), đã được viết lại cho Decky vào tháng 12/2026.
- `src/LaunchWave.tsx` và chuyển động trong `src/Launch.tsx` lấy từ mã của Aster, sửa để chạy trong cửa sổ Steam.
- `src/trailers.ts` và test của nó lấy từ **decky-trailer-hero** của
  [Ak4ai (Henrique)](https://github.com/Ak4ai/decky-trailer-hero), BSD-3-Clause, xem
  [LICENSE-decky-trailer-hero](LICENSE-decky-trailer-hero). Đã thêm phần tiếng.

Đây không phải sản phẩm chính thức của Aster, Valve hay Decky.
