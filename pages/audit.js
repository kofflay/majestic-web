import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import PageLayout from '../components/PageLayout';
import AdminSectionHeader from '../components/AdminSectionHeader';
import { verifySessionToken } from '../lib/discord';
import { hasHrAuditAccess } from '../lib/hr-audit-access';
import { DEPARTMENTS, getDepartment } from '../lib/departments';
import { auditStatusMeta, displayFieldValue, isValidAuditItemId } from '../lib/hr-audit-shared';

const panel = {
  background: 'rgba(20,21,23,.88)',
  border: '1px solid rgba(63,111,214,.22)',
  borderRadius: 6,
  padding: 22,
  marginBottom: 16,
  color: '#e5e7eb'
};
const label = { color: '#91aeb5', fontSize: 12.5, letterSpacing: 1.2, fontFamily: "'DM Mono', monospace", marginBottom: 6 };
const value = { color: '#f3f4f6', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
const filterInputStyle = { width: '100%', boxSizing: 'border-box', padding: '9px 8px', background: '#0b1119', border: '1px solid rgba(125,150,170,.35)', borderRadius: 5, color: '#e8eef6', fontSize: 13, fontFamily: 'inherit', colorScheme: 'dark' };
function FilterGroup({ title, options, selected, onToggle }) {
  return <div style={{ minWidth: 0 }}>
    <div style={label}>{title}</div>
    <div style={{ maxHeight: 168, minHeight: 42, overflowY: 'auto', display: 'grid', alignContent: 'start', gap: 9, padding: '5px 7px', border: '1px solid rgba(63,111,214,.16)', borderRadius: 5, background: 'rgba(9,14,22,.55)' }}>
      {options.length ? options.map(option => <label key={option.value} style={{ display: 'flex', alignItems: 'flex-start', minWidth: 0, gap: 9, color: '#b9c7d7', fontSize: 13, lineHeight: 1.45, cursor: 'pointer' }}>
        <input className="hr-audit-filter-checkbox" type="checkbox" checked={selected.includes(option.value)} onChange={() => onToggle(option.value)} />
        <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{option.label}</span>
      </label>) : <span style={{ color: '#8a9bb5', fontSize: 13 }}>Нет данных</span>}
    </div>
  </div>;
}

const button = (color) => ({
  background: color === 'green' ? 'rgba(76,175,80,.12)' : 'rgba(220,53,69,.12)',
  border: `1px solid ${color === 'green' ? 'rgba(76,175,80,.5)' : 'rgba(220,53,69,.5)'}`,
  color: color === 'green' ? '#81c784' : '#ff7b88',
  borderRadius: 4, padding: '10px 16px', cursor: 'pointer', fontWeight: 700,
  fontFamily: "'DM Mono', monospace", fontSize: 12
});

export async function getServerSideProps({ req, res }) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
  const user = await verifySessionToken(req.cookies?.token);
  if (!user) {
    return { redirect: { destination: '/start', permanent: false } };
  }
  if (!hasHrAuditAccess(user)) {
    return { notFound: true };
  }
  return { props: {} };
}

const FIELD_LABELS = {
  fullName: 'Имя и статик',
  department: 'Отдел',
  currentRank: 'Текущий ранг',
  targetRank: 'Запрашиваемый ранг',
  isInstructor: 'Назначение инструктором',
  workLinks: 'Ссылки на проделанную работу',
  rankRange: 'Диапазон рангов',
  workLink: 'Ссылка на проделанную работу',
  reportLink: 'Ссылка на кадровый аудит',
  rank: 'Текущий ранг', currentDepartment: 'Текущий отдел', targetDepartment: 'Новый отдел', reason: 'Причина',
  approvalProof: 'Подтверждение одобрения', rankProof: 'Подтверждение ранга', age: 'Возраст', experience: 'Опыт',
  lawKnowledge: 'Знание законов', passport: 'Паспорт', militaryId: 'Военный билет', medical: 'Медицинская карта',
  screenshot: 'Скриншот', rankAtDismissal: 'Ранг на момент увольнения', wasWarned: 'Было ли взыскание',
  stateFractionsProof: 'Одобрение State Fractions', dbWhatIs: 'Вопросы DB', dbExperience: 'Опыт DB',
  dbExamples: 'Примеры DB', dbServers: 'Серверы DB', dbKnowledge: 'Знания DB', dbLawKnowledge: 'Знание законов DB',
  swatShooting: 'Стрельба SWAT', swatRollback: 'Откат SWAT'
};

