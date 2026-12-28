# Aster cho Linux (plugin Decky Loader)

Thay màn Home trong Game Mode của Steam bằng màn Home theo phong cách [Aster](https://github.com/LoZazaMastro/Aster):
ảnh nền toàn màn hình, logo game, hàng ô game, giờ chơi và trailer chạy phía sau.

> **Trạng thái: bản thử nghiệm.** v0.1.0 đã cài và chạy trong Game Mode thật nhưng bố cục bị vỡ.
> Từ v0.1.1, trailer đã phát được trong Game Mode. Tiếng trailer có từ v0.1.2.
> Trang game và hiệu ứng mở game (v0.2.0) đã chạy trong Game Mode. v0.4.0 và v0.5.0 cũng vậy, kể cả trailer YouTube. Phần mới của v0.6.0, v0.6.1, v0.7.0, v0.7.1 và v0.7.2 mới thử với Steam giả lập.

## Cài đặt

1. Tải [aster-linux.zip](https://github.com/suservu123/aster-linux/releases/download/v0.7.2/aster-linux.zip) về máy Linux.
2. Trong Game Mode, mở menu `…` → Decky → bánh răng → bật **Developer mode**.
3. Mở tab **Developer** → **Install Plugin from ZIP File** → chọn file vừa tải.

Cần Decky Loader bản mới (có `@decky/api`).

## Điều khiển

| Nút | Việc |
|---|---|
| Trái / phải | Chọn game |
| A | Mở trang game kiểu Aster, hoặc Thư viện ở ô cuối |
| B | Từ trang game quay lại hàng game |
| X | Chơi ngay (game đã cài), hoặc quay lại game đang chạy |
| Y | "Tối nay chơi gì?": quay ngẫu nhiên một game trong cả thư viện |
| Lên | Lên góc trên: con mắt, Wi-Fi, pin |

Trang game có nút Chơi, Thành tích, Thoát game (khi đang chạy), Tùy chọn (mở menu đầy đủ của Steam), phần giới thiệu, và hàng trailer/ảnh (bấm xuống để tới, A để xem lớn).

Bấm con mắt ở màn Home để mở menu Steam. Trong Thư viện, con mắt là kính lúp: bấm để tìm game, kết quả hiện ngay khi gõ.
Bấm biểu tượng mạng để mở bảng Wi-Fi, bấm pin để ẩn hoặc hiện phần trăm.

Trong menu Decky → Aster có phần xem nhanh khi đang chơi, các công tắc (màn Home của Aster, con mắt khởi động, trailer, trailer từ YouTube,
làm nét trailer bằng Anime4K, tiếng trailer, âm thanh rạp phim, hiệu ứng mở game, giao diện Aster cho menu của Steam)
và hai thanh âm lượng: trailer và tiếng điều hướng.

Khi Steam khởi động, con mắt thức dậy rồi mở ra màn Home theo một trong bảy kiểu, bốc ngẫu nhiên và không lặp lại cho tới khi đã qua đủ cả bảy.
Bấm nút bất kỳ để bỏ qua. Steam không có nút tắt video khởi động, nên plugin kết thúc video đó ngay khi được nạp; nếu Decky nạp chậm
thì vẫn thấy một đoạn đầu.

Hiệu ứng mở game che màn chờ của Steam tới khi cửa sổ game hiện (tối đa 45 giây). B để hủy. Hiệu ứng tắt ngay nếu Steam cần hỏi,
báo lỗi, hoặc bạn mở menu Steam. Bay logo chỉ có khi mở
game từ màn Home hoặc trang game của plugin; mở từ nơi khác thì logo hiện thẳng ở giữa.

## Nếu có lỗi

- Khi giao diện gặp lỗi lúc hiển thị, plugin tự trả lại Home gốc của Steam.
- Vẫn hỏng: tắt "Dùng màn Home của Aster" hoặc gỡ plugin trong Decky.
- Không có trailer: máy phải truy cập được `store.steampowered.com` và `*.steamstatic.com`. Một số nhà mạng chặn cửa hàng Steam.
- Xem log: Decky → Aster → **Xem log**, rồi chụp màn hình. Log cũng có trong console của Steam (CEF debugging) với tiền tố `[Aster]`.

## Khác với Aster gốc

- Chỉ có màn Home, Thư viện, trang game và phòng thành tích. Không có Spotify, Discord, phim, giả lập, cửa hàng khác hay màn cài đặt của Aster.
- Các mục khác trên Home gốc của Steam (tin mới, bạn bè, gợi ý) không hiện khi plugin bật.
- Menu Steam và menu `…` vẫn là của Steam. Góc phải trên ở màn Home là của plugin: con mắt, ngày, giờ, mạng (Wi-Fi, dây, mất mạng) và pin.
  Thanh trên của Steam (tìm kiếm, thông báo, ảnh đại diện) và thanh gợi ý nút ở dưới được ẩn khi ở màn Home.
- Con mắt nhìn theo cần tay cầm, chuột và hướng chọn game. Nó xoay mí ăn mừng khi chọn, đổi sang màu chủ đạo của game, và buồn khi thoát ra.
  Nó cũng đổi hình theo thể loại game, đánh giá và nút đang chọn. Khi tay cầm kết nối, nó đá hình tay cầm lên góc phải, có vòng pin bao quanh.
  Khi tải game, con ngươi là hình game, mí mắt là vòng phần trăm.
- Nút Install thành thanh tải có phần trăm, dung lượng, tốc độ và thời gian còn lại; bấm lần nữa để tạm dừng hoặc tải tiếp, và có nút Dừng tải.
- Hiển thị 20 game gần nhất. Game ngoài Steam lấy trailer theo tên: từ cửa hàng Steam nếu trùng tên, không thì từ YouTube.
  Mô tả lấy từ Wikipedia (tiếng Anh, CC BY-SA), ảnh lấy từ trailer YouTube.
  Khi đó tên game được gửi tới Steam, YouTube và Wikipedia; tắt bằng công tắc "Trailer từ YouTube" (phần YouTube và Wikipedia).
- Steam không lưu giờ chơi của game ngoài Steam, nên plugin tự đếm từ ngày cài v0.5.0.
- Các trailer tìm được phát trọn theo thứ tự ngẫu nhiên, hết lượt mới lặp lại, tới khi sang game khác hoặc mở game.
- Trailer Steam lấy bản nét nhất (thường 1080p, game cũ khoảng 528p). Bản nhỏ hơn màn hình được phóng tới đúng độ phân giải của màn (tối đa 4K, tự đổi khi bạn đổi màn) bằng Anime4K
  trên GPU: cỡ M, hoặc cỡ S cho bản 1080p và khi GPU không theo kịp; vẫn không kịp thì tự tắt. Trailer YouTube không qua Anime4K được,
  vì trình duyệt không cho đọc hình từ trình phát của YouTube. Nó xin bản 1080p, và tự hạ xuống 720p rồi 480p khi máy không có chip
  giải mã video hoặc mạng tải không kịp.
- Dữ liệu lấy từ kho nội bộ của giao diện Steam, nên một bản cập nhật Steam có thể làm hỏng plugin.

Plugin không có backend: mọi thứ chạy trong giao diện Steam, nên không có thêm tiến trình Python hay Rust.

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
- Phông chữ **Google Sans** (SIL Open Font License 1.1), phông Aster dùng, xem
  [LICENSE-GoogleSans](LICENSE-GoogleSans).
- Con mắt vẽ theo biểu tượng Steam Deck, nhãn hiệu của Valve.

Đây không phải sản phẩm chính thức của Aster, Valve hay Decky.
