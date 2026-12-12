'use strict';

const { createSidebarTools } = require('../sidebar.js');
const { ADSENSE_REVIEW_MODE } = require('./config');
const { EXPLAINER_GUIDES, EXPLAINER_GUIDE_MAP } = require('./content/explainerGuides');
const { RECOMMENDED_BOOKS } = require('./content/recommendedBooks');
const { categoryLabel, categorySlug, escape, guideUrl } = require('./utils');

const {
  buildSidebar,
  buildHomeSidebarWidgets,
  buildRecommendedBooks,
  buildCategoryLearningSection,
} = createSidebarTools({
  explainerGuides: EXPLAINER_GUIDES,
  explainerGuideMap: EXPLAINER_GUIDE_MAP,
  // AdSense審査中はサイドバーの「参考アイテム」も停止（カテゴリ/ホーム両方）。
  recommendedBooks: ADSENSE_REVIEW_MODE ? {} : RECOMMENDED_BOOKS,
  categoryLabel,
  categorySlug,
  escape,
  guideUrl,
});

module.exports = { buildSidebar, buildHomeSidebarWidgets, buildRecommendedBooks, buildCategoryLearningSection };
