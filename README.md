<div align="center">

# Aster Linux

**Màn Home kiểu console cho Steam Game Mode**, theo phong cách [Aster](https://github.com/LoZazaMastro/Aster).<br>
Plugin Decky Loader, điều khiển hoàn toàn bằng tay cầm.

[![Xem video giới thiệu](docs/gioi-thieu.gif)](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux-gioi-thieu.mp4)

[**Tải v0.8.0**](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux.zip) · [Video giới thiệu](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux-gioi-thieu.mp4) · [Video kiểm thử](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux-kiem-thu.mp4) · [Có gì mới](https://github.com/suservu123/aster-linux/releases/tag/v0.8.0)

</div>

*A console-style Home for Steam Game Mode (Decky Loader plugin), based on Aster. Full-screen art, game logos, trailers behind the shelf, a library, downloads, its own settings and a 3D controller test. The interface follows Steam's language: Vietnamese or English.*

> [!WARNING]
> **Bản thử nghiệm.** Các bản tới v0.5.0 đã chạy trong Game Mode thật. Phần mới từ v0.6.0 tới v0.8.0 **mới thử với Steam giả lập trên máy Mac**, chưa thử trên máy Linux thật.
> Ảnh và video trong trang này cũng quay với Steam và tay cầm giả lập. Hình game thuộc về chủ sở hữu của từng game.

## Có gì trong này

| | |
|---|---|
| ![Màn Home](docs/home.jpg) | ![Trang game](docs/game.jpg) |
| **Màn Home**: ảnh nền, logo, giờ chơi, trailer phía sau | **Trang game**: điểm, thành tích, dung lượng, trailer và ảnh |
| ![Thư viện](docs/library.jpg) | ![Tải xuống](docs/downloads.jpg) |
| **Thư viện**: các mục của Steam, tìm game khi đang gõ | **Tải xuống**: tạm dừng, dừng, đổi thứ tự hàng chờ |
| ![Tối nay chơi gì](docs/tonight.jpg) | ![Thành tích](docs/trophies.jpg) |
| **Tối nay chơi gì?**: bấm Y để quay một game bất kỳ | **Thành tích**: đã mở, chưa mở và tỉ lệ người chơi có |
| ![Giao diện](docs/appearance.jpg) | ![Con mắt](docs/eye.jpg) |
| **Cài đặt riêng**: 12 trang, đổi gì thấy ngay | **Con mắt**: có biểu cảm, nhìn theo cần và chuột |

### Controller Lab

| | |
|---|---|
| ![Controller Lab](docs/lab.jpg) | ![Thử cần analog](docs/sticks.jpg) |

Thử nút, cần, cò, chuyển động và rung trên hình 3D của DualSense, DualShock 4, Xbox và Switch Pro, có phần tự kiểm tra 9 bước kèm báo cáo.
Lab không thay đổi gì trên tay cầm. Số liệu là những gì Steam báo cho giao diện, không phải tín hiệu gốc của phần cứng.

## Cài đặt

1. Tải [aster-linux.zip](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux.zip) về máy Linux.
2. Trong Game Mode, mở menu `…` → Decky → bánh răng → bật **Developer mode**.
3. Mở tab **Developer** → **Install Plugin from ZIP File** → chọn file vừa tải.

Cài đè lên bản cũ được, cài đặt và giờ chơi vẫn giữ nguyên.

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

Bấm con mắt ở màn Home hoặc trang game để mở menu Steam. Trong Thư viện, con mắt là kính lúp: bấm để tìm game, kết quả hiện ngay khi gõ.
Bấm biểu tượng mạng để mở bảng Wi-Fi, bấm pin để ẩn hoặc hiện phần trăm.

Trong menu Decky → Aster có phần xem nhanh khi đang chơi, các công tắc (màn Home của Aster, con mắt khởi động, trailer, trailer từ YouTube,
làm nét trailer bằng Anime4K, tiếng trailer, hiệu ứng mở game, giao diện Aster cho menu của Steam)
và hai thanh âm lượng: trailer và tiếng điều hướng.

Khi Steam khởi động, con mắt thức dậy rồi mở ra màn Home theo một trong bảy kiểu, bốc ngẫu nhiên và không lặp lại cho tới khi đã qua đủ cả bảy.
Bấm nút bất kỳ để bỏ qua. Steam không có nút tắt video khởi động, nên plugin kết thúc video đó ngay khi được nạp; nếu Decky nạp chậm
thì vẫn thấy một đoạn đầu.

Màn Tải xuống của Aster (biểu tượng mũi tên ở góc phải) có tạm dừng, dừng, đổi thứ tự hàng chờ và tự mở game khi tải xong. Nếu Steam không trả dữ liệu
trong 1,5 giây, plugin hiện lại màn gốc của Steam. Cài đặt, Ảnh và video, Bạn bè chỉ được đổi màu và khung chọn bằng CSS; Cửa hàng chỉ có thêm con mắt
trên thanh đầu, và con mắt ẩn đi ở trang đăng nhập, tài khoản và thanh toán. Mỗi màn có công tắc riêng.

**Hiệu năng**: Tự động, Chất lượng (Anime4K M), Cân bằng (Anime4K S, trailer tối đa 1080p), Tiết kiệm pin (không làm nét, trailer tối đa 720p, không tải trước, không kính mờ).
**Kiểu tiếng trailer**: Nguyên bản, Rạp phim, Tai nghe, Ban đêm; chỉ cho trailer Steam. Còn có Giảm chuyển động và mức biểu cảm của con mắt.

Hiệu ứng mở game che màn chờ của Steam tới khi cửa sổ game hiện (tối đa 45 giây). B để hủy. Hiệu ứng tắt ngay nếu Steam cần hỏi,
báo lỗi, hoặc bạn mở menu Steam. Bay logo chỉ có khi mở
game từ màn Home hoặc trang game của plugin; mở từ nơi khác thì logo hiện thẳng ở giữa.

## Cài đặt của Aster

Biểu tượng bánh răng ở góc phải Home (hoặc nút trong bảng Decky) mở phần cài đặt riêng, gồm 12 trang: Giao diện, Chuyển động, Con mắt, Tay cầm, Trailer, Âm thanh, Hiệu năng, Mạng, Bộ nhớ, Trợ năng, Nâng cao và Giới thiệu.

- Đây là một trang toàn màn hình riêng của Aster, không dùng khung Settings của Steam.
- Bấm lên khỏi hàng đầu để vào hình xem trước: chọn game khác ở Giao diện, thử từng biểu cảm ở Con mắt.
- Đổi gì có hiệu lực ngay; Hoàn tác trả lại như lúc mở trang.
- **Controller Lab** (trang Tay cầm) thử nút, cần, cò, chuyển động và rung trên hình 3D, và có phần tự kiểm tra 9 bước với báo cáo.
  Số liệu là những gì Steam báo cho giao diện, không phải tín hiệu gốc của phần cứng. Adaptive trigger chưa làm được khi không có backend.
  Khi đang thử, mọi nút bị khóa; giữ B để dừng. Rung tự dừng sau tối đa 3 giây hoặc khi rời trang. Không thay đổi gì trên tay cầm.
- Trang Tay cầm sáng đúng nút đang bấm. Biểu tượng nút, vùng chết và cân chỉnh mở trang của Steam.
- Aster không hiện mức dùng CPU, GPU vì Steam không đưa số đó cho plugin.
- Phần này mới chỉ thử trên màn dựng lại, chưa chạy trong Game Mode thật.

## Đã kiểm thử những gì

[![Video kiểm thử](docs/ingame.jpg)](https://github.com/suservu123/aster-linux/releases/download/v0.8.0/aster-linux-kiem-thu.mp4)

Tất cả chạy với Steam giả lập trên máy Mac. Chưa có số đo trên máy Linux thật.

| Phần | Cách thử | Kết quả |
|---|---|---|
| Mã nguồn | `npm test` | 85/85 đạt |
| Nghỉ khi chơi game | Đếm thay đổi giao diện trong 8 giây lúc game ở phía trước | 43 ở bản trước, **0** ở v0.8.0 |
| Nghỉ khi chơi game | Đẩy cần khoảng 2 giây trong game | 840 thay đổi ở bản trước, **0** ở v0.8.0 |
| Tải xuống | Đang tải, tạm dừng, cài, kiểm tra tệp, xong, trống, mất mạng, thiếu ổ, tên dài, không có ảnh | Có ảnh chụp từng trạng thái |
| Màn hình | Từ 390×844 tới 4K và màn siêu rộng, đổi cỡ khi đang dùng | Không chồng chữ ở các cỡ đã thử |
| Máy khác nhau | 200 trường hợp giả lập máy, GPU, màn hình và tay cầm | 152 đạt trong giả lập, 48 cần máy thật |

**Cần người thử trên máy thật:** giờ chơi của game thêm tay, máy ngủ giữa game, Controller Lab với tay cầm thật, màu của menu Steam khi mở đè lên game.
Nếu bạn thử, hãy [báo lại](https://github.com/suservu123/aster-linux/issues) kèm ảnh từ **Xem log**.

## Nếu có lỗi

- Khi giao diện gặp lỗi lúc hiển thị, plugin tự trả lại Home gốc của Steam.
- Vẫn hỏng: tắt "Dùng màn Home của Aster" hoặc gỡ plugin trong Decky.
- Không có trailer: máy phải truy cập được `store.steampowered.com` và `*.steamstatic.com`. Một số nhà mạng chặn cửa hàng Steam.
- Xem log: Decky → Aster → **Xem log**, rồi chụp màn hình. Log cũng có trong console của Steam (CEF debugging) với tiền tố `[Aster]`.

## Khác với Aster gốc

- Chỉ có màn Home, Thư viện, trang game, phòng thành tích, Tải xuống và Cài đặt. Không có Spotify, Discord, phim, giả lập hay cửa hàng khác.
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
- Steam không lưu tổng giờ chơi của game ngoài Steam. Plugin tính từ lúc Steam báo mở và đóng game, kể từ ngày cài v0.5.0. Steam sập giữa chừng thì mất phần giờ chưa ghi.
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
- **FluxArc / punktfunk** (MIT hoặc Apache-2.0): cách tính hướng từ con quay và cách cắt model DualSense, xem [LICENSE-FluxArc](LICENSE-FluxArc).
- Model tay cầm 3D (CC BY 4.0) của AHarmlessPotato, shaielwolf, umkhero và wffefefefesfrte4t4, xem [CREDITS-models.txt](CREDITS-models.txt).
- Phông chữ **Google Sans** (SIL Open Font License 1.1), phông Aster dùng, xem
  [LICENSE-GoogleSans](LICENSE-GoogleSans).
- Con mắt vẽ theo biểu tượng Steam Deck, nhãn hiệu của Valve.

Đây không phải sản phẩm chính thức của Aster, Valve hay Decky.
