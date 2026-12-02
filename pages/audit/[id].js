// pages/audit/[id].js
// Отдельная страница одной кадровой заявки.
// Доступ — только сотрудникам с правом кадрового аудита.
// Все решения и служебные действия работают через существующий /api/admin/hr-audit.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import PageLayout from '../../components/PageLayout';
import AdminSectionHeader from '../../components/AdminSectionHeader';
import {
  FIELD_LABELS,
  HISTORY_LABELS,
  auditStatusMeta,
  displayFieldValue,
  formatAuditDate,
  getActionSummary,
  getAuditItemTitle,
  getVisibleAuditFields,
  isValidAuditItemId
} from '../../lib/hr-audit-shared';
import { getDepartment } from '../../lib/departments';

const panel = {
  background: 'rgba(20,21,23,.88)',
  border: '1px solid rgba(63,111,214,.22)',
  borderRadius: 6,
  padding: 22,
  marginBottom: 16,
  color: '#e5e7eb'
};
const label = { color: '#c3bda8', fontSize: 12.5, letterSpacing: 1.1, fontFamily: "'DM Mono', monospace", marginBottom: 7, lineHeight: 1.4 };
const value = { color: '#f3f6fb', fontSize: 16, lineHeight: 1.65, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };

const button = (color) => ({
  border: `1px solid ${color}`,
  borderRadius: 5,
  background: 'transparent',
  color,
  padding: '11px 18px',
  cursor: 'pointer',
  font: "700 12.5px 'DM Mono', monospace",
  letterSpacing: '.06em',
  transition: 'background .18s ease, border-color .18s ease'
});

const fieldGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
  gap: 18
};

