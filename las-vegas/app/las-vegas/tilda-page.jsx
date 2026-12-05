'use client';

import { useEffect, useRef } from 'react';
import h0 from './html/html-part-0';
import h1 from './html/html-part-1';
import h2 from './html/html-part-2';
import h3 from './html/html-part-3';
import h4 from './html/html-part-4';
import h5 from './html/html-part-5';
import c0 from './css/css-part-0';
import c1 from './css/css-part-1';
import c2 from './css/css-part-2';
import c3 from './css/css-part-3';
import c4 from './css/css-part-4';
import c5 from './css/css-part-5';
import c6 from './css/css-part-6';
import c7 from './css/css-part-7';
import j0 from './js/js-part-0';
import j1 from './js/js-part-1';
import j2 from './js/js-part-2';
import j3 from './js/js-part-3';
import j4 from './js/js-part-4';
import j5 from './js/js-part-5';
import j6 from './js/js-part-6';
import j7 from './js/js-part-7';
import j8 from './js/js-part-8';
import j9 from './js/js-part-9';
import j10 from './js/js-part-10';
import j11 from './js/js-part-11';

const TILDA_CSS =
  c0 +
  c1 +
  c2 +
  c3 +
  c4 +
  c5 +
  c6 +
  c7 +
  '';

const TILDA_HTML =
  h0 +
  h1 +
  h2 +
  h3 +
  h4 +
  h5 +
  '';

const TILDA_JS =
  j0 +
  j1 +
  j2 +
  j3 +
  j4 +
  j5 +
  j6 +
  j7 +
  j8 +
  j9 +
  j10 +
  j11 +
  '';

export default function TildaPage() {
  const injected = useRef(false);

  useEffect(() => {
    if (injected.current) return;
    injected.current = true;

    const style = document.createElement('style');
    style.id = 'tilda-all-css';
    style.textContent = TILDA_CSS;
    document.head.appendChild(style);

    // выполнить tilda-скрипты последовательно
    try {
      // eslint-disable-next-line no-new-func
      const run = new Function(TILDA_JS);
      run();
    } catch (e) {
      console.error('Tilda JS error', e);
    }
  }, []);

  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: TILDA_HTML }} />
    </>
  );
}