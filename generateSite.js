'use strict';

/**
 * generateSite.js
 * data/posts.json から静的サイト（index.html, posts/, categories/, guides/ ほか）を生成する。
 * 実体は site/ 配下。ここは CI と手動実行の入口だけを担う。
 */

const { main } = require('./site/build.js');

main();
