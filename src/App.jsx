import { useEffect, useMemo, useRef, useState } from 'react'
import { CityMap, CarArt } from './Map.jsx'
import { ROUTE, PICKUP, ORIGIN, DEST, poly } from './geo.js'
import { I } from './icons.jsx'

/* ---------- data ---------- */
const RIDE_MIN = 12 // trip duration, minutes
const RIDES = {
  classic: { id: 'classic', name: 'Classic', pickup: 3, price: 10, seats: 4, desc: 'Pohodlné vozidlo na každý deň', tone: 'white' },
  premium: { id: 'premium', name: 'Premium', pickup: 5, price: 15, seats: 4, desc: 'Viac miesta, tichšia kabína', tone: 'black' },
}
const REPLACEMENTS = [
  { id: 'standard', name: 'Štandard', min: 10, desc: 'Rovnaká trieda ako pôvodné vozidlo', tone: 'white', badge: 'Najrýchlejšie' },
  { id: 'premium', name: 'Premium', min: 15, desc: 'Viac miesta na nohy, tichšia kabína', tone: 'black', why: 'Menej vozidiel v okolí' },
  { id: 'lux', name: 'Lux', min: 15, desc: 'Kožený interiér, najvyšší komfort', tone: 'teal', why: 'Menej vozidiel v okolí' },
]
const PLACES = [
  { id: 'letisko', name: 'Letisko Košice', addr: 'Košice International Airport, Rampová 7', icon: 'plane', saveable: true },
  { id: 'dom', name: 'Dom', addr: 'Moyzesova 12, Košice', icon: 'home', saveable: true },
  { id: 'praca', name: 'Práca', addr: 'Hlavná 45, Košice', icon: 'work', saveable: true },
  { id: 'stanica', name: 'Hlavná stanica', addr: 'Mlynská 1, Košice', icon: 'pin', saveable: true },
  { id: 'aupark', name: 'Aupark Košice', addr: 'Námestie osloboditeľov 1', icon: 'pin', saveable: true },
]
const CARS = {
  main: { name: 'Nova', model: 'Jaguar I-PACE', color: 'Biela', plate: 'KE 482 AB' },
  repl: { name: 'Orion', model: 'Jaguar I-PACE', color: 'Čierna', plate: 'KE 117 CD' },
}
const PAYMENTS = [
  { id: 'visa', label: 'Visa •••• 4242' },
  { id: 'apple', label: 'Apple Pay' },
  { id: 'google', label: 'Google Pay' },
]

const eur = (n) => n.toFixed(2).replace('.', ',') + ' €'
const clock = (d) => d.toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })
const plusMin = (base, m) => new Date(base.getTime() + m * 60000)
const FEE = 1.5

function useProgress(durMs, from, skip, onDone) {
  const [p, setP] = useState(from)
  const done = useRef(onDone)
  done.current = onDone
  const skip0 = useRef(skip)
  useEffect(() => {
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const np = Math.min(1, from + (1 - from) * ((t - t0) / durMs))
      setP(np)
      if (np < 1) raf = requestAnimationFrame(tick)
      else done.current?.()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [durMs, from])
  useEffect(() => {
    if (skip !== skip0.current) done.current?.()
  }, [skip])
  return p
}

/* ---------- small UI ---------- */
function Sheet({ children, className = '' }) {
  return (
    <div className={'sheet ' + className}>
      <div className="grabber" />
      {children}
    </div>
  )
}
function Round({ onClick, label, children, className = '' }) {
  return (
    <button className={'round ' + className} onClick={onClick} aria-label={label}>
      {children}
    </button>
  )
}
function Modal({ title, body, actions, onClose }) {
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{body}</p>
        <div className="stack">{actions}</div>
      </div>
    </div>
  )
}
function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}
function PlaceIcon({ k }) {
  const C = { plane: I.Plane, home: I.Home, work: I.Work, pin: I.Pin, clock: I.Clock }[k] || I.Pin
  return (
    <span className="picon">
      <C />
    </span>
  )
}

