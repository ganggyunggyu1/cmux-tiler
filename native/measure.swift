import AppKit

let args = CommandLine.arguments
guard args.count >= 2 else { FileHandle.standardError.write(Data("usage: measure <window-title-substring>\n".utf8)); exit(2) }
let titleKey = args[1]
let threshold = Double(ProcessInfo.processInfo.environment["CMUX_TILER_THRESHOLD"] ?? "") ?? 140
let iconWindows = [(-117, -90), (-75, -50), (-36, -17)]
let gapWindows = [(-88, -77), (-48, -38), (-15, -3)]
let minRun = 18, maxRun = 24, edgeOffset = 37

let windows = CGWindowListCopyWindowInfo([.optionAll], kCGNullWindowID) as! [[String: Any]]
guard let win = windows.first(where: {
  (($0["kCGWindowOwnerName"] as? String) ?? "").lowercased().contains("cmux") &&
  (($0["kCGWindowName"] as? String) ?? "").contains(titleKey)
}), let windowId = win["kCGWindowNumber"] as? Int else { print("ERR no cmux window titled \(titleKey)"); exit(1) }

let path = NSTemporaryDirectory() + "cmux-tiler-\(getpid()).png"
let keepDir = ProcessInfo.processInfo.environment["CMUX_TILER_KEEP"]
let shot = Process()
shot.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
shot.arguments = ["-x", "-o", "-l", "\(windowId)", path]
try shot.run(); shot.waitUntilExit()
defer {
  if let dir = keepDir {
    try? FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)
    try? FileManager.default.copyItem(atPath: path, toPath: "\(dir)/frame-\(Int(Date().timeIntervalSince1970 * 1000)).png")
  }
  try? FileManager.default.removeItem(atPath: path)
}
guard let data = try? Data(contentsOf: URL(fileURLWithPath: path)), let rep = NSBitmapImageRep(data: data),
      let pixels = rep.bitmapData else { print("ERR capture failed (grant Screen Recording to your terminal)"); exit(1) }

let w = rep.pixelsWide, h = rep.pixelsHigh, spp = rep.samplesPerPixel, bpr = rep.bytesPerRow
var mask = [Bool](repeating: false, count: w * h)
for y in 0..<h {
  for x in 0..<w {
    let p = pixels + y * bpr + x * spp
    mask[y * w + x] = (Double(p[0]) + Double(p[1]) + Double(p[2])) / 3 > threshold
  }
}

func anyBright(_ x: Int, _ y: Int, _ range: (Int, Int)) -> Bool {
  for dx in range.0...range.1 where x + dx >= 0 && x + dx < w && mask[y * w + x + dx] { return true }
  return false
}

func matches(_ x: Int, _ y: Int) -> Bool {
  guard mask[y * w + x] || (x + 1 < w && mask[y * w + x + 1]) else { return false }
  return iconWindows.allSatisfy { anyBright(x, y, $0) } && !gapWindows.contains { anyBright(x, y, $0) }
}

var hits: [(x: Int, y: Int)] = []
let maxY = min(h, 2600)
for y in 0..<maxY { for x in 120..<w where matches(x, y) { hits.append((x, y)) } }

var clusters: [[(x: Int, y: Int)]] = []
for hit in hits {
  if let i = clusters.firstIndex(where: { abs($0[0].x - hit.x) <= 2 && hit.y - $0.last!.y <= 2 }) { clusters[i].append(hit) }
  else { clusters.append([hit]) }
}
let strong = clusters.filter { (minRun...maxRun).contains($0.last!.y - $0.first!.y) }.sorted { $0.count > $1.count }
var headers: [(Int, Int)] = []
for c in strong {
  let pos = (c.map { $0.x }.min()! + edgeOffset, (c.first!.y + c.last!.y) / 2)
  if !headers.contains(where: { abs($0.0 - pos.0) <= 20 && abs($0.1 - pos.1) <= 6 }) { headers.append(pos) }
}
headers.sort { ($0.0, $0.1) < ($1.0, $1.1) }
headers.forEach { print("\($0.0) \($0.1)") }
if ProcessInfo.processInfo.environment["CMUX_TILER_DEBUG"] != nil { strong.forEach { FileHandle.standardError.write(Data("run x=\($0[0].x) y=\($0.first!.y)-\($0.last!.y) n=\($0.count)\n".utf8)) } }
print("SIZE \(w) \(h)")
