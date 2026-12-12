'use strict';

module.exports = `    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --navy: #0f172a;
      --navy-mid: #1e3a5f;
      --blue: #2563eb;
      --blue-light: #60a5fa;
      --blue-pale: rgba(37,99,235,0.08);
      --text: #111827;
      --text-muted: #6b7280;
      --text-light: #9ca3af;
      --border: #e8edf4;
      --bg: #f1f5f9;
      --white: #ffffff;
      --shadow-sm: 0 2px 8px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05);
      --shadow-hover: 0 14px 36px rgba(0,0,0,0.13), 0 4px 12px rgba(37,99,235,0.1);
      --radius: 12px;
      --radius-sm: 6px;
    }

    html, body { overflow-x: hidden; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue',
                   Arial, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
      font-size: 16px;
      line-height: 1.7;
      color: var(--text);
      background: var(--bg);
    }

    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }

    a { color: var(--blue); text-decoration: none; }
    a:hover { text-decoration: underline; }

    /* ---- header ---- */
    .site-header { background: var(--navy); color: var(--white); padding: 0 1.5rem; }
    .header-inner { max-width: 1200px; margin: 0 auto; padding: 0.75rem 0; }
    .header-logo-link {
      display: inline-flex; align-items: center; gap: 0.6rem;
      text-decoration: none;
    }
    .header-logo-link:hover { text-decoration: none; opacity: 0.85; }
    .logo-img { height: 26px; width: auto; display: block; flex-shrink: 0; }
    .header-site-name {
      font-size: 1rem; font-weight: 800; color: var(--white);
      letter-spacing: 0.08em;
    }

    /* ---- hero ---- */
    .hero {
      background:
        linear-gradient(135deg, rgba(10,22,40,0.93) 0%, rgba(15,42,74,0.88) 50%, rgba(13,31,60,0.93) 100%),
        url('./assets/hero-main.png') center/cover no-repeat;
      color: var(--white);
      position: relative;
      overflow: hidden;
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(59,130,246,0.06) 1px, transparent 1px),
        linear-gradient(90deg, rgba(59,130,246,0.06) 1px, transparent 1px);
      background-size: 64px 64px;
      pointer-events: none;
    }
    .hero-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 4rem 1.5rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
      align-items: center;
      position: relative;
      z-index: 1;
    }
    .hero-label {
      display: inline-flex;
      align-items: center;
      background: rgba(37,99,235,0.18);
      border: 1px solid rgba(96,165,250,0.35);
      border-radius: 20px;
      padding: 0.3rem 1rem;
      font-size: 0.78rem;
      color: #93c5fd;
      font-weight: 600;
      letter-spacing: 0.04em;
      margin-bottom: 1.25rem;
    }
    .hero-title {
      font-size: clamp(1.6rem, 3.5vw, 2.4rem);
      font-weight: 800;
      line-height: 1.3;
      color: #fff;
      margin-bottom: 1rem;
      letter-spacing: -0.01em;
    }
    .hero-title em { color: #60a5fa; font-style: normal; }
    .hero-desc {
      font-size: 0.95rem;
      color: rgba(255,255,255,0.65);
      line-height: 1.75;
      margin-bottom: 2rem;
      max-width: 440px;
    }
    .hero-stats { display: flex; gap: 2rem; flex-wrap: wrap; }
    .hero-stat { text-align: center; }
    .hero-stat strong {
      display: block;
      font-size: 1.6rem;
      font-weight: 800;
      color: #60a5fa;
      line-height: 1;
      letter-spacing: -0.02em;
    }
    .hero-stat span {
      display: block;
      font-size: 0.72rem;
      color: rgba(255,255,255,0.5);
      margin-top: 0.25rem;
    }
    .hero-right { display: flex; flex-direction: column; gap: 0.75rem; }
    .hero-featured-label {
      font-size: 0.7rem;
      font-weight: 700;
      color: rgba(255,255,255,0.4);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 0.15rem;
    }
    /* hero right - main article (large) */
    .hero-main {
      display: block;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.18);
      border-radius: 10px;
      padding: 1.25rem;
      text-decoration: none;
      transition: background 0.2s, border-color 0.2s;
      margin-bottom: 0.75rem;
    }
    .hero-main:hover { background: rgba(255,255,255,0.13); border-color: rgba(96,165,250,0.55); text-decoration: none; }
    .hero-main-cat { font-size: 0.7rem; font-weight: 700; color: #60a5fa; text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 0.5rem; }
    .hero-main-title { font-size: 1.25rem; font-weight: 800; color: #fff; line-height: 1.4; margin-bottom: 0.5rem; }
    .hero-main-excerpt {
      font-size: 0.82rem; color: rgba(255,255,255,0.65); line-height: 1.6; margin-bottom: 0.5rem;
      display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
    }
    .hero-main-meta { font-size: 0.7rem; color: rgba(255,255,255,0.4); }
    /* hero right - sub articles (small 2-col) */
    .hero-subs { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .hero-sub {
      display: block;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 0.875rem 1rem;
      text-decoration: none;
      transition: background 0.2s, border-color 0.2s;
    }
    .hero-sub:hover { background: rgba(255,255,255,0.09); border-color: rgba(96,165,250,0.4); text-decoration: none; }
    .hero-sub-cat { font-size: 0.65rem; font-weight: 700; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.3rem; }
    .hero-sub-title {
      font-size: 0.8rem; font-weight: 700; color: rgba(255,255,255,0.85); line-height: 1.4;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .hero-sub-meta { font-size: 0.65rem; color: rgba(255,255,255,0.35); margin-top: 0.35rem; }
    .reading-time { color: var(--text-light); font-size: 0.78rem; margin-bottom: 1rem; }

    /* ---- category nav ---- */
    .category-nav-wrapper {
      background: var(--white);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .category-nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 1.5rem; }
    .category-nav {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      padding: 0.875rem 0;
    }
    .category-nav::-webkit-scrollbar { display: none; }
    .cat-tab {
      background: none;
      border: 1.5px solid var(--border);
      border-radius: 20px;
      padding: 0.35rem 1rem;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
      font-family: inherit;
      line-height: 1;
    }
    .cat-tab:hover { border-color: var(--blue); color: var(--blue); background: var(--blue-pale); }
    .cat-tab.active { background: var(--blue); border-color: var(--blue); color: var(--white); }

    /* ---- layout ---- */
    .container { max-width: 1200px; margin: 0 auto; padding: 0 1.5rem; }
    .main-content { padding: 2.5rem 0 4rem; }
    .section-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--navy);
      border-left: 3px solid var(--blue);
      padding-left: 0.75rem;
      margin-bottom: 1.5rem;
      letter-spacing: 0.02em;
    }

    /* ---- article card ---- */
    .article-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.25rem; }
    .article-card {
      background: var(--white);
      border: 1px solid #e2e8f0;
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      display: flex;
      flex-direction: column;
    }
    .article-card:hover { transform: translateY(-8px); box-shadow: var(--shadow-hover); cursor: pointer; }
    .article-card--lead {
      border-color: #bfdbfe;
      box-shadow: 0 14px 34px rgba(37,99,235,0.12), 0 4px 12px rgba(15,23,42,0.06);
    }
    .article-card--lead .card-thumb { height: 150px; }
    .article-card--lead .card-title { font-size: 1.14rem; }
    .article-card-kicker {
      display: inline-flex;
      align-items: center;
      font-size: 0.68rem;
      font-weight: 700;
      color: var(--blue);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 0.55rem;
    }
    .card-thumb {
      height: 150px;
      background: linear-gradient(135deg, var(--navy-mid) 0%, var(--blue) 100%);
      position: relative;
      flex-shrink: 0;
    }
    .card-thumb-badge { position: absolute; bottom: 0.625rem; left: 0.75rem; z-index: 1; }
    .card-thumb .badge,
    .featured-thumb .badge {
      background: rgba(15,23,42,0.78);
      color: #fff;
      border-color: rgba(255,255,255,0.16);
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
      text-shadow: 0 1px 2px rgba(0,0,0,0.18);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }
    .card-body { padding: 1.1rem 1.25rem 1.25rem; display: flex; flex-direction: column; flex: 1; }
    .card-meta { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
    .badge {
      display: inline-block;
      background: var(--blue-pale);
      color: var(--blue);
      border: 1px solid rgba(37,99,235,0.18);
      padding: 0.15rem 0.6rem;
      border-radius: 20px;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      flex-shrink: 0;
    }
    .card-title { font-size: 1.05rem; font-weight: 700; line-height: 1.5; margin-bottom: 0.5rem; color: var(--text); }
    .card-title a { color: inherit; }
    .card-title a:hover { color: var(--blue); text-decoration: none; }
    .original-title { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.75rem; font-style: italic; }
    .card-excerpt {
      font-size: 0.84rem;
      color: var(--text-muted);
      line-height: 1.65;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }
    .card-footer {
      margin-top: 1rem;
      padding-top: 0.75rem;
      border-top: 1px solid #f0f2f5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .card-meta-info { display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; color: var(--text-light); }
    .card-meta-sep { color: var(--border); }
    .card-footer-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .read-more { color: var(--blue) !important; font-weight: 600; font-size: 0.82rem; }
    .hero-main-cta { font-size: 0.8rem; font-weight: 700; color: #60a5fa; margin-top: 0.75rem; letter-spacing: 0.03em; }
    .card-read-more {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--blue);
      text-decoration: none;
      transition: color 0.15s;
      white-space: nowrap;
    }
    .card-read-more:hover { color: #1d4ed8; text-decoration: none; }

    /* ---- share button ---- */
    .share-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      background: #1d9bf0;
      color: #fff;
      border-radius: 20px;
      padding: 0.2rem 0.7rem;
      font-size: 0.72rem;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.15s;
      white-space: nowrap;
    }
    .share-btn:hover { background: #1a8cd8; text-decoration: none; color: #fff; }
`;
