<div align="center">

# Aster Linux

**Màn Home kiểu console cho Steam Game Mode**, theo phong cách [Aster](https://github.com/LoZazaMastro/Aster).<br>
Plugin Decky Loader, điều khiển hoàn toàn bằng tay cầm.

[English](README.md) · **Tiếng Việt**

[**Tải về**](https://github.com/suservu123/aster-linux/releases/latest/download/aster-linux.zip) · [Có gì mới](https://github.com/suservu123/aster-linux/releases/latest)

</div>

https://github.com/user-attachments/assets/d25613cf-3df6-4561-90e3-c69564ef91ba

## Tính năng

| | |
|---|---|
| ![Màn Home](docs/home.jpg) | ![Trang game](docs/game.jpg) |
| **Màn Home**: ảnh nền, logo, giờ chơi, trailer phía sau | **Trang game**: điểm, thành tích, trailer và ảnh |
| ![Thư viện](docs/library.jpg) | ![Tải xuống](docs/downloads.jpg) |
| **Thư viện** và tìm game ngay khi gõ | **Tải xuống**: tạm dừng, dừng, đổi thứ tự |
| ![Tối nay chơi gì](docs/tonight.jpg) | ![Thành tích](docs/trophies.jpg) |
| **Tối nay chơi gì?**: quay ngẫu nhiên một game | **Phòng thành tích** |
| ![Giao diện](docs/appearance.jpg) | ![Con mắt](docs/eye.jpg) |
| **Cài đặt riêng**: 12 trang, đổi gì thấy ngay | **Con mắt** có biểu cảm, đổi màu theo game |
| ![Controller Lab](docs/lab.jpg) | ![Thử cần analog](docs/sticks.jpg) |
| **Controller Lab**: hình tay cầm 3D | Thử nút, cần, cò, chuyển động và rung |

- 7 kiểu khởi động, chạy ngẫu nhiên mỗi lần mở máy
- Trailer cho cả game ngoài Steam, làm nét bằng Anime4K
- Nhạc của chính game sau khi hết trailer, tắt được trong cài đặt
- Chế độ pin yếu khi pin dưới 20%: tắt trailer và nhạc, bớt chuyển động
- Nút tắt tiếng cạnh Home; pin chuyển vàng rồi đỏ khi sắp hết
- Hiệu ứng mở game, âm thanh điều hướng, nhiều kiểu tiếng trailer, bù âm lượng (Loudness)
- Bảng Wi-Fi, mạng dây, pin máy và pin tay cầm
- Tự co giãn từ màn nhỏ tới 4K và siêu rộng
- Tự nghỉ khi bạn chơi game
- Tự báo bản mới và cập nhật qua Decky

## Khác gì với Aster gốc

| | Aster gốc | Aster Linux |
|---|:---:|:---:|
| Chạy trên | Windows | Linux, Steam Game Mode |
| Màn Home, trang game, trailer, thành tích | ✓ | ✓ |
| Hiệu ứng mở game, Tối nay chơi gì? | ✓ | ✓ |
| Con mắt kiểu Steam Deck, 7 kiểu khởi động | – | ✓ |
| Controller Lab với tay cầm 3D | – | ✓ |
| Nút chạm hiện khi không dùng tay cầm, và cỡ Stream từ xa cho điện thoại | – | ✓ |
| Spotify, Discord, phim, giả lập, nhiều cửa hàng game | ✓ | – |

## Cài đặt

1. Tải [aster-linux.zip](https://github.com/suservu123/aster-linux/releases/latest/download/aster-linux.zip) về máy Linux.
2. Trong Game Mode, mở menu `…` → Decky → bánh răng → bật **Developer mode**.
3. Mở tab **Developer** → **Install Plugin from ZIP File** → chọn file vừa tải.

Cần Decky Loader bản mới. Cùng file ZIP này dùng được trên Decky Reloaded và đã cài trên một máy thật. Cài đè lên bản cũ được. Nếu có lỗi, vào Decky → Aster → **Xuất log**, rồi gửi `aster-log.txt` [ở đây](https://github.com/suservu123/aster-linux/issues).

> [!NOTE]
> Đây là bản thử nghiệm. Để tìm nhạc của game, và trailer cùng mô tả cho game ngoài Steam, plugin gửi tên game tới Steam, IGN, YouTube và Wikipedia; tắt được trong cài đặt.

## Phát triển

```
npm install
npm run package   # test, build và tạo aster-linux.zip
```

## Giấy phép và ghi công

GPL-3.0-or-later, xem [LICENSE](LICENSE).

- Thiết kế, bố cục, CSS và chuyển động của màn Home và trang game dựa trên **Aster** của
  [LoZazaMastro](https://github.com/LoZazaMastro/Aster) (GPL-3.0-or-later), đã được viết lại cho Decky vào tháng 12/2026.
- `src/LaunchWave.tsx` và chuyển động trong `src/Launch.tsx` lấy từ mã của Aster, sửa để chạy trong cửa sổ Steam.
- `src/trailers.ts` và test của nó lấy từ **decky-trailer-hero** của
  [Ak4ai (Henrique)](https://github.com/Ak4ai/decky-trailer-hero), BSD-3-Clause, xem
  [LICENSE-decky-trailer-hero](LICENSE-decky-trailer-hero). Đã thêm phần tiếng.
- `src/anime4k.ts` là mạng phóng ảnh của **[Anime4K](https://github.com/bloc97/Anime4K)** (bloc97), giấy phép MIT, xem
  [LICENSE-Anime4K](LICENSE-Anime4K). `src/upscale.ts` chạy chúng bằng WebGL.
- **FluxArc / punktfunk** (MIT hoặc Apache-2.0): cách tính hướng từ con quay và cách cắt model DualSense, xem [LICENSE-FluxArc](LICENSE-FluxArc).
- Cách tìm trailer trên IGN lấy từ [Decky Metadata](https://github.com/beallio/Decky-Metadata) của beallio (GPL-3.0-or-later).
- Ý tưởng phát nhạc sau trailer lấy từ [Game Theme Music](https://github.com/OMGDuke/SDH-GameThemeMusic) của OMGDuke; không dùng mã của plugin này.
- Model tay cầm 3D (CC BY 4.0) của AHarmlessPotato, shaielwolf, umkhero và wffefefefesfrte4t4, xem [CREDITS-models.txt](CREDITS-models.txt).
- Phông chữ **Google Sans** (SIL Open Font License 1.1), phông Aster dùng, xem
  [LICENSE-GoogleSans](LICENSE-GoogleSans).
- Con mắt vẽ theo biểu tượng Steam Deck, nhãn hiệu của Valve.
- `@decky/api` (LGPL-2.1) của nhóm Decky nằm trong file đã build.

Đây không phải sản phẩm chính thức của Aster, Valve hay Decky.
