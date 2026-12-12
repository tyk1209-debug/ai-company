'use strict';

const path = require('path');

// 生成物（index.html, posts/ など）を書き出すリポジトリのルート。
const ROOT_DIR = path.join(__dirname, '..');

const SITE_NAME = 'AEC News Japan';
const SITE_DESC = 'BIM・AEC・建設DXの最新ニュースをAIが日本語で解説';
const SITE_URL = 'https://aec-news.com';
const CONTACT_FORM_URL = 'https://forms.gle/kF7Jf8PErq6S15tu5';
const CURRENT_YEAR = new Date().getFullYear();
// AdSense審査モード: 有用性審査中はアフィリエイト枠を全停止し、編集コンテンツのみ表示する。
// 通常はOFF（アフィリエイト表示）。再審査時は環境変数 ADSENSE_REVIEW_MODE=true で停止する。
const ADSENSE_REVIEW_MODE = process.env.ADSENSE_REVIEW_MODE === 'true';
// AdSense サイト運営者ID。ads.txt の pub- ID と一致させること。
const ADSENSE_CLIENT_ID = 'ca-pub-3218594531291732';
// AdSense スクリプトを読み込むか。
// 2026-12-12: 審査中。Google は審査中もコードを置いたままにするよう案内しているため、オーナー了承のうえ true。
// （未承認のあいだは広告は表示されない。2026-04-24〜12-12 は停止していた）
const ADSENSE_ENABLED = true;

module.exports = { ROOT_DIR, SITE_NAME, SITE_DESC, SITE_URL, CONTACT_FORM_URL, CURRENT_YEAR, ADSENSE_REVIEW_MODE, ADSENSE_CLIENT_ID, ADSENSE_ENABLED };
