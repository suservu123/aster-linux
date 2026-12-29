// Turns the controller models into small files for the page: swiftc -O art/models.swift -o models && ./models <folder of .usdz> <out>
// The way the DualSense is cut into its parts follows FluxArc's PadModel3D.swift (MIT or Apache-2.0).
import Foundation
import ModelIO
import simd

typealias V = SIMD3<Float>
struct Corner { var p: V, n: V, c: V }
let source = CommandLine.arguments[1], out = CommandLine.arguments[2]

func colours(_ material: MDLMaterial?) -> (SIMD2<Float>) -> V {
  guard let base = material?.property(with: .baseColor) else { return { _ in V(repeating: 0.5) } }
  if base.type == .texture, let texture = base.textureSamplerValue?.texture, let data = texture.texelDataWithTopLeftOrigin() {
    let w = Int(texture.dimensions.x), h = Int(texture.dimensions.y), n = texture.channelCount, row = texture.rowStride
    return { uv in
      let x = min(w - 1, max(0, Int((uv.x - floor(uv.x)) * Float(w)))), y = min(h - 1, max(0, Int((1 - (uv.y - floor(uv.y))) * Float(h)))), o = y * row + x * n
      return V(Float(data[o]), Float(data[o + min(1, n - 1)]), Float(data[o + min(2, n - 1)])) / 255
    }
  }
  // Plain colours come linear.
  let f = base.type == .float4 ? V(base.float4Value.x, base.float4Value.y, base.float4Value.z) : base.type == .color ? { let k = base.color?.components ?? [0.5]; return k.count > 2 ? V(Float(k[0]), Float(k[1]), Float(k[2])) : V(repeating: Float(k[0])) }() : base.float3Value
  let s = V(pow(max(f.x, 0), 1 / 2.2), pow(max(f.y, 0), 1 / 2.2), pow(max(f.z, 0), 1 / 2.2))
  return { _ in s }
}

/// Every mesh of a file as loose triangles, in the file's own space.
func load(_ file: String) -> [(name: String, corners: [Corner])] {
  let asset = MDLAsset(url: URL(fileURLWithPath: "\(source)/\(file).usdz"))
  asset.loadTextures()
  return (asset.childObjects(of: MDLMesh.self) as! [MDLMesh]).map { mesh in
    if mesh.vertexAttributeData(forAttributeNamed: MDLVertexAttributeNormal) == nil { mesh.addNormals(withAttributeNamed: MDLVertexAttributeNormal, creaseThreshold: 0.6) }
    let m = MDLTransform.globalTransform(with: mesh, atTime: 0)
    let ps = mesh.vertexAttributeData(forAttributeNamed: MDLVertexAttributePosition, as: .float3)!, ns = mesh.vertexAttributeData(forAttributeNamed: MDLVertexAttributeNormal, as: .float3)!
    let ts = mesh.vertexAttributeData(forAttributeNamed: MDLVertexAttributeTextureCoordinate, as: .float2)
    func f3(_ a: MDLVertexAttributeData, _ i: Int) -> V { let q = (a.dataStart + i * a.stride).assumingMemoryBound(to: Float.self); return V(q[0], q[1], q[2]) }
    var all: [Corner] = []
    for one in mesh.submeshes ?? [] {
      let sub = MDLSubmesh(mdlSubmesh: one as! MDLSubmesh, indexType: .uInt32, geometryType: .triangles)!, colour = colours((one as! MDLSubmesh).material)
      let index = sub.indexBuffer.map().bytes.assumingMemoryBound(to: UInt32.self)
      for k in 0..<sub.indexCount {
        let i = Int(index[k]), p = m * SIMD4(f3(ps, i), 1), n = m * SIMD4(f3(ns, i), 0)
        var uv = SIMD2<Float>()
        if let ts { let q = (ts.dataStart + i * ts.stride).assumingMemoryBound(to: Float.self); uv = SIMD2(q[0], q[1]) }
        all.append(Corner(p: V(p.x, p.y, p.z), n: simd_normalize(V(n.x, n.y, n.z) + 1e-9), c: colour(uv)))
      }
    }
    var up: MDLObject? = mesh, name = mesh.name
    while let o = up { if o.name.range(of: "^[A-Za-z0-9]+_[0-9]+$", options: .regularExpression) != nil { name = o.name }; up = o.parent }
    return (name, all)
  }
}

