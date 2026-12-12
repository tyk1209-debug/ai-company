'use strict';

module.exports = `    /* ---- career service banner ---- */
    .career-banner {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
      border-radius: var(--radius);
      padding: 1.5rem 1.6rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.25rem;
      flex-wrap: wrap;
    }
    .career-banner-body { flex: 1; min-width: 0; }
    .career-banner-label {
      font-size: 0.65rem;
      font-weight: 700;
      color: rgba(255,255,255,0.45);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 0.35rem;
    }
    .career-banner-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #fff;
      margin: 0 0 0.4rem;
      line-height: 1.5;
    }
    .career-banner-desc {
      font-size: 0.82rem;
      color: rgba(255,255,255,0.65);
      line-height: 1.7;
      margin: 0;
    }
    .career-banner-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: #3b82f6;
      color: #fff;
      border-radius: 6px;
      padding: 0.65rem 1.25rem;
      font-size: 0.85rem;
      font-weight: 700;
      white-space: nowrap;
      text-decoration: none;
      transition: background 0.15s;
      flex-shrink: 0;
    }
    .career-banner-cta:hover { background: #2563eb; text-decoration: none; color: #fff; }
    @media (max-width: 640px) {
      .career-banner { flex-direction: column; align-items: flex-start; }
      .career-banner-cta { width: 100%; justify-content: center; }
    }

    .reference-books {
      background: linear-gradient(180deg, #fff 0%, #f8fbff 100%);
      border: 1px solid #dbe7f4;
      border-radius: var(--radius);
      padding: 1.35rem 1.4rem;
      margin-bottom: 1.5rem;
      box-shadow: var(--shadow-sm);
    }
    .reference-books-label {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--blue);
      margin-bottom: 0.65rem;
    }
    .reference-books-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--navy);
      margin-bottom: 0.45rem;
    }
    .reference-books-desc {
      font-size: 0.88rem;
      line-height: 1.8;
      color: var(--text-muted);
      margin-bottom: 0.8rem;
    }
    .reference-books-note {
      font-size: 0.75rem;
      line-height: 1.7;
      color: var(--text-light);
      margin-bottom: 1rem;
    }
    .reference-books-list {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.85rem;
    }
    .reference-book-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      border: 1px solid #e4ecf5;
      border-radius: 10px;
      padding: 0.95rem 1rem;
      background: #fff;
    }
    .reference-book-meta { min-width: 0; }
    .reference-book-name {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 0.35rem;
      line-height: 1.55;
    }
    .reference-book-copy {
      font-size: 0.82rem;
      line-height: 1.7;
      color: var(--text-muted);
    }
    .reference-book-link {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.6rem 1rem;
      border-radius: 999px;
      background: var(--blue);
      color: #fff;
      font-size: 0.8rem;
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
    }
    .reference-book-link:hover { background: #1d4ed8; text-decoration: none; color: #fff; }

    /* ---- sidebar follow widget ---- */
    .sidebar-follow {
      background: linear-gradient(135deg, var(--navy) 0%, #1e3a5f 100%);
      border-radius: var(--radius);
      padding: 1.25rem;
      text-align: center;
    }
    .sidebar-follow-title { font-size: 0.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
    .sidebar-follow-desc { font-size: 0.75rem; color: rgba(255,255,255,0.6); margin-bottom: 1rem; line-height: 1.5; }
    .sidebar-follow-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      background: #000;
      color: #fff;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0.5rem 1.1rem;
      border-radius: 20px;
      text-decoration: none;
      transition: background 0.15s;
    }
    .sidebar-follow-btn:hover { background: #333; text-decoration: none; color: #fff; }

    /* ---- category hero ---- */
    .cat-hero {
      color: var(--white);
      padding: 2.5rem 1.5rem;
    }
    .cat-hero-inner { max-width: 1200px; margin: 0 auto; }
    .cat-hero-breadcrumb {
      font-size: 0.78rem;
      color: rgba(255,255,255,0.5);
      margin-bottom: 0.75rem;
    }
    .cat-hero-breadcrumb a { color: rgba(255,255,255,0.5); }
    .cat-hero-breadcrumb a:hover { color: rgba(255,255,255,0.85); text-decoration: none; }
    .cat-hero-title {
      font-size: clamp(1.5rem, 4vw, 2.2rem);
      font-weight: 800;
      color: #fff;
      margin-bottom: 0.4rem;
    }
    .cat-hero-count { font-size: 0.875rem; color: rgba(255,255,255,0.6); }

    /* ---- static pages ---- */
    .static-page {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 2rem 2.5rem;
      box-shadow: var(--shadow-sm);
    }
    .static-page h1 { font-size: 1.6rem; font-weight: 700; color: var(--navy); margin-bottom: 1.5rem; }
    .static-page h2 { font-size: 1.1rem; font-weight: 700; color: var(--navy); margin: 1.75rem 0 0.75rem; }
    .static-page p, .static-page li { font-size: 0.9rem; line-height: 1.8; margin-bottom: 0.5rem; }
    .static-page ul { padding-left: 1.4rem; }

    /* ---- CTA block ---- */
    .cta-block {
      background:
        linear-gradient(135deg, rgba(10,22,40,0.88) 0%, rgba(15,42,74,0.85) 100%),
        url('./assets/cta-bg.png') center/cover no-repeat;
      padding: 4rem 1.5rem;
      text-align: center;
    }
    .cta-block-inner { max-width: 640px; margin: 0 auto; }
    .cta-block-title { font-size: 1.6rem; font-weight: 800; color: #fff; margin-bottom: 0.75rem; line-height: 1.35; }
    .cta-block-desc { font-size: 0.95rem; color: rgba(255,255,255,0.72); margin-bottom: 1.75rem; line-height: 1.7; }
    .cta-block-btn {
      display: inline-block;
      background: var(--blue);
      color: #fff;
      font-weight: 700;
      font-size: 0.95rem;
      padding: 0.75rem 2rem;
      border-radius: 6px;
      text-decoration: none;
      transition: background 0.15s, transform 0.15s;
    }
    .cta-block-btn:hover { background: #1d4ed8; transform: translateY(-1px); text-decoration: none; }

    /* ---- footer ---- */
    .site-footer {
      background: #0a1628;
      color: rgba(255,255,255,0.6);
      padding: 3rem 1.5rem 2rem;
      text-align: center;
      font-size: 0.8rem;
    }
    .footer-catchcopy { font-size: 0.875rem; color: rgba(255,255,255,0.75); margin-bottom: 1.25rem; font-weight: 500; }
    .footer-nav { margin-bottom: 1rem; }
    .footer-nav a { color: rgba(255,255,255,0.55); margin: 0 0.75rem; transition: color 0.15s; }
    .footer-nav a:hover { color: var(--white); }

    /* ---- pagination ---- */
    .pagination {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 2rem;
    }
    .pagination a, .pagination span {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.2rem;
      height: 2.2rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      font-size: 0.875rem;
      background: var(--white);
      color: var(--text);
    }
    .pagination .active {
      background: var(--blue);
      color: var(--white);
      border-color: var(--blue);
      font-weight: 700;
    }


    /* ---- sidebar ---- */
    .content-with-sidebar { display: grid; grid-template-columns: 1fr 280px; gap: 2.5rem; align-items: start; }
    .sidebar { position: sticky; top: 4.5rem; }
    .sidebar-widget {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.25rem;
      box-shadow: var(--shadow-sm);
      margin-bottom: 1.25rem;
    }
    .sidebar-widget-title {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--navy);
      border-left: 3px solid var(--blue);
      padding-left: 0.6rem;
      margin-bottom: 1rem;
      letter-spacing: 0.03em;
    }
    .sidebar-category-list { list-style: none; padding: 0; margin: 0; }
    .sidebar-category-list li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.4rem 0;
      border-bottom: 1px solid #f5f7fa;
      font-size: 0.82rem;
    }
    .sidebar-category-list li:last-child { border-bottom: none; }
    .sidebar-category-list a { color: var(--text); }
    .sidebar-category-list a:hover { color: var(--blue); text-decoration: none; }
    .sidebar-category-count {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 0.1rem 0.5rem;
      font-size: 0.7rem;
      color: var(--text-muted);
    }
    .sidebar-about { font-size: 0.82rem; line-height: 1.75; color: var(--text-muted); }
    .sidebar-widget-intro { margin-bottom: 0.85rem; }
    .sidebar-widget-intro-wide { margin-bottom: 0.9rem; }
    .sidebar-widget-cta { margin-top: 0.9rem; }
    .sidebar-widget-stack { display: flex; flex-direction: column; }
    .sidebar-widget-entry {
      padding: 0.9rem 0;
      border-top: 1px solid rgba(15, 23, 42, 0.08);
    }
    .sidebar-widget-entry-title {
      margin-bottom: 0.45rem;
      color: var(--text);
      font-weight: 700;
    }
    .sidebar-widget-entry-copy { margin-bottom: 0.75rem; }
    .sidebar-recent-list { list-style: none; padding: 0; margin: 0; }
    .sidebar-recent-list li { padding: 0.45rem 0; border-bottom: 1px solid #f5f7fa; font-size: 0.8rem; line-height: 1.5; }
    .sidebar-recent-list li:last-child { border-bottom: none; }
    .sidebar-recent-list a { color: var(--text); }
    .sidebar-recent-list a:hover { color: var(--blue); text-decoration: none; }
    .sidebar-daily-list,
    .sidebar-daily-list li {
      list-style: none !important;
      padding-left: 0;
      margin-left: 0;
    }
    .sidebar-daily-list li::marker {
      content: '';
    }

    /* ---- featured section ---- */
    .featured-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: auto auto;
      gap: 1.25rem;
      margin-bottom: 3rem;
    }
    .featured-main { grid-row: 1 / 3; }
    .featured-card {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      display: flex;
      flex-direction: column;
      cursor: pointer;
    }
    .featured-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-hover); }
    .featured-thumb {
      height: 140px;
      background: linear-gradient(135deg, var(--navy-mid) 0%, var(--blue) 100%);
      position: relative;
      display: flex;
      align-items: flex-end;
      padding: 0.75rem;
      flex-shrink: 0;
    }
    .featured-main .featured-thumb { height: 220px; }
    .featured-body { padding: 1.1rem 1.25rem 1.25rem; flex: 1; display: flex; flex-direction: column; }
    .featured-title { font-size: 1rem; font-weight: 700; line-height: 1.5; margin-bottom: 0.5rem; color: var(--text); }
    .featured-main .featured-title { font-size: 1.15rem; font-weight: 800; }
    .featured-title a { color: inherit; }
    .featured-title a:hover { color: var(--blue); text-decoration: none; }
    .featured-excerpt {
      font-size: 0.84rem; color: var(--text-muted); line-height: 1.65; margin-bottom: 0.75rem;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; flex: 1;
    }
    .featured-meta { display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; color: var(--text-light); }
    .latest-section-title { margin-top: 0.5rem; }

    /* ---- responsive ---- */
    @media (max-width: 900px) {
      .hero-inner { grid-template-columns: 1fr; gap: 2rem; padding: 3rem 1.5rem; }
      .hero-right { max-width: 560px; }
      .featured-grid { grid-template-columns: 1fr; }
      .featured-main { grid-row: auto; }
      .content-with-sidebar { grid-template-columns: 1fr; }
      .sidebar { position: static; top: 0; }
      .article-layout { grid-template-columns: 1fr; padding: 1.5rem 0 3rem; }
      .article-body-wrap { padding: 1.4rem 1.6rem; }
      .article-hero-actions { gap: 0.5rem; }
      .article-keypoints { padding: 1.25rem; }
      .article-insight-grid { grid-template-columns: 1fr; }
      .article-comparison-table { min-width: 100%; }
      .article-related-grid { grid-template-columns: 1fr; }
      .guide-grid { grid-template-columns: 1fr; }
      .guide-books-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .article-list { grid-template-columns: 1fr; }
      .hero-subs { grid-template-columns: 1fr; }
      nav a { margin-left: 0.75rem; font-size: 0.78rem; }
      nav a.nav-hide-sp { display: none; }
      .article-detail { padding: 1.5rem; }
      .static-page { padding: 1.25rem; }
      .site-tagline { display: none; }
      .article-body-wrap { padding: 1.2rem 1.1rem; }
      .article-body { font-size: 0.98rem; line-height: 1.95; }
      .article-section-h2 { margin: 2rem 0 0.85rem; padding: 0.65rem 0.9rem; }
      .mid-related-card { flex-direction: column; align-items: flex-start; }
      .article-hero-actions { flex-direction: column; }
      .article-hero-btn {
        width: 100%;
        justify-content: center;
        min-height: 44px;
      }
      .article-share-footer { flex-direction: column; align-items: stretch; }
      .share-btn-large, .back-btn {
        width: 100%;
        justify-content: center;
        min-height: 44px;
        display: inline-flex;
        align-items: center;
      }
      .article-tags-row { gap: 0.6rem; }
      .article-tag { width: auto; min-height: 44px; display: inline-flex; align-items: center; }
      .reference-book-item { flex-direction: column; }
      .reference-book-link { width: 100%; }
    }
    @media (max-width: 480px) {
      nav a { font-size: 0.75rem; margin-left: 0.6rem; }
      .hero-stats { gap: 1.25rem; }
    }`;
