const en = {
  played: "Played", lastPlayed: "Last played", score: "Critic score", achievements: "Achievements",
  library: "Library", open: "Open", play: "Play", notInstalled: "Not installed", nonSteam: "Non-Steam game",
  useHome: "Use Aster's Home", trailers: "Play trailers", trailersNote: "Once, a moment after a game is selected", sound: "Trailer sound", launch: "Launch effect",
};
const vi: typeof en = {
  played: "Đã chơi", lastPlayed: "Chơi lần cuối", score: "Điểm đánh giá", achievements: "Thành tích",
  library: "Thư viện", open: "Mở", play: "Chơi", notInstalled: "Chưa cài đặt", nonSteam: "Game ngoài Steam",
  useHome: "Dùng màn Home của Aster", trailers: "Phát trailer", trailersNote: "Phát một lần, sau khi dừng ở một game", sound: "Tiếng trailer", launch: "Hiệu ứng mở game",
};

export const locale = navigator.language || "en";
const words = locale.startsWith("vi") ? vi : en;
export const t = (key: keyof typeof en) => words[key];
