import { CarFront, CircleEllipsis, Coffee, HeartPulse, House, Receipt, ShoppingBag, ShoppingBasket, Zap } from 'lucide-react';

const categories = [
  { pattern: /grocer|market|supermarket/i, Icon: ShoppingBasket, tone: 'var(--chart-1)' },
  { pattern: /food|dining|restaurant|coffee|meal/i, Icon: Coffee, tone: 'var(--chart-1)' },
  { pattern: /transport|travel|fuel|cab|parking/i, Icon: CarFront, tone: 'var(--chart-2)' },
  { pattern: /rent|hous|home/i, Icon: House, tone: 'var(--chart-3)' },
  { pattern: /bill|utilit|electric|internet/i, Icon: Zap, tone: 'var(--chart-3)' },
  { pattern: /shop|clothing/i, Icon: ShoppingBag, tone: 'var(--chart-4)' },
  { pattern: /health|medical|pharma/i, Icon: HeartPulse, tone: 'var(--chart-4)' },
  { pattern: /^other/i, Icon: CircleEllipsis, tone: 'var(--chart-5)' },
];

export function categoryVisual(name) {
  return categories.find(({ pattern }) => pattern.test(name)) ?? { Icon: Receipt, tone: 'var(--chart-5)' };
}
