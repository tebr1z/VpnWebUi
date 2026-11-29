import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { getCities, getCountries, provisioningApi } from '../services/api';
import type { City, Country } from '../types/api';

export function ProvisionServerModal({ onClose, onStarted }: { onClose: () => void; onStarted: () => void }) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [countryId, setCountryId] = useState('');
  const [cityId, setCityId] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState(22);
  const [username, setUsername] = useState('root');
  const [authMethod, setAuthMethod] = useState('password');
  const [password, setPassword] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [fingerprint, setFingerprint] = useState('');
  const [trusted, setTrusted] = useState(false);
  const [wgPort, setWgPort] = useState(51820);
  const [ipRange, setIpRange] = useState('10.66.0.0/24');
  const [mtu, setMtu] = useState(1380);
  const [busy, setBusy] = useState(false);
  const [locationsReady, setLocationsReady] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    let active = true;
    Promise.all([getCountries(), getCities()]).then(([c, t]) => {
      if (!active) return;
      setCountries(c.countries.filter(item => item.active));
      setCities(t.cities.filter(item => item.active));
      setLocationsReady(true);
    }).catch(() => { if (active) setError('Konumlar alınamadı. API bağlantısını kontrol edin.'); });
    return () => { active = false; };
  }, []);
  useEffect(() => { setFingerprint(''); setTrusted(false); }, [host, port]);
  const ssh = { host, port, username, ...(authMethod === 'password' ? { password } : { privateKey, passphrase }), fingerprint };
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      if (!fingerprint) {
        const response = await provisioningApi.probe(ssh);
        setFingerprint(response.fingerprint);
      } else {
        if (!trusted) throw new Error('Sunucu parmak izini doğrulayın.');
        await provisioningApi.create({ ssh, countryId, cityId, wgPort, ipRange, mtu });
        setPassword(''); setPrivateKey(''); setPassphrase('');
        onStarted();
      }
    } catch (err: unknown) {
      const failure = err as { response?: { data?: { message?: string } }; message?: string };
      setError(failure.response?.data?.message || failure.message || 'SSH işlemi başarısız.');
    } finally { setBusy(false); }
  }
  const filteredCities = cities.filter(city => (typeof city.country === 'string' ? city.country : city.country.id) === countryId);
  return <dialog ref={dialog} className="provision-dialog" aria-labelledby="provision-title" onCancel={event => { if (busy) event.preventDefault(); else onClose(); }}>
    <div className="dialog-heading"><div><span className="eyebrow">SUNUCU KURULUMU</span><h2 id="provision-title">SSH ile WireGuard kur</h2><p>Bağlantı bilgilerini girin. Kurulum tamamlanınca sunucu uygulamada görünür.</p></div><button type="button" className="icon-button" aria-label="Kapat" onClick={onClose} disabled={busy}>×</button></div>
    <form onSubmit={submit} className="provision-form">
      {error && <div role="alert" className="notice error">{error}</div>}
      <div className="notice">Ubuntu / Debian, systemd ve root veya şifresiz sudo gerekir. Sunucuda UFW / firewalld aktif olmamalı. Sağlayıcınızın güvenlik duvarında seçtiğiniz UDP portuna izin verin.</div>
      <fieldset disabled={busy}>
        <legend>Bağlantı</legend>
        <div className="form-grid"><label>Sunucu IPv4 adresi<input autoFocus required value={host} onChange={e => setHost(e.target.value)} placeholder="203.0.113.10" autoComplete="off" /></label><label>SSH portu<input type="number" min={1} max={65535} required value={port} onChange={e => setPort(Number(e.target.value))} /></label><label>Kullanıcı<input required value={username} onChange={e => setUsername(e.target.value)} autoComplete="off" /></label><label>Kimlik doğrulama<select value={authMethod} onChange={e => setAuthMethod(e.target.value)}><option value="password">Şifre</option><option value="key">SSH anahtarı</option></select></label></div>
        {authMethod === 'password' ? <label>SSH şifresi<input type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" /></label> : <><label>Özel SSH anahtarı<textarea required rows={4} value={privateKey} onChange={e => setPrivateKey(e.target.value)} placeholder="-----BEGIN OPENSSH PRIVATE KEY-----" spellCheck={false} /></label><label>Anahtar parolası (varsa)<input type="password" value={passphrase} onChange={e => setPassphrase(e.target.value)} autoComplete="new-password" /></label></>}
      </fieldset>
      <fieldset disabled={busy || !locationsReady}><legend>Uygulamadaki konum</legend><div className="form-grid"><label>Ülke<select required value={countryId} onChange={e => { setCountryId(e.target.value); setCityId(''); }}><option value="">Ülke seçin</option>{countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Şehir<select required value={cityId} onChange={e => setCityId(e.target.value)}><option value="">Şehir seçin</option>{filteredCities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>{locationsReady && !countries.length && <p>Önce Konumlar sayfasından bir ülke ve şehir ekleyin.</p>}</fieldset>
      <details><summary>WireGuard ayarları</summary><div className="form-grid"><label>UDP portu<input disabled={busy} type="number" min={1} max={65535} required value={wgPort} onChange={e => setWgPort(Number(e.target.value))} /></label><label>MTU<input disabled={busy} type="number" min={1280} max={1420} required value={mtu} onChange={e => setMtu(Number(e.target.value))} /></label><label>VPN ağı<input disabled={busy} required value={ipRange} onChange={e => setIpRange(e.target.value)} /></label></div><p>IPv4 tüneli kurulur. IPv6 varsayılan rotası tünelde tutulur; IPv6 internet çıkışı bu kurulumda desteklenmez.</p></details>
      {fingerprint && <div className="fingerprint-box"><span className="eyebrow">SUNUCU KİMLİĞİ</span><code>{fingerprint}</code><p>Bu izi sağlayıcınızın konsolundan veya güvendiğiniz bir SSH bağlantısından kontrol edin. Sunucudaki komut: <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub -E sha256</code>. SSH farklı bir anahtar türü seçerse o türe ait dosyayı kullanın.</p><label className="check-label"><input type="checkbox" checked={trusted} onChange={e => setTrusted(e.target.checked)} disabled={busy} />Parmak izini doğruladım ve bu sunucuya güveniyorum.</label></div>}
      <p className="form-footnote">SSH bilgileri backend üzerinde şifreli saklanır. Kernel WireGuard kullanılır; sunucuda ek bir web agentı çalıştırılmaz.</p>
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose} disabled={busy}>Vazgeç</button><button className="button primary" disabled={busy || !locationsReady || (!!fingerprint && !trusted)}>{busy ? 'Bağlanıyor…' : fingerprint ? 'Kurulumu başlat' : 'Sunucu kimliğini kontrol et'}</button></div>
    </form>
  </dialog>;
}
