import { toPath, ORIGIN, DEST } from './geo.js'

const V = [30, 90, 150, 210, 300, 360]
const H = [130, 170, 230, 330, 430, 500, 580, 660, 740, 820]

// Stylised city map (no tiles, fully offline)
export function CityMap({
  route, // array of points to draw as route line
  routeDone, // array of points already driven (drawn faded)
  showOrigin = true,
  originAt = ORIGIN,
  showDest = false,
  destLabel,
  cars = [], // {x,y,angle,tone}
  chips = [], // {x,y,text,sub,dark}
  zoomDest = false,
}) {
  return (
    <svg className="map" viewBox="0 0 402 874" preserveAspectRatio="xMidYMin slice" aria-hidden="true"
      style={zoomDest ? { transform: 'scale(1.35)', transformOrigin: '300px 190px' } : undefined}>
      <rect width="402" height="874" fill="#eef1f0" />
      {/* parks */}
      <rect x="100" y="440" width="100" height="50" rx="6" fill="#d5e8d4" />
      <rect x="220" y="340" width="70" height="80" rx="6" fill="#d5e8d4" />
      <rect x="40" y="180" width="40" height="40" rx="6" fill="#d5e8d4" />
      <rect x="310" y="510" width="80" height="60" rx="6" fill="#d5e8d4" />
      {/* river */}
      <path d="M-20 600 C 80 560, 140 640, 230 600 S 380 560, 430 620 L 430 660 C 380 610, 300 650, 230 650 S 80 610, -20 650 Z" fill="#cfe3ef" />
      {/* airport apron */}
      <rect x="230" y="100" width="170" height="70" rx="8" fill="#e3e6ec" />
      {/* minor roads */}
      {[60, 120, 180, 255, 330].map((x) => (
        <line key={'m' + x} x1={x} x2={x} y1="0" y2="874" stroke="#fff" strokeWidth="5" />
      ))}
      {[150, 200, 280, 380, 465, 540, 620, 700, 780].map((y) => (
        <line key={'n' + y} y1={y} y2={y} x1="0" x2="402" stroke="#fff" strokeWidth="5" />
      ))}
      {/* main roads */}
      {V.map((x) => (
        <line key={'v' + x} x1={x} x2={x} y1="0" y2="874" stroke="#fff" strokeWidth="11" />
      ))}
      {H.map((y) => (
        <line key={'h' + y} y1={y} y2={y} x1="0" x2="402" stroke="#fff" strokeWidth="11" />
      ))}
      {V.map((x) => (
        <line key={'vb' + x} x1={x} x2={x} y1="0" y2="874" stroke="#dde2e0" strokeWidth="1" strokeDasharray="1 14" />
      ))}

      {routeDone && routeDone.length > 1 && (
        <path d={toPath(routeDone)} fill="none" stroke="#9bb7b2" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {route && (
        <>
          <path d={toPath(route)} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <path d={toPath(route)} fill="none" stroke="#0e6f66" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {showOrigin && (
        <g transform={`translate(${originAt.x} ${originAt.y})`}>
          <circle r="22" fill="#2f6bff" opacity=".15" className="pulse" />
          <circle r="9" fill="#fff" />
          <circle r="6.5" fill="#2f6bff" />
        </g>
      )}

      {showDest && (
        <g transform={`translate(${DEST.x} ${DEST.y})`}>
          <path d="M0 0 C -14 -16 -16 -22 -16 -28 a16 16 0 1 1 32 0 C 16 -22 14 -16 0 0Z" fill="#d93025" />
          <circle cy="-28" r="6" fill="#fff" />
          {destLabel && (
            <g transform="translate(0 -52)">
              <rect x="-50" y="-14" width="100" height="24" rx="12" fill="#0e1a1a" />
              <text textAnchor="middle" y="2" fontSize="11" fontWeight="600" fill="#fff">{destLabel}</text>
            </g>
          )}
        </g>
      )}

      {chips.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y})`}>
          <rect x="-44" y="-20" width="88" height={c.sub ? 36 : 26} rx="10" fill={c.dark ? '#0e1a1a' : '#fff'} stroke="#0e1a1a" strokeWidth={c.dark ? 0 : 1} />
          <text textAnchor="middle" y="-4" fontSize="9" fill={c.dark ? '#9fdcd5' : '#5b6b69'} fontWeight="600">{c.text}</text>
          {c.sub && <text textAnchor="middle" y="11" fontSize="13" fill={c.dark ? '#fff' : '#0e1a1a'} fontWeight="700">{c.sub}</text>}
        </g>
      ))}

      {cars.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y})`}>
          {c.hazard && <circle r="22" fill="#f5a623" opacity=".3" className="pulse" />}
          <circle r="17" fill="#fff" stroke="#0e1a1a" strokeWidth="1.5" />
          <g transform={`rotate(${c.angle || 0})`}>
            <rect x="-5.5" y="-11" width="11" height="22" rx="4.5" fill={c.hazard ? '#d93025' : c.tone === 'dark' ? '#0e1a1a' : '#0e6f66'} />
            <rect x="-4" y="-6" width="8" height="5" rx="1.5" fill="#fff" opacity=".85" />
            <rect x="-4" y="4" width="8" height="3" rx="1" fill="#fff" opacity=".5" />
          </g>
        </g>
      ))}
    </svg>
  )
}

// Side-view autonomous car illustration
export function CarArt({ tone = 'white', hazard = false, className = '' }) {
  const body = tone === 'black' ? '#1c2423' : tone === 'teal' ? '#0e6f66' : '#f6f8f8'
  const trim = tone === 'white' ? '#cfd6d5' : 'rgba(255,255,255,.25)'
  return (
    <svg className={'car-art ' + className} viewBox="0 0 320 130" role="img" aria-label="Vozidlo">
      <ellipse cx="160" cy="118" rx="130" ry="7" fill="#000" opacity=".12" />
      <path d="M22 88 C 22 70, 40 64, 70 60 L 105 34 C 112 28, 120 26, 130 26 H 200 C 212 26, 222 30, 232 40 L 255 60 C 285 62, 298 70, 298 88 V 96 H 22Z" fill={body} stroke={trim} strokeWidth="2" />
      <path d="M112 58 L 134 36 H 198 C 206 36, 212 38, 218 44 L 236 58Z" fill="#26343a" />
      <path d="M163 36 V 58" stroke={body} strokeWidth="3" />
      {/* roof sensor */}
      <rect x="150" y="14" width="24" height="12" rx="5" fill="#0e1a1a" />
      <circle cx="162" cy="20" r="3" fill="#00d1b8" />
      <rect x="22" y="80" width="276" height="4" fill={trim} opacity=".6" />
      {[88, 236].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="96" r="24" fill="#111a1a" />
          <circle cx={cx} cy="96" r="12" fill="#dfe5e4" />
          <circle cx={cx} cy="96" r="4" fill="#9aa5a3" />
        </g>
      ))}
      <rect x="290" y="72" width="10" height="6" rx="3" fill={hazard ? '#f5a623' : '#fff3c4'} />
      <rect x="20" y="72" width="8" height="6" rx="3" fill={hazard ? '#f5a623' : '#d93025'} />
    </svg>
  )
}
