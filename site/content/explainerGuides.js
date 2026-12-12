'use strict';

const EXPLAINER_GUIDES = [
  ...require('./guides/part1'),
  ...require('./guides/part2'),
  ...require('./guides/part3'),
];

const EXPLAINER_GUIDE_MAP = Object.fromEntries(EXPLAINER_GUIDES.map((guide) => [guide.slug, guide]));

module.exports = { EXPLAINER_GUIDES, EXPLAINER_GUIDE_MAP };