const FORM_CATEGORY_GROUPS = [
  { title: 'КАДРОВЫЕ ПРОЦЕССЫ', items: [
    { id: 'report', label: 'Отчёты о повышении', icon: '↗' },
    { id: 'highrank', label: 'Отчёты High-Rank', icon: '◆' },
    { id: 'promotion', label: 'Запросы на повышение', icon: '↑' },
    { id: 'transfer', label: 'Перевод между отделами', icon: '⇄' },
    { id: 'transfer-to-lspd', label: 'Перевод в LSPD', icon: '＋' },
    { id: 'hiring', label: 'Трудоустройство', icon: '＋' },
    { id: 'reinstatement', label: 'Восстановление', icon: '↺' },
    { id: 'resignation', label: 'Увольнение', icon: '−' }
  ]},
  { title: 'СЛУЖЕБНЫЕ ЗАПРОСЫ', items: [
    { id: 'leave', label: 'Заявления на отпуск', icon: '◷' },
    { id: 'weapon-request', label: 'Спецвооружение', icon: '⌁' },
    { id: 'recovery', label: 'Отработка взыскания', icon: '✓' }
  ]},
  { title: 'ОБРАЩЕНИЯ', items: [
    { id: 'appeal', label: 'Обжалования', icon: '⚖' },
    { id: 'complaint', label: 'Жалобы на сотрудников', icon: '!' }
  ]},
  { title: 'ДОПОЛНИТЕЛЬНО', items: [
    { id: 'premium', label: 'Заявления на премию', icon: '✦' }
  ]}
];

const STATUS_LABELS = {
  all: 'Все заявки',
  pending: 'Ожидают',
  accepted: 'Одобрены',
  rejected: 'Отклонены'
};






