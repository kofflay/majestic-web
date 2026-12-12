import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import FormShell from '../../components/FormShell';
import FormLoading from '../../components/FormLoading';

export default function TransferToFIBForm() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState({ fullName: '' });
  const [formData, setFormData] = useState({ fullName: '', approvalProof: '', rankProof: '' });

  useEffect(() => {
    fetch('/api/me').then(res => res.json()).then(data => {
      if (!data.user) { router.push('/'); return; }
      setUser(data.user);
    }).catch(() => router.replace('/'));
    fetch('/api/profile').then(res => res.json()).then(data => {
      const nextProfile = data?.profile || { fullName: '' };
      setProfile(nextProfile);
      if (nextProfile.fullName) setFormData(prev => ({ ...prev, fullName: prev.fullName || nextProfile.fullName }));
    }).catch(() => {
      setProfile({ fullName: '' });
      window.toast?.error('Не удалось загрузить профиль. Заполните имя вручную.');
    }).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.approvalProof.trim() || !formData.rankProof.trim()) {
      window.toast.error('Заполните все обязательные поля!'); return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'transfer-to-lspd', ...formData })
      });
      if (res.ok) { window.toast.success('Заявка на перевод отправлена!'); router.push('/dashboard'); }
      else { const error = await res.json(); throw new Error(error.error || 'Ошибка отправки'); }
    } catch (error) { window.toast.error(error.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <FormLoading />;
  if (!user) return null;

  const s = { width:'100%', padding:'12px 15px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.15)', borderRadius:'8px', color:'white', fontSize:'15px', boxSizing:'border-box' };
  const lbl = { display:'block', marginBottom:'8px', color:'#8b8ba7', fontSize:'13px', fontWeight:500 };

  return (
    <FormShell user={user} title="Перевод в LSPD" icon="🏛️" accent="#00BCD4">
        <div style={{ marginBottom:'20px', padding:'12px 16px', background:'rgba(255,193,7,.12)', border:'1px solid rgba(255,193,7,.4)', borderRadius:'8px', fontSize:'14px', lineHeight:1.5 }}>
          Это ролевая (RP) форма: указывайте только игровые данные вашего персонажа. Не отправляйте здесь реальные персональные данные — паспорт, военный билет, медицинские документы и реальные ссылки загружать не нужно.
        </div>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom:'20px' }}>
          <label style={lbl}>Имя Фамилия + Статик *</label>
          <input type="text" required value={formData.fullName} onChange={e => setFormData({...formData, fullName:e.target.value})} placeholder="Sanya Suspect 270726" style={s} />
          {profile.fullName && <p className="form-field-hint">Загружено из профиля — поле можно изменить.</p>}
        </div>
        <div style={{ marginBottom:'20px' }}>
          <label style={lbl}>Одобрение перевода от начальства *</label>
          <textarea required value={formData.approvalProof} onChange={e => setFormData({...formData, approvalProof:e.target.value})} placeholder="Ссылка на скриншот одобрения..." rows="3" style={{...s, resize:'vertical', minHeight:'80px'}} />
        </div>
        <div style={{ marginBottom:'20px' }}>
          <label style={lbl}>Доказательство ранга *</label>
          <textarea required value={formData.rankProof} onChange={e => setFormData({...formData, rankProof:e.target.value})} placeholder="Ссылка на скриншот планшета..." rows="3" style={{...s, resize:'vertical', minHeight:'80px'}} />
        </div>
        <div style={{ marginBottom:'20px' }}>
          <label style={lbl}>Discord ID</label>
          <input type="text" value={`${user.username} (${user.id})`} disabled style={{...s, opacity:0.5}} />
        </div>
        <button type="submit" disabled={submitting} style={{ width:'100%', padding:'14px', background:'linear-gradient(135deg, #00BCD4, #4DD0E1)', color:'white', border:'none', borderRadius:'10px', fontSize:'15px', fontWeight:600, cursor:submitting?'not-allowed':'pointer', opacity:submitting?0.5:1, marginTop:'10px', boxShadow:'0 4px 12px rgba(0,188,212,0.25)' }}>
          {submitting ? '⏳ Отправка...' : '📤 Отправить заявку'}
        </button>
      </form>
    </FormShell>
  );
}
