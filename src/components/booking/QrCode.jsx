import QRCode from 'qrcode'

/** `value` as a QR code, drawn as one SVG path so it prints sharp at any size. */
function QrCode({ value, size = 132 }) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: 'M' })
  const margin = 2
  const side = modules.size + margin * 2

  let path = ''
  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (modules.get(row, column)) path += `M${column + margin} ${row + margin}h1v1h-1z`
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${side} ${side}`} role="img" aria-label={`QR code for ${value}`} shapeRendering="crispEdges">
      <rect width={side} height={side} fill="#FFFFFF" />
      <path d={path} fill="#000000" />
    </svg>
  )
}

export default QrCode
