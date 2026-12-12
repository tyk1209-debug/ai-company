'use strict';

module.exports = `    /* ---- article detail ---- */
    .article-detail {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 2.5rem;
      box-shadow: var(--shadow-sm);
    }
    .article-detail h1 {
      font-size: clamp(1.3rem, 3vw, 1.9rem);
      font-weight: 800;
      line-height: 1.4;
      margin-bottom: 1rem;
      color: var(--navy);
      letter-spacing: -0.01em;
    }
    .article-detail .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      font-size: 0.82rem;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--border);
      align-items: center;
    }
    .article-body { font-size: 1rem; line-height: 2; }
    .article-body p { margin-bottom: 1.2rem; }
    .article-body pre {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 1rem;
      overflow-x: auto;
      font-size: 0.85rem;
    }
    .source-box {
      margin-top: 2rem;
      padding: 1rem 1.25rem;
      background: #f8f9fb;
      border: 1px solid var(--border);
      border-left: 3px solid var(--blue);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      font-size: 0.875rem;
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .source-box::before {
      content: '';
      display: inline-block;
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      margin-top: 0.15rem;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-size: contain;
    }
    .source-box a { font-weight: 600; word-break: break-all; }

    /* ---- affiliate box ---- */
    .affiliate-box {
      margin-top: 1.5rem;
      padding: 1rem 1.25rem;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      font-size: 0.875rem;
    }
    .affiliate-box p {
      color: #92400e;
      font-size: 0.75rem;
      margin-bottom: 0.5rem;
    }
    .affiliate-link {
      display: block;
      color: #b45309;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    .affiliate-link:hover { color: #92400e; }

    /* ---- post-text display ---- */
    .ai-comment-label {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--blue);
      text-transform: uppercase;
      letter-spacing: 0.07em;
      margin-bottom: 1.25rem;
      padding: 0.25rem 0.75rem;
      border: 1px solid rgba(37,99,235,0.25);
      border-radius: 20px;
      background: rgba(37,99,235,0.06);
    }
    .post-text-box {
      white-space: pre-wrap;
      background: #f0f4ff;
      border-left: 4px solid var(--blue);
      border-radius: 0 8px 8px 0;
      padding: 1.25rem 1.5rem;
      font-size: 0.9rem;
      line-height: 1.75;
    }
    .ai-summary {
      background: transparent;
      border-left: none;
      padding: 0;
      font-size: 1rem;
      line-height: 2;
    }
    .ai-summary p { margin: 0 0 1.2rem; color: var(--text); }
    .ai-summary p:last-child { margin-bottom: 0; }
    .ai-section-header {
      margin: 2rem 0 0.75rem;
    }
    .ai-section-header:first-child { margin-top: 0; }
    .ai-section-label {
      display: inline-flex;
      align-items: center;
      background: var(--navy);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 0.22rem 0.85rem;
      border-radius: 4px;
      letter-spacing: 0.05em;
    }
    .footer-article-count { font-size: 0.8rem; color: rgba(255,255,255,0.45); margin-bottom: 0.5rem; }

    /* ---- breadcrumb ---- */
    .breadcrumb {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 1.25rem;
    }
    .breadcrumb a { color: var(--text-muted); }

    /* ---- article hero ---- */
    .article-hero {
      color: var(--white);
      padding: 3.5rem 1.5rem 3rem;
      position: relative;
      overflow: hidden;
    }
    .article-hero::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(7,15,30,0.16) 0%, rgba(7,15,30,0.34) 100%);
      pointer-events: none;
    }
    .article-hero-inner {
      max-width: 820px;
      margin: 0 auto;
      position: relative;
      z-index: 1;
      background: linear-gradient(180deg, rgba(7,15,30,0.18) 0%, rgba(7,15,30,0.28) 100%);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 18px;
      padding: 1.4rem 1.5rem;
      backdrop-filter: blur(2px);
    }
    .article-hero-breadcrumb {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.68);
      margin-bottom: 1.25rem;
    }
    .article-hero-breadcrumb a { color: rgba(255,255,255,0.72); }
    .article-hero-breadcrumb a:hover { color: rgba(255,255,255,0.92); text-decoration: none; }
    .article-hero-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }
    .article-hero-tag {
      display: inline-flex;
      align-items: center;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 0.22rem 0.85rem;
      border-radius: 20px;
    }
    .article-hero-tag--cat {
      background: rgba(37,99,235,0.28);
      border: 1px solid rgba(96,165,250,0.4);
      color: #93c5fd;
    }
    .article-hero-tag--source {
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.2);
      color: rgba(255,255,255,0.65);
    }
    .article-hero-title {
      font-size: clamp(1.5rem, 3.5vw, 2.1rem);
      font-weight: 800;
      line-height: 1.38;
      color: #fff;
      margin-bottom: 1rem;
      letter-spacing: -0.01em;
      text-shadow: 0 2px 18px rgba(0,0,0,0.35);
    }
    .article-hero-summary {
      font-size: 0.95rem;
      color: rgba(255,255,255,0.9);
      line-height: 1.75;
      margin-bottom: 1.5rem;
      max-width: 620px;
      text-shadow: 0 2px 14px rgba(0,0,0,0.28);
    }
    .article-hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem 1.1rem;
      font-size: 0.78rem;
      color: rgba(255,255,255,0.76);
      margin-bottom: 1.75rem;
      align-items: center;
    }
    .article-hero-meta-sep { color: rgba(255,255,255,0.2); }
    .article-hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .article-hero-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.875rem;
      font-weight: 700;
      padding: 0.6rem 1.4rem;
      border-radius: 6px;
      text-decoration: none;
      transition: all 0.15s;
    }
    .article-hero-btn--primary {
      background: var(--blue);
      color: #fff;
    }
    .article-hero-btn--primary:hover { background: #1d4ed8; color: #fff; text-decoration: none; }
    .article-hero-btn--share {
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.25);
      color: rgba(255,255,255,0.85);
    }
    .article-hero-btn--share:hover { background: rgba(255,255,255,0.18); color: #fff; text-decoration: none; }

    /* ---- article layout ---- */
    .article-layout {
      display: grid;
      grid-template-columns: minmax(0, 780px) 280px;
      gap: 2.75rem;
      align-items: start;
      padding: 2.5rem 0 5rem;
      justify-content: space-between;
    }
    .article-main { min-width: 0; }

    /* ---- key points card ---- */
    .article-keypoints {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
      border: 1px solid rgba(96,165,250,0.2);
      border-radius: var(--radius);
      padding: 1.5rem 1.75rem;
      margin-bottom: 2rem;
    }
    .article-keypoints-title {
      font-size: 0.72rem;
      font-weight: 700;
      color: #60a5fa;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 1rem;
    }
    .article-keypoints-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .article-keypoints-list li {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
      font-size: 0.88rem;
      line-height: 1.5;
    }
    .kp-label {
      flex-shrink: 0;
      background: rgba(37,99,235,0.35);
      border: 1px solid rgba(96,165,250,0.3);
      color: #93c5fd;
      font-size: 0.65rem;
      font-weight: 700;
      padding: 0.1rem 0.55rem;
      border-radius: 3px;
      white-space: nowrap;
    }
    .kp-text { color: rgba(255,255,255,0.8); }

    /* ---- article body wrap ---- */
    .article-body-wrap {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 2.25rem 2.75rem;
      box-shadow: var(--shadow-sm);
      margin-bottom: 1.5rem;
    }
    .article-body {
      max-width: 68ch;
      font-size: 1.03rem;
      line-height: 2.05;
      color: #1f2937;
    }
    .article-body p { margin-bottom: 1.15rem; }
    .ai-body-label {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--blue);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 1.5rem;
      padding: 0.22rem 0.75rem;
      border: 1px solid rgba(37,99,235,0.22);
      border-radius: 20px;
      background: rgba(37,99,235,0.05);
    }
    .article-section-h2 {
      font-size: 1.08rem;
      font-weight: 700;
      color: var(--navy);
      margin: 2.5rem 0 1rem;
      padding: 0.7rem 1rem;
      background: #f8fafc;
      border-left: 4px solid var(--blue);
      border-radius: 0 8px 8px 0;
    }
    .article-section-h2:first-child { margin-top: 0; }
    .article-section-h2 span { font-size: inherit; }
    .article-tldr {
      background: linear-gradient(180deg, #fff 0%, #f8fbff 100%);
      border: 1px solid #dbe7f4;
      border-radius: var(--radius);
      padding: 1.35rem 1.4rem;
      margin-bottom: 1.25rem;
      box-shadow: var(--shadow-sm);
    }
    .article-tldr-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.75rem;
    }
    .article-tldr-item {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 0.65rem;
      align-items: start;
      font-size: 0.92rem;
      line-height: 1.8;
      color: var(--text);
    }
    .article-tldr-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.5rem;
      height: 1.5rem;
      border-radius: 999px;
      background: var(--navy);
      color: #fff;
      font-size: 0.75rem;
      font-weight: 700;
      margin-top: 0.1rem;
    }

    .article-insight-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .article-insight-card {
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.15rem 1.25rem;
      box-shadow: var(--shadow-sm);
    }
    .article-insight-card--summary {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
      border-color: rgba(96,165,250,0.18);
    }
    .article-insight-card--summary .article-insight-title,
    .article-insight-card--summary .article-insight-text { color: #fff; }
    .article-insight-eyebrow {
      display: inline-flex;
      align-items: center;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--blue);
      margin-bottom: 0.7rem;
    }
    .article-insight-title {
      font-size: 0.98rem;
      font-weight: 700;
      color: var(--navy);
      margin-bottom: 0.55rem;
      line-height: 1.5;
    }
    .article-insight-text {
      font-size: 0.9rem;
      line-height: 1.8;
      color: var(--text-muted);
    }
    .article-insight-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .article-insight-list li {
      display: flex;
      gap: 0.55rem;
      font-size: 0.88rem;
      line-height: 1.65;
      color: rgba(255,255,255,0.86);
    }
    .article-insight-bullet {
      color: #93c5fd;
      font-weight: 700;
      flex-shrink: 0;
    }
    .article-figure-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0.85rem;
      margin: 0.25rem 0 1.25rem;
    }
    .article-figure-card {
      border: 1px solid #dbe7f4;
      border-radius: 12px;
      background: #f8fbff;
      padding: 1rem;
    }
    .article-figure-title {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--blue);
      margin-bottom: 0.4rem;
    }
    .article-figure-text {
      font-size: 0.88rem;
      line-height: 1.75;
      color: var(--text);
    }
    .article-comparison-table-wrap {
      overflow-x: auto;
      margin-bottom: 1.15rem;
    }
    .article-comparison-table {
      width: 100%;
      min-width: 640px;
      border-collapse: collapse;
      border: 1px solid #dbe7f4;
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
    }
    .article-comparison-table th,
    .article-comparison-table td {
      padding: 0.8rem 0.9rem;
      border-bottom: 1px solid #e5edf6;
      border-right: 1px solid #e5edf6;
      font-size: 0.9rem;
      line-height: 1.7;
      text-align: left;
      vertical-align: top;
    }
    .article-comparison-table th:last-child,
    .article-comparison-table td:last-child { border-right: 0; }
    .article-comparison-table tr:last-child td { border-bottom: 0; }
    .article-comparison-table th {
      background: #eff6ff;
      color: var(--navy);
      font-weight: 700;
    }
`;