/// FluxArc's regions: which part the piece centred at `c` with size `s` is.
func part(_ c: V, _ s: V) -> String {
  let face = c.z < -3.5
  func near(_ x: Float, _ y: Float, _ r: Float) -> Bool { abs(c.x - x) < r && abs(c.y - y) < r && max(s.x, s.y) < 6 }
  for (name, x) in [("l3", Float(6.2)), ("r3", -6.2)] where c.z < -5.3 && near(x, 0, 2) { return name }
  for (name, x, y) in [("y", Float(-12.2), Float(8.3)), ("a", -12.2, 2.5), ("x", -9.3, 5.4), ("b", -15.1, 5.4), ("up", 12.1, 7.4), ("down", 12.3, 3.5), ("right", 10.3, 5.4), ("left", 14.1, 5.5)] where face && near(x, y, 1.3) { return name }
  for (name, x) in [("view", Float(9.1)), ("menu", -9.1)] where face && near(x, 9.7, 1) { return name }
  if face, near(0, 0.2, 1.7), max(s.x, s.y) < 3 { return "steam" }
  if face, abs(c.x) < 1, c.y > 6, c.y < 11, s.x > 10 { return "pad" }
  for (side, x) in [("l", Float(12)), ("r", -12)] where abs(c.x - x) < 1 && c.y > 9 { return side + (c.z > 0 ? "2" : "1") }
  return "body"
}

/// Pieces that hang together, each given to its part.
func cut(_ corners: [Corner]) -> [String: [Corner]] {
  var ids: [SIMD3<Int32>: Int] = [:]
  let weld = corners.map { c -> Int in let key = SIMD3<Int32>((c.p * 500).rounded(.toNearestOrEven)); if let id = ids[key] { return id }; ids[key] = ids.count; return ids.count - 1 }
  var parent = Array(0..<ids.count)
  func find(_ a: Int) -> Int { var a = a; while parent[a] != a { parent[a] = parent[parent[a]]; a = parent[a] }; return a }
  for t in stride(from: 0, to: corners.count, by: 3) { for k in 1...2 { let a = find(weld[t]), b = find(weld[t + k]); if a != b { parent[a] = b } } }
  var low: [Int: V] = [:], high: [Int: V] = [:]
  for (i, c) in corners.enumerated() { let r = find(weld[i]); low[r] = simd_min(low[r] ?? c.p, c.p); high[r] = simd_max(high[r] ?? c.p, c.p) }
  var out: [String: [Corner]] = [:]
  for t in stride(from: 0, to: corners.count, by: 3) {
    let r = find(weld[t]), a = low[r]!, b = high[r]!
    var name = part((a + b) / 2, b - a), piece = Array(corners[t..<t + 3])
    // The sticks' thin collars are clear in the file.
    if name == "l3" || name == "r3", b.z - a.z < 1 { name = "body"; for k in 0..<3 { piece[k].c = V(repeating: 0.07) } }
    out[name, default: []] += piece
  }
  return out
}

/// Corners that share a small cell, and face alike, become one.
func thin(_ corners: [Corner], cell: Float) -> (points: [Corner], index: [Int]) {
  struct Key: Hashable { var p: SIMD3<Int32>; var side: Int32 }
  var ids: [Key: Int] = [:], sums: [(Corner, Float)] = [], index: [Int] = []
  for t in stride(from: 0, to: corners.count, by: 3) {
    let tri = corners[t..<t + 3].map { c -> Int in
      let a = simd_abs(c.n), axis = a.x > a.y && a.x > a.z ? 0 : a.y > a.z ? 1 : 2, side = Int32(axis * 2 + (c.n[axis] < 0 ? 1 : 0))
      let key = Key(p: SIMD3<Int32>((c.p / cell).rounded(.down)), side: side)
      let id = ids[key] ?? { ids[key] = sums.count; sums.append((Corner(p: V(), n: V(), c: V()), 0)); return sums.count - 1 }()
      sums[id].0.p += c.p; sums[id].0.n += c.n; sums[id].0.c += c.c; sums[id].1 += 1
      return id
    }
    if tri[0] != tri[1], tri[1] != tri[2], tri[0] != tri[2] { index += tri }
  }
  return (sums.map { Corner(p: $0.0.p / $0.1, n: simd_normalize($0.0.n + 1e-9), c: $0.0.c / $0.1) }, index)
}

