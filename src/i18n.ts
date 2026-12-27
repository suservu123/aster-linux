const en = {
  played: "Played", lastPlayed: "Last played", score: "Critic score", achievements: "Achievements",
  library: "Library", open: "Open", play: "Play", resume: "Resume", install: "Install", back: "Back", select: "Select",
  options: "Options", exit: "Exit game", uninstall: "Uninstall", again: "Press again to confirm", starting: "Starting",
  youtube: "Trailers from YouTube", youtubeNote: "For games Steam has no trailer for. With a description and pictures. Sends the game's name to YouTube and Wikipedia.", decoding: "Now at 720p or less: this device has no video chip for 1080p.", network: "Quality lowered: the network could not keep up.",
  wired: "Wired network", online: "Connected", offline: "No network",
  running: "Downloading", paused: "Paused", queued: "Waiting to download", left: "left",
  sharpen: "Sharper trailers (Anime4K)", sharpenNote: "Enlarges Steam trailers smaller than the screen on the graphics chip. Uses a little more power.",
  properties: "Properties", picture: "Picture", size: "On disk", userScore: "User score", notInstalled: "Not installed", nonSteam: "Non-Steam game",
  useHome: "Use Aster's Home", trailers: "Play trailers", trailersNote: "Until you pick another game or start one", sound: "Trailer sound", launch: "Launch effect", menus: "Aster look for Steam's menus", exitSure: "Unsaved progress will be lost.",
};
const vi: typeof en = {
  played: "Đã chơi", lastPlayed: "Chơi lần cuối", score: "Điểm đánh giá", achievements: "Thành tích",
  library: "Thư viện", open: "Mở", play: "Chơi", resume: "Tiếp tục", install: "Cài đặt", back: "Quay lại", select: "Chọn",
  options: "Tùy chọn", exit: "Thoát game", uninstall: "Gỡ cài đặt", again: "Bấm lần nữa để xác nhận", starting: "Đang mở",
  youtube: "Trailer từ YouTube", youtubeNote: "Cho game không có trailer trên Steam. Kèm mô tả và ảnh. Tên game được gửi tới YouTube và Wikipedia.", decoding: "Đang dùng 720p trở xuống: máy không có chip giải mã 1080p.", network: "Đã hạ chất lượng vì mạng không tải kịp.",
  wired: "Mạng dây", online: "Đã kết nối", offline: "Không có mạng",
  running: "Đang tải", paused: "Đã tạm dừng", queued: "Đang chờ tải", left: "còn lại",
  sharpen: "Làm nét trailer (Anime4K)", sharpenNote: "Dùng GPU nâng trailer Steam nhỏ hơn màn hình. Tốn thêm một chút pin.",
  properties: "Thuộc tính", picture: "Ảnh", size: "Dung lượng", userScore: "Người chơi chấm", notInstalled: "Chưa cài đặt", nonSteam: "Game ngoài Steam",
  useHome: "Dùng màn Home của Aster", trailers: "Phát trailer", trailersNote: "Phát tới khi bạn sang game khác hoặc mở game", sound: "Tiếng trailer", launch: "Hiệu ứng mở game", menus: "Giao diện Aster cho menu của Steam", exitSure: "Phần chưa lưu sẽ mất.",
};

export const locale = navigator.language || "en";
const words = locale.startsWith("vi") ? vi : en;
export const t = (key: keyof typeof en) => words[key];
