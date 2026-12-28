import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
// Lager et oversiktsark: bildene med avrundede hjørner (som på iPhone) side om side.
let a = Array(CommandLine.arguments.dropFirst())
let ut = URL(fileURLWithPath: a[0]); let filer = Array(a.dropFirst())
let s: CGFloat = 300, gap: CGFloat = 40
let W = CGFloat(filer.count) * (s + gap) + gap, H = s + 2*gap
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CGContext(data: nil, width: Int(W), height: Int(H), bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.setFillColor(CGColor(colorSpace: cs, components: [0.85,0.85,0.87,1])!); ctx.fill(CGRect(x:0,y:0,width:W,height:H))
for (i,f) in filer.enumerated() {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: f) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  let r = CGRect(x: gap + CGFloat(i)*(s+gap), y: gap, width: s, height: s)
  ctx.saveGState(); ctx.addPath(CGPath(roundedRect: r, cornerWidth: s*0.225, cornerHeight: s*0.225, transform: nil)); ctx.clip()
  ctx.draw(img, in: r); ctx.restoreGState()
}
let d = CGImageDestinationCreateWithURL(ut as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, ctx.makeImage()!, nil); CGImageDestinationFinalize(d)
