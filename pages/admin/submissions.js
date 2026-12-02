import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import PageLayout from '../../components/PageLayout';
import AdminPageGuard from '../../components/AdminPageGuard';
import AdminSectionHeader from '../../components/AdminSectionHeader';
import { adminPanelStyle, adminPrimaryButtonStyle, adminDangerButtonStyle } from '../../components/adminStyles';

const FORM_TYPES = [
  ['report', 'Отчёт о повышении'],
  ['transfer', 'Перевод в отдел'],
  ['highrank', 'Отчёт на повышение (старший состав)'],
  ['resignation', 'Заявление на увольнение'],
  ['reinstatement', 'Восстановление'],
  ['transfer-to-lspd', 'Перевод в FIB'],
  ['hiring', 'Трудоустройство'],
  ['weapon-request', 'Запрос специального снаряжения'],
  ['premium', 'Запрос премии'],
  ['complaint', 'Жалоба на сотрудника'],
  ['leave', 'Заявление на отпуск'],
  ['promotion', 'Запрос на повышение'],
  ['recovery', 'Отработка взыскания'],
  ['appeal', 'Обжалование наказания'],
];

export default function SubmissionGatePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [enabled, setEnabled] = useState(true);
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');

  const loadStatus = async () => {
    try {
      const response = await fetch('/api/admin/submission-gate');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить состояние');
      setEnabled(Boolean(data.enabled));
      setForms(data.forms || {});
    } catch (error) {
      window.toast?.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(d => {
      if (!d.user) { router.push('/'); return; }
      if (String(d.user.id) !== '200102286473691139') { router.replace('/admin'); return; }
      setUser(d.user);
    }).catch(() => router.replace('/'));
    loadStatus();
  }, []);

  const updateGate = async (payload, key) => {
    setSaving(key);
    try {
      const response = await fetch('/api/admin/submission-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось изменить состояние');
      setEnabled(Boolean(data.enabled));
      setForms(data.forms || {});
      window.toast?.success(key === 'global'
        ? (data.enabled ? 'Приём всех заявок включён' : 'Приём всех заявок выключен')
        : (payload.enabled ? 'Приём этой формы включён' : 'Приём этой формы выключен'));
    } catch (error) {
      window.toast?.error(error.message);
    } finally {
      setSaving('');
    }
  };

  if (!user) return null;

  return (
    <AdminPageGuard>
      <PageLayout user={user}>
        <AdminSectionHeader
          title="Управление приёмом заявок"
          description="Общий выключатель блокирует все формы. Индивидуальные переключатели управляют каждым видом отдельно. Уже созданные заявки и их обработка не затрагиваются."
        />

        <section style={{ ...adminPanelStyle, padding: '24px', marginBottom: '22px' }}>
          <div style={{ fontSize: '12px', color: '#9ca3af', letterSpacing: '1px', marginBottom: '10px' }}>ОБЩИЙ ПРИЁМ</div>
          <h2 style={{ margin: '0 0 10px', fontSize: '22px', color: loading ? '#9ca3af' : enabled ? '#4ade80' : '#ff6b6b' }}>
            {loading ? 'Загрузка…' : enabled ? 'Все формы доступны по индивидуальным настройкам' : 'ВЕСЬ ПРИЁМ ЗАЯВОК ОСТАНОВЛЕН'}
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '14px', lineHeight: 1.6, margin: '0 0 18px' }}>
            {enabled
              ? 'Глобальная блокировка выключена. Каждая форма дополнительно проверяется своим переключателем.'
              : 'Ни одна форма не примет новую заявку, даже если её индивидуальный переключатель включён.'}
          </p>
          <button
            type="button"
            disabled={loading || Boolean(saving)}
            onClick={() => updateGate({ scope: 'global', enabled: !enabled }, 'global')}
            style={enabled ? adminDangerButtonStyle : adminPrimaryButtonStyle}
          >
            {saving === 'global' ? 'СОХРАНЕНИЕ…' : enabled ? 'ОТКЛЮЧИТЬ ВСЕ ЗАЯВКИ' : 'ВКЛЮЧИТЬ ОБЩИЙ ПРИЁМ'}
          </button>
        </section>

        <section style={{ ...adminPanelStyle, overflow: 'hidden' }}>
          <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(148,163,184,.14)' }}>
            <h2 style={{ margin: 0, fontSize: '17px' }}>Отдельные виды заявок</h2>
            <p style={{ margin: '7px 0 0', color: '#9ca3af', fontSize: '13px' }}>
              Настройки сохраняются независимо от общего выключателя. Можно заранее закрыть отдельные формы, а остальные оставить доступными.
            </p>
          </div>
          {FORM_TYPES.map(([type, title], index) => {
            const formEnabled = forms[type] !== false;
            const effectiveEnabled = enabled && formEnabled;
            return (
              <div key={type} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: '16px', flexWrap: 'wrap', padding: '15px 22px',
                borderBottom: index !== FORM_TYPES.length - 1 ? '1px solid rgba(148,163,184,.09)' : 'none',
                opacity: enabled ? 1 : .72,
              }}>
                <div>
                  <div style={{ color: '#f3f4f6', fontSize: '14px', fontWeight: 600 }}>{title}</div>
                  <div style={{ color: effectiveEnabled ? '#4ade80' : '#ff7b88', fontSize: '11px', marginTop: '5px', letterSpacing: '.4px' }}>
                    {effectiveEnabled ? 'ПРИЁМ ОТКРЫТ' : !enabled ? 'ЗАКРЫТО ОБЩИМ ВЫКЛЮЧАТЕЛЕМ' : 'ОТКЛЮЧЕНО ОТДЕЛЬНО'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading || Boolean(saving)}
                  onClick={() => updateGate({ type, enabled: !formEnabled }, type)}
                  style={formEnabled
                    ? { ...adminDangerButtonStyle, minWidth: '142px' }
                    : { ...adminPrimaryButtonStyle, minWidth: '142px' }}
                >
                  {saving === type ? 'СОХРАНЕНИЕ…' : formEnabled ? 'ОТКЛЮЧИТЬ' : 'ВКЛЮЧИТЬ'}
                </button>
              </div>
            );
          })}
        </section>

        <p style={{ color: '#9ca3af', fontSize: '12px', lineHeight: 1.6, marginTop: '16px' }}>
          Супер-администратор с ID 200102286473691139 сохраняет аварийный доступ для проверки форм. Все остальные пользователи подчиняются обоим уровням блокировки.
        </p>
      </PageLayout>
    </AdminPageGuard>
  );
}
