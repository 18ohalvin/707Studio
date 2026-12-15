import type { MenuCatalogItem, MenuCatalogProps } from '../types/editor.ts';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Magnolia Bakery Indonesia — 1:1 square overhead transparent cutouts
 * for Classic Banana Pudding & Banana Pudding Bar flavors.
 * Brands can replace any cutout with their own transparent studio PNG via Setup.
 */
export const DEFAULT_DISH_CLASSIC_BANANA = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none">
  <defs>
    <radialGradient id="cupRimClassic" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#EAE8E1"/>
      <stop offset="100%" stop-color="#CFCBC0"/>
    </radialGradient>
    <radialGradient id="puddingCream" cx="46%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFFBE8"/>
      <stop offset="68%" stop-color="#F7E7B4"/>
      <stop offset="100%" stop-color="#E5CB83"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="128" fill="url(#cupRimClassic)"/>
  <circle cx="150" cy="150" r="114" fill="url(#puddingCream)"/>
  <circle cx="150" cy="150" r="102" fill="#FFFDF4" opacity="0.45"/>
  <path d="M78 148 C96 86, 198 78, 222 142 C238 184, 194 232, 126 226 C84 222, 66 184, 78 148Z" fill="#FFF8DC" opacity="0.72"/>
  <circle cx="108" cy="112" r="24" fill="#F2D49B" stroke="#E0BC79" stroke-width="2.5"/>
  <circle cx="108" cy="112" r="17" fill="#F8E2B4" opacity="0.6"/>
  <circle cx="192" cy="118" r="22" fill="#EFC886" stroke="#DBB16B" stroke-width="2.5"/>
  <circle cx="122" cy="188" r="22" fill="#F3D69E" stroke="#DFB874" stroke-width="2.5"/>
  <circle cx="186" cy="184" r="24" fill="#FFF3BD" stroke="#E9D37D" stroke-width="2"/>
  <circle cx="186" cy="184" r="6" fill="#E5CB74" opacity="0.5"/>
  <circle cx="146" cy="138" r="26" fill="#FFF5C6" stroke="#EBDA8B" stroke-width="2"/>
  <circle cx="146" cy="138" r="5" fill="#DFC36A" opacity="0.5"/>
  <circle cx="156" cy="96" r="18" fill="#FFF4C2" stroke="#EBD889" stroke-width="1.8"/>
  <circle cx="94" cy="158" r="17" fill="#FFF4C0" stroke="#E9D685" stroke-width="1.8"/>
  <circle cx="164" cy="154" r="4.5" fill="#D4A963"/>
  <circle cx="132" cy="166" r="3.5" fill="#D4A963"/>
  <circle cx="174" cy="144" r="3" fill="#C99B52"/>
  <circle cx="122" cy="134" r="3.5" fill="#D4A963"/>
  <circle cx="152" cy="196" r="4" fill="#D4A963"/>
</svg>
`);

export const DEFAULT_DISH_CARAMEL_BROWNIE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none">
  <defs>
    <radialGradient id="cupRimCaramel" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#EAE8E1"/>
      <stop offset="100%" stop-color="#CFCBC0"/>
    </radialGradient>
    <radialGradient id="puddingCaramel" cx="46%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFF8E2"/>
      <stop offset="70%" stop-color="#F3DFA8"/>
      <stop offset="100%" stop-color="#DFC178"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="128" fill="url(#cupRimCaramel)"/>
  <circle cx="150" cy="150" r="114" fill="url(#puddingCaramel)"/>
  <rect x="92" y="96" width="32" height="28" rx="5" transform="rotate(-14 92 96)" fill="#4A2B1D"/>
  <rect x="164" y="92" width="34" height="30" rx="5" transform="rotate(18 164 92)" fill="#3C2115"/>
  <rect x="130" y="132" width="36" height="32" rx="6" transform="rotate(-8 130 132)" fill="#543121"/>
  <rect x="98" y="168" width="30" height="26" rx="5" transform="rotate(22 98 168)" fill="#422518"/>
  <rect x="174" y="162" width="32" height="28" rx="5" transform="rotate(-16 174 162)" fill="#4D2C1D"/>
  <rect x="142" y="186" width="24" height="22" rx="4" transform="rotate(10 142 186)" fill="#3A1F14"/>
  <path d="M74 128 C114 96, 178 158, 224 114" stroke="#C87A28" stroke-width="9" stroke-linecap="round" opacity="0.92"/>
  <path d="M84 176 C128 132, 184 202, 222 158" stroke="#D98C34" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
  <path d="M98 104 C140 138, 168 92, 204 126" stroke="#B6691C" stroke-width="5.5" stroke-linecap="round" opacity="0.85"/>
  <circle cx="122" cy="144" r="3" fill="#FFFDF7" opacity="0.9"/>
  <circle cx="176" cy="138" r="2.8" fill="#FFFDF7" opacity="0.9"/>
  <circle cx="152" cy="172" r="2.5" fill="#FFFDF7" opacity="0.85"/>
  <circle cx="116" cy="198" r="2.5" fill="#FFFDF7" opacity="0.85"/>
</svg>
`);

