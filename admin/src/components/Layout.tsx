import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const items = [
  { path: '/dashboard', label: 'Genel bakış', icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z' },
  { path: '/servers', label: 'Sunucular', icon: 'M4 3h16v7H4z M4 14h16v7H4z M7 6h.01 M7 17h.01 M11 6h6 M11 17h6' },
  { path: '/users', label: 'Kullanıcılar', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M17 11h6' },
  { path: '/locations', label: 'Konumlar', icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18' },
  { path: '/logs', label: 'İşlem kayıtları', icon: 'M5 3h14v18H5z M8 7h8 M8 12h8 M8 17h5' },
  { path: '/abuse', label: 'Güvenlik', icon: 'M12 3l8 4v5c0 5-8 9-8 9s-8-4-8-9V7z M12 8v5 M12 16h.01' },
  { path: '/app-settings', label: 'Uygulama ayarları', icon: 'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6' },
];
export function Layout({ children }: { children: ReactNode }) {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <header className="mobile-topbar"><Link to="/dashboard" className="brand">Vexira<span>VPN</span></Link><button className="icon-button" onClick={() => setOpen(!open)} aria-label="Menüyü aç" aria-expanded={open}>☰</button></header>
    {open && <button className="sidebar-backdrop" aria-label="Menüyü kapat" onClick={() => setOpen(false)} />}
    <aside className={`app-sidebar ${open ? 'open' : ''}`}><Link to="/dashboard" className="brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6z M8 11l3 3 5-6" /></svg>Vexira<span>VPN</span></Link><div className="workspace-label">YÖNETİM PANELİ</div><nav aria-label="Ana menü">{items.map(item => <Link to={item.path} key={item.path} onClick={() => setOpen(false)} className={location.pathname === item.path ? 'active' : ''} aria-current={location.pathname === item.path ? 'page' : undefined}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>{item.label}</Link>)}</nav><div className="sidebar-note"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3 4 7v5c0 5 8 9 8 9s8-4 8-9V7z" /></svg><strong>Altyapınız sizin kontrolünüzde</strong><p>Sunucuları kurun, bağlantıları ve kullanımı izleyin.</p></div><div className="sidebar-account"><div className="avatar">{user?.email?.slice(0, 1).toUpperCase() || 'V'}</div><div><strong>Yönetici</strong><small>{user?.email}</small></div><button onClick={() => { logout(); navigate('/login'); }} aria-label="Çıkış yap" title="Çıkış yap">⏻</button></div></aside>
    <main className="app-main"><div className="desktop-topbar"><span>Vexira Workspace <span>/</span> <strong>{items.find(i => i.path === location.pathname)?.label}</strong></span><span className="workspace-chip">Yönetici konsolu</span></div><div className="main-inner">{children}</div></main>
  </div>;
}
