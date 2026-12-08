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
  { id: 'promotion', title: 'Запрос на повышение' },
  { id: 'report', title: 'Отчёт о повышении' },
  { id: 'highrank', title: 'Отчёт High-Rank' },
  { id: 'transfer', title: 'Перевод между отделами' },
  { id: 'transfer-to-lspd', title: 'Перевод в LSPD' },
  { id: 'hiring', title: 'Трудоустройство в LSPD' },
  { id: 'resignation', title: 'Увольнение' },
  { id: 'reinstatement', title: 'Восстановление в LSPD' },
  { id: 'leave', title: 'Отпуск (IC/OOC)' },
  { id: 'premium', title: 'Премия' },
  { id: 'complaint', title: 'Жалоба на сотрудника' },
  { id: 'weapon-request', title: 'Запрос на спец. вооружение' }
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
  const [leaveType, setLeaveType] = useState('ic');
  const [department, setDepartment] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const set = (key) => (e) => setData(prev => ({ ...prev, [key]: e.target.value }));

  const resetForm = () => { setData({}); setDepartment(''); setTargetDepartment(''); setLeaveType('ic'); setResult(null); };

  const pickType = (id) => { setType(id); resetForm(); };

  const submit = async (e) => {
    e.preventDefault();
    if (!type || sending) return;
    setSending(true);
    setResult(null);
    try {
      const response = await fetch('/api/admin/hr-audit-compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data, department, targetDepartment, leaveType })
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

      {type && (
        <form onSubmit={submit} style={panel}>
          <div style={{ ...label, color: '#81c784' }}>{(FORM_TYPES.find(f => f.id === type) || {}).title}</div>

          {(type === 'report' || type === 'leave' || type === 'premium' || type === 'weapon-request') && (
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

          {type === 'leave' && (
            <Field label="Тип отпуска *">
              <select style={input} value={leaveType} onChange={e => setLeaveType(e.target.value)}>
                <option value="ic">IC</option>
                <option value="ooc">OOC</option>
              </select>
            </Field>
          )}

          {/* ---- Общие поля ---- */}
          {type !== 'premium' && type !== 'complaint' && (
            <Field label="Имя Фамилия + Статик *">
              <Text value={d.fullName || ''} onChange={set('fullName')} placeholder="Например: Sanya Suspect 270726" />
            </Field>
          )}

          {(type === 'report' || type === 'highrank' || type === 'promotion') && (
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

          {type === 'promotion' && (
            <Field label="Ссылка на кадровый аудит *">
              <Text value={d.reportLink || ''} onChange={set('reportLink')} placeholder="https://..." />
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

          {type === 'leave' && (
            <>
              <Field label="Причина отпуска *"><textarea style={{ ...input, minHeight: 70 }} value={d.reason || ''} onChange={set('reason')} required /></Field>
              <Field label="Дата начала *"><input type="date" style={input} value={d.startDate || ''} onChange={set('startDate')} required /></Field>
              <Field label="Дата окончания *"><input type="date" style={input} value={d.endDate || ''} onChange={set('endDate')} required /></Field>
            </>
          )}

          {type === 'premium' && (
            <>
              <Field label="Участники *" hint="Формат строки: Имя | Ранг | Static ID | Недели — по одному в строке">
                <textarea style={{ ...input, minHeight: 120 }} value={d.participants || ''} onChange={set('participants')} required placeholder={'Name|3|123456|4\nName2|5|654321|2'} />
              </Field>
            </>
          )}

          {type === 'complaint' && (
            <>
              <Field label="Ваше имя (заявитель) *"><Text value={d.complainantName || ''} onChange={set('complainantName')} /></Field>
              <Field label="На кого жалоба *"><Text value={d.targetName || ''} onChange={set('targetName')} /></Field>
              <Field label="Дата инцидента *"><input type="date" style={input} value={d.incidentDate || ''} onChange={set('incidentDate')} required /></Field>
              <Field label="Описание *"><textarea style={{ ...input, minHeight: 90 }} value={d.description || ''} onChange={set('description')} required /></Field>
              <Field label="Доказательства *"><textarea style={{ ...input, minHeight: 70 }} value={d.evidence || ''} onChange={set('evidence')} required /></Field>
            </>
          )}

          {type === 'weapon-request' && (
            <>
              <Field label="Ваш ранг *">
                <select style={input} value={d.rank || ''} onChange={set('rank')} required>
                  <option value="">-- Выберите ранг --</option>
                  {RANKS_1_15.map(r => <option key={r} value={r}>{r} ранг</option>)}
                </select>
              </Field>
              <Field label="Запрашиваемое вооружение *"><Text value={d.weapon || ''} onChange={set('weapon')} placeholder="Например: Combat Shotgun" /></Field>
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