function FieldBlock({ title, children, hint }) {
  return (
    <div>
      <div style={label}>{title}</div>
      <div style={value}>{children}</div>
      {hint && <div style={{ ...value, color: '#8b98aa', fontSize: 12, marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

function renderFieldContent(key, fieldValue) {
  if (!fieldValue) return displayFieldValue(key, fieldValue, getDepartment);
  const parts = String(fieldValue).split(/(https?:\/\/[^\s,]+)/gi);
  return parts.map((part, index) => (/^https?:\/\//i.test(part)
    ? <a key={index} href={part} target="_blank" rel="noopener noreferrer" style={{ color: '#81c784', textDecoration: 'underline', overflowWrap: 'anywhere' }}>{part}</a>
    : part));
}

export default function HrAuditItemPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reason, setReason] = useState('');

  const id = router.isReady ? String(router.query.id ?? '') : '';

  const load = useCallback(async () => {
    if (!router.isReady) return;
    if (!isValidAuditItemId(id)) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/hr-audit-item?id=${encodeURIComponent(id)}`, { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (response.status === 404) {
        setNotFound(true);
        setItem(null);
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить заявку');
      setItem(data.item || null);
      setNotFound(!data.item);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [router.isReady, id]);

  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(d => setUser(d.user || null)).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Поддержка старых ссылок /audit?id=63 — открываем отдельную страницу.
  useEffect(() => {
    if (!router.isReady) return;
    const legacyId = router.query?.id;
    if (!legacyId) return;
    if (!isValidAuditItemId(String(legacyId))) return;
    router.replace({ pathname: '/audit/[id]', query: { id: String(legacyId) } }, undefined, { shallow: true });
  }, [router.isReady, router.query?.id]);

  const decide = async (decision) => {
    if (!item) return;
    if (decision === 'rejected' && !reason.trim()) {
      setError('Для отказа обязательно укажите причину.');
      return;
    }
    const confirmed = window.confirm(decision === 'accepted'
      ? `Одобрить заявку №${item.number}?`
      : `Отклонить заявку №${item.number}?`);
    if (!confirmed) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/hr-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, decision, reason })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить решение');
      setItem(data.item || item);
      if (data.warning) setNotice(data.warning);
      else if (data.notificationPending) setNotice('Решение сохранено, но Discord не подтвердил уведомление. Понадобится повторная отправка.');
      else setNotice('Решение сохранено.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (action, successMessage) => {
    if (!item) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/hr-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, action })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось выполнить действие');
      setItem(data.item || item);
      setNotice(data.warning || successMessage);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const statusMeta = item ? auditStatusMeta(item) : null;
  const summary = item ? getActionSummary(item, getDepartment) : null;
  const itemTitle = item ? getAuditItemTitle(item) : '';
  const isPending = item?.status === 'pending';

  // Единый список данных заявки: базовые поля + реально задействованные поля формы.
  // Дубли (отдел, диапазон рангов) показываем один раз.
  const mergedFields = item
    ? (() => {
      const rows = [];
      const taken = new Set();
      const push = (key, title, content) => {
        if (taken.has(key)) return;
        taken.add(key);
        rows.push({ key, title, content });
      };

      push('__type', 'ТИП ЗАЯВКИ', itemTitle);
      if (item.submittedAt) {
        push('__submitted', 'ОТПРАВЛЕНО', formatAuditDate(item.submittedAt));
      }

      for (const { key, value: fieldValue } of getVisibleAuditFields(item)) {
        push(key, FIELD_LABELS[key] || key, renderFieldContent(key, fieldValue));
      }

      // Отделы, которых нет в схеме формы, но они заполнены.
      if (item.data?.department && !taken.has('department')) {
        push('department', 'ОТДЕЛ', displayFieldValue('department', item.data.department, getDepartment));
      }
      if (item.data?.currentDepartment && !taken.has('currentDepartment')) {
        push('currentDepartment', 'ТЕКУЩИЙ ОТДЕЛ', displayFieldValue('currentDepartment', item.data.currentDepartment, getDepartment));
      }
      if (item.data?.targetDepartment && !taken.has('targetDepartment')) {
        push('targetDepartment', 'НОВЫЙ ОТДЕЛ', displayFieldValue('targetDepartment', item.data.targetDepartment, getDepartment));
      }
      if (item.data?.rankRange && !taken.has('rankRange')) {
        push('rankRange', 'ДИАПАЗОН РАНГОВ', displayFieldValue('rankRange', item.data.rankRange, getDepartment));
      }

      return rows;
    })()
    : [];

  return (
    <PageLayout user={user}>
      <AdminSectionHeader
        title="Кадровый аудит"
        description="Карточка кадровой заявки: данные сотрудника, решение проверяющего и история действий."
        backHref="/audit"
        backLabel="К РЕЕСТРУ"
      />

      {/* Хлебные крошки */}
      <nav className="audit-breadcrumbs" aria-label="Навигация по кадровому аудиту">
        <Link href="/audit" className="audit-breadcrumbs__link">Кадровый аудит</Link>
        <span className="audit-breadcrumbs__sep" aria-hidden="true">/</span>
        <Link href="/audit" className="audit-breadcrumbs__link">Все заявления</Link>
        <span className="audit-breadcrumbs__sep" aria-hidden="true">/</span>
        <span className="audit-breadcrumbs__current">№{item?.number ?? id}</span>
      </nav>

      {error && <div role="alert" className="audit-alert audit-alert--error">{error}</div>}
      {notice && <div role="status" className="audit-alert audit-alert--notice">{notice}</div>}

      {loading && (
        <div className="audit-item-loading">Загрузка заявки…</div>
      )}

      {!loading && notFound && (
        <div className="audit-notfound">
          <div className="audit-notfound__icon" aria-hidden="true">∅</div>
          <h2 className="audit-notfound__title">Заявка не найдена</h2>
          <p className="audit-notfound__text">
            Заявка с номером №{id || '—'} не существует, была удалена или недоступна для просмотра.
          </p>
          <Link href="/audit" className="audit-back-link">← К реестру</Link>
        </div>
      )}

      {!loading && !notFound && item && (
        <>
          {/* Заголовок */}
          <header className="audit-item-head">
            <div className="audit-item-head__main">
              <div className="audit-item-head__eyebrow">{summary?.title || 'Кадровая заявка'}</div>
              <h1 className="audit-item-head__title">
                {itemTitle}
                <span className="audit-item-head__number">№{item.number ?? item.id}</span>
              </h1>
              {summary?.details && <div className="audit-item-head__details">{summary.details}</div>}
            </div>
            <div className="audit-item-head__aside">
              <span
                className="audit-status-badge"
                style={{ borderColor: statusMeta.color, color: statusMeta.color }}
              >
                {statusMeta.label}
              </span>
            </div>
          </header>

          {/* Метаданные сотрудника */}
          <div className="audit-item-meta">
            <div><div style={label}>СОТРУДНИК</div><div style={value}>{item.data?.fullName || item.submitter?.username || 'Не указано'}</div></div>
            <div><div style={label}>DISCORD ID</div><div style={value}>{item.submitter?.id || '—'}</div></div>
            <div><div style={label}>ОТДЕЛ</div><div style={value}>{displayFieldValue('department', item.data?.department, getDepartment)}</div></div>
            <div><div style={label}>ДАТА ПОДАЧИ</div><div style={value}>{formatAuditDate(item.submittedAt)}</div></div>
          </div>

          {/* Две колонки */}
          <div className="audit-item-columns">
            {/* Левая колонка — данные заявки */}
            <section className="audit-item-column audit-item-column--main">
              <div className="audit-item-section">
                <h3 className="audit-item-section__title">Данные заявки</h3>
                <p className="audit-item-section__lead">{summary?.text}</p>
                {mergedFields.length > 0 && (
                  <div style={fieldGridStyle}>
                    {mergedFields.map(({ key, title, content }) => (
                      <FieldBlock key={key} title={title}>
                        {content}
                      </FieldBlock>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Правая колонка — решение и действия */}
            <aside className="audit-item-column audit-item-column--side">
              <div className="audit-item-section audit-item-section--side">
                <h3 className="audit-item-section__title">Решение</h3>

                {isPending ? (
                  <>
                    <div className="audit-pending-note">
                      Заявка ожидает решения проверяющего.
                    </div>

                    {item.deliveryPending && (
                      <div className="audit-delivery-note">
                        {item.deliveryUnconfirmed
                          ? 'Ответ Discord не подтверждён. Сначала вручную проверь канал, чтобы исключить дубликат.'
                          : 'Доставка в Discord не подтверждена. Можно повторить отправку.'}
                      </div>
                    )}

                    <label className="audit-reason-label" htmlFor="audit-reason">
                      ПРИЧИНА ОТКАЗА (ОБЯЗАТЕЛЬНО ПРИ ОТКЛОНЕНИИ)
                    </label>
                    <textarea
                      id="audit-reason"
                      className="audit-reason-input"
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                      maxLength={1000}
                      rows={4}
                      placeholder="Укажи причину, если отклоняешь заявку…"
                    />

                    <div className="audit-decision-actions">
                      {item.deliveryPending && !item.deliveryUnconfirmed && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAction('retry-delivery', 'Повторная отправка выполнена.')}
                          style={{ ...button('#7fd6a8'), opacity: busy ? .5 : 1 }}
                        >
                          ПОВТОРИТЬ ОТПРАВКУ
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy || item.deliveryPending}
                        onClick={() => decide('accepted')}
                        className="audit-decision-button audit-decision-button--accept"
                        style={{ ...button('#7fd6a8'), opacity: busy || item.deliveryPending ? .45 : 1 }}
                      >
                        ОДОБРИТЬ
                      </button>
                      <button
                        type="button"
                        disabled={busy || item.deliveryPending}
                        onClick={() => decide('rejected')}
                        className="audit-decision-button audit-decision-button--reject"
                        style={{ ...button('#e08a8a'), opacity: busy || item.deliveryPending ? .45 : 1 }}
                      >
                        ОТКЛОНИТЬ
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="audit-resolved-block">
                      <div style={label}>РЕШЕНИЕ</div>
                      <div style={value}>
                        {item.reviewer?.username || '—'}
                        {item.reviewer?.id ? ` · ${item.reviewer.id}` : ''}
                      </div>
                      <div style={{ ...value, color: '#9ca3af', fontSize: 12, marginTop: 4 }}>
                        Дата решения: {formatAuditDate(item.resolvedAt)}
                      </div>
                      {item.reason && (
                        <>
                          <div style={{ ...label, marginTop: 14 }}>ПРИЧИНА ОТКАЗА</div>
                          <div style={value}>{item.reason}</div>
                        </>
                      )}
                    </div>

                    {item.promotionRequest?.id && (
                      <div className="audit-linked-request">
                        <div style={label}>СВЯЗАННЫЙ ЗАПРОС НА ПОВЫШЕНИЕ</div>
                        <Link
                          href={`/audit/${encodeURIComponent(item.promotionRequest.id)}`}
                          className="audit-linked-request__link"
                        >
                          Открыть автоматически созданный запрос №{item.promotionRequest.number || item.promotionRequest.id}
                        </Link>
                      </div>
                    )}

                    {item.status === 'accepted' && item.auditDeliveryState === 'failed' && !item.auditMessageId && !item.auditDeliveryUnconfirmed && (
                      <div className="audit-retry-block">
                        <span>Решение сохранено, но Discord отклонил кадровую карточку. Можно безопасно повторить публикацию.</span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAction('retry-personnel-audit', 'Публикация кадровой карточки повторена.')}
                          style={{ ...button('#7fd6a8'), opacity: busy ? .5 : 1 }}
                        >
                          ПОВТОРИТЬ ПУБЛИКАЦИЮ В КАДРОВЫЙ АУДИТ
                        </button>
                      </div>
                    )}

                    {item.notificationPending && (
                      <div className="audit-retry-block">
                        <span>
                          {item.auditDeliveryUnconfirmed
                            ? 'Кадровый канал мог принять сообщение, но подтверждение не получено. Проверьте канал вручную; повтор заблокирован во избежание дубликата.'
                            : 'Уведомление кадрового аудита ожидает отправки или подтверждения.'}
                        </span>
                        {!item.auditDeliveryUnconfirmed && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => runAction('retry-notification', 'Уведомление отправлено повторно.')}
                            style={{ ...button('#7fd6a8'), opacity: busy ? .5 : 1 }}
                          >
                            ПОВТОРИТЬ УВЕДОМЛЕНИЕ
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="audit-item-section audit-item-section--side">
                <h3 className="audit-item-section__title">История действий</h3>
                {Array.isArray(item.history) && item.history.length > 0 ? (
                  <div className="hr-audit-history-timeline">
                    {item.history.slice().reverse().map((entry, index) => (
                      <div className="hr-audit-history-entry" key={`${item.id}-history-${index}`}>
                        <strong>{HISTORY_LABELS[entry.action] || entry.action}</strong>
                        <span> · {formatAuditDate(entry.at)}</span>
                        <span> · Discord ID: {entry.userId || 'не указан'}</span>
                        {entry.reason && <div className="audit-history-reason">Причина: {entry.reason}</div>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="audit-empty-hint">История действий пока пуста.</div>
                )}
              </div>

              <Link href="/audit" className="audit-back-link audit-back-link--block">← К реестру</Link>
            </aside>
          </div>
        </>
      )}
    </PageLayout>
  );
}
