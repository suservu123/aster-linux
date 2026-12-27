const en = {
  played: "Played", lastPlayed: "Last played", score: "Critic score", achievements: "Achievements",
  library: "Library", open: "Open", play: "Play", resume: "Resume", install: "Install", back: "Back", select: "Select",
  steamPage: "Steam page", properties: "Properties", picture: "Picture", size: "On disk", userScore: "User score", notInstalled: "Not installed", nonSteam: "Non-Steam game",
  useHome: "Use Aster's Home", trailers: "Play trailers", trailersNote: "Until you pick another game or start one", sound: "Trailer sound", launch: "Launch effect",
};
const vi: typeof en = {
  played: "Đã chơi", lastPlayed: "Chơi lần cuối", score: "Điểm đánh giá", achievements: "Thành tích",
  library: "Thư viện", open: "Mở", play: "Chơi", resume: "Tiếp tục", install: "Cài đặt", back: "Quay lại", select: "Chọn",
  steamPage: "Trang Steam", properties: "Thuộc tính", picture: "Ảnh", size: "Dung lượng", userScore: "Người chơi chấm", notInstalled: "Chưa cài đặt", nonSteam: "Game ngoài Steam",
  useHome: "Dùng màn Home của Aster", trailers: "Phát trailer", trailersNote: "Phát tới khi bạn sang game khác hoặc mở game", sound: "Tiếng trailer", launch: "Hiệu ứng mở game",
};

export const locale = navigator.language || "en";
const words = locale.startsWith("vi") ? vi : en;
export const t = (key: keyof typeof en) => words[key];