export default function HrAuditPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('report');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [sortOrder, setSortOrder] = useState('newest');
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announceText, setAnnounceText] = useState('');
  const [announceSending, setAnnounceSending] = useState(false);
  const [announceResult, setAnnounceResult] = useState(null);

  const sendAnnounce = async () => {
    const message = announceText.trim();
    if (!message || announceSending) return;
    setAnnounceSending(true);
    setAnnounceResult(null);
    try {
      const response = await fetch('/api/admin/hr-audit-announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось отправить сообщение');
      setAnnounceResult({ ok: true, text: 'Сообщение отправлено в Discord' });
      setAnnounceText('');
    } catch (e) {
      setAnnounceResult({ ok: false, text: e.message });
    } finally {
      setAnnounceSending(false);
    }
  };


  // Поддержка старых ссылок вида /audit?id=63 — открываем отдельную страницу заявки.
  useEffect(() => {
    if (!router.isReady) return;
    const legacyId = router.query?.id;
    if (!legacyId) return;
    if (!isValidAuditItemId(String(legacyId))) return;
    router.replace({ pathname: '/audit/[id]', query: { id: String(legacyId) } }, undefined, { shallow: true });
  }, [router.isReady, router.query?.id]);

  const PAGE_SIZE = 35;
  const load = async () => {
    setError('');
    try {
      const response = await fetch(`/api/admin/hr-audit?limit=${PAGE_SIZE}&offset=0`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить заявки');
      setItems(data.items || []);
      setTotal(Number.isSafeInteger(data.total) ? data.total : (data.items || []).length);
      setHasMore(data.hasMore === true);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/hr-audit?limit=${PAGE_SIZE}&offset=${items.length}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить заявки');
      const pageItems = data.items || [];
      setItems(prev => [...prev, ...pageItems.filter(item => !prev.some(existing => String(existing.id) === String(item.id)))]);
      setHasMore(data.hasMore === true);
      setTotal(Number.isSafeInteger(data.total) ? data.total : total);
    } catch (e) { setError(e.message); }
    finally { setLoadingMore(false); }
  };

  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(d => setUser(d.user || null)).catch(() => {});
    load();
  }, []);

  const status = item => item.status === 'pending' ? ['ОЖИДАЕТ', '#5b9bff'] : item.status === 'accepted' ? ['ОДОБРЕНО', '#81c784'] : ['ОТКЛОНЕНО', '#ff7b88'];
  const counts = items.reduce((acc, item) => ({ ...acc, [item.status]: (acc[item.status] || 0) + 1 }), {});
  const normalizedSearch = search.trim().toLocaleLowerCase('ru-RU');
  const TYPE_LABELS = {
    report: 'Отчёт о повышении', highrank: 'Отчёт High-Rank', promotion: 'Запрос на повышение',
    transfer: 'Перевод между отделами', 'transfer-to-lspd': 'Перевод в LSPD', hiring: 'Трудоустройство в LSPD',
    resignation: 'Увольнение', reinstatement: 'Восстановление в LSPD'
  };
  const uniqueValues = values => Array.from(new Set(values.filter(value => value !== null && value !== undefined && String(value).trim() !== '').map(String)));
  // Только актуальные отделы из конфига; legacy-значения из старых заявок в фильтр не попадают.
  const departmentOptions = DEPARTMENTS.map(department => department.id).sort((a, b) => {
    const nameA = getDepartment(a)?.name || a;
    const nameB = getDepartment(b)?.name || b;
    return nameA.localeCompare(nameB, 'ru-RU');
  });
  const toggleValue = (setter, current, value) => setter(current.includes(value) ? current.filter(entry => entry !== value) : [...current, value]);
  const resetFilters = () => {
    setDateFrom(''); setDateTo('');
    setSelectedDepartments([]); setSelectedStatuses([]);
  };
  const activeFilterCount = selectedDepartments.length + selectedStatuses.length + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0);
  const getSubmittedDate = item => {
    if (!item.submittedAt) return null;
    const parsed = new Date(item.submittedAt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };
  const connectedCategories = ['report', 'highrank', 'promotion', 'transfer', 'transfer-to-lspd', 'hiring', 'resignation', 'reinstatement'];
  const activeCategoryLabel = activeCategory === 'all' ? 'Все заявления' : FORM_CATEGORY_GROUPS.flatMap(group => group.items).find(category => category.id === activeCategory)?.label || 'Категория';
  const visibleItems = items.filter(item => {
    if (activeCategory !== 'all' && item.type !== activeCategory) return false;
    const submitted = getSubmittedDate(item);
    const submittedDay = submitted ? new Date(submitted.getFullYear(), submitted.getMonth(), submitted.getDate()) : null;
    const fromDay = dateFrom ? new Date(dateFrom + 'T00:00:00') : null;
    const toDay = dateTo ? new Date(dateTo + 'T23:59:59.999') : null;
    const department = String(item.data?.department || '');
    const haystack = [item.number, item.submitter?.username, item.submitter?.id, item.reviewer?.username, item.reviewer?.id, ...Object.values(item.data || {})]
      .join(' ').toLocaleLowerCase('ru-RU');
    return (!normalizedSearch || haystack.includes(normalizedSearch))
      && (!dateFrom || (submittedDay && submittedDay >= fromDay))
      && (!dateTo || (submittedDay && submittedDay <= toDay))
      && (!selectedDepartments.length || [department, item.data?.currentDepartment, item.data?.targetDepartment].filter(Boolean).some(value => selectedDepartments.includes(String(value))))
      && (!selectedStatuses.length || selectedStatuses.includes(item.status));
  });
  const sortedVisibleItems = visibleItems.slice().sort((a, b) => {
    const dateA = getSubmittedDate(a)?.getTime() ?? 0;
    const dateB = getSubmittedDate(b)?.getTime() ?? 0;
    return sortOrder === 'oldest' ? dateA - dateB : dateB - dateA;
  });

  return (
    <PageLayout user={user}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginBottom: 12 }}>
          <Link href="/audit/compose" style={{ ...button('green'), textDecoration: 'none', display: 'inline-block' }}>СОСТАВИТЬ ЗАЯВКУ</Link>
          <button onClick={() => { setAnnounceOpen(v => !v); setAnnounceResult(null); }} style={button('green')}>
            {announceOpen ? 'ЗАКРЫТЬ ОКНО ОТПРАВКИ' : 'ОТПРАВИТЬ СООБЩЕНИЕ'}
          </button>
        </div>
        <AdminSectionHeader title="Кадровый аудит" description="Единый реестр кадровых заявлений: просмотр, доставка в Discord и фиксация решений проверяющих." backHref="/" backLabel="НА ГЛАВНУЮ" />
        {announceOpen && (
          <div style={{ ...panel, borderColor: 'rgba(76,175,80,.4)' }}>
            <div style={label}>РУЧНОЕ СООБЩЕНИЕ В КАНАЛ КАДРОВОГО АУДИТА</div>
            <textarea
              value={announceText}
              onChange={(e) => setAnnounceText(e.target.value)}
              maxLength={2000}
              rows={5}
              placeholder="Текст сообщения (без связи с заявками). Максимум 2000 символов."
              style={{ ...filterInputStyle, width: '100%', minHeight: 120, resize: 'vertical', marginBottom: 10 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button onClick={sendAnnounce} disabled={announceSending || !announceText.trim()} style={{ ...button('green'), opacity: announceSending || !announceText.trim() ? 0.5 : 1 }}>
                {announceSending ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ'}
              </button>
              <span style={{ color: '#8a9bb5', fontSize: 12 }}>{announceText.length}/2000</span>
              {announceResult && (
                <span style={{ color: announceResult.ok ? '#81c784' : '#ff9aa4', fontSize: 12.5 }}>{announceResult.text}</span>
              )}
            </div>
          </div>
        )}
                {error && <div role="alert" style={{ ...panel, borderColor: 'rgba(220,53,69,.5)', color: '#ff9aa4' }}>{error}</div>}
        <div style={{ ...panel, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 12 }}>
          <div><div style={label}>ВСЕГО</div><div style={{ ...value, fontSize: 23, fontWeight: 800 }}>{total}</div></div>
          <div><div style={label}>ОЖИДАЮТ</div><div style={{ ...value, fontSize: 23, fontWeight: 800, color: '#5b9bff' }}>{counts.pending || 0}</div></div>
          <div><div style={label}>ОДОБРЕНО</div><div style={{ ...value, fontSize: 23, fontWeight: 800, color: '#81c784' }}>{counts.accepted || 0}</div></div>
          <div><div style={label}>ОТКЛОНЕНО</div><div style={{ ...value, fontSize: 23, fontWeight: 800, color: '#ff7b88' }}>{counts.rejected || 0}</div></div>
        </div>
        <div className="hr-audit-layout">
          <aside className={`hr-audit-sidebar${sidebarCollapsed ? ' is-collapsed' : ''}`}>
            <div className="hr-audit-sidebar-head">
              {!sidebarCollapsed && <span className="hr-audit-sidebar-caption">РАЗДЕЛЫ АУДИТА</span>}
              <button type="button" className="hr-audit-collapse" onClick={() => setSidebarCollapsed(value => !value)} aria-label={sidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'} title={sidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'}>{sidebarCollapsed ? '»' : '«'}</button>
            </div>
            <button type="button" className={`hr-audit-nav-item${activeCategory === 'all' ? ' is-active' : ''}`} onClick={() => setActiveCategory('all')} title="Все заявления">
              <span className="hr-audit-nav-icon">▦</span>{!sidebarCollapsed && <><span className="hr-audit-nav-label">Все заявления</span><span className="hr-audit-nav-count">{total}</span></>}
            </button>
            {FORM_CATEGORY_GROUPS.map(group => <div className="hr-audit-nav-group" key={group.title}>
              {!sidebarCollapsed && <div className="hr-audit-nav-group-title">{group.title}</div>}
              {group.items.map(category => {
                const connected = connectedCategories.includes(category.id);
                const count = items.filter(item => item.type === category.id).length;
                return <button type="button" key={category.id} className={`hr-audit-nav-item${activeCategory === category.id ? ' is-active' : ''}`} onClick={() => setActiveCategory(category.id)} title={category.label}>
                  <span className="hr-audit-nav-icon">{category.icon}</span>
                  {!sidebarCollapsed && <><span className="hr-audit-nav-label">{category.label}</span>{connected ? <span className="hr-audit-nav-count">{count}</span> : <span className="hr-audit-nav-soon">СКОРО</span>}</>}
                </button>;
              })}
            </div>)}
            {!sidebarCollapsed && <div className="hr-audit-sidebar-note">В кадровом реестре отображаются все кадровые формы.</div>}
          </aside>
          <div className="hr-audit-main">
            <div className="hr-audit-main-heading">
              <div><div className="hr-audit-main-eyebrow">ТЕКУЩИЙ РАЗДЕЛ</div><h2>{activeCategoryLabel}</h2></div>
              <div className="hr-audit-main-total">{activeCategory === 'all' ? total : items.filter(item => item.type === activeCategory).length} ЗАЯВЛЕНИЙ</div>
            </div>
        <div className="hr-audit-search-panel">
          <div className="hr-audit-search-field">
            <input aria-label="Поиск по заявкам" value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по номеру, имени, Discord ID…" />
            <span aria-hidden="true">⌕</span>
          </div>
          <div className="hr-audit-search-hint">Поиск применяется сразу</div>
        </div>

        <div className="hr-audit-list-toolbar">
          <div style={label}>ПОКАЗАНО: {visibleItems.length} ИЗ {total}</div>
          <label className="hr-audit-sort-control">СОРТИРОВКА
            <select aria-label="Сортировка заявлений" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
            </select>
          </label>
        </div>
        {loading ? <div style={panel}>Загрузка реестра…</div>
        : items.length === 0 && error ? <div style={{ ...panel, textAlign: 'center', color: '#9ca3af' }}>Не удалось получить список заявок. Проверьте соединение и перезагрузите страницу.</div>
        : activeCategory !== 'all' && !connectedCategories.includes(activeCategory) ? <div className="hr-audit-empty"><div className="hr-audit-empty-icon">⌁</div><h3>Раздел готовится к подключению</h3><p>Навигация для этой категории уже создана. Интеграция формы и её обработка будут добавлены отдельно.</p><span>ПОКА НЕТ ПОДКЛЮЧЁННЫХ ЗАЯВЛЕНИЙ</span></div>
        : items.length === 0 ? <div style={{ ...panel, textAlign: 'center', color: '#9ca3af' }}>Заявок пока нет. Новые кадровые заявления появятся здесь.</div>
        : visibleItems.length === 0 ? <div style={{ ...panel, textAlign: 'center', color: '#9ca3af' }}>По заданным условиям заявки не найдены.</div>
        : (
          <div className="hr-audit-cards">
            {sortedVisibleItems.map(item => {
              const statusMeta = auditStatusMeta(item);
              return (
                <Link key={item.id} href={`/audit/${encodeURIComponent(item.id)}`} className="hr-audit-card hr-audit-card--compact" id={`audit-item-${item.id}`}>
                  <span className="hr-audit-card-summary-main">
                    <strong>{TYPE_LABELS[item.type] || item.title || 'Заявка'} · №{item.number}</strong>
                    <span>{item.data?.fullName || item.submitter?.username || 'Заявитель не указан'}</span>
                  </span>
                  <span className="hr-audit-card-summary-meta">
                    <span>{item.submittedAt ? new Date(item.submittedAt).toLocaleDateString('ru-RU') : 'Дата не указана'}</span>
                    <span className="hr-audit-card-status" style={{ color: statusMeta.color, borderColor: statusMeta.color }}>{statusMeta.text}</span>
                    <span className="hr-audit-card-open">Открыть →</span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
        {hasMore && !loading && <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <button type="button" onClick={loadMore} disabled={loadingMore} style={{ background: 'rgba(47,111,214,.12)', border: '1px solid rgba(91,155,255,.5)', color: '#5b9bff', borderRadius: 4, padding: '10px 22px', cursor: loadingMore ? 'default' : 'pointer', fontWeight: 700, fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
            {loadingMore ? 'ЗАГРУЗКА…' : 'ПОКАЗАТЬ ЕЩЁ'}
          </button>
        </div>}
          </div>
          <aside className="hr-audit-filters" aria-label="Фильтры заявлений">
            <div className="hr-audit-filters-head"><span>ФИЛЬТРЫ</span>{activeFilterCount > 0 && <b>{activeFilterCount}</b>}</div>
            <div className="hr-audit-filter-section">
              <div style={label}>ДАТА ПОДАЧИ</div>
              <div className="hr-audit-date-fields">
                <input aria-label="Дата от" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={filterInputStyle}/>
                <input aria-label="Дата до" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={filterInputStyle}/>
              </div>
            </div>
            <div className="hr-audit-filter-section"><FilterGroup title="ОТДЕЛ" options={departmentOptions.map(value => ({ value, label: displayFieldValue('department', value, getDepartment) }))} selected={selectedDepartments} onToggle={value => toggleValue(setSelectedDepartments, selectedDepartments, value)} /></div>
            <div className="hr-audit-filter-section"><FilterGroup title="СТАТУС" options={Object.entries(STATUS_LABELS).filter(([value]) => value !== 'all').map(([value, label]) => ({ value, label }))} selected={selectedStatuses} onToggle={value => toggleValue(setSelectedStatuses, selectedStatuses, value)} /></div>
            <button type="button" className="hr-audit-reset-filters" onClick={resetFilters} disabled={activeFilterCount === 0}>СБРОСИТЬ ФИЛЬТРЫ</button>
          </aside>
        </div>
    </PageLayout>
  );
}
