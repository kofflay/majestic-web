'use client';

import { useEffect, useState } from 'react';

const PHONE = '+7 914 402-79-97';
const PHONE_HREF = 'tel:+79144027997';
const EMAIL = 'fin_direkt@mail.ru';
const ADDRESS = 'Рі. РҐР°Р±Р°СЂРѕРІСЃРє, СѓР». Р”Р·РµСЂР¶РёРЅСЃРєРѕРіРѕ, 65, РѕС„. 1313';
const WHATSAPP = 'https://wa.me/79144027997';

const LEGAL = {
  name: 'РћРћРћ В«Р›РёРЅ РЎРёС‚РёВ»',
  inn: '2724240233',
  ogrn: '1202700009038',
  regDate: '05.06.2020',
  legalAddress: '680009, РҐР°Р±Р°СЂРѕРІСЃРєРёР№ РєСЂР°Р№, Рі. РҐР°Р±Р°СЂРѕРІСЃРє, СѓР». РљСѓР№Р±С‹С€РµРІР°, Рґ. 34, РѕС„РёСЃ 23',
  ceo: 'РљР»С‘РЅ Р”РјРёС‚СЂРёР№ РђР»РµРєСЃР°РЅРґСЂРѕРІРёС‡',
};

const NAV = [
  ['#services', 'РЈСЃР»СѓРіРё'],
  ['#pricing', 'РўР°СЂРёС„С‹'],
  ['#faq', 'Р’РѕРїСЂРѕСЃС‹'],
  ['#contacts', 'РљРѕРЅС‚Р°РєС‚С‹'],
];

const SERVICES = [
  ['Р‘СѓС…РіР°Р»С‚РµСЂРёСЏ РїРѕРґ РєР»СЋС‡', 'РџРµСЂРІРёС‡РЅС‹Рµ РґРѕРєСѓРјРµРЅС‚С‹, РѕС‚СЂР°Р¶РµРЅРёРµ РѕРїРµСЂР°С†РёР№, СЃРІРµСЂРєРё вЂ” РІРµСЃСЊ СѓС‡С‘С‚ РЅР° РЅР°С€РµР№ СЃС‚РѕСЂРѕРЅРµ.'],
  ['РќСѓР»РµРІР°СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ', 'РџРѕРґРіРѕС‚РѕРІРєР° Рё СЃРґР°С‡Р° РЅСѓР»РµРІРѕР№ РґРµРєР»Р°СЂР°С†РёРё вЂ” Р±С‹СЃС‚СЂРѕ Рё РІ СЃСЂРѕРє.'],
  ['Р’РѕСЃСЃС‚Р°РЅРѕРІР»РµРЅРёРµ СѓС‡С‘С‚Р°', 'Р’РѕСЃСЃС‚Р°РЅРѕРІРёРј СѓС‡С‘С‚ Р·Р° Р»СЋР±РѕР№ РїРµСЂРёРѕРґ, РїРѕРґРіРѕС‚РѕРІРёРј РґРµРєР»Р°СЂР°С†РёРё Р·Р° РїСЂРѕС€Р»С‹Рµ РіРѕРґС‹.'],
  ['Р Р°СЃС‡С‘С‚ Р·Р°СЂРїР»Р°С‚С‹ Рё РєР°РґСЂС‹', 'Р Р°СЃС‡С‘С‚ Р·Р°СЂРїР»Р°С‚С‹, РѕС‚РїСѓСЃРєРЅС‹С… Рё Р±РѕР»СЊРЅРёС‡РЅС‹С…, РєР°РґСЂРѕРІРѕРµ РґРµР»РѕРїСЂРѕРёР·РІРѕРґСЃС‚РІРѕ.'],
  ['Р РµРіРёСЃС‚СЂР°С†РёСЏ РћРћРћ Рё РРџ', 'РљРѕРЅСЃСѓР»СЊС‚РёСЂРѕРІР°РЅРёРµ, РїРѕРґРіРѕС‚РѕРІРєР° РґРѕРєСѓРјРµРЅС‚РѕРІ, СЂРµРіРёСЃС‚СЂР°С†РёСЏ.'],
  ['РРЅРґРёРІРёРґСѓР°Р»СЊРЅС‹Рµ Р·Р°РґР°С‡Рё', 'РћРїРёС€РёС‚Рµ РІР°С€Сѓ СЃРёС‚СѓР°С†РёСЋ вЂ” РїСЂРµРґР»РѕР¶РёРј СЂРµС€РµРЅРёРµ Рё РЅР°Р·РѕРІС‘Рј С‚РѕС‡РЅСѓСЋ СЃС‚РѕРёРјРѕСЃС‚СЊ.'],
];