export const DEFAULT_DISH_RED_VELVET = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none">
  <defs>
    <radialGradient id="cupRimRV" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#EAE8E1"/>
      <stop offset="100%" stop-color="#CFCBC0"/>
    </radialGradient>
    <radialGradient id="puddingRV" cx="46%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFFDF5"/>
      <stop offset="70%" stop-color="#F7EBD0"/>
      <stop offset="100%" stop-color="#E7D4AB"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="128" fill="url(#cupRimRV)"/>
  <circle cx="150" cy="150" r="114" fill="url(#puddingRV)"/>
  <rect x="90" y="100" width="32" height="28" rx="6" transform="rotate(-18 90 100)" fill="#8E2430"/>
  <rect x="166" y="94" width="34" height="28" rx="6" transform="rotate(14 166 94)" fill="#7A1D28"/>
  <rect x="128" y="128" width="38" height="32" rx="7" transform="rotate(6 128 128)" fill="#9A2A37"/>
  <rect x="94" y="164" width="32" height="28" rx="6" transform="rotate(20 94 164)" fill="#841F2B"/>
  <rect x="168" y="166" width="32" height="28" rx="6" transform="rotate(-12 168 166)" fill="#942633"/>
  <circle cx="146" cy="96" r="10" fill="#A6323F"/>
  <circle cx="148" cy="196" r="11" fill="#8A212D"/>
  <circle cx="118" cy="144" r="5" fill="#2A1710"/>
  <circle cx="164" cy="134" r="5" fill="#2A1710"/>
  <circle cx="136" cy="176" r="4.8" fill="#2A1710"/>
  <circle cx="182" cy="148" r="4.8" fill="#2A1710"/>
  <circle cx="128" cy="112" r="4.5" fill="#2A1710"/>
  <circle cx="160" cy="164" r="4.5" fill="#2A1710"/>
  <circle cx="106" cy="148" r="4" fill="#2A1710"/>
  <circle cx="192" cy="132" r="4" fill="#2A1710"/>
  <circle cx="122" cy="192" r="4" fill="#2A1710"/>
  <circle cx="176" cy="194" r="4.2" fill="#2A1710"/>
  <circle cx="152" cy="118" r="3.2" fill="#B23A47"/>
  <circle cx="112" cy="130" r="3" fill="#B23A47"/>
</svg>
`);

export const DEFAULT_DISH_CHOCO_HAZELNUT = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none">
  <defs>
    <radialGradient id="cupRimNutella" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#EAE8E1"/>
      <stop offset="100%" stop-color="#CFCBC0"/>
    </radialGradient>
    <radialGradient id="puddingNutella" cx="46%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFF9E6"/>
      <stop offset="68%" stop-color="#F4E2B2"/>
      <stop offset="100%" stop-color="#E2C887"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="128" fill="url(#cupRimNutella)"/>
  <circle cx="150" cy="150" r="114" fill="url(#puddingNutella)"/>
  <path d="M84 150 C92 94, 186 84, 212 138 C230 178, 180 226, 126 212 C90 202, 82 152, 114 128 C142 108, 186 126, 178 162 C172 186, 134 192, 124 166" stroke="#5C331E" stroke-width="15" stroke-linecap="round"/>
  <path d="M90 148 C98 98, 184 90, 208 138 C224 174, 178 218, 128 206" stroke="#7A482C" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
  <circle cx="106" cy="112" r="5.5" fill="#2A160D"/>
  <circle cx="152" cy="100" r="5" fill="#2A160D"/>
  <circle cx="196" cy="116" r="5.5" fill="#2A160D"/>
  <circle cx="132" cy="144" r="5" fill="#2A160D"/>
  <circle cx="166" cy="152" r="5.2" fill="#2A160D"/>
  <circle cx="110" cy="176" r="5" fill="#2A160D"/>
  <circle cx="194" cy="174" r="5.2" fill="#2A160D"/>
  <circle cx="148" cy="194" r="5" fill="#2A160D"/>
  <circle cx="174" cy="126" r="4.5" fill="#2A160D"/>
  <circle cx="122" cy="126" r="6" fill="#C99A63"/>
  <circle cx="182" cy="160" r="5.5" fill="#C99A63"/>
  <circle cx="142" cy="174" r="5" fill="#B88751"/>
</svg>
`);