/* ---------- screens ---------- */
function Home({ go, saved }) {
  const recents = ['letisko', 'dom', 'praca'].map((id) => PLACES.find((p) => p.id === id))
  return (
    <>
      <CityMap />
      <button className="searchpill" onClick={() => go('search')}>
        <I.Search /> <span>Kam idete?</span>
      </button>
      <Sheet>
        <h2 className="h">Nedávne</h2>
        <ul className="rows">
          {recents.map((p) => (
            <li key={p.id}>
              <button className="row" onClick={() => go('dest', { dest: p })}>
                <PlaceIcon k={saved[p.id] ? p.icon : 'clock'} />
                <span className="rt">
                  <b>{p.name}</b>
                  <small>{p.addr}</small>
                </span>
                <I.Chevron />
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  )
}

function Search({ go, saved, toggleSaved }) {
  const [q, setQ] = useState('')
  const list = PLACES.filter((p) => (p.name + p.addr).toLowerCase().includes(q.trim().toLowerCase()))
  const favs = list.filter((p) => saved[p.id])
  const rest = list.filter((p) => !saved[p.id])
  const Item = ({ p }) => (
    <li className="rowwrap">
      <button className="row" onClick={() => go('dest', { dest: p })}>
        <PlaceIcon k={p.icon} />
        <span className="rt">
          <b>{p.name}</b>
          <small>{p.addr}</small>
        </span>
      </button>
      <button className={'heart' + (saved[p.id] ? ' on' : '')} aria-pressed={!!saved[p.id]} aria-label={saved[p.id] ? `Odstrániť ${p.name} z obľúbených` : `Uložiť ${p.name} do obľúbených`} onClick={() => toggleSaved(p)}>
        <I.Heart />
      </button>
    </li>
  )
  return (
    <div className="page">
      <div className="topbar">
        <Round onClick={() => go('home')} label="Späť"><I.Back /></Round>
        <label className="searchfield">
          <I.Search />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kam idete?" aria-label="Hľadať cieľ" />
        </label>
      </div>
      {favs.length > 0 && <h2 className="h sm">Obľúbené</h2>}
      <ul className="rows flat">{favs.map((p) => <Item key={p.id} p={p} />)}</ul>
      {rest.length > 0 && <h2 className="h sm">Návrhy</h2>}
      <ul className="rows flat">{rest.map((p) => <Item key={p.id} p={p} />)}</ul>
      {list.length === 0 && <p className="muted pad">Nič sme nenašli. Skúste iný názov.</p>}
      <p className="hint pad"><I.Heart /> Klepnutím na srdce uložíte miesto medzi obľúbené.</p>
    </div>
  )
}

function DestMap({ go, dest }) {
  return (
    <>
      <CityMap showDest destLabel={dest.name} zoomDest />
      <div className="topbar floating">
        <Round onClick={() => go('search')} label="Späť"><I.Back /></Round>
        <div className="pillfield"><I.Search /> <span>{dest.name}</span></div>
      </div>
      <Sheet>
        <div className="destcard">
          <PlaceIcon k={dest.icon} />
          <span className="rt"><b>{dest.name}</b><small>{dest.addr}</small></span>
        </div>
        <button className="btn primary" onClick={() => go('vehicle')}>Potvrdiť cieľ</button>
      </Sheet>
    </>
  )
}

function Vehicle({ go, dest, rideId, set, now }) {
  return (
    <>
      <CityMap
        route={ROUTE.pts}
        showDest
        chips={[
          { x: ORIGIN.x + 44, y: ORIGIN.y - 8, text: 'VYZDVIHNUTIE', sub: `${RIDES[rideId].pickup} min`, dark: true },
          { x: DEST.x - 52, y: DEST.y - 30, text: 'PRÍCHOD', sub: clock(plusMin(now, RIDES[rideId].pickup + RIDE_MIN)) },
        ]}
      />
      <div className="topbar floating">
        <Round onClick={() => go('dest')} label="Späť"><I.Back /></Round>
        <div className="pillfield"><I.Search /> <span>{dest.name}</span></div>
      </div>
      <Sheet>
        <h2 className="h">Vyberte vozidlo</h2>
        <div role="radiogroup" className="stack tight">
          {Object.values(RIDES).map((r) => (
            <button key={r.id} role="radio" aria-checked={rideId === r.id} className={'option' + (rideId === r.id ? ' sel' : '')} onClick={() => set({ rideId: r.id })}>
              <CarArt tone={r.tone} className="thumb" />
              <span className="rt">
                <b>{r.name}</b>
                <small>Vyzdvihnutie o {r.pickup} min · príchod {clock(plusMin(now, r.pickup + RIDE_MIN))}</small>
                <small>{r.seats} miesta · {r.desc}</small>
              </span>
              <b className="price">{eur(r.price)}</b>
            </button>
          ))}
        </div>
        <button className="btn primary" onClick={() => go('pay')}>Vybrať {RIDES[rideId].name} · {eur(RIDES[rideId].price)}</button>
      </Sheet>
    </>
  )
}

function Pay({ go, dest, rideId, pay, set, now }) {
  const r = RIDES[rideId]
  const [open, setOpen] = useState(false)
  const pm = PAYMENTS.find((x) => x.id === pay)
  return (
    <div className="page">
      <div className="topbar">
        <Round onClick={() => go('vehicle')} label="Späť"><I.Back /></Round>
        <h1 className="title">Potvrdenie a platba</h1>
      </div>
      <div className="card summary">
        <CarArt tone={r.tone} className="big" />
        <div className="between"><h2>{r.name} vozidlo</h2><b className="bigprice">{eur(r.price)}</b></div>
        <p className="muted">{r.seats} miesta · {r.desc}</p>
        <div className="timeline">
          <div><i className="dot blue" /><span><small>Vyzdvihnutie · o {r.pickup} min</small><b>Vaša poloha</b></span></div>
          <div><i className="dot red" /><span><small>Príchod · {clock(plusMin(now, r.pickup + RIDE_MIN))}</small><b>{dest.name}</b></span></div>
        </div>
      </div>
      <div className="card">
        <button className="row" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="picon"><I.Card /></span>
          <span className="rt"><small>Platobná metóda</small><b>{pm.label}</b></span>
          <span className="link">Zmeniť</span>
        </button>
        {open && (
          <div role="radiogroup" className="methods">
            {PAYMENTS.map((m) => (
              <button key={m.id} role="radio" aria-checked={pay === m.id} className={'method' + (pay === m.id ? ' sel' : '')} onClick={() => { set({ pay: m.id }); setOpen(false) }}>
                {m.label} {pay === m.id && <I.Check />}
              </button>
            ))}
          </div>
        )}
        <div className="lines">
          <div><span>Jazda</span><span>{eur(r.price - FEE)}</span></div>
          <div><span>Servisný poplatok</span><span>{eur(FEE)}</span></div>
          <div className="tot"><span>Celkom</span><span>{eur(r.price)}</span></div>
        </div>
        <p className="muted small">Odkaz na podporu a doklad nájdete po skončení cesty.</p>
      </div>
      <div className="bottom">
        <button className="btn primary" onClick={() => go('tracking', { replacement: null, stop: null, arrive: plusMin(now, r.pickup + RIDE_MIN) })}>Zaplatiť {eur(r.price)}</button>
      </div>
    </div>
  )
}

function Tracking({ s, go, set, progRef, askCancel, help }) {
  const repl = !!s.replacement
  const fromRide = repl && s.stop != null
  const baseMin = repl ? s.replacement.min : RIDES[s.rideId].pickup
  const path = useMemo(() => {
    if (!repl) return PICKUP
    if (fromRide) return poly(ROUTE.prefix(s.stop))
    return PICKUP
  }, [repl, fromRide, s.stop])
  const userAt = fromRide ? ROUTE.at(s.stop) : ORIGIN
  const dur = baseMin * 2000
  const p = useProgress(dur, 0, s.skip, () => go('arrived'))
  progRef.current = p
  const pos = path.at(p)
  const left = Math.max(1, Math.ceil(baseMin * (1 - p)))
  const car = repl ? CARS.repl : CARS.main
  const damaged = repl ? { ...(fromRide ? ROUTE.at(s.stop) : PICKUP.at(s.faultP)), hazard: true } : null
  return (
    <>
      <CityMap
        route={path.suffix(p)}
        originAt={userAt}
        cars={[...(damaged ? [damaged] : []), { ...pos, tone: repl ? 'dark' : 'teal' }]}
      />
      <Sheet>
        <div className="between">
          <div>
            <h2 className="h big">{repl ? 'Náhrada prichádza' : 'Vozidlo prichádza'}</h2>
            <p className="muted">Príde za <b>{left} {left === 1 ? 'minútu' : left < 5 ? 'minúty' : 'minút'}</b> · {repl ? 'bez doplatku' : 'ide po vás'}</p>
          </div>
          <CarArt tone={repl ? 'black' : RIDES[s.rideId].tone} className="mini" />
        </div>
        <div className="carid">
          <div><small>ŠPZ</small><b className="plate">{car.plate}</b></div>
          <div><small>Vozidlo</small><b>{car.color} {car.model}</b></div>
        </div>
        <div className="two">
          <button className="btn ghost" onClick={help}><I.Phone /> Pomoc</button>
          <button className="btn ghost danger" onClick={askCancel}>Zrušiť cestu</button>
        </div>
      </Sheet>
    </>
  )
}

function Arrived({ s, go, askCancel }) {
  const car = s.replacement ? CARS.repl : CARS.main
  const tone = s.replacement ? 'black' : RIDES[s.rideId].tone
  return (
    <div className="page center">
      <div className="spacer" />
      <div className="okbadge"><I.Check /></div>
      <h1 className="hero">Vozidlo dorazilo</h1>
      <p className="muted">Skontrolujte, že ŠPZ sedí, a až potom nastúpte.</p>
      <CarArt tone={tone} className="big" />
      <div className="plate lg">{car.plate}</div>
      <p className="muted">{car.color} {car.model}</p>
      <div className="spacer" />
      <div className="bottom">
        <button className="btn primary" onClick={() => go('unlocked')}>Odomknúť vozidlo</button>
        <button className="btn text" onClick={askCancel}>Zrušiť cestu</button>
      </div>
    </div>
  )
}

function Unlocked({ s, go }) {
  const [open, setOpen] = useState(false)
  const [cfg, setCfg] = useState({ temp: 21, music: true, quiet: false })
  const tone = s.replacement ? 'black' : RIDES[s.rideId].tone
  return (
    <div className="page center">
      <div className="spacer" />
      <div className="okbadge open"><I.Unlock /></div>
      <h1 className="hero">Vozidlo odomknuté</h1>
      <p className="muted">Nastúpte a zapnite si pás. Voliteľne si upravte prostredie v kabíne.</p>
      <CarArt tone={tone} className="big" />
      <div className="spacer" />
      <div className="bottom">
        <div className="two">
          <button className="btn primary" onClick={() => go('ride', { rideFrom: s.stop ?? 0, cfg })}>Začať jazdu</button>
          <button className="btn ghost" onClick={() => setOpen(true)}><I.Gear /> Kabína</button>
        </div>
        <p className="muted small tc">Nastavenia kabíny sú voliteľné – jazdu môžete začať hneď.</p>
      </div>
      {open && (
        <div className="scrim" onClick={() => setOpen(false)}>
          <Sheet className="over">
            <div onClick={(e) => e.stopPropagation()}>
              <h2 className="h">Nastavenia kabíny</h2>
              <div className="setrow"><span>Teplota</span>
                <div className="stepper">
                  <button aria-label="Znížiť teplotu" onClick={() => setCfg({ ...cfg, temp: cfg.temp - 1 })}>−</button>
                  <b>{cfg.temp} °C</b>
                  <button aria-label="Zvýšiť teplotu" onClick={() => setCfg({ ...cfg, temp: cfg.temp + 1 })}>+</button>
                </div></div>
              <div className="setrow"><span>Hudba</span><Toggle label="Hudba" on={cfg.music} onChange={(v) => setCfg({ ...cfg, music: v })} /></div>
              <div className="setrow"><span>Tichý režim</span><Toggle label="Tichý režim" on={cfg.quiet} onChange={(v) => setCfg({ ...cfg, quiet: v })} /></div>
              <button className="btn primary" onClick={() => setOpen(false)}>Hotovo</button>
            </div>
          </Sheet>
        </div>
      )}
    </div>
  )
}

function Ride({ s, go, set, progRef, help, toast }) {
  const from = s.rideFrom || 0
  const dur = RIDE_MIN * 2000 * (1 - from)
  const p = useProgress(Math.max(dur, 1500), from, s.skip, () => go('end'))
  progRef.current = p
  const pos = ROUTE.at(p)
  const left = Math.max(1, Math.ceil(RIDE_MIN * (1 - p)))
  const km = (4.2 * (1 - p)).toFixed(1).replace('.', ',')
  const speed = p > 0.97 ? 8 : Math.round(34 + 8 * Math.sin(p * 18))
  return (
    <>
      <CityMap
        route={ROUTE.suffix(p)}
        showOrigin={false}
        showDest
        cars={[{ ...pos, tone: 'teal' }]}
        chips={[{ x: DEST.x - 52, y: DEST.y - 30, text: 'CIEĽ', sub: clock(s.arrive), dark: true }]}
      />
      <Sheet>
        <div className="between">
          <div>
            <h2 className="h big">Príchod {clock(s.arrive)}</h2>
            <p className="muted"><b>{left} min</b> · {km} km do cieľa</p>
          </div>
          <button className="sos" onClick={help} aria-label="Núdzová pomoc">SOS</button>
        </div>
        <div className="destline"><I.Pin /> <b>{s.dest.name}</b></div>
        <div className="progress" role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin="0" aria-valuemax="100"><i style={{ width: p * 100 + '%' }} /></div>
        <div className="between small muted"><span>Rýchlosť: {speed} km/h</span><span>Jazda prebieha autonómne</span></div>
        <div className="two">
          <button className="btn ghost" onClick={help}><I.Phone /> Pomoc</button>
          <button className="btn ghost" onClick={() => toast('Kabína: ' + (s.cfg ? s.cfg.temp + ' °C' : '21 °C'))}><I.Gear /> Kabína</button>
        </div>
      </Sheet>
    </>
  )
}

function Fault({ s, go, askCancel, toast }) {
  const midRide = s.faultFrom === 'ride'
  return (
    <div className="page center">
      <div className="spacer" />
      <div className="okbadge warn"><I.Warn /></div>
      <h1 className="hero">Vozidlo je poškodené</h1>
      <p className="muted lead">
        {midRide
          ? 'Vozidlo sa bezpečne zastavilo na okraji cesty a zapol sa výstražný signál. Nie ste v nebezpečenstve – môžete zostať v aute.'
          : 'Vozidlo zistilo poruchu a zastavilo ešte pred vaším nástupom. Nie ste v nebezpečenstve.'}
      </p>
      <ul className="facts">
        <li><I.Check /> Náhradné vozidlo je bez doplatku</li>
        <li><I.Check /> Cieľ a platba zostávajú rovnaké</li>
        <li><I.Check /> Pri zrušení vrátime platbu za nevyužitú časť</li>
      </ul>
      <div className="spacer" />
      <div className="bottom">
        <button className="btn primary" onClick={() => go('replace')}>Nahradiť vozidlo</button>
        <button className="btn ghost" onClick={askCancel}>Zrušiť cestu</button>
        <button className="btn text" onClick={() => toast('Volanie podpory… (simulácia)')}><I.Phone /> Kontaktovať podporu</button>
      </div>
    </div>
  )
}

function Replace({ s, go, set, now }) {
  const [sel, setSel] = useState('standard')
  const remaining = s.faultFrom === 'ride' ? Math.ceil(RIDE_MIN * (1 - s.stop)) : RIDE_MIN
  const opt = REPLACEMENTS.find((r) => r.id === sel)
  const arriveFor = (r) => plusMin(new Date(), r.min + remaining)
  return (
    <div className="page">
      <div className="topbar">
        <Round onClick={() => go('fault')} label="Späť"><I.Back /></Round>
        <h1 className="title">Náhradné vozidlo</h1>
      </div>
      <p className="muted pad">Náhrada je <b>bez doplatku</b>. Cieľ ({s.dest.name}) a platba zostávajú rovnaké.</p>
      <div role="radiogroup" className="stack tight pad">
        {REPLACEMENTS.map((r) => (
          <button key={r.id} role="radio" aria-checked={sel === r.id} className={'option tall' + (sel === r.id ? ' sel' : '')} onClick={() => setSel(r.id)}>
            <CarArt tone={r.tone} className="thumb" />
            <span className="rt">
              <b>{r.name} {r.badge && <em className="badge">{r.badge}</em>}</b>
              <small>{r.desc}</small>
              <small>Príchod o {r.min} min · do cieľa {clock(arriveFor(r))}</small>
              {r.why && <small className="why">{r.why}, preto dlhšie čakanie</small>}
            </span>
            <b className="price">{r.min} min</b>
          </button>
        ))}
      </div>
      <div className="bottom">
        <button className="btn primary" onClick={() => go('tracking', { replacement: opt, arrive: arriveFor(opt), skip0: 0 })}>Potvrdiť náhradu · {opt.name}</button>
      </div>
    </div>
  )
}

function Cancelled({ s, go }) {
  return (
    <div className="page center">
      <div className="spacer" />
      <div className="okbadge muted"><I.X /></div>
      <h1 className="hero">Cesta zrušená</h1>
      <p className="muted lead">
        {s.refund > 0 ? <>Vrátime vám <b>{eur(s.refund)}</b> na {PAYMENTS.find((x) => x.id === s.pay).label}. Peniaze uvidíte do 3–5 pracovných dní.</> : 'Za túto cestu nič neplatíte.'}
      </p>
      <div className="spacer" />
      <div className="bottom">
        <button className="btn primary" onClick={() => go('home', { reset: true })}>Hotovo</button>
      </div>
    </div>
  )
}

function End({ s, go }) {
  const r = RIDES[s.rideId]
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [receipt, setReceipt] = useState(false)
  return (
    <div className="page center scroll">
      <div className="okbadge"><I.Check /></div>
      <h1 className="hero">Cesta ukončená</h1>
      <div className="card full">
        <div className="between"><span className="muted">{s.dest.name}</span><b className="bigprice sm">{eur(r.price)}</b></div>
        <p className="muted small">Zaplatené: {PAYMENTS.find((x) => x.id === s.pay).label}{s.replacement ? ' · náhrada zdarma' : ''}</p>
        <button className="btn text left" onClick={() => setReceipt(!receipt)} aria-expanded={receipt}>{receipt ? 'Skryť doklad' : 'Zobraziť doklad'}</button>
        {receipt && (
          <div className="lines">
            <div><span>Jazda</span><span>{eur(r.price - FEE)}</span></div>
            <div><span>Servisný poplatok</span><span>{eur(FEE)}</span></div>
            <div className="tot"><span>Celkom</span><span>{eur(r.price)}</span></div>
            <p className="muted small">Doklad sme poslali na váš e-mail.</p>
          </div>
        )}
      </div>
      <p className="lead">Ako sa vám cestovalo?</p>
      <div className="stars" role="radiogroup" aria-label="Hodnotenie">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} z 5`} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}><I.Star /></button>
        ))}
      </div>
      {rating > 0 && (
        <textarea className="comment" placeholder="Komentár (nepovinné)" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} />
      )}
      <div className="bottom static">
        <button className="btn primary" onClick={() => go('home', { reset: true })}>Hotovo</button>
      </div>
    </div>
  )
}

/* ---------- app ---------- */
const INIT = {
  screen: 'home', dest: PLACES[0], rideId: 'classic', pay: 'visa',
  saved: { dom: true, praca: true }, replacement: null, stop: null, faultP: 0, faultFrom: null,
  arrive: new Date(), rideFrom: 0, skip: 0, refund: 0, cfg: null,
}

export default function App() {
  const [s, setS] = useState(INIT)
  const [modal, setModal] = useState(null)
  const [helpOpen, setHelp] = useState(false)
  const [demo, setDemo] = useState(false)
  const [msg, setMsg] = useState(null)
  const nowRef = useRef(new Date())
  const progRef = useRef(0)
  const set = (patch) => setS((o) => ({ ...o, ...patch }))
  const go = (screen, patch = {}) => {
    if (patch.reset) {
      nowRef.current = new Date()
      setS({ ...INIT, saved: s.saved, skip: s.skip })
      return
    }
    if (screen === 'vehicle') nowRef.current = new Date()
    setS((o) => ({ ...o, ...patch, screen }))
  }
  const toast = (t) => { setMsg(t); clearTimeout(toast.t); toast.t = setTimeout(() => setMsg(null), 2200) }
  const toggleSaved = (p) => {
    const on = !s.saved[p.id]
    set({ saved: { ...s.saved, [p.id]: on } })
    toast(on ? `${p.name} pridané do obľúbených` : `${p.name} odstránené z obľúbených`)
  }

  const triggerFault = () => {
    if (s.screen === 'tracking') go('fault', { faultFrom: 'tracking', faultP: progRef.current, stop: null })
    else if (s.screen === 'ride') go('fault', { faultFrom: 'ride', stop: progRef.current, rideFrom: progRef.current })
  }
  const askCancel = () => {
    const full = ['tracking', 'arrived', 'unlocked'].includes(s.screen) && s.faultFrom !== 'ride'
    const price = RIDES[s.rideId].price
    const refund = s.faultFrom === 'ride' && s.stop != null ? Math.round(price * (1 - s.stop) * 100) / 100 : price
    setModal({
      title: 'Zrušiť cestu?',
      body: s.faultFrom === 'ride' ? `Zaplatíte len za prejdenú časť. Vrátime vám ${eur(refund)}.` : full ? `Cestu môžete zrušiť bezplatne. Vrátime vám celú sumu ${eur(price)}.` : `Vrátime vám ${eur(refund)}.`,
      refund,
    })
  }
  const demoFault = () => {
    setDemo(false)
    if (s.screen === 'tracking' || s.screen === 'ride') triggerFault()
    else {
      nowRef.current = new Date()
      setS({ ...INIT, saved: s.saved, skip: s.skip, rideId: 'classic', screen: 'ride', rideFrom: 0.4, arrive: plusMin(new Date(), 8), replacement: null, stop: null, faultFrom: null })
      setTimeout(() => toast('Demo: jazda – poruchu spustíte znova'), 50)
    }
  }
  const canAct = s.screen === 'tracking' || s.screen === 'ride'
  const common = { go, set }
  const body = {
    home: <Home go={go} saved={s.saved} />,
    search: <Search go={go} saved={s.saved} toggleSaved={toggleSaved} />,
    dest: <DestMap go={go} dest={s.dest} />,
    vehicle: <Vehicle go={go} dest={s.dest} rideId={s.rideId} set={set} now={nowRef.current} />,
    pay: <Pay go={go} dest={s.dest} rideId={s.rideId} pay={s.pay} set={set} now={nowRef.current} />,
    tracking: <Tracking key={s.replacement ? 'r' + s.replacement.id : 'o'} s={s} go={go} set={set} progRef={progRef} askCancel={askCancel} help={() => setHelp(true)} />,
    arrived: <Arrived s={s} go={go} askCancel={askCancel} />,
    unlocked: <Unlocked s={s} go={go} />,
    ride: <Ride s={s} go={go} set={set} progRef={progRef} help={() => setHelp(true)} toast={toast} />,
    fault: <Fault s={s} go={go} askCancel={askCancel} toast={toast} />,
    replace: <Replace s={s} go={go} set={set} />,
    cancelled: <Cancelled s={s} go={go} />,
    end: <End s={s} go={go} />,
  }[s.screen]

  return (
    <div className="stage">
      <div className="phone">
        <div key={s.screen + (s.replacement?.id || '')} className="screen">{body}</div>

        {helpOpen && (
          <div className="scrim" onClick={() => setHelp(false)}>
            <Sheet className="over">
              <div onClick={(e) => e.stopPropagation()}>
                <h2 className="h">Pomoc</h2>
                <button className="btn danger-solid" onClick={() => { setHelp(false); toast('Spájame vás s núdzovou linkou… (simulácia)') }}><I.Shield /> Núdzová pomoc</button>
                <button className="btn ghost" onClick={() => { setHelp(false); toast('Volanie podpory… (simulácia)') }}><I.Phone /> Zavolať podporu</button>
                <button className="btn ghost" onClick={() => { setHelp(false); toast('Vozidlo hľadá bezpečné miesto na zastavenie') }}>Bezpečne zastaviť vozidlo</button>
                <button className="btn text" onClick={() => setHelp(false)}>Zavrieť</button>
              </div>
            </Sheet>
          </div>
        )}
        {modal && (
          <Modal
            title={modal.title}
            body={modal.body}
            onClose={() => setModal(null)}
            actions={<>
              <button className="btn primary danger-solid" onClick={() => { const r = modal.refund; setModal(null); go('cancelled', { refund: r }) }}>Áno, zrušiť cestu</button>
              <button className="btn ghost" onClick={() => setModal(null)}>Ponechať cestu</button>
            </>}
          />
        )}
        {msg && <div className="toast" role="status">{msg}</div>}
      </div>

      <div className="demo">
        <button className="demobtn" onClick={() => setDemo(!demo)} aria-expanded={demo} aria-label="Ovládanie scenárov">⋯</button>
        {demo && (
          <div className="demomenu">
            <button onClick={demoFault}>{canAct ? 'Simulovať poruchu vozidla (scenár 2)' : 'Skok na jazdu s poruchou (scenár 2)'}</button>
            <button disabled={!canAct} onClick={() => { set({ skip: s.skip + 1 }); setDemo(false) }}>Preskočiť čakanie / jazdu</button>
            <button onClick={() => { setDemo(false); go('home', { reset: true }) }}>Začať odznova (scenár 1)</button>
          </div>
        )}
      </div>
    </div>
  )
}
