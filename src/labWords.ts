// The words of Controller Lab.
import { locale } from "./i18n";

const en = {
  title: "Controller Lab", overview: "Overview", buttons: "Buttons", analog: "Analog", triggers: "Triggers", motion: "Motion", vibration: "Vibration", advanced: "Advanced", diagnostics: "Diagnostics",
  start: "Start test", again: "Reset", full: "Full diagnostic", nextPad: "Other controller", stop: "Stop", stopped: "Testing. Hold {b} to stop.", skip: "Hold {b}: skip. Keep holding: finish.",
  holds: "Buttons do nothing else while a test runs. The Steam and … buttons still belong to Steam.",
  live: "Signals", waiting: "Press or move something", source: "Source", steamState: "Steam input state", steamNote: "Steam may already have applied its dead zone and calibration.", messages: "Button messages only", raw: "Raw hardware input", rawNo: "Not reachable from the interface",
  battery: "Battery", unknown: "Not reported", link: "Connection", status: "Status", dead: "Steam dead zone", none: "None",
  pressed: "Pressed now", together: "Most at once", left: "{n} not tested yet", all: "Every button answered", history: "History", dpad: "D-pad", down: "down", up: "up", noHistory: "Start the test, then press any button.",
  leftStick: "Left stick", rightStick: "Right stick", rest: "Rest", circle: "Circle error", edge: "Edge seen", first: "Dead zone", range: "Range", measureRest: "Measure rest", letGo: "Let go of both sticks…",
  stickNote: "What Steam reports, not the bare sensor. An offset here can come from Steam's calibration as well as from the stick.",
  most: "Highest", back: "Released", steps: "Levels seen", yes: "Yes", notYet: "Not yet",
  pitch: "Pitch", yaw: "Yaw", roll: "Roll", gyro: "Gyroscope", accel: "Gravity", level: "Reset orientation", noMotion: "No motion data from this controller", noMotionNote: "Steam sends none for it, or it has no sensors. Steam may only read them while a layout uses the gyro.",
  leftMotor: "Left motor", rightMotor: "Right motor", both: "Both", strength: "Strength", seconds: "Length", noRumble: "Vibration is not available here", noRumbleNote: "Steam gives plugins haptics for the Steam Deck and the Steam Controller only, and the browser shows no motor for this one.", viaPad: "Through the Gamepad API: two motors", viaSteam: "Through Steam: haptic ticks", runs: "Vibrating", quiet: "Still", limit: "Stops by itself, and when you leave.",
  rate: "Updates from Steam", rateNote: "How often Steam tells this page. Not the controller's polling rate, which cannot be measured here.", between: "Between updates", slowest: "Slowest 1%", touchpad: "Touchpad", light: "Light", lightNote: "Only a preview; your colour comes back when you leave.", adaptive: "Adaptive triggers", needsBackend: "Needs a backend with access to hidraw", hardware: "Not reachable from the interface", colour: "Next colour", ownColour: "Own colour",
  passed: "Passed", warning: "Warning", failed: "Failed", unsupported: "Not supported", skipped: "Skipped", untested: "Not tested",
  hello: "I will lead you through every part.", helloNote: "About two minutes. Nothing on the controller is changed.", step: "Step {n} of {m}", report: "Report",
  dRest: "Put your thumbs down", dRestNote: "Leave both sticks alone for three seconds.", dLeft: "Turn the left stick", dRight: "Turn the right stick", dTurn: "Three full turns along the edge.", turns: "turns",
  dButtons: "Press every button", dButtonsNote: "One after the other. Those left:", dSure: "These gave no signal. Did you press them?", dSureNote: "{a} yes · {b} no",
  dWays: "Roll around the D-pad", dWaysNote: "All eight directions.", dTriggers: "Pull both triggers", dTriggersNote: "All the way in, then let go.",
  dFeel: "Did you feel the {side}?", dFeelNote: "{a} yes · {b} no", dMotion: "Tilt the controller", dMotionNote: "To the left and right, then forward.",
  signals: "Signals", gaps: "Time between updates", peak: "Peak", lastSeconds: "Last 6 seconds", deadShown: "Steam dead zone", passedOf: "passed", early: "Ended early: what was not reached has no verdict.", noSteady: "never came to rest", yesOne: "Yes", noOne: "No", of: "Tested: {name}",
  restLeft: "Left stick at rest", restRight: "Right stick at rest", circleLeft: "Left stick circle", circleRight: "Right stick circle", steamOff: "Vibration is off in Steam",
};
const vi: typeof en = {
  title: "Controller Lab", overview: "Tổng quan", buttons: "Nút bấm", analog: "Cần analog", triggers: "Cò", motion: "Chuyển động", vibration: "Rung", advanced: "Nâng cao", diagnostics: "Chẩn đoán",
  start: "Bắt đầu thử", again: "Đặt lại", full: "Kiểm tra toàn bộ", nextPad: "Tay cầm khác", stop: "Dừng", stopped: "Đang thử. Giữ {b} để dừng.", skip: "Giữ {b}: bỏ qua. Giữ tiếp: kết thúc.",
  holds: "Khi đang thử, các nút không làm việc gì khác. Nút Steam và nút … vẫn thuộc về Steam.",
  live: "Tín hiệu", waiting: "Hãy bấm hoặc đẩy cần", source: "Nguồn", steamState: "Trạng thái từ Steam", steamNote: "Steam có thể đã áp vùng chết và cân chỉnh.", messages: "Chỉ có tín hiệu nút", raw: "Tín hiệu gốc phần cứng", rawNo: "Giao diện không đọc được",
  battery: "Pin", unknown: "Không báo", link: "Kết nối", status: "Trạng thái", dead: "Vùng chết của Steam", none: "Không có",
  pressed: "Đang bấm", together: "Nhiều nhất cùng lúc", left: "Còn {n} nút chưa thử", all: "Mọi nút đều có tín hiệu", history: "Lịch sử", dpad: "D-pad", down: "nhấn", up: "thả", noHistory: "Bắt đầu thử rồi bấm nút bất kỳ.",
  leftStick: "Cần trái", rightStick: "Cần phải", rest: "Lúc thả", circle: "Lệch hình tròn", edge: "Viền đã qua", first: "Vùng chết", range: "Khoảng", measureRest: "Đo lúc thả", letGo: "Thả cả hai cần…",
  stickNote: "Đây là số Steam báo, không phải cảm biến gốc. Lệch ở đây có thể do cân chỉnh của Steam, không chỉ do cần.",
  most: "Cao nhất", back: "Đã nhả hết", steps: "Số mức", yes: "Có", notYet: "Chưa",
  pitch: "Ngẩng", yaw: "Xoay", roll: "Nghiêng", gyro: "Con quay", accel: "Trọng lực", level: "Đặt lại hướng", noMotion: "Tay cầm này không gửi dữ liệu chuyển động", noMotionNote: "Steam không gửi, hoặc tay cầm không có cảm biến. Steam có thể chỉ đọc khi bố cục đang dùng con quay.",
  leftMotor: "Motor trái", rightMotor: "Motor phải", both: "Cả hai", strength: "Cường độ", seconds: "Thời gian", noRumble: "Chưa rung được ở đây", noRumbleNote: "Steam chỉ cho plugin rung Steam Deck và Steam Controller, còn trình duyệt không thấy motor của tay cầm này.", viaPad: "Qua Gamepad API: hai motor", viaSteam: "Qua Steam: nhịp haptic", runs: "Đang rung", quiet: "Đang nghỉ", limit: "Tự dừng, và dừng khi bạn rời trang.",
  rate: "Cập nhật từ Steam", rateNote: "Số lần Steam báo cho trang này. Không phải polling rate của tay cầm, vì ở đây không đo được.", between: "Giữa hai lần", slowest: "1% chậm nhất", touchpad: "Touchpad", light: "Đèn", lightNote: "Chỉ xem thử; màu của bạn trở lại khi rời trang.", adaptive: "Adaptive trigger", needsBackend: "Cần backend có quyền đọc hidraw", hardware: "Giao diện không đọc được", colour: "Màu kế tiếp", ownColour: "Màu cũ",
  passed: "Đạt", warning: "Lưu ý", failed: "Lỗi", unsupported: "Không hỗ trợ", skipped: "Bỏ qua", untested: "Chưa thử",
  hello: "Mình sẽ dẫn bạn thử từng phần.", helloNote: "Khoảng hai phút. Không thay đổi gì trên tay cầm.", step: "Bước {n}/{m}", report: "Báo cáo",
  dRest: "Bỏ ngón cái ra", dRestNote: "Để yên cả hai cần trong ba giây.", dLeft: "Xoay cần trái", dRight: "Xoay cần phải", dTurn: "Ba vòng đầy, sát viền.", turns: "vòng",
  dButtons: "Bấm từng nút", dButtonsNote: "Lần lượt từng nút. Còn lại:", dSure: "Các nút này không có tín hiệu. Bạn đã bấm chưa?", dSureNote: "{a} rồi · {b} chưa",
  dWays: "Lăn một vòng D-pad", dWaysNote: "Đủ tám hướng.", dTriggers: "Bóp cả hai cò", dTriggersNote: "Bóp hết cỡ rồi nhả.",
  dFeel: "Bạn có thấy {side} rung không?", dFeelNote: "{a} có · {b} không", dMotion: "Nghiêng tay cầm", dMotionNote: "Sang trái, sang phải, rồi ra trước.",
  signals: "Tín hiệu", gaps: "Thời gian giữa hai lần cập nhật", peak: "Đỉnh", lastSeconds: "6 giây gần nhất", deadShown: "Vùng chết của Steam", passedOf: "đạt", early: "Kết thúc sớm: phần chưa làm không có kết luận.", noSteady: "không nằm yên", yesOne: "Có", noOne: "Không", of: "Đã thử: {name}",
  restLeft: "Cần trái lúc thả", restRight: "Cần phải lúc thả", circleLeft: "Vòng tròn cần trái", circleRight: "Vòng tròn cần phải", steamOff: "Rung đang tắt trong Steam",
};
export type LabWord = keyof typeof en;
const words = locale.startsWith("vi") ? vi : en;
export const l = (key: LabWord, put: Record<string, string | number> = {}) => words[key].replace(/\{(\w+)\}/g, (_, name) => String(put[name] ?? ""));
