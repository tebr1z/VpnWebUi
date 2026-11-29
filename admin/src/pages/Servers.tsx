import { useCallback, useEffect, useState } from 'react';
import { apiService, provisioningApi } from '../services/api';
import type { ProvisionJob } from '../services/api';
import type { Server } from '../types/api';
import { ServerModal } from '../components/ServerModal';
import { ProvisionServerModal } from '../components/ProvisionServerModal';

const stages: Record<string, string> = { queued: 'Sırada', connecting: 'SSH bağlantısı', packages: 'Paketler kuruluyor', keys: 'Anahtarlar oluşturuluyor', network: 'Ağ ve yönlendirme', service: 'Servis başlatılıyor', verify: 'Kontroller yapılıyor', ready: 'Uygulamaya eklendi' };
const text = (value: Server['country'] | Server['city']) => typeof value === 'string' ? value : value.name;
function message(error: unknown) {
  const e = error as { response?: { data?: { message?: string } }; message?: string };
  return e.response?.data?.message || e.message || 'İşlem tamamlanamadı.';
}
export function Servers() {
  const [servers, setServers] = useState<Server[]>([]);
  const [jobs, setJobs] = useState<ProvisionJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [provision, setProvision] = useState(false);
  const [edit, setEdit] = useState<Server | null>(null);
  const [manual, setManual] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [pending, setPending] = useState('');
  const fetchServers = useCallback(async () => {
    try {
      const [response, history] = await Promise.all([apiService.getServers(), provisioningApi.jobs()]);
      setServers(response.servers); setJobs(history.jobs); setError('');
    } catch (error) { setError(message(error)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    fetchServers();
    const timer = setInterval(() => { if (!document.hidden) fetchServers(); }, 5000);
    return () => clearInterval(timer);
  }, [fetchServers]);
  async function action(id: string, work: () => Promise<unknown>) {
    setPending(id);
    try { await work(); await fetchServers(); } catch (error) { setError(message(error)); }
    finally { setPending(''); }
  }
  const visible = servers.filter(s => `${text(s.country)} ${text(s.city)} ${s.ip}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'all' || (filter === 'active' ? s.active && s.status === 'active' : !s.active || s.status !== 'active')));
  const active = servers.filter(s => s.active && s.status === 'active').length;
  const importantJobs = jobs.filter(j => j.state !== 'ready').filter(j => servers.some(s => s.id === j.server));
  return <div className="server-page">
    <header className="page-heading"><div><span className="eyebrow">VPN ALTYAPISI</span><h1>Sunucular</h1><p>Kurulumdan bağlantıya, tüm ağınız tek bir yerde.</p></div><button className="button primary" onClick={() => setProvision(true)}>+ SSH ile sunucu kur</button></header>
    <div className="summary-grid"><div><span>Toplam sunucu</span><strong>{servers.length}</strong><small>Kayıtlı konumlar</small></div><div><span>Bağlantıya hazır</span><strong className="text-emerald-600">{active}</strong><small>Uygulamada listelenen</small></div><div><span>Aktif peer</span><strong>{servers.reduce((n, s) => n + (s.activePeers || 0), 0)}</strong><small>Son sunucu ölçümü</small></div><div><span>Kurulum</span><strong>{jobs.filter(j => j.state === 'installing' || j.state === 'queued').length}</strong><small>Arka planda yürütülüyor</small></div></div>
    {error && <div role="alert" className="notice error">{error}<button onClick={fetchServers}>Tekrar dene</button></div>}
    {importantJobs.length > 0 && <section className="job-list" aria-label="Kurulum durumu">{importantJobs.map(job => {
      const server = servers.find(s => s.id === job.server);
      return <article key={job._id} className={`job-card ${job.state === 'failed' ? 'failed' : ''}`}><div className="job-symbol">{job.state === 'failed' ? '!' : <span className="small-spinner" />}</div><div><strong>{server?.ip} · {server ? text(server.city) : ''}</strong><p>{job.state === 'failed' ? `Kurulum başarısız: ${job.error}` : stages[job.stage] || job.stage}</p><div className="job-steps">{['packages', 'network', 'service', 'verify'].map(step => <span key={step} className={job.events.some(e => e.stage === step) ? 'done' : ''}>{stages[step]}</span>)}</div></div>{job.state === 'failed' && <button className="button secondary" disabled={!!pending} onClick={() => action(job._id, () => provisioningApi.retry(job._id))}>{pending === job._id ? 'Başlatılıyor…' : 'Tekrar dene'}</button>}</article>;
    })}</section>}
    <section className="server-list"><div className="list-toolbar"><div className="filter-tabs" aria-label="Sunucu filtresi">{[['all', 'Tümü'], ['active', 'Hazır'], ['other', 'Diğer']].map(([id, label]) => <button key={id} className={filter === id ? 'selected' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div><input className="search-input" aria-label="Sunucu ara" placeholder="Konum veya IP ara…" value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <div className="empty-state" role="status">Sunucular yükleniyor…</div> : visible.length === 0 ? <div className="empty-state"><div className="empty-icon">◇</div><h2>{servers.length ? 'Eşleşen sunucu yok' : 'İlk sunucunuzu kurun'}</h2><p>{servers.length ? 'Aramanızı veya filtreyi değiştirin.' : 'SSH bilgilerini girin, WireGuard kurulumunu buradan takip edin.'}</p>{!servers.length && <button className="button primary" onClick={() => setProvision(true)}>Sunucu kur</button>}</div> : <div className="server-cards">{visible.map(server => {
        const healthy = server.active && server.status === 'active';
        const age = server.lastHeartbeat ? Date.now() - new Date(server.lastHeartbeat).getTime() : Infinity;
        const fresh = age < 120000;
        return <article key={server.id} className="server-card"><div className="server-card-top"><div className="server-location-icon">◇</div><div className="server-identity"><h2>{text(server.city)}</h2><p>{text(server.country)}</p></div><span className={`status-pill ${healthy ? 'healthy' : ''}`}>{healthy ? 'Hazır' : ({ pending: 'Kuruluyor', offline: 'Çevrimdışı', inactive: 'Devre dışı', maintenance: 'Bakım' }[server.status] || server.status)}</span></div><div className="endpoint-row"><code>{server.ip}:{server.port || 51820}</code><span>{server.protocol}</span></div><div className="server-measures"><div><span>Sistem yükü</span><strong>{fresh ? `${Math.round(server.load)}%` : '—'}</strong><div className="load-track"><i style={{ width: `${fresh ? server.load : 0}%` }} /></div></div><div><span>RAM / toplam</span><strong>{fresh && server.metrics?.memoryTotalMb ? `${server.metrics.memoryUsedMb} / ${server.metrics.memoryTotalMb} MB` : '—'}</strong></div><div><span>Aktif peer</span><strong>{fresh ? server.activePeers || 0 : '—'}</strong></div></div><div className="server-card-footer"><span>{server.management === 'ssh' ? 'SSH · Kernel WireGuard' : 'Agent'}<small>{server.lastHeartbeat ? `Kontrol: ${new Date(server.lastHeartbeat).toLocaleTimeString()}` : 'Henüz ölçüm yok'}{!fresh && server.lastHeartbeat ? ' · Güncel değil' : ''}</small></span><div className="card-actions"><button aria-label={`${server.ip} düzenle`} onClick={() => setEdit(server)}>Düzenle</button><button disabled={!!pending || server.status === 'pending'} onClick={() => {
          if (confirm(`${server.ip} panelden silinsin mi? Uzak sunucudaki WireGuard kaldırılmaz.`)) action(server.id, () => apiService.deleteServer(server.id));
        }}>Sil</button></div></div>{server.metrics?.error && <p className="server-warning">{server.metrics.error}</p>}</article>;
      })}</div>}
    </section><footer className="server-footnote"><span>Ölçümler yaklaşık her 60 saniyede sunucudan alınır. Sistem yükü, çekirdek sayısına göre normalize edilir.</span><button onClick={() => setManual(true)}>Mevcut sunucuyu elle ekle</button></footer>
    {provision && <ProvisionServerModal onClose={() => setProvision(false)} onStarted={() => { setProvision(false); fetchServers(); }} />}
    <ServerModal isOpen={manual || !!edit} server={edit} onClose={() => { setManual(false); setEdit(null); }} onSave={async data => { await (edit ? apiService.updateServer(edit.id, data) : apiService.createServer(data)); await fetchServers(); }} />
  </div>;
}
