'use strict';

const { GLOSSARY_GUIDE_LINKS, GLOSSARY_TERM_LINKS } = require('../content/glossary');
const { excerpt, escape } = require('../utils');

function linkifyGlossary(escapedHtml, currentSlug, base = '..', used) {
  if (!escapedHtml) return escapedHtml;
  if (!used) used = new Set();
  let result = escapedHtml;

  // 1st pass: 基礎解説ガイドへのリンク（優先度高）
  for (const entry of GLOSSARY_GUIDE_LINKS) {
    if (entry.slug === currentSlug) continue;
    const usedKey = 'guide:' + entry.slug;
    if (used.has(usedKey)) continue;
    for (const term of entry.terms) {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(^|[^"\\w/>-])(${escapedTerm})(?![^<]*</a>)`, '');
      const match = pattern.exec(result);
      if (match) {
        const before = result.slice(0, match.index + match[1].length);
        const after = result.slice(match.index + match[1].length + match[2].length);
        const link = `<a class="glossary-link" href="${base}/guides/${entry.slug}.html">${match[2]}</a>`;
        result = before + link + after;
        used.add(usedKey);
        break;
      }
    }
  }

  // 2nd pass: 用語集ページへのアンカーリンク（補助）
  for (const entry of GLOSSARY_TERM_LINKS) {
    const usedKey = 'term:' + entry.id;
    if (used.has(usedKey)) continue;
    for (const term of entry.terms) {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(^|[^"\\w/>-])(${escapedTerm})(?![^<]*</a>)`, '');
      const match = pattern.exec(result);
      if (match) {
        const before = result.slice(0, match.index + match[1].length);
        const after = result.slice(match.index + match[1].length + match[2].length);
        const link = `<a class="glossary-link" href="${base}/glossary.html#term-${entry.id}">${match[2]}</a>`;
        result = before + link + after;
        used.add(usedKey);
        break;
      }
    }
  }

  return result;
}

// ---- parse bodyJa into structured sections -----------------------------------

function parseBodySections(bodyJa) {
  if (!bodyJa) return [];
  const lines = bodyJa.split(/\n+/).filter(s => s.trim());
  const sections = [];
  let current = { label: null, paragraphs: [] };
  for (const line of lines) {
    const trimmed = line.trim();
    const soloM = /^【([^】]+)】$/.exec(trimmed);
    const inlineM = /^【([^】]+)】(.+)$/.exec(trimmed);
    const soloColonM = /^([^：:]{1,40})[：:]$/.exec(trimmed);
    const inlineColonM = /^([^：:]{1,40})[：:](.+)$/.exec(trimmed);
    if (soloM) {
      if (current.label || current.paragraphs.length > 0) sections.push(current);
      current = { label: soloM[1], paragraphs: [] };
    } else if (inlineM) {
      if (current.label || current.paragraphs.length > 0) sections.push(current);
      current = { label: inlineM[1], paragraphs: [inlineM[2].trim()] };
    } else if (soloColonM) {
      if (current.label || current.paragraphs.length > 0) sections.push(current);
      current = { label: soloColonM[1].trim(), paragraphs: [] };
    } else if (inlineColonM) {
      if (current.label || current.paragraphs.length > 0) sections.push(current);
      current = { label: inlineColonM[1].trim(), paragraphs: [inlineColonM[2].trim()] };
    } else {
      current.paragraphs.push(trimmed);
    }
  }
  if (current.label || current.paragraphs.length > 0) sections.push(current);
  return sections;
}

function getSectionInsight(sections, labels) {
  const section = sections.find((s) =>
    s.label && s.paragraphs.length > 0 && labels.some((label) => s.label.includes(label))
  );
  if (!section) return null;
  return {
    label: section.label,
    text: section.paragraphs.join(' '),
  };
}

function normalizeInsightText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .replace(/[。、，．,.]/g, '')
    .trim();
}

function excerptInsightText(text, maxLength = 96) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  const firstSentence = normalized.split('。')[0].trim();
  const candidate = firstSentence || normalized;
  return excerpt(candidate, maxLength);
}

function getSectionByLabels(sections, labels) {
  return sections.find((s) =>
    s.label && s.paragraphs.length > 0 && labels.some((label) => s.label.includes(label))
  ) || null;
}

function isTableParagraphs(paragraphs) {
  const rows = paragraphs.filter((line) => /^\|.+\|$/.test(line.trim()));
  return rows.length >= 2;
}

function renderComparisonTable(paragraphs) {
  const rows = paragraphs
    .filter((line) => /^\|.+\|$/.test(line.trim()))
    .map((line) => line.trim().split('|').slice(1, -1).map((cell) => cell.trim()));
  if (rows.length < 2) {
    return paragraphs.map((p) => `<p>${escape(p)}</p>`).join('\n');
  }
  const header = rows[0];
  const secondRow = rows[1] || [];
  const separatorRow = secondRow.length > 0
    && secondRow.every((cell) => /^:?-{2,}:?$/.test(cell.replace(/\s+/g, '')));
  const bodyRows = separatorRow ? rows.slice(2) : rows.slice(1);
  return `
    <div class="article-comparison-table-wrap">
      <table class="article-comparison-table">
        <thead>
          <tr>${header.map((cell) => `<th>${escape(cell)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${bodyRows.map((row) => `<tr>${row.map((cell) => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderFigureSection(paragraphs) {
  const items = paragraphs
    .map((line) => {
      const parts = line.split(/[：:]/);
      if (parts.length < 2) return null;
      const title = parts.shift().trim();
      const text = parts.join('：').trim();
      return title && text ? { title, text } : null;
    })
    .filter(Boolean);
  if (items.length === 0) {
    return paragraphs.map((p) => `<p>${escape(p)}</p>`).join('\n');
  }
  return `<div class="article-figure-grid">${items.map((item) => `
    <div class="article-figure-card">
      <div class="article-figure-title">${escape(item.title)}</div>
      <div class="article-figure-text">${escape(item.text)}</div>
    </div>`).join('')}</div>`;
}

module.exports = { linkifyGlossary, parseBodySections, getSectionInsight, normalizeInsightText, excerptInsightText, getSectionByLabels, isTableParagraphs, renderComparisonTable, renderFigureSection };
