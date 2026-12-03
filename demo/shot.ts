// Screenshot harness: index.html?shot=50&theme=dark&locale=ar&drink=latte
// Opens a loader frozen at a progress value (or "ready") for visual checks.
import { LithaCoffeeLoader, type Drink, type LocaleOption, type Theme } from '../src/index';

export function runShot(q: URLSearchParams): boolean {
  const shot = q.get('shot');
  if (shot == null) return false;
  const l = new LithaCoffeeLoader({
    showDelay: 0,
    minDuration: 0,
    locale: (q.get('locale') || 'fr') as LocaleOption,
    theme: (q.get('theme') || 'light') as Theme,
    drink: (q.get('drink') || 'espresso') as Drink,
  });
  l.show();
  const from = q.get('from');
  if (shot === 'ready' && from) {
    l.setProgress(+from);
    setTimeout(() => l.complete(), 1500);
  } else if (shot === 'ready') l.complete();
  else l.setProgress(+shot);
  (window as unknown as { loader: LithaCoffeeLoader }).loader = l;
  return true;
}