const PLANS = [
  {
    name: 'РќСѓР»РµРІР°СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ',
    price: '800 в‚Ѕ',
    per: '/РґРµРєР»Р°СЂР°С†РёСЏ',
    featured: false,
    points: ['РџРѕРґРіРѕС‚РѕРІРєР° РЅСѓР»РµРІРѕР№ РґРµРєР»Р°СЂР°С†РёРё', 'РЎРґР°С‡Р° РІ РЅР°Р»РѕРіРѕРІСѓСЋ РІ СЃСЂРѕРє', 'Р Р°СЃС‡С‘С‚ Рё РЅР°РїРѕРјРёРЅР°РЅРёСЏ Рѕ РЅР°Р»РѕРіР°С…'],
  },
  {
    name: 'Р‘СѓС…РіР°Р»С‚РµСЂРёСЏ РїРѕРґ РєР»СЋС‡',
    price: 'РїРѕ Р·Р°РїСЂРѕСЃСѓ',
    per: '',
    featured: true,
    points: [
      'РџРµСЂРІРёС‡РЅС‹Рµ РґРѕРєСѓРјРµРЅС‚С‹ Рё РѕС‚СЂР°Р¶РµРЅРёРµ РѕРїРµСЂР°С†РёР№',
      'Р’СЃСЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ РІ СЃСЂРѕРє',
      'РЎРІРµСЂРєРё СЃ РЅР°Р»РѕРіРѕРІРѕР№',
      'Р Р°СЃС‡С‘С‚ Р·Р°СЂРїР»Р°С‚С‹ (РѕРїС†РёРѕРЅР°Р»СЊРЅРѕ)',
      'РўРѕС‡РЅР°СЏ С†РµРЅР° С„РёРєСЃРёСЂСѓРµС‚СЃСЏ РґРѕ РЅР°С‡Р°Р»Р° СЂР°Р±РѕС‚С‹',
    ],
  },
];

const FAQ = [
  ['Р§С‚Рѕ РЅСѓР¶РЅРѕ, С‡С‚РѕР±С‹ РЅР°С‡Р°С‚СЊ СЂР°Р±РѕС‚Сѓ?', 'РџРѕР·РІРѕРЅРёС‚Рµ РЅР°Рј РёР»Рё РѕСЃС‚Р°РІСЊС‚Рµ Р·Р°СЏРІРєСѓ РЅР° СЃР°Р№С‚Рµ вЂ” РѕР±СЃСѓРґРёРј Р·Р°РґР°С‡Рё Рё РЅР°Р·РѕРІС‘Рј С‚РѕС‡РЅСѓСЋ СЃС‚РѕРёРјРѕСЃС‚СЊ.'],
  ['РЎРєРѕР»СЊРєРѕ СЃС‚РѕРёС‚ РЅСѓР»РµРІР°СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ?', 'РџРѕРґРіРѕС‚РѕРІРєР° Рё СЃРґР°С‡Р° РЅСѓР»РµРІРѕР№ РґРµРєР»Р°СЂР°С†РёРё вЂ” 800 в‚Ѕ.'],
  ['РњРѕР¶РЅРѕ Р»Рё РїРµСЂРµР№С‚Рё Рє РІР°Рј РІ СЃРµСЂРµРґРёРЅРµ РіРѕРґР°?', 'Р”Р°, РґРѕСЃС‚Р°С‚РѕС‡РЅРѕ РѕСЃС‚Р°РІРёС‚СЊ Р·Р°СЏРІРєСѓ вЂ” РѕР±СЃСѓРґРёРј С‚РµРєСѓС‰РµРµ СЃРѕСЃС‚РѕСЏРЅРёРµ СѓС‡С‘С‚Р° Рё РІРѕР·СЊРјС‘Рј РІСЃС‘ РЅР° СЃРµР±СЏ.'],
  ['РљР°Рє РѕР±РµСЃРїРµС‡РёРІР°РµС‚СЃСЏ Р·Р°С‰РёС‚Р° РјРѕРёС… РґР°РЅРЅС‹С…?', 'РњС‹ РѕР±СЂР°Р±Р°С‚С‹РІР°РµРј РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹Рµ РґР°РЅРЅС‹Рµ СЃС‚СЂРѕРіРѕ РІ СЃРѕРѕС‚РІРµС‚СЃС‚РІРёРё СЃ Р¤Р—-152 В«Рћ РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…В». РџРѕР»РёС‚РёРєР° РѕР±СЂР°Р±РѕС‚РєРё РѕРїСѓР±Р»РёРєРѕРІР°РЅР° РЅР° СЃР°Р№С‚Рµ.'],
];

