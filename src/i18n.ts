const en = {
  played: "Played", lastPlayed: "Last played", score: "Critic score", achievements: "Achievements",
  library: "Library", open: "Open", play: "Play", notInstalled: "Not installed", nonSteam: "Non-Steam game",
  useHome: "Use Aster's Home", trailers: "Play trailers", trailersNote: "Muted, once, a moment after a game is selected",
};
const vi: typeof en = {
  played: "Đã chơi", lastPlayed: "Chơi lần cuối", score: "Điểm đánh giá", achievements: "Thành tích",
  library: "Thư viện", open: "Mở", play: "Chơi", notInstalled: "Chưa cài đặt", nonSteam: "Game ngoài Steam",
  useHome: "Dùng màn Home của Aster", trailers: "Phát trailer", trailersNote: "Tắt tiếng, phát một lần, sau khi chọn game một lúc",
};

export const locale = navigator.language || "en";
const words = locale.startsWith("vi") ? vi : en;
export const t = (key: keyof typeof en) => words[key];
