const ROLES = {
  VIEWER: 'VIEWER',
  ANALYST: 'ANALYST',
  ADMIN: 'ADMIN',
};

const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
};

const RECORD_TYPE = {
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
};

const CATEGORIES = [
  'salary', 'freelance', 'investment', 'rental',
  'food', 'transport', 'utilities', 'entertainment',
  'healthcare', 'education', 'shopping', 'travel',
  'insurance', 'taxes', 'other',
];

const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

module.exports = { ROLES, USER_STATUS, RECORD_TYPE, CATEGORIES, PAGINATION };
