'use strict';

// サイト共通CSS。htmlHead の <style> にこの順で連結して埋め込む。
const SITE_CSS = [
  require('./base'),
  require('./article'),
  require('./articleSections'),
  require('./components'),
].join('\n');

module.exports = { SITE_CSS };
