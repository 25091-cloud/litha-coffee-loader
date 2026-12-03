// UMD / <script> entry: the global `LithaCoffeeLoader` is the class itself,
// and <litha-coffee-loader> is registered right away.
import { LithaCoffeeLoader, LOCALES, resolveLocale } from './index';

LithaCoffeeLoader.define();
Object.assign(LithaCoffeeLoader, { LithaCoffeeLoader, LOCALES, resolveLocale });

export default LithaCoffeeLoader;
