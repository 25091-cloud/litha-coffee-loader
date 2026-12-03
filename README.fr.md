# Litha Coffee Loader ☕

**Faites couler le café, pas les performances.** Une modale de chargement où une machine **Litha Espresso** remplit un verre double paroi, au rythme exact de votre chargement.

Tout est dessiné en SVG inline (aucune image, police, GIF, Lottie ni bibliothèque 3D). **Zéro dépendance**, **≈ 14 Ko min+gzip**, encapsulé dans un Shadow DOM, accessible, traduit en français, anglais et arabe (RTL).

<!-- Emplacement GIF : remplacez docs/preview.png par un court enregistrement (docs/preview.gif) si vous le souhaitez. -->
![Litha Coffee Loader : préparation (clair), prêt (sombre), arabe RTL](docs/preview.png)

[English](README.md) · [Démo](#démo) · [Options](#options) · [API](#méthodes) · [Thème](#thème)

---

## Installation

```bash
npm install litha-coffee-loader
```

Ou via un CDN, qui expose `window.LithaCoffeeLoader` et enregistre `<litha-coffee-loader>` :

```html
<script src="https://unpkg.com/litha-coffee-loader"></script>
<!-- ou https://cdn.jsdelivr.net/npm/litha-coffee-loader -->
```

## Démarrage rapide

```js
import { LithaCoffeeLoader } from 'litha-coffee-loader';

const loader = new LithaCoffeeLoader(); // français par défaut

loader.show();            // apparaît après showDelay (150 ms) : pas de flash si c'est rapide
loader.setProgress(42);   // 0–100 : le niveau de café suit, en douceur
await loader.complete();  // dernière goutte, vapeur… « Votre café est prêt ☕ »
```

Les helpers gèrent tout le cycle (affichage → progression → prêt → fermeture → nettoyage) :

```js
// Progression réelle d'un téléchargement (ReadableStream + Content-Length)
const res = await LithaCoffeeLoader.fetch('/api/menu.json');
const menu = await res.json();

// Plusieurs promesses : progression = réglées / total. Une seule : mode indéterminé.
const [user, cart] = await LithaCoffeeLoader.track([getUser(), getCart()]);
```

`track()` et `fetch()` se résolvent **dès que vos données sont prêtes** : votre app peut s'afficher derrière la modale. Le loader finit ensuite de verser et se ferme tout seul (`closeOnComplete` vaut `true` par défaut pour les helpers).

### Custom element

```html
<litha-coffee-loader open progress="40" locale="en"></litha-coffee-loader>
```

Le build CDN enregistre l'élément automatiquement. En ESM, appelez `LithaCoffeeLoader.define()` une fois (c'est aussi fait au premier `show()`). Attributs : `open`, `progress`, `message`, `locale`, `theme`, `drink`, `size`, `messages`, `show-percent`, `dismissible`, `close-on-complete`, `close-delay`, `show-delay`, `min-duration`. Quand l'utilisateur ferme la modale, l'attribut `open` est retiré.

**SSR (Next.js, Nuxt…) :** importer le paquet ou créer un loader ne touche jamais `window` ni `document`. Le DOM n'est utilisé qu'au `show()`, dans le navigateur.