const SERVICE_OPTIONS = [
  'Р‘СѓС…РіР°Р»С‚РµСЂРёСЏ РїРѕРґ РєР»СЋС‡',
  'РќСѓР»РµРІР°СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ',
  'Р Р°СЃС‡С‘С‚ Р·Р°СЂРїР»Р°С‚С‹ Рё РєР°РґСЂС‹',
  'Р’РѕСЃСЃС‚Р°РЅРѕРІР»РµРЅРёРµ СѓС‡С‘С‚Р°',
  'РљРѕРЅСЃСѓР»СЊС‚Р°С†РёРё',
  'РРЅРґРёРІРёРґСѓР°Р»СЊРЅС‹Рµ Р·Р°РґР°С‡Рё',
];

const PRIVACY_HREF = '/las-vegas/privacy/';

export default function HomePage() {
  const [form, setForm] = useState({
    name: '', phone: '',
    service: SERVICE_OPTIONS[0], message: '', consent: false,
  });
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [sending, setSending] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const openModal = (e) => {
    e.preventDefault();
    setModalOpen(true);
    setTimeout(() => {
      const el = document.getElementById('name');
      if (el) el.focus();
    }, 50);
  };

  useEffect(() => {
    // РџР»Р°С€РєР° СЃРѕРіР»Р°СЃРёСЏ (152-Р¤Р— + cookie)
    const banner = document.getElementById('consent-banner');
    const KEY = 'fp_consent';
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) banner.classList.add('hidden');
    const hide = () => banner.classList.add('hidden');
    const accept = () => { try { localStorage.setItem(KEY, 'all'); } catch (e) {} hide(); };
    const decline = () => { try { localStorage.setItem(KEY, 'necessary'); } catch (e) {} hide(); };
    document.getElementById('consent-accept').addEventListener('click', accept);
    document.getElementById('consent-decline').addEventListener('click', decline);

    // РњРѕР±РёР»СЊРЅРѕРµ РјРµРЅСЋ
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const toggle = () => nav.classList.toggle('open');
    const closeNav = (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); };
    burger.addEventListener('click', toggle);
    nav.addEventListener('click', closeNav);

    // РњР°СЃРєР° С‚РµР»РµС„РѕРЅР°
    const phoneInput = document.getElementById('phone');
    const mask = () => {
      let d = phoneInput.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      let out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ')';
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      phoneInput.value = out;
    };
    phoneInput.addEventListener('input', mask);

    // РљРЅРѕРїРєРё С‚Р°СЂРёС„РѕРІ РїРѕРґСЃС‚Р°РІР»СЏСЋС‚ СѓСЃР»СѓРіСѓ РІ С„РѕСЂРјСѓ
    const planBtns = Array.from(document.querySelectorAll('[data-plan]'));
    const onPlan = (e) => {
      const btn = e.currentTarget;
      const match = SERVICE_OPTIONS.find((o) => o.indexOf(btn.dataset.plan) !== -1);
      if (match) setForm((f) => ({ ...f, service: match }));
      setModalOpen(true);
    };
    planBtns.forEach((b) => b.addEventListener('click', onPlan));

    return () => {
      document.getElementById('consent-accept').removeEventListener('click', accept);
      document.getElementById('consent-decline').removeEventListener('click', decline);
      burger.removeEventListener('click', toggle);
      nav.removeEventListener('click', closeNav);
      phoneInput.removeEventListener('input', mask);
      planBtns.forEach((b) => b.removeEventListener('click', onPlan));
    };
  }, []);

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: k === 'consent' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ kind: '', text: '' });
    if (form.name.trim().length < 2) return setStatus({ kind: 'err', text: 'РЈРєР°Р¶РёС‚Рµ РёРјСЏ (РјРёРЅРёРјСѓРј 2 СЃРёРјРІРѕР»Р°)' });
    if (form.phone.replace(/\D/g, '').length !== 11) return setStatus({ kind: 'err', text: 'Р’РІРµРґРёС‚Рµ РєРѕСЂСЂРµРєС‚РЅС‹Р№ С‚РµР»РµС„РѕРЅ' });
    if (!form.consent) return setStatus({ kind: 'err', text: 'РќРµРѕР±С…РѕРґРёРјРѕ СЃРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…' });

    setSending(true);
    try {
      const res = await fetch('/las-vegas/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setForm({ name: '', phone: '', service: SERVICE_OPTIONS[0], message: '', consent: false });
        setStatus({ kind: 'ok', text: 'Р—Р°СЏРІРєР° РѕС‚РїСЂР°РІР»РµРЅР°! РњС‹ СЃРІСЏР¶РµРјСЃСЏ СЃ РІР°РјРё РІ Р±Р»РёР¶Р°Р№С€РµРµ РІСЂРµРјСЏ.' });
      } else {
        setStatus({ kind: 'err', text: data.error ? 'РћС€РёР±РєР°: ' + data.error : 'РћС€РёР±РєР° РѕС‚РїСЂР°РІРєРё. РџРѕРїСЂРѕР±СѓР№С‚Рµ РїРѕР·Р¶Рµ РёР»Рё РїРѕР·РІРѕРЅРёС‚Рµ РЅР°Рј.' });
      }
    } catch (err) {
      setStatus({ kind: 'err', text: 'РћС€РёР±РєР° СЃРµС‚Рё. РџРѕРїСЂРѕР±СѓР№С‚Рµ РїРѕР·Р¶Рµ РёР»Рё РїРѕР·РІРѕРЅРёС‚Рµ РЅР°Рј.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      {/* РџР»Р°С€РєР° СЃРѕРіР»Р°СЃРёСЏ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РґР°РЅРЅС‹С… Рё cookies (152-Р¤Р—) */}
      <div id="consent-banner" className="consent-banner" role="dialog" aria-label="РЎРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…">
        <div className="consent-inner">
          <p>
            РњС‹ РёСЃРїРѕР»СЊР·СѓРµРј С„Р°Р№Р»С‹ cookie Рё РѕР±СЂР°Р±Р°С‚С‹РІР°РµРј РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹Рµ РґР°РЅРЅС‹Рµ (РёРјСЏ, С‚РµР»РµС„РѕРЅ, e-mail),
            РєРѕС‚РѕСЂС‹Рµ РІС‹ РѕСЃС‚Р°РІР»СЏРµС‚Рµ РІ С„РѕСЂРјР°С… СЃР°Р№С‚Р°, РІ СЃРѕРѕС‚РІРµС‚СЃС‚РІРёРё СЃ{' '}
            <a href={PRIVACY_HREF} target="_blank">РџРѕР»РёС‚РёРєРѕР№ РѕР±СЂР°Р±РѕС‚РєРё РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…</a>{' '}
            Рё Р¤РµРґРµСЂР°Р»СЊРЅС‹Рј Р·Р°РєРѕРЅРѕРј в„–152-Р¤Р— В«Рћ РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…В». РџСЂРѕРґРѕР»Р¶Р°СЏ РїРѕР»СЊР·РѕРІР°С‚СЊСЃСЏ СЃР°Р№С‚РѕРј
            РёР»Рё РѕС‚РїСЂР°РІР»СЏСЏ Р·Р°СЏРІРєСѓ, РІС‹ <strong>РґР°С‘С‚Рµ СЃРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ СЃРІРѕРёС… РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…</strong>.
          </p>
          <div className="consent-actions">
            <button id="consent-accept" className="btn btn-primary">РџСЂРёРЅСЏС‚СЊ Рё Р·Р°РєСЂС‹С‚СЊ</button>
            <button id="consent-decline" className="btn btn-ghost">РўРѕР»СЊРєРѕ РЅРµРѕР±С…РѕРґРёРјРѕРµ</button>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <a href="/las-vegas/" className="logo">
            <img src="/las-vegas/images/_.jpeg" alt="Р‘РЈРҐР“РђР›РўР•Р Р  27" className="logo-img" />
            <span>Р‘РЈРҐР“РђР›РўР•Р Р &nbsp;27</span>
          </a>
          <nav className="nav" id="nav">
            {NAV.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
          </nav>
          <div className="header-actions">
            <a href={PHONE_HREF} className="header-phone">{PHONE}</a>
            <a href="#request" className="btn btn-primary btn-sm" onClick={openModal}>РћСЃС‚Р°РІРёС‚СЊ Р·Р°СЏРІРєСѓ</a>
            <button className="burger" id="burger" aria-label="РњРµРЅСЋ">в°</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-text">
              <h1>Р‘СѓС…РіР°Р»С‚РµСЂРёСЏ РїРѕРґ РєР»СЋС‡ <br />РґР»СЏ РІР°С€РµРіРѕ Р±РёР·РЅРµСЃР°</h1>
              <p className="lead">
                Р‘РµСЂС‘Рј РЅР° СЃРµР±СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ, РЅР°Р»РѕРіРё Рё Р·Р°СЂРїР»Р°С‚Сѓ. РўРѕС‡РЅСѓСЋ С†РµРЅСѓ РЅР°Р·С‹РІР°РµРј
                РґРѕ РЅР°С‡Р°Р»Р° СЂР°Р±РѕС‚С‹, Р±РµР· СЃРєСЂС‹С‚С‹С… РїР»Р°С‚РµР¶РµР№.
              </p>
              <div className="hero-cta">
                <a href="#request" className="btn btn-primary btn-lg" onClick={openModal}>РџРѕР»СѓС‡РёС‚СЊ СЂР°СЃС‡С‘С‚ СЃС‚РѕРёРјРѕСЃС‚Рё</a>
                <a href="#pricing" className="btn btn-ghost btn-lg">РЎРјРѕС‚СЂРµС‚СЊ С‚Р°СЂРёС„С‹</a>
              </div>
            </div>
            <div className="hero-stats">
              <div className="stat"><b>800 в‚Ѕ</b><span>РЅСѓР»РµРІР°СЏ РѕС‚С‡С‘С‚РЅРѕСЃС‚СЊ</span></div>
              <div className="stat"><b>РРџ Рё РћРћРћ</b><span>РІСЃРµ СЃРёСЃС‚РµРјС‹ РЅР°Р»РѕРіРѕРѕР±Р»РѕР¶РµРЅРёСЏ</span></div>
            </div>
          </div>
        </section>

        <section className="section" id="services">
          <div className="container">
            <h2>РќР°С€Рё СѓСЃР»СѓРіРё</h2>
            <p className="section-sub">Р‘СѓС…РіР°Р»С‚РµСЂСЃРєРѕРµ, РЅР°Р»РѕРіРѕРІРѕРµ Рё РєР°РґСЂРѕРІРѕРµ СЃРѕРїСЂРѕРІРѕР¶РґРµРЅРёРµ РґР»СЏ РРџ Рё РћРћРћ</p>
            <div className="cards">
              {SERVICES.map(([t, d]) => (
                <article className="card" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-alt" id="pricing">
          <div className="container">
            <h2>РўР°СЂРёС„С‹</h2>
            <p className="section-sub">РџСЂРѕР·СЂР°С‡РЅС‹Рµ С†РµРЅС‹ Р±РµР· СЃРєСЂС‹С‚С‹С… РїР»Р°С‚РµР¶РµР№. РС‚РѕРіРѕРІР°СЏ СЃС‚РѕРёРјРѕСЃС‚СЊ Р·Р°РІРёСЃРёС‚ РѕС‚ РѕР±СЉС‘РјР° Р·Р°РґР°С‡ вЂ” РЅР°Р·РѕРІС‘Рј С‚РѕС‡РЅСѓСЋ С†РµРЅСѓ РґРѕ РЅР°С‡Р°Р»Р° СЂР°Р±РѕС‚С‹.</p>
            <div className="cards pricing-cards">
              {PLANS.map((p) => (
                <article className={'card pricing-card' + (p.featured ? ' featured' : '')} key={p.name}>
                  {p.featured && <span className="ribbon">РџРѕРїСѓР»СЏСЂРЅС‹Р№</span>}
                  <h3>{p.name}</h3>
                  <p className="price">{p.price}{p.per && <span>{p.per}</span>}</p>
                  <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  <a href="#request" className={'btn ' + (p.featured ? 'btn-primary' : 'btn-ghost')} data-plan={p.name}>Р’С‹Р±СЂР°С‚СЊ</a>
                </article>
              ))}
            </div>
            <p className="pricing-note">РќСѓР¶РµРЅ РёРЅРґРёРІРёРґСѓР°Р»СЊРЅС‹Р№ СЂР°СЃС‡С‘С‚? РћСЃС‚Р°РІСЊС‚Рµ Р·Р°СЏРІРєСѓ РёР»Рё РїРѕР·РІРѕРЅРёС‚Рµ: {PHONE}.</p>
          </div>
        </section>

        <section className="section section-alt" id="faq">
          <div className="container faq-container">
            <h2>Р§Р°СЃС‚С‹Рµ РІРѕРїСЂРѕСЃС‹</h2>
            {FAQ.map(([q, a]) => (
              <details className="faq" key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section" id="contacts">
          <div className="container">
            <h2>РљРѕРЅС‚Р°РєС‚С‹</h2>
            <div className="cards contact-cards">
              <div className="card">
                <h3>РўРµР»РµС„РѕРЅ</h3>
                <p><a href={PHONE_HREF}>{PHONE}</a><br />WhatsApp: <a href={WHATSAPP} target="_blank" rel="noopener">wa.me/79144027997</a></p>
              </div>
              <div className="card">
                <h3>E-mail</h3>
                <p><a href={'mailto:' + EMAIL}>{EMAIL}</a></p>
              </div>
              <div className="card">
                <h3>РђРґСЂРµСЃ</h3>
                <p>{ADDRESS}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* РњРѕРґР°Р»СЊРЅРѕРµ РѕРєРЅРѕ Р·Р°СЏРІРєРё */}
      <div
        className={'modal-overlay' + (modalOpen ? ' open' : '')}
        onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
        role="presentation"
      >
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" aria-label="Р—Р°РєСЂС‹С‚СЊ" onClick={() => setModalOpen(false)}>Г—</button>
          <h2 id="modal-title">РџРѕР»СѓС‡РёС‚СЊ СЂР°СЃС‡С‘С‚ СЃС‚РѕРёРјРѕСЃС‚Рё</h2>
          <p className="modal-sub">Р—Р°РїРѕР»РЅРёС‚Рµ С„РѕСЂРјСѓ вЂ” СЂР°СЃСЃС‡РёС‚Р°РµРј СЃС‚РѕРёРјРѕСЃС‚СЊ Рё РїСЂРѕРєРѕРЅСЃСѓР»СЊС‚РёСЂСѓРµРј.</p>
          <form className="form form-modal" onSubmit={submit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Р’Р°С€Рµ РёРјСЏ <span className="req">*</span></label>
                <input type="text" id="name" value={form.name} onChange={set('name')} placeholder="РРІР°РЅ РРІР°РЅРѕРІ" />
              </div>
              <div className="field">
                <label htmlFor="phone">РўРµР»РµС„РѕРЅ <span className="req">*</span></label>
                <input type="tel" id="phone" value={form.phone} onChange={set('phone')} placeholder="+7 (___) ___-__-__" autoComplete="tel" />
              </div>
              <div className="field">
                <label htmlFor="service">РРЅС‚РµСЂРµСЃСѓСЋС‰Р°СЏ СѓСЃР»СѓРіР°</label>
                <select id="service" value={form.service} onChange={set('service')}>
                  {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="message">РљРѕРјРјРµРЅС‚Р°СЂРёР№</label>
                <textarea id="message" rows="3" value={form.message} onChange={set('message')} placeholder="РљРѕСЂРѕС‚РєРѕ РѕРїРёС€РёС‚Рµ Р·Р°РґР°С‡Сѓ" />
              </div>
            </div>
            <label className="checkbox">
              <input type="checkbox" checked={form.consent} onChange={set('consent')} />
              <span>
                РЇ РґР°СЋ <a href={PRIVACY_HREF} target="_blank">СЃРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РјРѕРёС… РїРµСЂСЃРѕРЅР°Р»СЊРЅС‹С… РґР°РЅРЅС‹С…</a> (Р¤Р—-152)
                Рё СЃРѕРіР»Р°СЃРµРЅ СЃ <a href={PRIVACY_HREF} target="_blank">РїРѕР»РёС‚РёРєРѕР№ РєРѕРЅС„РёРґРµРЅС†РёР°Р»СЊРЅРѕСЃС‚Рё</a>. <span className="req">*</span>
              </span>
            </label>
            <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
              {sending ? 'РћС‚РїСЂР°РІР»СЏРµРјвЂ¦' : 'РћС‚РїСЂР°РІРёС‚СЊ Р·Р°СЏРІРєСѓ'}
            </button>
            {status.text && (
              <div className={'form-status ' + status.kind} role="status">{status.text}</div>
            )}
            <p className="modal-alt-contact">РР»Рё РїРѕР·РІРѕРЅРёС‚Рµ РЅР°Рј: <a href={PHONE_HREF}>{PHONE}</a></p>
          </form>
        </div>
      </div>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <b>Р‘РЈРҐР“РђР›РўР•Р Р  27</b><br />
            Р‘СѓС…РіР°Р»С‚РµСЂСЃРєРёРµ СѓСЃР»СѓРіРё, РҐР°Р±Р°СЂРѕРІСЃРє<br />
            СѓР». Р”Р·РµСЂР¶РёРЅСЃРєРѕРіРѕ, 65, РѕС„. 1313
          </div>
          <div>
            <a href={PHONE_HREF}>{PHONE}</a><br />
            <a href={'mailto:' + EMAIL}>{EMAIL}</a><br />
            <a href={WHATSAPP} target="_blank" rel="noopener">WhatsApp</a>
          </div>
          <div>
            <b>Р РµРєРІРёР·РёС‚С‹</b><br />
            {LEGAL.name}<br />
            РРќРќ {LEGAL.inn} В· РћР“Р Рќ {LEGAL.ogrn}<br />
            {LEGAL.legalAddress}
          </div>
          <div>
            <a href={PRIVACY_HREF}>РџРѕР»РёС‚РёРєР° РѕР±СЂР°Р±РѕС‚РєРё РџР”</a><br />
            <a href={PRIVACY_HREF}>РЎРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РџР”</a>
          </div>
        </div>
        <div className="container footer-bottom">
          В© 2026 Р‘РЈРҐР“РђР›РўР•Р Р  27 ({LEGAL.name}, РРќРќ {LEGAL.inn}, РћР“Р Рќ {LEGAL.ogrn}, СЂРµРі. {LEGAL.regDate}). Р’СЃРµ РїСЂР°РІР° Р·Р°С‰РёС‰РµРЅС‹. РРЅС„РѕСЂРјР°С†РёСЏ РЅР° СЃР°Р№С‚Рµ РЅРµ СЏРІР»СЏРµС‚СЃСЏ РїСѓР±Р»РёС‡РЅРѕР№ РѕС„РµСЂС‚РѕР№.
        </div>
      </footer>
    </div>
  );
}
