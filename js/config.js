// Categories, payment methods and defaults. Add a category here and it appears everywhere.
export const CATEGORIES = {
  food:          { name: 'Food & dining',  art: 'mug',    tint: '#ffdfac', dot: '#e2883a', bar: '#1054b3' },
  transport:     { name: 'Transport',      art: 'car',    tint: '#c6deff', dot: '#4285e0', bar: '#3383e1' },
  shopping:      { name: 'Shopping',       art: 'bag',    tint: '#fbd3d8', dot: '#ee8c92', bar: '#68a6f7' },
  housing:       { name: 'Housing',        art: 'house',  tint: '#cbe5d8', dot: '#3f8a75', bar: '#0b3f8a' },
  entertainment: { name: 'Entertainment',  art: 'vinyl',  tint: '#fbe4a6', dot: '#eaa93a', bar: '#8fbcf9' },
  bills:         { name: 'Bills',          art: 'bulb',   tint: '#e2d9fa', dot: '#8d74d6', bar: '#2668c6' },
  health:        { name: 'Health',         art: 'heart',  tint: '#ffd4c9', dot: '#dd5f4c', bar: '#4f93ec' },
  other:         { name: 'Other',          art: 'coins',  tint: '#e6e8e6', dot: '#7d8a87', bar: '#1c5fbf' },
};
export const INCOME = {
  salary:    { name: 'Salary',    art: 'briefcase', tint: '#bbda99', dot: '#35735a' },
  freelance: { name: 'Freelance', art: 'briefcase', tint: '#bbda99', dot: '#35735a' },
  refund:    { name: 'Refund',    art: 'coins',     tint: '#d9ebc6', dot: '#35735a' },
  gift:      { name: 'Gift',      art: 'gift',      tint: '#d9ebc6', dot: '#35735a' },
  otherin:   { name: 'Other',     art: 'coins',     tint: '#d9ebc6', dot: '#35735a' },
};
export const METHODS = ['UPI', 'Debit card', 'Credit card', 'Cash', 'Net banking'];
export const GOAL_ART = ['camera', 'car', 'house', 'bag', 'vinyl', 'gift'];
export const QUICK_AMOUNTS = [1000, 3000, 6000];
export const DEFAULT_BUDGET = 40000;

export function look(tx) {
  if (tx.type === 'saving') return { name: 'Savings', art: 'camera', tint: '#ffcfab', dot: '#e2883a' };
  if (tx.type === 'income') return INCOME[tx.category] || INCOME.otherin;
  return CATEGORIES[tx.category] || CATEGORIES.other;
}