Des exemples React et Vue sont dans le [README anglais](README.md#frameworks) et sur la démo.

## Options

| Option | Type | Défaut | Description |
|---|---|---|---|
| `locale` | `'fr' \| 'en' \| 'ar' \| 'auto'` | `'fr'` | Langue. `'auto'` lit `navigator.language` (repli : anglais). `ar` passe l'interface en RTL, sans jamais inverser la machine. |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | `'auto'` suit `prefers-color-scheme`. |
| `drink` | `'espresso' \| 'latte' \| 'cappuccino'` | `'espresso'` | Latte et cappuccino : espresso d'abord, puis lait et mousse. |
| `colors` | `object` | palette Litha | Voir [Thème](#thème). |
| `texts` | `Partial<LoaderTexts>` | selon la langue | Remplace n'importe quel texte : `title`, `ready`, `tagline`, `enjoy`, `close`, `almost`, `scene`, `messages[]`. |
| `messages` | `boolean \| string[]` | `true` | Messages Litha qui défilent (« Torréfié au feu de bois… »). `false` les désactive ; un tableau les remplace. |
| `showPercent` | `boolean` | `true` | Affiche le pourcentage (masqué en mode indéterminé). |
| `dismissible` | `boolean` | `false` | Autorise Échap, le clic sur le fond ou le bouton × avant que le café soit prêt. |
| `closeOnComplete` | `boolean` | `false` | Ferme automatiquement `closeDelay` ms après que le café est prêt. |
| `closeDelay` | `number` (ms) | `1500` | |
| `showDelay` | `number` (ms) | `150` | Anti-flicker : si le chargement finit avant ce délai, la modale n'apparaît jamais. |
| `minDuration` | `number` (ms) | `800` | Une fois affichée, la modale reste au moins ce temps, pour ne pas couper l'animation brutalement. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Largeur : 296 / 350 / 440 px (jamais plus que l'écran). |
| `container` | `HTMLElement` | `document.body` | Où monter l'élément hôte (résolu au premier affichage). |
| `onShow`, `onProgress`, `onComplete`, `onClose` | `(detail) => void` | | Callbacks. `detail = { progress, determinate }`. |

## Méthodes

| Méthode | Retour | Description |
|---|---|---|
| `show()` | `this` | Affiche après `showDelay`. Sans effet si déjà visible ; mise en file si fermeture en cours. |
| `setProgress(n)` | `this` | `0–100`, borné, ne redescend jamais. `100` appelle `complete()`. |
| `setMessage(texte?)` | `this` | Message personnalisé (stoppe la rotation). Sans argument, la rotation reprend. |
| `setOptions(options)` | `this` | Met à jour les options à chaud. |
| `complete()` | `Promise<void>` | Remplit à 100 % et joue la séquence « prêt ». Idempotent. |
| `hide()` | `Promise<void>` | Ferme (en respectant `minDuration`), résolue après l'animation de sortie. |
| `destroy()` | `void` | Supprime DOM, écouteurs, timers et blocage du scroll. |
| `state` / `progress` / `element` | | État courant, progression cible, élément hôte. |

**Statiques :** `LithaCoffeeLoader.track(promesse | promesses[], options?)`, `LithaCoffeeLoader.fetch(input, init?, options?)` et `LithaCoffeeLoader.define(tag?)`.

**Machine à états :** `idle → waiting → open → ready → closing → idle`. Chaque méthode est sûre dans tous les états.

## Événements

`lcl:show`, `lcl:progress`, `lcl:complete` et `lcl:close` sont émis sur l'élément hôte. Ils remontent et traversent le Shadow DOM (`composed`), donc on peut les écouter sur `document`. `event.detail = { progress, determinate }`.

## Thème

La palette par défaut reprend l'identité Litha : **vert Litha `#005C35`** (foncé `#00472A`, clair `#1E7A4F`, teinte `#E6F0EB`), blanc et crème `#F6F1E7`. Les tons café et crema sont réservés au liquide.

```js
new LithaCoffeeLoader({ colors: { brand: '#005c35', accent: '#c9973f', crema: '#c58a4c', coffee: '#2b1408' } });
```

```css
litha-coffee-loader {
  --lcl-brand: #005c35;
  --lcl-brand-dark: #00472a;
  --lcl-brand-light: #1e7a4f;
  --lcl-brand-tint: #e6f0eb;
  --lcl-ring: #005c35;
  --lcl-accent: #c9973f;
  --lcl-bg: #fff;
  --lcl-text: #2a1b13;
  --lcl-radius: 26px;
}
```

Les variables de marque colorent aussi le badge et les accents verts de la machine. La barre de progression passe du doré crema au vert Litha. La liste complète des variables et des `::part()` est dans le [README anglais](README.md#theming).

## Accessibilité

- `role="dialog"`, `aria-modal`, `aria-labelledby`, plus une barre `role="progressbar"` (sans `aria-valuenow` en mode indéterminé).
- Messages et annonce « prêt » dans une région `aria-live="polite"`.
- Piège à focus, focus restauré à la fermeture. Échap ne ferme que si `dismissible` est activé ou si le café est prêt.
- Défilement de la page bloqué, sans décalage de mise en page.
- `prefers-reduced-motion` : pas d'ondulation, de bulles ni de vapeur animée, mais le verre se remplit toujours.
- Contrastes AA : blanc sur vert Litha 8,1:1, anneau de focus ≥ 7:1 dans les deux thèmes.

## Démo

```bash
npm install
npm run dev          # démo avec rechargement à chaud
npm run build:demo   # site statique dans demo-dist/ (base relative, prêt pour GitHub Pages)
```

## Crédits

Réalisé par la **Team Siraj** pour le défi **« Litha Coffee Loading – Faites couler le café, pas les performances ! »** de la **Nuit de l'Info 2026**, proposé par **Litha Espresso Chartres** (Cafés-in Chartres, Le Coudray). Litha torréfie au feu de bois, utilise des emballages biosourcés, paie les producteurs au juste prix et transporte son café à la voile. Projet étudiant non officiel ; « Litha Espresso » et son logo appartiennent à leur propriétaire.

## Licence

[MIT](LICENSE) © 2026 Team Siraj