func ribbon(_ points: [SIMD2<Float>], closed: Bool, wide: Float, z: Float, _ colour: V) -> [Corner] {
  var all: [Corner] = []
  for i in 0..<(closed ? points.count : points.count - 1) {
    let a = points[i], b = points[(i + 1) % points.count], d = simd_normalize(b - a) * wide / 2, s = SIMD2(-d.y, d.x)
    let q = [a - d + s, b + d + s, b + d - s, a - d - s].map { Corner(p: V($0.x, $0.y, z), n: V(0, 0, 1), c: colour) }
    all += [q[0], q[2], q[1], q[0], q[3], q[2]]
  }
  return all
}
func ring(_ r: Float, _ n: Int, _ turn: Float = 0) -> [SIMD2<Float>] { (0..<n).map { let a = turn + Float($0) / Float(n) * 2 * .pi; return SIMD2(cos(a), sin(a)) * r } }

func write(_ file: String, _ parts: [String: [Corner]], cell: Float, pivots: [String: V], credit: String) {
  let body = parts.values.flatMap { $0 }, low = body.reduce(V(repeating: 1e9)) { simd_min($0, $1.p) }, high = body.reduce(V(repeating: -1e9)) { simd_max($0, $1.p) }
  let middle = (low + high) / 2, scale = 2 / (high.x - low.x)
  var data = Data(), table: [String] = [], index: [UInt16] = [], points = 0, triangles = 0
  func put<T: FixedWidthInteger>(_ v: T) { withUnsafeBytes(of: v.littleEndian) { data.append(contentsOf: $0) } }
  for name in parts.keys.sorted() {
    let (ps, ix) = thin(parts[name]!, cell: name.hasSuffix("+") ? cell / 40 : cell)
    let box = (ps.reduce(V(repeating: 1e9)) { simd_min($0, $1.p) }, ps.reduce(V(repeating: -1e9)) { simd_max($0, $1.p) })
    let pivot = ((pivots[name] ?? (box.0 + box.1) / 2) - middle) * scale
    precondition(ps.count < 65536)
    table.append("[\"\(name.hasSuffix("+") ? String(name.dropLast()) : name)\",\(points),\(ps.count),\(index.count),\(ix.count),[\([pivot.x, pivot.y, pivot.z].map { String(format: "%.4f", $0) }.joined(separator: ","))]]")
    for c in ps {
      let p = (c.p - middle) * scale
      for k in 0..<3 { put(Int16(max(-1, min(1, p[k])) * 32767)) }
      for k in 0..<3 { put(Int8(max(-1, min(1, c.n[k])) * 127)) }
      for k in 0..<3 { put(UInt8(max(0, min(1, c.c[k])) * 255)) }
    }
    index += ix.map { UInt16($0) }; points += ps.count; triangles += ix.count / 3
  }
  index.forEach { put($0) }
  let text = "{\"credit\":\"\(credit.replacingOccurrences(of: "\"", with: "\\\""))\",\"parts\":[\(table.joined(separator: ","))],\"points\":\(points),\"data\":\"\(data.base64EncodedString())\"}\n"
  try! text.write(toFile: "\(out)/pad-\(file).json", atomically: true, encoding: .utf8)
  print(file, "triangles", triangles, "points", points, "KB", text.utf8.count / 1024, parts.keys.sorted().joined(separator: " "))
}

