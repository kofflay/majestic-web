// pages/audit/compose.js
// Ручное составление заявок проверяющим: выбор типа формы, заполнение полей,
// отправка embed'а в вебхук кадрового аудита (WEBHOOK_AUDIT_URL).
// Не связано с реестром заявок: ничего не пишется в Redis аудита.
import { useState } from 'react';
import Link from 'next/link';
import { verifySessionToken } from '../../lib/discord';
import { hasHrAuditAccess } from '../../lib/hr-audit-access';
import { DEPARTMENTS } from '../../lib/departments';
import { getFormTitle } from '../../lib/hr-audit-discord';
import PageLayout from '../../components/PageLayout';
import AdminSectionHeader from '../../components/AdminSectionHeader';

const panel = {
  background: 'rgba(20,21,23,.88)',
  border: '1px solid rgba(63,111,214,.22)',
  borderRadius: 6,
  padding: 22,
  marginBottom: 16,
  color: '#e5e7eb'
};
const label = { color: '#91aeb5', fontSize: 12.5, letterSpacing: 1.2, fontFamily: "'DM Mono', monospace", marginBottom: 6 };
const input = { width: '100%', background: 'rgba(11,13,16,.7)', border: '1px solid rgba(63,111,214,.25)', borderRadius: 5, padding: '10px 12px', color: '#f3f4f6', fontSize: 14, fontFamily: 'inherit' };
const btn = { background: 'rgba(63,111,214,.15)', border: '1px solid rgba(63,111,214,.5)', color: '#9dc0ff', borderRadius: 5, padding: '10px 18px', cursor: 'pointer', fontWeight: 700, fontFamily: "'DM Mono', monospace", fontSize: 12 };

const DEPT_OPTIONS = DEPARTMENTS.map(d => ({ value: d.id, label: d.name }));

// Типы форм, доступные для ручного составления.
const FORM_TYPES = [
  { id: 'report', title: 'Отчёт о повышении' },
  { id: 'highrank', title: 'Отчёт High-Rank' },
  { id: 'transfer', title: 'Перевод между отделами' },
  { id: 'transfer-to-lspd', title: 'Перевод в LSPD' },
  { id: 'hiring', title: 'Трудоустройство в LSPD' },
  { id: 'resignation', title: 'Увольнение' },
  { id: 'reinstatement', title: 'Восстановление в LSPD' }
];

const RANK_OPTIONS = ['1-2 ранг','2-3 ранг','3-4 ранг','4-5 ранг','5-6 ранг','6-7 ранг','7-8 ранг','8-9 ранг','9-10 ранг','10-11 ранг','11-12 ранг','12-13 ранг'];
const RANKS_1_15 = ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15'];

