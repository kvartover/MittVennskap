import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
// Det store hjertet fra skissen, tegnet på nytt med jevne kurver.
// Bruk: pen <ut.png> <størrelse> <bg> <fg> <strek (andel av høyden)> <andel av ikonet>
let a = CommandLine.arguments
let S = CGFloat(Double(a[2])!), strekA = CGFloat(Double(a[5])!), andel = CGFloat(Double(a[6])!)
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
func farge(_ h: String) -> CGColor { var v: UInt64 = 0; Scanner(string: h).scanHexInt64(&v)
  return CGColor(colorSpace: cs, components: [CGFloat((v>>16)&255)/255, CGFloat((v>>8)&255)/255, CGFloat(v&255)/255, 1])! }
let ctx = CGContext(data: nil, width: Int(S), height: Int(S), bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
if a[3] != "none" { ctx.setFillColor(farge(a[3])); ctx.fill(CGRect(x:0,y:0,width:S,height:S)) }  // "none" = gjennomsiktig
// Punkter fra skissen (y nedover), snus under.
let bredde = CGFloat(Double(a.count > 9 ? a[9] : "1")!)
func P(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: 478 + (x - 478) * bredde, y: -y) }
let ty = CGFloat(Double(a.count > 7 ? a[7] : "1615")!)
let spiss = P(478, ty)  // spissen rett under fordypningen i hjertet
let hjerte = CGMutablePath()
hjerte.move(to: spiss)
hjerte.addLine(to: P(268, 1125))
hjerte.addCurve(to: P(330, 928), control1: P(232, 1065), control2: P(240, 945))
hjerte.addCurve(to: P(478, 1058), control1: P(410, 912), control2: P(462, 985))
hjerte.addCurve(to: P(578, 938), control1: P(492, 975), control2: P(530, 932))
// Høyre bue kan kuttes tidligere (a[10], 0–1), så V-armen kan bli lengre med samme glipp.
let kutt = CGFloat(Double(a.count > 10 ? a[10] : "1")!)
func lerp(_ p: CGPoint, _ q: CGPoint, _ u: CGFloat) -> CGPoint { CGPoint(x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u) }
let b0 = P(578, 938), b1 = P(660, 950), b2 = P(675, 1100), b3 = P(632, 1262)
let c1 = lerp(b0, b1, kutt), m12 = lerp(b1, b2, kutt), c2 = lerp(c1, m12, kutt)
let slutt = lerp(c2, lerp(m12, lerp(b2, b3, kutt), kutt), kutt)
hjerte.addCurve(to: slutt, control1: c1, control2: c2)
let arm = CGMutablePath()
arm.move(to: spiss)
// Høyre arm peker mot enden av høyre bue og stopper litt før, så det blir en åpning.
let mal = CGPoint(x: slutt.x + 6 * bredde, y: slutt.y); let ax = mal.x - spiss.x, ay = mal.y - spiss.y, al = (ax*ax + ay*ay).squareRoot()
let apning = CGFloat(Double(a.count > 8 ? a[8] : "95")!)
arm.addLine(to: CGPoint(x: spiss.x + ax * (al - apning) / al, y: spiss.y + ay * (al - apning) / al))
let box0 = hjerte.boundingBoxOfPath.union(arm.boundingBoxOfPath)
let strek = box0.height * strekA
let deler = [hjerte.copy(strokingWithWidth: strek, lineCap: .round, lineJoin: .round, miterLimit: 10),
             arm.copy(strokingWithWidth: strek, lineCap: .round, lineJoin: .round, miterLimit: 10)]
var box = CGRect.null; for d in deler { box = box.union(d.boundingBoxOfPath) }
let sk = S * andel / max(box.width, box.height)
var t = CGAffineTransform(translationX: S/2, y: S/2).scaledBy(x: sk, y: sk).translatedBy(x: -box.midX, y: -box.midY)
ctx.setFillColor(farge(a[4]))
for d in deler { ctx.addPath(d.copy(using: &t)!); ctx.fillPath() }
let out = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(out, ctx.makeImage()!, nil); CGImageDestinationFinalize(out)