// The DualSense: its face looks to -z, and +x is the player's left.
var sense: [String: [Corner]] = [:]
for (_, corners) in load("DualSense") { for (name, piece) in cut(corners) { sense[name, default: []] += piece.map { Corner(p: V(-$0.p.x, $0.p.y, -$0.p.z), n: V(-$0.n.x, $0.n.y, -$0.n.z), c: $0.c) } } }
/// The PlayStation signs, laid on top of the four caps. They keep every point.
func signs(_ parts: inout [String: [Corner]], _ inks: [String: V]) {
  for (name, ink) in inks {
    guard let piece = parts[name] else { continue }
    let low = piece.reduce(V(repeating: 1e9)) { simd_min($0, $1.p) }, high = piece.reduce(V(repeating: -1e9)) { simd_max($0, $1.p) }, m = SIMD2((low.x + high.x) / 2, (low.y + high.y) / 2), r = (high.x - low.x) / 2
    let sign: [([SIMD2<Float>], Bool)] = name == "a" ? [([[-0.4, -0.4], [0.4, 0.4]], false), ([[-0.4, 0.4], [0.4, -0.4]], false)] : name == "b" ? [(ring(0.48, 28), true)] : name == "x" ? [(ring(0.58, 4, .pi / 4), true)] : [(ring(0.56, 3, .pi / 2), true)]
    parts[name + "+"] = sign.flatMap { ribbon($0.0.map { $0 * r + m }, closed: $0.1, wide: 0.13 * r, z: high.z + 0.04 * r, ink) }
  }
}
/// A dark ball in each socket and a shaft up to the cap, so that a leaning stick shows no hole.
func ball(_ at: V, _ r: Float) -> [Corner] {
  func point(_ i: Int, _ j: Int) -> Corner { let a = Float(i) / 16 * 2 * .pi, b = Float(j) / 8 * .pi, n = V(cos(a) * sin(b), sin(a) * sin(b), cos(b)); return Corner(p: at + n * r, n: n, c: V(repeating: 0.05)) }
  return (0..<16).flatMap { i in (0..<8).flatMap { j in [point(i, j), point(i, j + 1), point(i + 1, j), point(i + 1, j), point(i, j + 1), point(i + 1, j + 1)] } }
}
for name in ["a", "b", "x", "y", "up", "down", "left", "right"] { for i in sense[name]!.indices { sense[name]![i].c = V(0.80, 0.81, 0.84) } }
signs(&sense, ["a": V(repeating: 0.2), "b": V(repeating: 0.2), "x": V(repeating: 0.2), "y": V(repeating: 0.2)])
for (name, x) in [("l3", Float(-6.2)), ("r3", 6.2)] { sense["body"]! += ball(V(x, 0, 2.1), 3.1); sense[name]! += ball(V(x, 0, 3.6), 1.7) }
write("dualsense", sense, cell: 0.26, pivots: ["l3": V(-6.2, 0, 3), "r3": V(6.2, 0, 3), "l2": V(-12, 12.4, -1), "r2": V(12, 12.4, -1)],
  credit: "\"Playstation 5 Dualsense\" by AHarmlessPotato (sketchfab.com/3d-models/878c1f882808477ab81c2fe86d5a3936), CC BY 4.0. Changed: cut into parts, reduced, colours moved to the points.")

let NAMES = ["A": "a", "B": "b", "X": "x", "Y": "y", "L1": "l1", "R1": "r1", "L2": "l2", "R2": "r2", "LeftStick": "l3", "RightStick": "r3", "Menu": "menu", "View": "view", "Home": "steam", "Dpad": "cross", "TouchPad": "pad", "Touchpad": "pad"]
for (file, short, credit) in [
  ("DualShock4", "dualshock", "\"DualShock 4 PlayStation Controller\" by shaielwolf (sketchfab.com/3d-models/e3c2f0dc16524fc19cdde45bad1de1a9), CC BY 4.0. Changed: cut into parts, reduced."),
  ("XboxWireless", "xbox", "\"Xbox Controller\" by umkhero (sketchfab.com/3d-models/32d17951703b4e05abed11a1c65f5909), CC BY 4.0. Changed: cut into parts, reduced."),
  ("SwitchPro", "switch", "\"Nintendo Switch Pro Controller\" by wffefefefesfrte4t4 (sketchfab.com/3d-models/7b739b6bde5445e3ba4b861ed84fdfdf), CC BY 4.0. Changed: cut into parts, reduced."),
] {
  var parts: [String: [Corner]] = [:]
  for (name, corners) in load(file) { parts[NAMES[String(name.split(separator: "_")[0])] ?? "body", default: []] += corners }
  if short == "dualshock" { signs(&parts, ["a": V(0.45, 0.6, 1), "b": V(1, 0.4, 0.42), "x": V(0.95, 0.6, 0.85), "y": V(0.35, 0.85, 0.7)]) }
  let all = parts.values.flatMap { $0 }, low = all.reduce(V(repeating: 1e9)) { simd_min($0, $1.p) }, high = all.reduce(V(repeating: -1e9)) { simd_max($0, $1.p) }
  var pivots: [String: V] = [:]
  for name in ["l3", "r3", "l2", "r2"] { if let p = parts[name] {
    let a = p.reduce(V(repeating: 1e9)) { simd_min($0, $1.p) }, b = p.reduce(V(repeating: -1e9)) { simd_max($0, $1.p) }
    pivots[name] = name.hasSuffix("3") ? V((a.x + b.x) / 2, (a.y + b.y) / 2, a.z) : V((a.x + b.x) / 2, b.y, b.z)
  } }
  print(file, "size", high - low)
  write(short, parts, cell: (high.x - low.x) / (short == "switch" ? 105 : 150), pivots: pivots, credit: credit)
}