export const DEFAULT_DISH_BISCOFF = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none">
  <defs>
    <radialGradient id="cupRimBiscoff" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#EAE8E1"/>
      <stop offset="100%" stop-color="#CFCBC0"/>
    </radialGradient>
    <radialGradient id="puddingBiscoff" cx="46%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFF9E6"/>
      <stop offset="68%" stop-color="#F5E3B6"/>
      <stop offset="100%" stop-color="#E3C889"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="128" fill="url(#cupRimBiscoff)"/>
  <circle cx="150" cy="150" r="114" fill="url(#puddingBiscoff)"/>
  <path d="M78 134 C118 100, 174 166, 220 124" stroke="#BC7234" stroke-width="11" stroke-linecap="round" opacity="0.9"/>
  <path d="M88 182 C130 144, 182 198, 218 164" stroke="#CA8242" stroke-width="9" stroke-linecap="round" opacity="0.88"/>
  <rect x="116" y="114" width="76" height="44" rx="8" transform="rotate(-18 116 114)" fill="#B66B31" stroke="#965120" stroke-width="2.5"/>
  <rect x="124" y="122" width="60" height="28" rx="4" transform="rotate(-18 124 122)" stroke="#D9985A" stroke-width="1.5" fill="none"/>
  <circle cx="98" cy="112" r="5" fill="#A65E28"/>
  <circle cx="110" cy="176" r="6" fill="#B86D32"/>
  <circle cx="192" cy="114" r="5.5" fill="#A8602A"/>
  <circle cx="182" cy="186" r="6" fill="#B56A30"/>
  <circle cx="146" cy="196" r="5" fill="#9E5623"/>
  <circle cx="94" cy="154" r="4.5" fill="#C47B3E"/>
  <circle cx="204" cy="152" r="5" fill="#B3682E"/>
  <circle cx="132" cy="184" r="4" fill="#C98245"/>
  <circle cx="164" cy="174" r="4.5" fill="#A15925"/>
