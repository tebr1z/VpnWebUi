import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
export function ResetPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    if (step === 'reset' && password !== confirm) { setError('Şifreler eşleşmiyor.'); return; }
    setBusy(true);
    try {
      if (step === 'request') { await apiService.requestPasswordReset({ email }); setStep('reset'); }
      else { await apiService.resetPassword({ email, otp, password }); setPassword(''); setConfirm(''); setStep('done'); }
    } catch (error: unknown) { const e = error as { response?: { data?: { message?: string } } }; setError(e.response?.data?.message || 'İşlem tamamlanamadı. API bağlantısını kontrol edin.'); }
    finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-card"><span className="eyebrow">VEXIRA VPN</span><h1>{step === 'done' ? 'Şifreniz güncellendi' : 'Şifrenizi yenileyin'}</h1><p>{step === 'request' ? 'E-posta adresinize doğrulama kodu göndereceğiz.' : step === 'reset' ? 'Hesap mevcutsa e-posta adresinize 4 haneli bir kod gönderildi.' : 'Yeni şifrenizle giriş yapabilirsiniz.'}</p>{error && <div className="notice error" role="alert">{error}</div>}{step !== 'done' && <form onSubmit={submit}><label>E-posta<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} disabled={busy || step === 'reset'} /></label>{step === 'reset' && <><label>Doğrulama kodu<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} required value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} /></label><label>Yeni şifre<input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} /></label><label>Şifreyi tekrar girin<input type="password" autoComplete="new-password" minLength={6} required value={confirm} onChange={e => setConfirm(e.target.value)} /></label></>}<button className="button primary" disabled={busy}>{busy ? 'İşleniyor…' : step === 'request' ? 'Kodu gönder' : 'Şifreyi güncelle'}</button>{step === 'reset' && <button className="button secondary" type="button" disabled={busy} onClick={() => { setStep('request'); setOtp(''); }}>Yeni kod iste</button>}</form>}<Link to="/login">Giriş ekranına dön</Link></div></div>;
}