function Field({ label: l, children, hint }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={label}>{l}</div>
      {children}
      {hint && <div style={{ color: '#64748b', fontSize: 11.5, marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

function Text({ value, onChange, placeholder }) {
  return <input type="text" style={input} value={value} onChange={onChange} placeholder={placeholder} />;
}

export default function AuditComposePage({ user }) {
  const [actionType, setActionType] = useState('');
  const [actionData, setActionData] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const ACTION_TYPES = [
    { id: 'hiring', title: 'Трудоустройство (принять на службу)' },
    { id: 'report', title: 'Повышение' },
    { id: 'highrank', title: 'Повышение (HIGH-RANK)' },
    { id: 'transfer', title: 'Перевод между отделами' },
    { id: 'transfer-to-lspd', title: 'Перевод в LSPD' },
    { id: 'resignation', title: 'Увольнение' },
    { id: 'reinstatement', title: 'Восстановление' }
  ];
  const RANKS_1_15_ACTION = RANKS_1_15;
  const setA = (key) => (e) => setActionData(prev => ({ ...prev, [key]: e.target.value }));

  const submitAction = async (e) => {
    e.preventDefault();
    if (!actionType || sending) return;
    setSending(true);
    setResult(null);
    try {
      const response = await fetch('/api/admin/hr-audit-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: actionType, data: actionData, employeeDiscordId: actionData.employeeDiscordId })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Не удалось отправить');
      setResult({ ok: true, text: 'Кадровое действие отправлено в Discord' });
      setActionData({});
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSending(false);
    }
  };

  const UNUSED = null; // submit removed
    e.preventDefault();
    if (!type || sending) return;
    setSending(true);
    setResult(null);
    try {
      const response = await fetch('/api/admin/hr-audit-compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data, department, targetDepartment })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Не удалось отправить');
      setResult({ ok: true, text: 'Отправлено в канал кадрового аудита' });
      setData({});
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSending(false);
    }
  };

  const d = data;

  return (
    <PageLayout user={user}>
      <AdminSectionHeader title="Ручное кадровое действие — кадровый аудит" description="Ручная отправка отчёта (как при одобрении заявки) в канал кадрового аудита. Не попадает в реестр /audit." backHref="/audit" backLabel="К РЕЕСТРУ" />
      {result && <div role="alert" style={{ ...panel, borderColor: result.ok ? 'rgba(76,175,80,.5)' : 'rgba(220,53,69,.5)', color: result.ok ? '#81c784' : '#ff9aa4' }}>{result.text}</div>}

      <div style={panel}>
        <div style={{ ...label, color: '#f0c05a' }}>РУЧНОЕ КАДРОВОЕ ДЕЙСТВИЕ</div>
        <div style={{ color: '#8a9bb5', fontSize: 12, marginBottom: 14 }}>
          Отправляет тот же отчёт, что и при одобрении заявки (Отчет о трудоустройстве/повышении/переводе и т.д.), без реестра.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 8, marginBottom: 16 }}>
          {ACTION_TYPES.map(f => (
            <button key={f.id} type="button" onClick={() => { setActionType(f.id); setActionData({}); }}
              style={{ ...btn, borderColor: actionType === f.id ? 'rgba(240,192,90,.7)' : 'rgba(63,111,214,.3)', color: actionType === f.id ? '#f0c05a' : '#9dc0ff', textAlign: 'left' }}>
              {f.title}
            </button>
          ))}
        </div>

        {actionType && (
          <form onSubmit={submitAction}>
            <Field label="Discord ID сотрудника *"><Text value={actionData.employeeDiscordId || ''} onChange={setA('employeeDiscordId')} placeholder="17–20 цифр" /></Field>
            <Field label="Имя Фамилия сотрудника *"><Text value={actionData.fullName || ''} onChange={setA('fullName')} placeholder="Имя Фамилия" /></Field>
            {(actionType === 'report') && (
              <>
                <Field label="Повышен с ранга *">
                  <select style={input} value={actionData.currentRank || ''} onChange={setA('currentRank')} required><option value="">-- Ранг --</option>{RANKS_1_15_ACTION.map(r => <option key={r} value={r}>{r}</option>)}</select>
                </Field>
                <Field label="Повышен до ранга *">
                  <select style={input} value={actionData.targetRank || ''} onChange={setA('targetRank')} required><option value="">-- Ранг --</option>{RANKS_1_15_ACTION.map(r => <option key={r} value={r}>{r}</option>)}</select>
                </Field>
              </>
            )}
            {actionType === 'highrank' && (
              <Field label="Диапазон рангов *">
                <select style={input} value={actionData.rankRange || ''} onChange={setA('rankRange')} required><option value="">-- Диапазон --</option>{RANK_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}</select>
              </Field>
            )}
            {actionType === 'hiring' && (
              <>
                <Field label="Возраст *"><input type="number" style={input} value={actionData.age || ''} onChange={setA('age')} required /></Field>
                <Field label="Опыт *"><textarea style={{ ...input, minHeight: 60 }} value={actionData.experience || ''} onChange={setA('experience')} required /></Field>
                <Field label="Знание законов (1-10) *"><input type="number" min="1" max="10" style={input} value={actionData.lawKnowledge || ''} onChange={setA('lawKnowledge')} required /></Field>
              </>
            )}
            {(actionType === 'transfer' || actionType === 'transfer-to-lspd') && (
              <>
                <Field label="Ранг *">
                  <select style={input} value={actionData.rank || ''} onChange={setA('rank')} required><option value="">-- Ранг --</option>{RANKS_1_15_ACTION.map(r => <option key={r} value={r}>{r}</option>)}</select>
                </Field>
                {actionType === 'transfer' && (
                  <>
                    <Field label="Текущий отдел *">
                      <select style={input} value={actionData.currentDepartment || ''} onChange={setA('currentDepartment')} required><option value="">-- Отдел --</option>{DEPT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                    </Field>
                    <Field label="Новый отдел *">
                      <select style={input} value={actionData.targetDepartment || ''} onChange={setA('targetDepartment')} required><option value="">-- Отдел --</option>{DEPT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                    </Field>
                  </>
                )}
                <Field label="Причина перевода *"><textarea style={{ ...input, minHeight: 60 }} value={actionData.reason || ''} onChange={setA('reason')} required /></Field>
              </>
            )}
            {(actionType === 'resignation' || actionType === 'reinstatement') && (
              <Field label={actionType === 'resignation' ? 'Уволен с ранга *' : 'Восстановлен на ранг *'}>
                <select style={input} value={actionData.rankAtDismissal || ''} onChange={setA('rankAtDismissal')} required><option value="">-- Ранг --</option>{RANKS_1_15_ACTION.map(r => <option key={r} value={r}>{r}</option>)}</select>
              </Field>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
              <button type="submit" disabled={sending} style={{ ...btn, borderColor: 'rgba(240,192,90,.6)', color: '#f0c05a', opacity: sending ? 0.5 : 1 }}>
                {sending ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ ДЕЙСТВИЕ'}
              </button>
              <button type="button" onClick={() => { setActionType(''); setActionData({}); }} style={btn}>ОЧИСТИТЬ</button>
            </div>
          </form>
        )}
      </div>

          </PageLayout>
  );
}

export async function getServerSideProps(context) {
  const user = await verifySessionToken(context.req.cookies?.token);
  if (!user || !hasHrAuditAccess(user)) return { notFound: true };
  return { props: { user: { id: user.id, username: user.username, avatar: user.avatar || null } } };
}