</svg>
`);

export function createDefaultMenuCatalogItems(): MenuCatalogItem[] {
  return [
    {
      id: 'dish-classic-banana-pudding',
      name: 'Classic Banana Pudding',
      category: 'Classic Banana Pudding',
      price: 'IDR 55.000',
      sizeLabel: '5 oz',
      servings: '1 serving',
      calories: '320 cal',
      meta: 'Classic Banana Pudding',
      description: 'Layers of vanilla wafers, fresh bananas, and creamy vanilla pudding made fresh daily.',
      ingredients: ['Creamy Vanilla Pudding', 'Vanilla Wafers', 'Fresh Sliced Bananas', 'Sweetened Condensed Milk', 'Heavy Whipping Cream'],
      allergens: ['Milk', 'Eggs', 'Wheat', 'Soy'],
      careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
      variants: [
        { id: 'v-small', label: 'Small', shortLabel: 'S', size: '5 oz', price: 'IDR 55.000', servings: '1 serving', calories: '320 cal', soldOut: false },
        { id: 'v-medium', label: 'Medium', shortLabel: 'M', size: '12 oz', price: 'IDR 95.000', servings: '2 servings', calories: '680 cal', soldOut: false },
        { id: 'v-large', label: 'Large', shortLabel: 'L', size: '16 oz', price: 'IDR 115.000', servings: '3–4 servings', calories: '910 cal', soldOut: false }
      ],
      imageUrl: DEFAULT_DISH_CLASSIC_BANANA,
      soldOut: false
    },
    {
      id: 'dish-caramel-brownie',
      name: 'Caramel Brownie',
      category: 'Banana Pudding Bar',
      price: 'IDR 110.000',
      sizeLabel: '10 oz',
      servings: '2 servings',
      calories: '640 cal',
      meta: 'Banana Pudding Bar',
      description: 'Double Fudge Brownie Bits & Salted Caramel Drizzle folded into Magnolia\'s signature classic banana pudding.',
      ingredients: ['Classic Banana Pudding', 'Double Fudge Brownie Bits', 'Salted Caramel Drizzle', 'Vanilla Wafers', 'Fresh Bananas'],
      allergens: ['Milk', 'Eggs', 'Wheat', 'Soy'],
      careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
      imageUrl: DEFAULT_DISH_CARAMEL_BROWNIE,
      soldOut: false
    },
    {
      id: 'dish-red-velvet',
      name: 'Red Velvet',
      category: 'Banana Pudding Bar',
      price: 'IDR 110.000',
      sizeLabel: '10 oz',
      servings: '2 servings',
      calories: '610 cal',
      meta: 'Banana Pudding Bar',
      description: 'Red Velvet Cake Pieces & Mini Chocolate Chips layered with creamy vanilla banana pudding.',
      ingredients: ['Classic Banana Pudding', 'Red Velvet Cake Pieces', 'Mini Semi-Sweet Chocolate Chips', 'Vanilla Wafers', 'Fresh Bananas'],
      allergens: ['Milk', 'Eggs', 'Wheat', 'Soy'],
      careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
      imageUrl: DEFAULT_DISH_RED_VELVET,
      soldOut: false
    },
    {
      id: 'dish-chocolate-hazelnut',
      name: 'Chocolate Hazelnut',
      category: 'Banana Pudding Bar',
      price: 'IDR 110.000',
      sizeLabel: '10 oz',
      servings: '2 servings',
      calories: '660 cal',
      meta: 'Banana Pudding Bar',
      description: 'Mini Chocolate Chips & Nutella Drizzle swirled through Magnolia\'s signature banana pudding.',
      ingredients: ['Classic Banana Pudding', 'Nutella Hazelnut Spread Drizzle', 'Mini Semi-Sweet Chocolate Chips', 'Vanilla Wafers', 'Fresh Bananas'],
      allergens: ['Milk', 'Eggs', 'Wheat', 'Soy', 'Tree Nuts (Hazelnut)'],
      careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
      imageUrl: DEFAULT_DISH_CHOCO_HAZELNUT,
      soldOut: false
    },
    {
      id: 'dish-lotus-biscoff',
      name: 'Lotus Biscoff',
      category: 'Banana Pudding Bar',
      price: 'IDR 110.000',
      sizeLabel: '10 oz',
      servings: '2 servings',
      calories: '630 cal',
      meta: 'Banana Pudding Bar',
      description: 'Crushed Lotus Biscoff Cookies & Speculoos Drizzle layered over fresh banana pudding.',
      ingredients: ['Classic Banana Pudding', 'Crushed Lotus Biscoff Cookies', 'Speculoos Cookie Butter Drizzle', 'Vanilla Wafers', 'Fresh Bananas'],
      allergens: ['Milk', 'Eggs', 'Wheat', 'Soy'],
      careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
      imageUrl: DEFAULT_DISH_BISCOFF,
      soldOut: false
    }
  ];
}

export function createDefaultMenuCatalogProps(): MenuCatalogProps {
  return {
    layoutMode: 'turntable',
    motionPreset: 'spin',
    gridColumns: 3,
    surfaceTint: 'fog',
    title: "TODAY'S MENU",
    subtitle: 'Explore freshly made banana pudding & flavors available while you wait.',
    titleTypographyStyle: 'heading-3',
    heading: 'Menu',
    showCategories: false,
    showPrice: true,
    showMeta: true,
    showNutrition: true,
    showCalories: true,
    showIngredients: false,
    showAllergens: false,
    wishlistEnabled: false,
    enableMyPicks: false,
    picksDockLabel: 'My Picks',
    soldOutPlacement: 'keep',
    notifyQueueOnSoldOut: true,
    isCtaEnabled: true,
    showButton: true,
    showStickyButton: true,
    positionMode: 'sticky-bottom',
    buttonLabel: 'CONTINUE',
    buttonVariant: 'black',
    variant: 'black',
    actionType: 'submit',
    targetPageId: '',
    categories: ['Classic Banana Pudding', 'Banana Pudding Bar'],
    items: createDefaultMenuCatalogItems()
  };
}
