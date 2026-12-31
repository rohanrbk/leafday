// Categories, payment methods and defaults. Add a category here and it appears everywhere.
export const CATEGORIES = {
  food:          { name: 'Food & dining',  art: 'mug',    tint: '#ffdfac', dot: '#e2883a', bar: '#1054b3' },
  transport:     { name: 'Transport',      art: 'car',    tint: '#c6deff', dot: '#4285e0', bar: '#3383e1' },
  shopping:      { name: 'Shopping',       art: 'bag',    tint: '#fbd3d8', dot: '#ee8c92', bar: '#68a6f7' },
  housing:       { name: 'Housing',        art: 'house',  tint: '#cbe5d8', dot: '#3f8a75', bar: '#0b3f8a' },
  entertainment: { name: 'Entertainment',  art: 'vinyl',  tint: '#fbe4a6', dot: '#eaa93a', bar: '#8fbcf9' },
  bills:         { name: 'Bills',          art: 'bulb',   tint: '#e2d9fa', dot: '#8d74d6', bar: '#2668c6' },
  health:        { name: 'Health',         art: 'heart',  tint: '#ffd4c9', dot: '#dd5f4c', bar: '#4f93ec' },
  groceries:     { name: 'Groceries',      art: 'basket', tint: '#d6ecc4', dot: '#5c9a4a', bar: '#174f9c' },
  fuel:          { name: 'Fuel & bike',    art: 'pump',   tint: '#ffd9cf', dot: '#d9573f', bar: '#5a9cf0' },
  outing:        { name: 'Outing',         art: 'pin',    tint: '#fbd6e6', dot: '#d1558e', bar: '#7db0f8' },
  grooming:      { name: 'Grooming',       art: 'scissors', tint: '#cdeaea', dot: '#2f959b', bar: '#2b74d2' },
  education:     { name: 'Education',      art: 'book',   tint: '#d9defa', dot: '#5b6dcb', bar: '#0f4496' },
  gifts:         { name: 'Gifts',          art: 'gift',   tint: '#fddede', dot: '#e06a78', bar: '#9cc5fa' },
  invest:        { name: 'Investments',    art: 'chart',  tint: '#cfe9dc', dot: '#2f8a63', bar: '#3f8ae8' },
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

// Regular payments that come out of the salary first. `category` is where a payment is filed once it is made.
export const KINDS = {
  emi:          { name: 'EMI',          art: 'card',   tint: '#c6deff', category: 'bills' },
  sip:          { name: 'SIP',          art: 'chart',  tint: '#cfe9dc', category: 'invest' },
  rent:         { name: 'Rent',         art: 'house',  tint: '#cbe5d8', category: 'housing' },
  bill:         { name: 'Bill',         art: 'bulb',   tint: '#fbe4a6', category: 'bills' },
  subscription: { name: 'Subscription', art: 'vinyl',  tint: '#fbd6e6', category: 'entertainment' },
  insurance:    { name: 'Insurance',    art: 'shield', tint: '#ffd9cf', category: 'bills' },
  other:        { name: 'Other',        art: 'coins',  tint: '#e6e8e6', category: 'other' },
};
export const QUICK_ADD = [50, 100, 200, 500];

// Your own categories join the built-in ones. A removed one keeps its name on past entries.
const OWN = [['#cdeadf', '#0f8d6e'], ['#f3dcc6', '#a2632f'], ['#d8e0f8', '#5b7fd6'], ['#f3d6ea', '#b4528a'], ['#dedcf8', '#6d6ad6'], ['#f8e3c0', '#c07a1e']];
export function setCustom(list) {
  Object.keys(CATEGORIES).forEach(k => { if (CATEGORIES[k].own) delete CATEGORIES[k]; });
  list.forEach((c, i) => { const [tint, dot] = OWN[i % OWN.length]; CATEGORIES[c.id] = { name: c.name, art: 'label', tint, dot, bar: '#3383e1', own: true, gone: !!c.gone }; });
}
export const pickable = () => Object.entries(CATEGORIES).filter(([, c]) => !c.gone);

export function look(tx) {
  if (tx.type === 'saving') return { name: 'Savings', art: 'camera', tint: '#ffcfab', dot: '#e2883a' };
  if (tx.type === 'income') return INCOME[tx.category] || INCOME.otherin;
  return CATEGORIES[tx.category] || CATEGORIES.other;
}
