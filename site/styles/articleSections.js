'use strict';

module.exports = `    /* ---- mid-article related card ---- */
    .mid-related-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: var(--blue-pale);
      border: 1px solid rgba(37,99,235,0.15);
      border-left: 3px solid var(--blue);
      border-radius: 0 8px 8px 0;
      padding: 0.9rem 1.1rem;
      margin: 1.75rem 0;
    }
    .mid-related-label {
      flex-shrink: 0;
      font-size: 0.65rem;
      font-weight: 700;
      color: var(--blue);
      text-transform: uppercase;
      letter-spacing: 0.07em;
    }
    .mid-related-link {
      flex: 1;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--text);
      line-height: 1.4;
    }
    .mid-related-link:hover { color: var(--blue); }
    .glossary-link {
      color: var(--navy);
      border-bottom: 1px dotted var(--blue);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.15s ease, border-color 0.15s ease;
    }
    .glossary-link:hover {
      color: var(--blue);
      border-bottom-color: var(--navy);
    }
    .cluster-news-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.75rem;
    }
    .cluster-news-item {
      border-left: 3px solid var(--blue);
      background: var(--blue-pale);
      border-radius: 0 8px 8px 0;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .cluster-news-item:hover { background: rgba(37,99,235,0.14); transform: translateX(2px); }
    .cluster-news-link {
      display: block;
      padding: 0.85rem 1.1rem;
      color: var(--text);
      text-decoration: none;
    }
    .cluster-news-meta {
      font-size: 0.72rem;
      color: var(--blue);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 0.25rem;
    }
    .cluster-news-title {
      font-size: 0.98rem;
      font-weight: 600;
      color: var(--navy);
      line-height: 1.45;
    }
    .cluster-news-excerpt {
      font-size: 0.82rem;
      color: var(--text-muted);
      line-height: 1.55;
      margin-top: 0.35rem;
    }
    .cmp-table-wrapper {
      overflow-x: auto;
      margin: 1.5rem 0 2rem;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
    }
    .cmp-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.85rem;
      min-width: 980px;
    }
    .cmp-table th, .cmp-table td {
      padding: 0.7rem 0.85rem;
      text-align: left;
      vertical-align: top;
      border-bottom: 1px solid #e5e7eb;
      border-right: 1px solid #f1f5f9;
    }
    .cmp-table thead th {
      background: var(--navy);
      color: #fff;
      font-weight: 700;
      position: sticky;
      top: 0;
      z-index: 2;
    }
    .cmp-table th.cmp-criterion {
      background: var(--navy-mid);
      min-width: 180px;
    }
    .cmp-tool-name { display: block; font-size: 0.95rem; }
    .cmp-tool-vendor { display: block; font-size: 0.7rem; opacity: 0.75; font-weight: 500; margin-top: 0.15rem; }
    .cmp-row-label {
      background: var(--blue-pale);
      font-weight: 600;
      color: var(--navy);
      min-width: 180px;
    }
    .cmp-note {
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 400;
      margin-top: 0.3rem;
      line-height: 1.4;
    }
    .cmp-table tbody tr:hover { background: #fafbff; }
    .vendor-nav {
      margin: 1.25rem 0 2.5rem;
      padding: 1.25rem 1.5rem;
      background: var(--blue-pale);
      border-radius: 10px;
      border-left: 4px solid var(--blue);
    }
    .vendor-nav-title {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--navy);
      margin: 0 0 0.75rem;
      letter-spacing: 0.04em;
    }
    .vendor-nav ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .vendor-nav a {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.85rem;
      background: #fff;
      border: 1px solid #dbeafe;
      border-radius: 999px;
      font-size: 0.85rem;
      color: var(--navy);
      text-decoration: none;
      font-weight: 600;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .vendor-nav a:hover { background: var(--blue); color: #fff; border-color: var(--blue); }
    .vendor-nav-count {
      font-size: 0.7rem;
      background: var(--blue);
      color: #fff;
      padding: 0.05rem 0.45rem;
      border-radius: 999px;
      font-weight: 700;
    }
    .vendor-nav a:hover .vendor-nav-count { background: #fff; color: var(--blue); }
    .vendor-block { margin-top: 2.5rem; }
    .vendor-block-title {
      font-size: 1.4rem;
      color: var(--navy);
      border-bottom: 2px solid var(--blue);
      padding-bottom: 0.5rem;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .vendor-count {
      font-size: 0.75rem;
      background: var(--blue);
      color: #fff;
      padding: 0.15rem 0.65rem;
      border-radius: 999px;
      font-weight: 700;
    }
    .vendor-timeline {
      list-style: none;
      margin: 0;
      padding: 0 0 0 0.75rem;
      border-left: 2px solid #e0e7ff;
    }
    .vendor-timeline-item {
      position: relative;
      padding: 0.55rem 0 0.55rem 1.1rem;
    }
    .vendor-timeline-item::before {
      content: '';
      position: absolute;
      left: -0.42rem;
      top: 1.1rem;
      width: 0.65rem;
      height: 0.65rem;
      background: var(--blue);
      border-radius: 50%;
      box-shadow: 0 0 0 3px #fff;
    }
    .vendor-timeline-date {
      display: inline-block;
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 600;
      letter-spacing: 0.04em;
      margin-bottom: 0.2rem;
    }
    .vendor-timeline-content {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
      flex-wrap: wrap;
    }
    .vendor-timeline-title {
      color: var(--navy);
      font-weight: 600;
      text-decoration: none;
      line-height: 1.45;
      font-size: 0.95rem;
    }
    .vendor-timeline-title:hover { color: var(--blue); text-decoration: underline; }
    .vendor-timeline-cat {
      font-size: 0.7rem;
      background: rgba(37,99,235,0.1);
      color: var(--blue);
      padding: 0.1rem 0.55rem;
      border-radius: 4px;
      font-weight: 600;
    }
    .glossary-toc {
      margin: 1.5rem 0 2.5rem;
      padding: 1.5rem;
      background: #f8fafc;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
    }
    .glossary-toc-title {
      font-size: 1.1rem;
      color: var(--navy);
      margin: 0 0 1.25rem;
    }
    .glossary-toc-block { margin-bottom: 1.25rem; }
    .glossary-toc-block:last-child { margin-bottom: 0; }
    .glossary-toc-cat {
      font-size: 0.85rem;
      color: var(--blue);
      margin: 0 0 0.5rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .glossary-toc-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem 0.8rem;
    }
    .glossary-toc-list a {
      color: var(--navy);
      text-decoration: none;
      font-size: 0.85rem;
      padding: 0.25rem 0.6rem;
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .glossary-toc-list a:hover { background: var(--blue); color: #fff; border-color: var(--blue); }
    .glossary-section { margin-top: 3rem; }
    .glossary-cat-title {
      font-size: 1.5rem;
      color: var(--navy);
      border-bottom: 3px solid var(--blue);
      padding-bottom: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .glossary-term {
      margin-bottom: 1.75rem;
      padding: 1.25rem 1.5rem;
      background: #fff;
      border: 1px solid #e2e8f0;
      border-left: 4px solid var(--blue);
      border-radius: 0 10px 10px 0;
    }
    .glossary-term-name {
      font-size: 1.15rem;
      color: var(--navy);
      margin: 0 0 0.4rem;
      display: flex;
      align-items: baseline;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .glossary-term-reading {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .glossary-term-aliases {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }
    .glossary-term-short {
      font-size: 0.95rem;
      color: var(--navy);
      margin: 0 0 0.6rem;
      line-height: 1.55;
    }
    .glossary-term-detail {
      font-size: 0.9rem;
      color: var(--text);
      line-height: 1.75;
      margin: 0;
    }
    .mid-related-cat {
      flex-shrink: 0;
      font-size: 0.65rem;
      background: rgba(37,99,235,0.1);
      color: var(--blue);
      padding: 0.15rem 0.5rem;
      border-radius: 3px;
      font-weight: 600;
    }

    /* ---- editorial card ---- */
    .article-editorial {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 1px solid #fde68a;
      border-left: 4px solid #f59e0b;
      border-radius: 0 var(--radius) var(--radius) 0;
      padding: 1.25rem 1.5rem;
      margin-bottom: 1.5rem;
    }
    .article-editorial-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.6rem;
    }
    .article-editorial-icon { font-size: 1rem; }
    .article-editorial-title {
      font-size: 0.78rem;
      font-weight: 700;
      color: #92400e;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .article-editorial-text {
      font-size: 0.9rem;
      line-height: 1.85;
      color: #78350f;
    }
    .article-editorial-text p { margin: 0 0 0.75rem; }
    .article-editorial-text p:last-child { margin-bottom: 0; }

    /* ---- source card ---- */
    .article-source-card {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem 1.25rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .article-source-card-label {
      font-size: 0.68rem;
      font-weight: 700;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.07em;
      white-space: nowrap;
    }
    .article-source-card-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex: 1;
      flex-wrap: wrap;
    }
    .article-source-card-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text);
    }
    .article-source-card-link {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--blue);
    }

    /* ---- tags row ---- */
    .article-tags-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 1.5rem;
    }
    .article-tags-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .article-tag {
      font-size: 0.78rem;
      font-weight: 700;
      padding: 0.45rem 0.8rem;
      border-radius: 999px;
      background: #e8eef8;
      color: var(--text);
      text-decoration: none;
      border: 1px solid #d7e2f0;
    }
    .article-tag:hover { background: var(--blue); color: #fff; text-decoration: none; }
    .article-tag--source {
      background: #f1f5f9;
      color: var(--text-muted);
      cursor: default;
    }

    /* ---- share footer ---- */
    .article-share-footer {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }
    .share-btn-large {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: #1d9bf0;
      color: #fff;
      border-radius: 6px;
      padding: 0.55rem 1.25rem;
      font-size: 0.875rem;
      font-weight: 700;
      text-decoration: none;
      transition: background 0.15s;
    }
    .share-btn-large:hover { background: #1a8cd8; text-decoration: none; color: #fff; }
    .back-btn { font-size: 0.875rem; color: var(--text-muted); }
    .back-btn:hover { color: var(--blue); }

    .article-rail {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
    }
    .article-related-group { margin-top: 0.25rem; }
    .article-related-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    .guide-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
      align-items: stretch;
    }
    .guide-card {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .guide-card .card-thumb {
      flex-shrink: 0;
      aspect-ratio: 16 / 9;
    }
    .guide-card-body {
      padding: 1.1rem 1.15rem 1.2rem;
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      flex: 1;
    }
    .guide-card-kicker {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--blue);
      text-transform: uppercase;
    }
    .guide-card-title {
      font-size: 1.05rem;
      line-height: 1.45;
      color: var(--navy);
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: calc(1.45em * 2);
    }
    .guide-card-excerpt {
      font-size: 0.93rem;
      line-height: 1.8;
      color: var(--text-muted);
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: calc(1.8em * 3);
      flex: 1;
    }
    .guide-card-link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 700;
      color: var(--blue);
      text-decoration: none;
      margin-top: auto;
    }
    .guide-card-link:hover { text-decoration: none; }
    .guide-intro {
      background: linear-gradient(180deg, #fff 0%, #f8fbff 100%);
      border: 1px solid #dbe7f4;
      border-radius: var(--radius);
      padding: 1.05rem 1.25rem 0.95rem;
      margin-bottom: 1.5rem;
      box-shadow: var(--shadow-sm);
    }
    .guide-intro .reference-books-title {
      margin-top: 0;
      margin-bottom: 0.35rem;
    }
    .guide-intro .reference-books-desc {
      margin-bottom: 0;
    }
    .guide-section {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.35rem 1.4rem;
      margin-bottom: 1rem;
      box-shadow: var(--shadow-sm);
    }
    .guide-section h2 {
      font-size: 1.1rem;
      color: var(--navy);
      margin-bottom: 0.75rem;
    }
    .guide-section p {
      margin: 0;
      color: var(--text);
      line-height: 1.95;
    }
    .guide-section ul {
      margin: 0;
      padding-left: 1.25rem;
      color: var(--text);
    }
    .guide-section li + li { margin-top: 0.55rem; }
    .guide-source-list {
      margin-top: 0.85rem !important;
    }
    .guide-source-list a {
      color: var(--blue);
      text-decoration: none;
    }
    .guide-source-list a:hover {
      text-decoration: underline;
    }
    .guide-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      margin-top: 0.9rem;
    }
    .guide-links a {
      display: inline-flex;
      align-items: center;
      min-height: 40px;
      padding: 0.55rem 0.85rem;
      border-radius: 999px;
      background: var(--blue-pale);
      color: var(--blue);
      font-weight: 700;
      text-decoration: none;
    }
    .guide-links a:hover { text-decoration: none; background: rgba(37,99,235,0.13); }
    .guide-compare-wrap {
      margin-top: 0.9rem;
      overflow-x: auto;
      border: 1px solid #e4ecf5;
      border-radius: 12px;
    }
    .guide-compare-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 620px;
      background: #fff;
    }
    .guide-compare-table th,
    .guide-compare-table td {
      padding: 0.9rem 0.95rem;
      text-align: left;
      vertical-align: top;
      border-bottom: 1px solid #e9eff6;
      font-size: 0.9rem;
      line-height: 1.8;
    }
    .guide-compare-table thead th {
      background: #f8fbff;
      color: var(--navy);
      font-weight: 800;
    }
    .guide-compare-table tbody tr:last-child td {
      border-bottom: none;
    }
    .guide-compare-table tbody td:first-child {
      width: 24%;
      font-weight: 700;
      color: var(--navy);
      background: #fcfdff;
    }
    .guide-books {
      background: linear-gradient(180deg, #fff 0%, #f8fbff 100%);
      border: 1px solid #dbe7f4;
      border-radius: var(--radius);
      padding: 1.35rem 1.4rem;
      box-shadow: var(--shadow-sm);
    }
    .guide-books-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.9rem;
      margin-top: 1rem;
    }
    .guide-book-card {
      border: 1px solid #e4ecf5;
      border-radius: 10px;
      background: #fff;
      padding: 1rem;
    }
    .guide-book-audience {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.55rem;
      border-radius: 999px;
      background: var(--blue-pale);
      color: var(--blue);
      font-size: 0.72rem;
      font-weight: 700;
      margin-bottom: 0.65rem;
    }
    .guide-book-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--navy);
      margin-bottom: 0.45rem;
    }
    .guide-book-desc {
      font-size: 0.88rem;
      line-height: 1.8;
      color: var(--text-muted);
      margin-bottom: 0.9rem;
    }
    .guide-book-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 42px;
      padding: 0.7rem 1rem;
      border-radius: 999px;
      background: var(--navy);
      color: #fff;
      font-weight: 700;
      text-decoration: none;
    }
    .guide-book-link:hover { text-decoration: none; opacity: 0.9; }
    .article-related-card {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .article-related-card .card-thumb { height: 110px; }
    .article-related-card .card-body { padding: 1rem 1.1rem 1.05rem; }
`;
