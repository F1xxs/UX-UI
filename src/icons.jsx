const S = ({ children, fill = 'none', ...p }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
)
export const I = {
  Back: () => <S><path d="M15 5l-7 7 7 7" /></S>,
  Search: () => <S width="20" height="20"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></S>,
  Chevron: () => <S width="18" height="18"><path d="M9 5l7 7-7 7" /></S>,
  Heart: () => <S className="hrt"><path d="M12 20s-7-4.4-9-9.2C1.7 7.6 3.9 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.100 0 5.300 3.100 4 6.300C19 15.600 12 20 12 20z" /></S>,
  Clock: () => <S width="20" height="20"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>,
  Home: () => <S width="20" height="20"><path d="M3 11l9-8 9 8M5 10v10h14V10" /></S>,
  Work: () => <S width="20" height="20"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V4h6v3" /></S>,
  Plane: () => <S width="20" height="20"><path d="M10.500 13.500L3 12l1-2 7 .5L15 5l2 .5-2 5.500 5 1.500-.5 2-6-.5-3 5-2-.5z" /></S>,
  Pin: () => <S width="20" height="20"><path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.500" /></S>,
  Check: () => <S width="20" height="20"><path d="M5 12.500l4.500 4.500L19 7.500" /></S>,
  X: () => <S width="40" height="40"><path d="M6 6l12 12M18 6L6 18" /></S>,
  Star: () => <S width="34" height="34" className="st"><path d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8z" /></S>,
  Warn: () => <S width="52" height="52"><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.1" /></S>,
  Gear: () => <S width="20" height="20"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></S>,
  Phone: () => <S width="18" height="18"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></S>,
  Shield: () => <S width="18" height="18"><path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z" /></S>,
  Card: () => <S width="20" height="20"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></S>,
  Unlock: () => <S width="52" height="52"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 017.500-2" /></S>,
}
