# Aster trên Decky Loader và Decky Reloaded

[Aster 0.8.6 đã phát hành](https://github.com/suservu123/aster-linux/releases/tag/v0.8.6). Cả hai loader dùng chung [một file ZIP](https://github.com/suservu123/aster-linux/releases/download/v0.8.6/aster-linux.zip).

**Phạm vi kiểm thử.** Bản 0.8.6 đã qua kiểm thử mô phỏng trên macOS, còn trên Linux thật thì mới có kết quả chung trên Bazzite ở đoạn dưới. Dấu PASS REAL trong bảng chỉ áp dụng cho Aster 0.8.1 với Decky Reloaded trên một máy (ảnh người dùng gửi ngày 29/12/2026).

**Bazzite.** Người duy trì dự án đã thử Aster trên máy thật chạy Bazzite, với cả Decky Loader và Decky Reloaded, và xác nhận chạy tốt, gồm cả Aster 0.8.6. Bazzite là bản mới nhất tính đến ngày 30/12/2026; đã thử gần hết chức năng. Chưa ghi rõ: mẫu máy, số phiên bản cụ thể của Bazzite và hai loader, và những chức năng chưa thử. Kết quả này chỉ áp dụng cho Bazzite. Vì chưa có kết quả theo từng chức năng, các bảng dưới đây giữ nguyên.

- Ngày kiểm tra: 30/12/2026
- Kết quả: 119/119 phép thử chung và 26/26 phép thử tương thích đạt.
- SHA-256 của ZIP 0.8.6: `02936bbe6799f7602b83c8bedb66e00305d1cb3830fcb54d138dd659950afb4f`

| Loader đối chiếu | Phiên bản | Commit |
|---|---|---|
| Decky Loader | v3.3.1 | `ffd103b9c1a4ce5bf305e7c0998eda6e05457dad` |
| Decky Loader (bản ổn định mới nhất) | v4.0.0 | `374ac9bbe242945d5a2bbe83deb23e16437dbf4e` |
| Decky Reloaded (DRL, bản thử nghiệm) | v1.0.0-pre.3 | `413f6768177d0afb3622d3c9a5161b9fbce29948` |

## Kết luận

Theo mã nguồn, bản Aster cũ đã gọi đúng API của cả hai loader; không cần viết lại hay thêm lớp tương thích. Có ba điểm yếu trong Aster đã được sửa, vì chúng làm hỏng hoặc treo nhiều hơn mức cần thiết khi có lỗi:

1. **Thành phần nền không có lớp bảo vệ.** Decky vẽ chúng không bọc gì; một lỗi có thể kéo theo cả giao diện Steam. DRL bọc sẵn. Nay Aster tự bọc từng phần.
2. **Lỗi giữa lúc khởi động để lại đồ thừa.** Nay mỗi phần bắt đầu riêng: phần lỗi bị bỏ qua, phần đã gắn luôn được gỡ, kể cả khi một bước gỡ bị lỗi.
3. **Phần Python chết.** Decky để lời gọi chờ mãi, DRL trả lỗi. Nay cả hai đều thành lỗi sau tối đa 8 giây. Nội dung lỗi Python cũng đọc được ở cả hai (Decky để trống `message`).

## Kết quả

- **API VERIFIED**: đã đối chiếu với mã nguồn loader.
- **PASS MOCK**: đã chạy mô phỏng, dựng theo mã nguồn của từng loader.
- **PASS REAL**: đã chạy trên máy thật.
- **BLOCKED**: thiếu môi trường.

| Chức năng | Decky Loader | Decky Reloaded |
|---|---|---|
| Install | API VERIFIED | PASS REAL (0.8.1) |
| Home | API VERIFIED | API VERIFIED |
| Library | API VERIFIED | API VERIFIED |
| Downloads | API VERIFIED | API VERIFIED |
| Settings | API VERIFIED | API VERIFIED |
| Trailer | API VERIFIED | API VERIFIED |
| Controller | API VERIFIED | API VERIFIED |
| Touch | API VERIFIED | API VERIFIED |
| Backend Python (gọi hàm, báo lỗi) | PASS MOCK, bằng host thật của loader | PASS MOCK, bằng host thật của loader |
| Bật, tắt, tải lại 50 lần | PASS MOCK | PASS MOCK |
| Cleanup | PASS MOCK | PASS MOCK |
| Hiệu năng (RAM, CPU, thời gian mở) | BLOCKED | BLOCKED |

Giao diện chạy riêng trong demo với Steam giả, không qua loader nào, nên không tính vào cột trên. Với bản 0.8.5: đi qua mọi trang bằng chuột (1280×800) và cảm ứng (844×390), tay cầm mô phỏng (640×320), Steam menu bằng cảm ứng và đổi cỡ cửa sổ (12 cỡ, từ 480×320 tới 4K); không có lỗi JavaScript.

## Audit từng thành phần

| Component | Decky Loader | DRL | Risk | Action |
|---|---|---|---|---|
| plugin.json (`name`, `author`, `flags`, `api_version: 1`) | Compatible | Compatible | Thấp | Giữ nguyên |
| package.json (`version`, `type: module`) | Compatible | Compatible | Thấp | Giữ nguyên |
| Cấu trúc ZIP: một thư mục, không có `src/` | Compatible | Compatible; DRL từ chối ZIP có mã nguồn hoặc nhiều plugin | Thấp | Thêm phép thử |
| `main.py`, `import decky` | Compatible | Compatible; biến `DECKY_*` cùng tên | Thấp | Giữ nguyên |
| Python của loader, `aiohttp` | Compatible; có trong gói của loader | Compatible; có trong gói của loader | Thấp | Không cần pip |
| Lời gọi xuống Python | Compatible with fallback; có thể chờ mãi | Compatible with fallback; trả lỗi | Vừa | Đã sửa |
| `@decky/api` | Compatible | Compatible; đối tượng trao cho plugin giống hệt v4.0.0 | Thấp | Giữ nguyên |
| `@decky/ui`: 15 tên Aster dùng | Compatible (4.16.4 và 5.0.4) | Compatible (5.0.4-drl.2) | Thấp | Thêm phép thử |
| React và JSX | Compatible; loader cấp | Compatible; loader cấp | Thấp | Giữ nguyên |
| `routerHook` | Compatible; không bọc thành phần nền | Compatible; có bọc | **Cao trên Decky** | Đã sửa |
| `dist/player.html`, `dist/pad-*.json` | Compatible | Compatible; chỉ `assets/` và `data/` bị khóa script | Vừa | Giữ ở `dist/`, thêm phép thử |
| YouTube qua cổng 8080 của Steam | Compatible | Compatible; DRL cũng dùng cổng này | Vừa | Giữ nguyên; lỗi thì phát tiếng gốc |
| Tự cập nhật (`utilities/install_plugin`) | Compatible | Compatible; cùng tham số | Vừa | Not verified trên máy thật |
| Cài đặt của Aster | Compatible | Compatible | Thấp | Xem mục Dữ liệu |
| CSS, WebGL, Anime4K, font, model | Compatible; nằm trong bundle hoặc `dist/` | Compatible | Thấp | Giữ nguyên |

## Đối chiếu API

| Aster dùng | Decky 3.3.1 | Decky 4.0.0 | DRL pre.3 |
|---|---|---|---|
| `definePlugin`, `onDismount` | Có | Có | Có |
| `callable` | Có | Có | Có |
| `fetchNoCors` | Có | Có | Có; tên trình duyệt gửi đi khác, không ngắt sau 5 phút |
| `toaster.toast` | Có | Có | Có |
| `routerHook`: `addPatch`, `addRoute`, `addGlobalComponent` và ba hàm gỡ | Có | Có | Có |
| `Navigation`, `Focusable`, `GamepadButton`, `showModal`, `showContextMenu`, `ConfirmModal`, các ô cài đặt, `findModuleExport`, `staticClasses` | Có | Có | Có |
| `DeckyBackend.call` (chỉ để cập nhật) | Có | Có | Có |
| `call`, `addEventListener`, `removeEventListener`, `DeckyPluginLoader` | Không dùng | Không dùng | Không dùng |

## Địa chỉ cố định

Không có `/home/...`, `homebrew`, cổng 1337 hay `/plugins/Aster` trong bundle, `main.py` hoặc `player.html`. File đi kèm được tìm theo địa chỉ của chính bundle. Địa chỉ cố định duy nhất là `localhost:8080`, cổng của trình duyệt trong Steam mà cả hai loader đều dùng.

## Dữ liệu và chuyển loader

Cài đặt của Aster (theme, âm lượng, Companion...) nằm trong bộ nhớ của **Steam**, không nằm trong thư mục của loader. Vì vậy hai loader đọc cùng một bản, không có gì phải chép và không bị nhân đôi.

| Tình huống | Đánh giá | Trạng thái |
|---|---|---|
| Cài mới | ZIP hợp quy tắc của cả hai | API VERIFIED |
| Nâng cấp | Loader thay thư mục plugin; cài đặt giữ nguyên. DRL giữ trạng thái tắt, Decky bật lại plugin sau khi cập nhật | API VERIFIED |
| Decky → DRL | DRL chép plugin sang, giữ bản Decky ở `~/homebrew-decky` | API VERIFIED |
| DRL → Decky | Decky trở lại như trước, nên **bản Aster ở đó có thể cũ hơn**: cài lại ZIP mới | API VERIFIED |
| Tắt, bật, tải lại | Không còn hoặc trùng thành phần sau 50 lần | PASS MOCK |
| Khởi động lại Steam hoặc máy | | BLOCKED |

Theo tài liệu DRL, mỗi lúc chỉ một loader chạy, nên không có hai bản Aster cùng lúc.

## Chip x86-64 và ARM64

Aster chỉ gồm JavaScript, Python và dữ liệu, không có file nhị phân, nên hai loại chip dùng chung một ZIP. Loader mới là phần phải có bản riêng, và cả hai đều có:

- Decky Loader: `PluginLoader-arm64`, có từ bản 3.3.1; trình cài đặt tự chọn theo `uname -m`.
- Decky Reloaded: `decky-reloaded-arm64.tar.gz`, có từ bản 1.0.0-pre.1.

Đây là kết quả đọc mã và danh sách file phát hành. **Chưa chạy trên máy SteamOS ARM nào.**

## Kiểm thử tự động

`npm run test:compat` thử chính file ZIP đã đóng gói, và chạy trong `npm run package`. Muốn thử một ZIP khác, ví dụ bản tải về từ GitHub: `ASTER_ZIP=duong/dan/aster-linux.zip npm run test:compat`. Dữ liệu của từng loader ở `test/compat/loaders.json`, lấy từ mã nguồn bằng `test/compat/facts.mjs`.

- Bản 0.8.4: 105 phép thử chung và 22 phép thử tương thích: đạt.
- Bản 0.8.5: 115 phép thử chung và 25 phép thử tương thích: đạt. Thêm một phép thử cho Steam menu, và ba phép thử cho phiên bản API của từng loader.
- Bản 0.8.6: 119 phép thử chung và 26 phép thử tương thích: đạt. Thêm một phép thử bảo đảm ZIP không có mã riêng cho một loại chip, và ba phép thử cho các cảnh Aster vs Claude.
- Bản 0.8.7: 136 phép thử chung và 26 phép thử tương thích: đạt trên macOS và bản demo. Chưa thử trên máy Linux thật.
- **Cảnh báo "only supports version undefined"** là do bộ mô phỏng thiếu trường `_version`, không phải do Aster. Theo mã nguồn, Decky Loader 4.0.0 và Decky Reloaded cấp bản 3 nên không có cảnh báo. Decky Loader 3.3.1 chỉ có bản 2 nên cảnh báo thật sẽ hiện ("version 2"); nó vô hại, vì bản 3 chỉ thêm `tabsHook` mà Aster không dùng.
- Bản ZIP trước đợt đối chiếu trượt 6 trong 19 phép thử lúc đó, đúng ở điểm 1 và 2 đã sửa.
- `main.py` chạy bằng mã `sandboxed_plugin.py` thật của cả ba bản, trên Python 3.12, 3.13 và 3.14, với thư viện ngoài được thay bằng bản giả (chạy ngày 29/12/2026; phần Python không đổi từ đó). Chạy lại: `LOADER_SOURCE=<thư mục mã nguồn> python3 test/compat/host.py <plugin> '<một dòng của loaders.json>'`.

Bộ thử không vẽ giao diện bên trong loader và không chạy phần lõi Rust của DRL.

## Final Compatibility Audit

### 1. Python 3.14: PASS MOCK

Chạy trên macOS với Python 3.14.8 (đúng bản Decky đóng gói) và 3.14.10. DRL đóng gói 3.14.11, bản này chưa thử.

- `main.py` trong host của cả ba bản loader: đạt, không có cảnh báo ở chế độ `-X dev`.
- Các test Python, gồm cổng 8080 đóng, Steam im lặng và 20 yêu cầu cùng lúc: đạt, không sót task, coi mọi cảnh báo là lỗi.
- `npm run test:compat` với Python 3.14.8: 22/22.
- Các phép thử Python trên cũng đạt với 3.12 và 3.13.
- Từ 3.14, `asyncio.get_event_loop()` báo lỗi khi chưa có vòng lặp. Aster không gọi hàm này; loader tự tạo vòng lặp trước.
- Chưa thử: `aiohttp` thật (ở đây là bản giả) và Python 3.14 trên Linux.

### 2. Timeout 8 giây

- **Đã sửa:** khi phần Python chết, Decky giữ mọi lời gọi chưa trả lời và gửi lại khi nối lại. Trước đây mỗi trailer YouTube thêm một lời gọi vào hàng đó. Nay mỗi loại chỉ có tối đa một lời gọi treo; trong lúc treo, lời gọi mới báo lỗi ngay.
- Bấm hai lần liên tiếp vẫn là một lời gọi. Khi có câu trả lời muộn, Aster gọi lại được.
- Phía Python tự dừng sau 5 giây, trước mốc 8 giây. 20 yêu cầu cùng lúc với Steam im lặng: không sót task.
- Xuất log lần hai chỉ ghi đè đúng file `aster-log.txt`.

### 3. Tự cập nhật

Lời gọi `utilities/install_plugin` có cùng tham số ở cả hai loader. Kết quả dưới đây lấy từ mã nguồn, chưa cập nhật thật.

| Tình huống | Decky Loader | DRL |
|---|---|---|
| Mất mạng, máy chủ báo lỗi | Giữ bản cũ | Giữ bản cũ |
| File tải về hỏng, sai SHA-256 | **Mất plugin**: Decky gỡ bản cũ trước khi kiểm tra mã | Giữ bản cũ |
| Không kiểm tra được bản mới (GitHub lỗi) | Aster ghi log, giữ nguyên | Như bên trái |
| Bấm Cập nhật nhiều lần | Một yêu cầu | Một yêu cầu |
| Loader không trả lời | Báo lỗi sau 8 giây, bấm lại được khi loader trả lời | Như bên trái |

Aster không sửa được trường hợp mất plugin trên Decky. Cách khắc phục: cài lại ZIP; cài đặt vẫn còn vì nằm trong Steam.

### 4. Dữ liệu

- Dữ liệu cũ, thiếu, hỏng hoặc có khóa lạ: Aster mở được và **không ghi gì** cho tới khi người dùng đổi một cài đặt. Đã thử khi đi qua cả ba loader.
- Dữ liệu hỏng được thay bằng mặc định trong lúc chạy; lần đổi cài đặt kế tiếp sẽ ghi bản mới.
- **Đã sửa:** bộ nhớ của Steam đầy không còn làm hỏng việc tạm dừng khi vào game.
- **Đổi tài khoản Steam: UNTESTED.** Aster không tách dữ liệu theo tài khoản. Nếu Steam dùng chung bộ nhớ giữa các tài khoản, theme và giờ chơi của game ngoài Steam cũng dùng chung.

### 5. Tài nguyên sau khi tải lại

Đo trong demo, mỗi lượt đều mở Home, trailer, Controller Lab, Library và Downloads, rồi tắt Aster. PASS MOCK.

| Còn lại sau khi tắt | Đang chạy | Lượt 2 | Lượt 10 |
|---|---|---|---|
| Listener trên cửa sổ và trang | 32 | 16 | 16 |
| Timer | 16 | 5 | 5 |
| AudioContext | 2 | 0 | 0 |
| WebGL context | 0 | 0 | 0 |
| Thành phần nền | 4 | 0 | 0 |
| Thẻ CSS | 13 | 6 | 6 |
| Phần tử video | 1 | 1 | 1 |
| Bộ nhớ JavaScript (MB) | 12,5 | 11,7 | 13,2 |

- Phần còn lại là của chính demo và tab Decky mà demo luôn mở. Phần tử video cuối cùng biến mất ở lần dọn bộ nhớ sau.
- Trailer phát ở 10/10 lượt; Lab mở được ở 8/10 lượt. **Lỗi của bài đo, không thấy ở plugin:** bài đo bấm mù "xuống ba lần" để tới tab Controller, trong khi Settings nhớ tab đã mở lần trước, nên có lượt rơi vào tab khác rồi bỏ qua mà không báo. Hai lượt cũ không còn dấu vết để xem lại; chạy lại đúng cách bấm đó thì thấy tab bị lệch. Khi chờ đúng trạng thái: 30/30 lượt mở được, có model 3D và đúng một WebGL, trong đó 10 lượt trên bộ xử lý bị làm chậm 6 lần; rời Lab thì WebGL được trả lại.
- Router patch, route, thành phần nền, timer và listener `pagehide` về 0 sau 50 lần tải lại với cả ba loader mô phỏng. **Đã sửa:** `pagehide` trước đây bị bỏ lại sau mỗi lần tải lại.
- Trình phát YouTube thật chưa nằm trong phép đo này.

### 6. Cổng 8080 không hoạt động

- Cổng đóng hoặc Steam im lặng: phần Python trả lỗi trong 5 giây. Theo mã, YouTube khi đó giữ tiếng gốc; chưa thử với YouTube thật.
- Phần Python không bao giờ trả lời: 45/45 bước bằng bàn phím trong demo vẫn đạt.
- Cổng này là đường loader dùng để vào Steam. Nếu nó tắt từ lúc Steam khởi động thì cả loader lẫn Aster đều không chạy.

### 7. Giấy phép và riêng tư

- Trong ZIP không có token, khóa, email, SteamID, địa chỉ mạng nội bộ, đường dẫn máy phát triển hay file debug. Dòng trỏ tới file `.map` không có thật đã được bỏ.
- Bốn model tay cầm: CC BY 4.0, đã đối chiếu tên và giấy phép trên Sketchfab ngày 29/12/2026.
- Google Sans: OFL 1.1. Anime4K: MIT. decky-trailer-hero: BSD-3-Clause. FluxArc/punktfunk: MIT. Aster gốc: GPL-3.0-or-later.
- `@decky/api`: LGPL-2.1, nay đã ghi trong README. `@decky/ui` và React do loader cấp, không nằm trong ZIP.
- `aster-log.txt` có thể chứa tên game và lỗi của hệ thống. File chỉ nằm trên máy; hãy xem qua trước khi gửi công khai.

## Chưa kiểm chứng

- Từng chức năng trên máy Linux thật (kết quả trên Bazzite là nhận xét chung, chưa ghi theo từng chức năng): cài ZIP, vẽ Home, trailer, âm thanh YouTube, tay cầm, rung, thanh âm lượng và độ sáng, Wi-Fi, pin.
- Cập nhật thật từ trong Aster, trên cả hai loader.
- `aiohttp` thật, và Python 3.14 trên Linux.
- Hiệu năng và rò bộ nhớ trong loader thật.
- Các bản loader khác với ba bản ở trên. DRL còn là bản thử nghiệm và có thể thay đổi.

## Nghiệm thu trên máy thật

Làm lần lượt với từng loader, dùng cùng file ZIP.

1. Kiểm tra file: `sha256sum aster-linux.zip` phải khớp mã ở đầu trang.
2. Bật Developer mode, chọn Install from ZIP, rồi mở Home.
3. Mở Library, một trang game, Downloads và Settings; bấm Back về Home.
4. Để yên cho trailer Steam chạy, rồi chọn một game có trailer YouTube.
5. Mở Controller Lab, thử nút, cần analog và rung, rồi thoát.
6. Đổi theme và âm lượng. Khởi động lại Steam, xem còn giữ không.
7. Tắt Aster: Home và Steam menu gốc phải trở lại. Bật lại, làm 5 lần.
8. Mở một game rồi thoát, xem Home trở lại.
9. Bấm **Xuất log ra Desktop** và gửi `aster-log.txt`, kèm tên và phiên bản loader.

Nếu có lỗi, thử tắt Aster trước. Lỗi vẫn còn khi Aster tắt thì không phải do Aster.
