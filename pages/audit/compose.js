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
  const [type, setType] = useState('');
  const [data, setData] = useState({});
  const [department, setDepartment] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('');
  const [actionType, setActionType] = useState('');
  const [actionData, setActionData] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const set = (key) => (e) => setData(prev => ({ ...prev, [key]: e.target.value }));

  const resetForm = () => { setData({}); setDepartment(''); setTargetDepartment(''); setResult(null); };

  const pickType = (id) => { setType(id); resetForm(); };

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
        body: JSON.stringify({ type: actionType, data: actionData, employeeDiscordId: actionData.employeeDiscordId, reviewerDiscordId: actionData.reviewerDiscordId, sourceLink: actionData.sourceLink })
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

  const submit = async (e) => {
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
      <AdminSectionHeader title="Ручная заявка — кадровый аудит" description="Заполнение формы вручную и отправка в канал кадрового аудита. Заявка не попадает в реестр /audit." backHref="/audit" backLabel="К РЕЕСТРУ" />
      {result && <div role="alert" style={{ ...panel, borderColor: result.ok ? 'rgba(76,175,80,.5)' : 'rgba(220,53,69,.5)', color: result.ok ? '#81c784' : '#ff9aa4' }}>{result.text}</div>}

      <div style={panel}>
        <div style={label}>ТИП ФОРМЫ</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 8 }}>
          {FORM_TYPES.map(f => (
            <button key={f.id} type="button" onClick={() => pickType(f.id)}
              style={{ ...btn, borderColor: type === f.id ? 'rgba(76,175,80,.7)' : 'rgba(63,111,214,.3)', color: type === f.id ? '#81c784' : '#9dc0ff', textAlign: 'left' }}>
              {f.title}
            </button>
          ))}
        </div>
      </div>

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
            <Field label="Discord ID оформляющего" hint="Пусто = вы"><Text value={actionData.reviewerDiscordId || ''} onChange={setA('reviewerDiscordId')} placeholder="17–20 цифр" /></Field>
            <Field label="Имя Фамилия оформляющего" hint="Пусто = ваш username"><Text value={actionData.reviewerName || ''} onChange={setA('reviewerName')} /></Field>
            <Field label="Основание (ссылка на заявку/доказательство)"><Text value={actionData.sourceLink || ''} onChange={setA('sourceLink')} placeholder="https://..." /></Field>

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

            {type && (
        <form onSubmit={submit} style={panel}>
          <div style={{ ...label, color: '#81c784' }}>{(FORM_TYPES.find(f => f.id === type) || {}).title}</div>

          {type === 'report' && (
            <Field label="Отдел *">
              <select style={input} value={department} onChange={e => setDepartment(e.target.value)} required>
                <option value="">-- Выберите отдел --</option>
                {DEPT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
          )}

          {type === 'transfer' && (
            <>
              <Field label="Текущий отдел *">
                <select style={input} value={department} onChange={e => setDepartment(e.target.value)} required>
                  <option value="">-- Выберите отдел --</option>
                  {DEPT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
              <Field label="Желаемый отдел *" hint="Для DB и SWAT появятся дополнительные поля">
                <select style={input} value={targetDepartment} onChange={e => setTargetDepartment(e.target.value)} required>
                  <option value="">-- Выберите отдел --</option>
                  {DEPT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
            </>
          )}

          {/* ---- Общие поля ---- */}
          <Field label="Имя Фамилия + Статик *">
              <Text value={d.fullName || ''} onChange={set('fullName')} placeholder="Например: Sanya Suspect 270726" />
          </Field>

          {(type === 'report' || type === 'highrank') && (
            <Field label={type === 'report' ? 'Текущий ранг *' : 'Диапазон рангов *'}>
              {type === 'report'
                ? <select style={input} value={d.currentRank || ''} onChange={set('currentRank')} required><option value="">-- Выберите ранг --</option>{RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}</select>
                : <select style={input} value={d.rankRange || ''} onChange={set('rankRange')} required><option value="">-- Выберите диапазон --</option>{RANK_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}</select>}
            </Field>
          )}

          {type === 'report' && (
            <>
              <Field label="Целевой ранг *">
                <select style={input} value={d.targetRank || ''} onChange={set('targetRank')} required>
                  <option value="">-- Выберите ранг --</option>
                  {RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}
                </select>
              </Field>
              {d.targetRank === '10' && (
                <Field label="Назначение инструктором">
                  <select style={input} value={d.isInstructor || ''} onChange={set('isInstructor')}>
                    <option value="">-- Не указано --</option>
                    <option value="yes">Да</option>
                    <option value="no">Нет</option>
                  </select>
                </Field>
              )}
              <Field label="Ссылки на проделанную работу *">
                <Text value={d.workLinks || ''} onChange={set('workLinks')} placeholder="https://..." />
              </Field>
            </>
          )}

          {type === 'highrank' && (
            <Field label="Ссылка на проделанную работу *">
              <Text value={d.workLink || ''} onChange={set('workLink')} placeholder="https://..." />
            </Field>
          )}

          {type === 'transfer' && (
            <>
              <Field label="Ваш ранг *">
                <select style={input} value={d.rank || ''} onChange={set('rank')} required>
                  <option value="">-- Выберите ранг --</option>
                  {RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}
                </select>
              </Field>
              <Field label="Причина перевода *">
                <textarea style={{ ...input, minHeight: 80 }} value={d.reason || ''} onChange={set('reason')} required />
              </Field>
              {targetDepartment === 'db' && (
                <>
                  <Field label="Чем занимается DB? *"><Text value={d.dbWhatIs || ''} onChange={set('dbWhatIs')} /></Field>
                  <Field label="Опыт работы в DB? *"><Text value={d.dbExperience || ''} onChange={set('dbExperience')} /></Field>
                  <Field label="Примеры работ *"><Text value={d.dbExamples || ''} onChange={set('dbExamples')} /></Field>
                  <Field label="Серверы с DB *"><Text value={d.dbServers || ''} onChange={set('dbServers')} /></Field>
                  <Field label="Знания по работе DB (1-10) *"><input type="number" min="1" max="10" style={input} value={d.dbKnowledge || ''} onChange={set('dbKnowledge')} required /></Field>
                  <Field label="Знания по законке (1-10) *"><input type="number" min="1" max="10" style={input} value={d.dbLawKnowledge || ''} onChange={set('dbLawKnowledge')} required /></Field>
                </>
              )}
              {targetDepartment === 'swat' && (
                <>
                  <Field label="Уровень тулева и знания механик игры (0-10) *"><input type="number" min="0" max="10" style={input} value={d.swatShooting || ''} onChange={set('swatShooting')} required /></Field>
                  <Field label="Откат с ГГ *"><Text value={d.swatRollback || ''} onChange={set('swatRollback')} /></Field>
                </>
              )}
            </>
          )}

          {type === 'resignation' && (
            <>
              <Field label="Ранг при увольнении *">
                <select style={input} value={d.rankAtDismissal || ''} onChange={set('rankAtDismissal')} required>
                  <option value="">-- Выберите ранг --</option>
                  {RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}
                </select>
              </Field>
              <Field label="Скриншот планшета *"><Text value={d.screenshot || ''} onChange={set('screenshot')} placeholder="https://..." /></Field>
            </>
          )}

          {type === 'reinstatement' && (
            <>
              <Field label="Ранг на момент увольнения *">
                <select style={input} value={d.rankAtDismissal || ''} onChange={set('rankAtDismissal')} required>
                  <option value="">-- Выберите ранг --</option>
                  {RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}
                </select>
              </Field>
              <Field label="Доказательство ранга *"><Text value={d.rankProof || ''} onChange={set('rankProof')} placeholder="https://..." /></Field>
              <Field label="Уволен после Ban/Warn *">
                <select style={input} value={d.wasWarned || ''} onChange={set('wasWarned')} required>
                  <option value="">-- Выберите --</option>
                  <option value="yes">Да</option>
                  <option value="no">Нет</option>
                </select>
              </Field>
              {d.wasWarned === 'yes' && (
                <Field label="Скрин одобрения State Fractions"><Text value={d.stateFractionsProof || ''} onChange={set('stateFractionsProof')} placeholder="https://..." /></Field>
              )}
            </>
          )}

          {type === 'transfer-to-lspd' && (
            <>
              <Field label="Одобрение перевода от начальства *"><Text value={d.approvalProof || ''} onChange={set('approvalProof')} placeholder="https://..." /></Field>
              <Field label="Доказательство ранга *"><Text value={d.rankProof || ''} onChange={set('rankProof')} placeholder="https://..." /></Field>
            </>
          )}

          {type === 'hiring' && (
            <>
              <Field label="Возраст (RP) *"><input type="number" style={input} value={d.age || ''} onChange={set('age')} required /></Field>
              <Field label="Опыт работы в гос. структурах *"><textarea style={{ ...input, minHeight: 70 }} value={d.experience || ''} onChange={set('experience')} required /></Field>
              <Field label="Знание законов RP (1-10) *"><input type="number" min="1" max="10" style={input} value={d.lawKnowledge || ''} onChange={set('lawKnowledge')} required /></Field>
              <Field label="Скриншот паспорта *"><Text value={d.passport || ''} onChange={set('passport')} placeholder="https://..." /></Field>
              <Field label="Скриншот военного билета *"><Text value={d.militaryId || ''} onChange={set('militaryId')} placeholder="https://..." /></Field>
              <Field label="Скриншот мед. справок *"><Text value={d.medical || ''} onChange={set('medical')} placeholder="https://..." /></Field>
            </>
          )}

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
            <button type="submit" disabled={sending} style={{ ...btn, borderColor: 'rgba(76,175,80,.6)', color: '#81c784', opacity: sending ? 0.5 : 1 }}>
              {sending ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ В КАНАЛ АУДИТА'}
            </button>
            <button type="button" onClick={resetForm} style={btn}>ОЧИСТИТЬ</button>
          </div>
        </form>
      )}
    </PageLayout>
  );
}

export async function getServerSideProps(context) {
  const user = await verifySessionToken(context.req.cookies?.token);
  if (!user || !hasHrAuditAccess(user)) return { notFound: true };
  return { props: { user: { id: user.id, username: user.username, avatar: user.avatar || null } } };
}
