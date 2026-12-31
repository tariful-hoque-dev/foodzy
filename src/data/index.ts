/** Static sample content. Every restaurant, price, review and person here is invented for the design. */

export type CategoryId = 'biryani' | 'kebab' | 'burger' | 'pizza' | 'noodle' | 'street' | 'bowl' | 'dessert' | 'drink'
export type Category = { id: CategoryId; name: string; line: string; photo: string }
export type Restaurant = {
  id: string; name: string; area: string; cuisines: string[]; cats: CategoryId[]; cover: string
  rating: number; reviews: number; mins: [number, number]; fee: number; deal?: string; about: string; closes: string; km: number
}
export type Dish = {
  id: string; name: string; cat: CategoryId; rest: string; price: number; was?: number; rating: number; sold: number
  photo: string; blurb: string; about: string; ingredients: string[]; veg?: boolean; tag?: string; kcal: number
}
export type OptionGroup = { id: string; title: string; hint: string; multi?: boolean; choices: { name: string; add: number }[] }

/** Unsplash photo ids (free to use under the Unsplash License). */
export const shots = {
  hero: '1642821373181-696a54913e93',
  kitchen: '1600565193348-f74bd3c7ccdf',
  rider: '1617347454431-f49d7ff5c3b1',
  table: '1466978913421-dad2ebd01d17',
  handi: '1552590635-27c2c2128abf',
  brunch: '1504754524776-8f4f37790ca0',
}

export const categories: Category[] = [
  { id: 'biryani', name: 'Biryani & rice', line: 'Slow pots, sealed lids, long grains.', photo: '1589302168068-964664d93dc0' },
  { id: 'kebab', name: 'Kebab & grill', line: 'Straight off the coals.', photo: '1603360946369-dc9bb6258143' },
  { id: 'burger', name: 'Burgers', line: 'Two hands, no cutlery.', photo: '1568901346375-23c9450c58cd' },
  { id: 'pizza', name: 'Pizza', line: 'Blistered crusts, stretchy middles.', photo: '1574071318508-1cdbab80d002' },
  { id: 'noodle', name: 'Noodles & sushi', line: 'Broth, wok smoke and cold fish.', photo: '1569718212165-3a8278d5f624' },
  { id: 'street', name: 'Street bites', line: 'What you buy when you said you were not hungry.', photo: '1601050690597-df0568f70950' },
  { id: 'bowl', name: 'Fresh bowls', line: 'Crisp things with good dressing.', photo: '1512621776951-a57141f2eefd' },
  { id: 'dessert', name: 'Desserts', line: 'Save room, or order it first.', photo: '1578985545062-69928b1d9587' },
  { id: 'drink', name: 'Drinks', line: 'Cold for the heat, hot for the rain.', photo: '1546173159-315724a31696' },
]

export const restaurants: Restaurant[] = [
  { id: 'boro-bari', name: 'Boro Bari Kacchi', area: 'Old Dhaka', cuisines: ['Biryani', 'Mughlai'], cats: ['biryani', 'kebab'], cover: '1633945274405-b6c8069047b0', rating: 4.8, reviews: 2140, mins: [30, 40], fee: 49, deal: '20% off', about: 'Kacchi cooked in sealed copper pots twice a day. When the second pot is empty, the shutters come down.', closes: '11 PM', km: 3.4 },
  { id: 'kacha-lonka', name: 'Kacha Lonka Grill', area: 'Dhanmondi', cuisines: ['Kebab', 'Grill'], cats: ['kebab'], cover: '1555939594-58d7cb561ad1', rating: 4.7, reviews: 1320, mins: [25, 35], fee: 39, about: 'A charcoal counter with twelve skewers on at any time and a green chilli chutney that means it.', closes: '1 AM', km: 1.2 },
  { id: 'brick-basil', name: 'Brick & Basil', area: 'Banani', cuisines: ['Pizza', 'Pasta'], cats: ['pizza'], cover: '1594007654729-407eedc4be65', rating: 4.6, reviews: 980, mins: [25, 35], fee: 0, deal: 'Free delivery', about: 'Two-day dough, a brick oven and a short menu that rarely changes.', closes: '11:30 PM', km: 2.8 },
  { id: 'double-stack', name: 'Double Stack', area: 'Gulshan 1', cuisines: ['Burgers', 'Fried chicken'], cats: ['burger'], cover: '1594212699903-ec8a3eca50f5', rating: 4.5, reviews: 1760, mins: [20, 30], fee: 29, deal: 'Buy 1, get 1', about: 'Smashed patties, soft buns baked next door and fries that survive the ride.', closes: '3 AM', km: 2.1 },
  { id: 'nori-house', name: 'Nori House', area: 'Banani', cuisines: ['Japanese', 'Noodles'], cats: ['noodle'], cover: '1579871494447-9811cf80d66c', rating: 4.9, reviews: 610, mins: [35, 45], fee: 59, about: 'Eight seats, one long counter and rolls cut to order.', closes: '10:30 PM', km: 3.0 },
  { id: 'golir-mor', name: 'Golir Mor Snacks', area: 'Mirpur 10', cuisines: ['Street food', 'Snacks'], cats: ['street'], cover: '1606491956689-2ea866880c84', rating: 4.6, reviews: 2480, mins: [15, 25], fee: 25, about: 'The corner cart that got a kitchen. Still folds every singara by hand.', closes: '10 PM', km: 0.9 },
  { id: 'shobuj-bowl', name: 'Shobuj Bowl', area: 'Uttara', cuisines: ['Healthy', 'Salads'], cats: ['bowl'], cover: '1543353071-873f17a7a088', rating: 4.5, reviews: 420, mins: [20, 30], fee: 39, deal: '15% off', about: 'Market greens, grains and dressings made that morning.', closes: '9 PM', km: 4.1 },
  { id: 'mishti-crumb', name: 'Mishti & Crumb', area: 'Dhanmondi', cuisines: ['Desserts', 'Bakery'], cats: ['dessert'], cover: '1488477181946-6428a0291777', rating: 4.8, reviews: 890, mins: [20, 30], fee: 35, about: 'A small bakery with a very full glass counter.', closes: '10 PM', km: 1.6 },
  { id: 'cha-ghor', name: 'Cha Ghor No. 9', area: 'Mohammadpur', cuisines: ['Drinks', 'Breakfast'], cats: ['drink'], cover: '1533089860892-a7c6f0a88666', rating: 4.4, reviews: 540, mins: [15, 20], fee: 19, about: 'Strong tea from six in the morning, cold glasses from noon.', closes: '12 AM', km: 0.7 },
]

const d = (id: string, name: string, cat: CategoryId, rest: string, price: number, rating: number, sold: number, kcal: number, photo: string, blurb: string, about: string, ingredients: string, extra: Partial<Dish> = {}): Dish =>
  ({ id, name, cat, rest, price, rating, sold, kcal, photo, blurb, about, ingredients: ingredients.split(', '), ...extra })

export const dishes: Dish[] = [
  d('kacchi-biryani', 'Mutton kacchi biryani', 'biryani', 'boro-bari', 420, 4.9, 3200, 780, '1589302168068-964664d93dc0', 'Sealed-pot mutton with potato', 'Raw marinated mutton and half-cooked chinigura rice go into one pot, the lid is sealed with dough, and nobody touches it for two hours. It comes with a whole potato, a boiled egg and a wedge of lime.', 'Mutton, Chinigura rice, Potato, Yoghurt, Saffron, Ghee, Fried onion, Aloo bukhara', { was: 480, tag: 'Most ordered' }),
  d('clay-pot-pulao', 'Clay pot saffron pulao', 'biryani', 'boro-bari', 280, 4.7, 940, 560, '1642821373181-696a54913e93', 'Fragrant rice, mint, raita', 'Light, bright rice finished in the clay pot it is served in, with a bowl of cool raita on the side.', 'Basmati rice, Saffron, Mint, Green chilli, Ghee, Yoghurt', { veg: true }),
  d('beef-tehari', 'Old Dhaka beef tehari', 'biryani', 'boro-bari', 260, 4.8, 2100, 690, '1645177628172-a94c1f96e6db', 'Mustard oil, small-cut beef', 'Small pieces of beef cooked in mustard oil until the rice takes on the colour and the heat. The green chillies are not decoration.', 'Beef, Kalijira rice, Mustard oil, Green chilli, Onion, Garam masala'),
  d('egg-fried-rice', 'Garden fried rice', 'biryani', 'nori-house', 240, 4.4, 610, 520, '1603133872878-684f208fb84b', 'Wok-tossed with peas and egg', 'Day-old rice, a very hot wok and just enough soy. Simple, and very hard to stop eating.', 'Jasmine rice, Egg, Green peas, Carrot, Spring onion, Soy sauce'),
  d('charcoal-seekh', 'Charcoal seekh platter', 'kebab', 'kacha-lonka', 390, 4.8, 1450, 640, '1603360946369-dc9bb6258143', 'Six skewers, fries, tomato', 'Hand-pressed beef seekh, grilled over charcoal until the edges catch. Served over fries that soak up everything good.', 'Beef mince, Coriander seed, Garlic, Chilli flakes, Potato, Tomato', { tag: 'Hot today' }),
  d('chicken-tikka', 'Smoked chicken tikka', 'kebab', 'kacha-lonka', 320, 4.7, 1180, 480, '1599487488170-d11ec9c172f0', 'Overnight marinade, live coals', 'Chicken thigh in yoghurt and mustard overnight, then straight onto the coals.', 'Chicken thigh, Yoghurt, Mustard oil, Kashmiri chilli, Ginger, Lime'),
  d('roast-chicken', 'Pepper roast chicken', 'kebab', 'kacha-lonka', 450, 4.6, 720, 610, '1610057099443-fde8c4d50f91', 'With garlicky greens', 'Half a chicken, black pepper crust, wilted greens underneath to catch the juices.', 'Chicken, Black pepper, Kale, Garlic, Pomegranate, Butter'),
  d('mixed-grill', 'Kacha Lonka mixed grill', 'kebab', 'kacha-lonka', 890, 4.9, 530, 1240, '1555939594-58d7cb561ad1', 'Feeds two, or one brave person', 'Everything on the grill, on one board, with four sauces.', 'Beef, Chicken, Lamb, Potato, Red pepper, Mushroom'),
  d('classic-smash', 'Classic double smash', 'burger', 'double-stack', 340, 4.7, 2600, 820, '1568901346375-23c9450c58cd', 'Two patties, cheddar, house sauce', 'Two thin patties pressed hard on the flat-top, cheddar between, pickles where they belong.', 'Beef, Cheddar, Brioche bun, Onion, Pickle, House sauce', { was: 390, tag: 'Buy 1, get 1' }),
  d('garden-stack', 'Garden stack burger', 'burger', 'double-stack', 290, 4.4, 640, 610, '1586190848861-99aa4a171e90', 'Crisp lettuce, tomato, red onion', 'A tall, fresh one with plenty of crunch.', 'Beef, Lettuce, Tomato, Red onion, Cheese, Sesame bun'),
  d('pulled-chicken', 'Creamy pulled chicken bun', 'burger', 'double-stack', 310, 4.5, 870, 700, '1606755962773-d324e0a13086', 'Slaw, chipotle mayo', 'Slow-cooked chicken pulled apart and folded through smoky mayo, with slaw for the crunch.', 'Chicken, Cabbage, Chipotle, Mayonnaise, Brioche bun'),
  d('fried-chicken', 'Crisp fried chicken, 4 pc', 'burger', 'double-stack', 360, 4.6, 1900, 890, '1626082927389-6cd097cdc6ec', 'Buttermilk brine, craggy crust', 'Brined for a day, dredged twice, fried once.', 'Chicken, Buttermilk, Flour, Paprika, Garlic, Black pepper'),
  d('margherita', 'Brick oven margherita', 'pizza', 'brick-basil', 520, 4.7, 1340, 840, '1574071318508-1cdbab80d002', 'San Marzano, basil, mozzarella', 'Ninety seconds in the oven. Leopard spots on the crust, basil added after.', 'Wheat dough, Tomato, Mozzarella, Basil, Olive oil', { veg: true }),
  d('pepperoni', 'Beef pepperoni', 'pizza', 'brick-basil', 640, 4.8, 1720, 980, '1628840042765-356cda07504e', 'Edge-to-edge pepperoni', 'More pepperoni than is sensible, curled and crisp at the rim.', 'Wheat dough, Beef pepperoni, Mozzarella, Tomato, Oregano', { tag: 'Free delivery' }),
  d('penne-arrabbiata', 'Penne arrabbiata', 'pizza', 'brick-basil', 380, 4.4, 480, 610, '1621996346565-e3dbc646d9a9', 'Tomato, garlic, slow heat', 'Tubes of pasta in a sauce that starts sweet and finishes warm.', 'Penne, Tomato, Garlic, Red chilli, Parmesan', { veg: true }),
  d('ramen', 'Spicy miso ramen', 'noodle', 'nori-house', 480, 4.9, 1110, 640, '1569718212165-3a8278d5f624', 'Soft egg, long-simmered broth', 'A twelve-hour broth, springy noodles and an egg that is exactly as soft as it should be.', 'Wheat noodles, Miso, Egg, Chicken, Spring onion, Chilli oil', { tag: 'Top rated' }),
  d('salmon-roll', 'Salmon crunch roll, 8 pc', 'noodle', 'nori-house', 620, 4.8, 690, 420, '1579871494447-9811cf80d66c', 'Salmon, avocado, tempura crumbs', 'Cut to order and packed with ice underneath, so it lands cold.', 'Salmon, Sushi rice, Avocado, Nori, Tempura crumbs'),
  d('prawn-pad-thai', 'Prawn pad thai', 'noodle', 'nori-house', 420, 4.5, 560, 590, '1559314809-0d155014e29e', 'Tamarind, peanut, lime', 'Rice noodles with tamarind and river prawns. Squeeze the lime over all of it.', 'Rice noodles, Prawn, Tamarind, Peanut, Bean sprouts, Lime'),
  d('singara', 'Hand-folded singara, 4 pc', 'street', 'golir-mor', 80, 4.8, 5200, 320, '1601050690597-df0568f70950', 'Potato, peanut, green chilli', 'Thin, blistered pastry around spiced potato and peanuts. Best in the first ten minutes, so we ride fast.', 'Flour, Potato, Peanut, Panch phoron, Green chilli', { veg: true, tag: 'Under ৳100' }),
  d('butter-bun', 'Butter buns with bhaji', 'street', 'golir-mor', 150, 4.6, 1650, 480, '1606491956689-2ea866880c84', 'Toasted buns, spiced mash', 'Soft buns toasted in too much butter, with a thick vegetable bhaji for dipping.', 'Buns, Butter, Potato, Tomato, Onion, Coriander', { veg: true }),
  d('loaded-tacos', 'Street corner tacos, 3 pc', 'street', 'golir-mor', 270, 4.5, 780, 540, '1625813506062-0aeb1d7a094b', 'Beef, onion, coriander', 'Three small tacos, properly messy.', 'Corn tortilla, Beef, Onion, Coriander, Lime'),
  d('rainbow-bowl', 'Rainbow chickpea bowl', 'bowl', 'shobuj-bowl', 330, 4.6, 720, 380, '1512621776951-a57141f2eefd', 'Avocado, chickpea, greens', 'A bowl that looks like the vegetable stall and tastes like someone dressed it well.', 'Chickpea, Avocado, Cherry tomato, Red cabbage, Cucumber, Lemon', { veg: true }),
  d('salmon-bowl', 'Warm salmon grain bowl', 'bowl', 'shobuj-bowl', 460, 4.7, 540, 450, '1546069901-ba9599a7e63c', 'Salmon, beans, sesame', 'Warm salmon over grains, with greens and a sesame dressing.', 'Salmon, Brown rice, Edamame, Lettuce, Sesame, Carrot', { was: 540 }),
  d('chocolate-cake', 'Dark chocolate drip cake', 'dessert', 'mishti-crumb', 290, 4.9, 1580, 520, '1578985545062-69928b1d9587', 'One generous slice', 'Three layers, dark ganache and a slice size nobody complains about.', 'Dark chocolate, Butter, Egg, Flour, Cream'),
  d('raspberry-slice', 'Raspberry cream slice', 'dessert', 'mishti-crumb', 320, 4.7, 610, 410, '1565958011703-44f9829ba187', 'Light sponge, sharp berries', 'Vanilla sponge, soft cream and raspberries sharp enough to keep it honest.', 'Raspberry, Cream, Flour, Egg, Vanilla'),
  d('sundae', 'Brownie fudge sundae', 'dessert', 'mishti-crumb', 260, 4.6, 920, 580, '1563805042-7684c019e1cb', 'Packed in an ice sleeve', 'Brownie, vanilla ice cream and hot fudge, packed cold with the fudge on the side.', 'Vanilla ice cream, Brownie, Fudge, Cream'),
  d('mango-cooler', 'Green mango cooler', 'drink', 'cha-ghor', 140, 4.7, 2300, 160, '1546173159-315724a31696', 'Mango, lime, black salt', 'Sweet, sour and salty, over a lot of ice.', 'Mango, Lime, Black salt, Mint', { veg: true }),
  d('iced-coffee', 'Slow iced coffee', 'drink', 'cha-ghor', 180, 4.5, 1040, 120, '1461023058943-07fcbe16d735', 'Milk poured last', 'Strong coffee over ice with the milk poured in last, so you get to stir it.', 'Coffee, Milk, Ice', { veg: true }),
  d('berry-smoothie', 'Dark berry smoothie', 'drink', 'cha-ghor', 220, 4.4, 480, 210, '1553530666-ba11a7da3888', 'Berries, yoghurt, honey', 'Thick enough to need the wide straw.', 'Mixed berries, Yoghurt, Honey, Mint', { veg: true }),
]

const spice: OptionGroup = { id: 'spice', title: 'How hot?', hint: 'Choose 1', choices: [{ name: 'Mild', add: 0 }, { name: 'Dhaka normal', add: 0 }, { name: 'Extra jhal', add: 0 }] }
const size = (s: string, l: string, add: number): OptionGroup => ({ id: 'size', title: 'Size', hint: 'Choose 1', choices: [{ name: s, add: 0 }, { name: l, add }] })
const extras = (...c: [string, number][]): OptionGroup => ({ id: 'extras', title: 'Add something', hint: 'Optional, choose any', multi: true, choices: c.map(([name, add]) => ({ name, add })) })

export const optionsFor: Record<CategoryId, OptionGroup[]> = {
  biryani: [size('Half plate', 'Full plate', 160), spice, extras(['Borhani, 250 ml', 60], ['Extra potato', 30], ['Shami kebab', 70])],
  kebab: [size('Regular', 'For two', 280), spice, extras(['Butter naan', 50], ['Mint chutney', 20], ['Green salad', 60])],
  burger: [size('Single', 'Make it a meal', 140), extras(['Extra patty', 110], ['Cheese slice', 40], ['Jalapeños', 30])],
  pizza: [size('10 inch', '14 inch', 260), extras(['Stuffed crust', 120], ['Extra mozzarella', 90], ['Chilli oil', 25])],
  noodle: [spice, extras(['Soft egg', 50], ['Prawn crackers', 70], ['Miso soup', 90])],
  street: [size('Regular', 'Family pack', 90), extras(['Tamarind chutney', 15], ['Extra green chilli', 0])],
  bowl: [size('Regular', 'Large', 90), extras(['Grilled chicken', 110], ['Feta', 70], ['Seeds and nuts', 40])],
  dessert: [size('Single', 'Box of two', 230), extras(['Vanilla scoop', 60], ['Birthday candle', 20])],
  drink: [size('350 ml', '500 ml', 50), { id: 'ice', title: 'Ice', hint: 'Choose 1', choices: [{ name: 'Less ice', add: 0 }, { name: 'Normal', add: 0 }] }],
}

export const offers = [
  { code: 'FOODZY20', big: '20%', text: 'off your order, up to ৳150', note: 'All kitchens, all day', tone: 'white' as const },
  { code: 'ADDA2', big: '1 + 1', text: 'on every burger at Double Stack', note: 'Dine with a friend, or don’t', tone: 'ink' as const },
  { code: 'BRISTI', big: '৳0', text: 'delivery whenever it rains', note: 'Orders over ৳300', tone: 'green' as const },
]

export const reviews = [
  { name: 'Farhan K.', area: 'Dhanmondi', dish: 'kacchi-biryani', text: 'The lid was still sealed when it reached the fourth floor. My mother asked which wedding it came from.' },
  { name: 'Maliha S.', area: 'Banani', dish: 'ramen', text: 'Broth and noodles came in separate bowls, with a note on how long to wait.' },
  { name: 'Rezwan A.', area: 'Mirpur', dish: 'singara', text: 'Still crackling. That is the whole review.' },
]

export const places = [
  { id: 'home', label: 'Home', line: 'House 24, Road 7, Dhanmondi', note: 'Fourth floor, green gate' },
  { id: 'work', label: 'Office', line: 'Level 9, Plot 11, Gulshan 1', note: 'Leave at reception' },
  { id: 'ma', label: 'Ma’s place', line: 'Block C, Lane 3, Mirpur 10', note: 'Call before arriving' },
]

export const person = { name: 'Samia Rahman', email: 'samia@example.com', phone: '01700 000 000', since: 'March 2025' }

export const pastOrders = [
  { token: 132, when: 'Sat 26 Dec, 8:14 PM', rest: 'kacha-lonka', items: ['charcoal-seekh', 'chicken-tikka'], total: 795, status: 'Delivered' },
  { token: 118, when: 'Tue 22 Dec, 1:02 PM', rest: 'shobuj-bowl', items: ['rainbow-bowl'], total: 386, status: 'Delivered' },
  { token: 97, when: 'Fri 18 Dec, 9:40 PM', rest: 'brick-basil', items: ['pepperoni', 'margherita', 'penne-arrabbiata'], total: 1617, status: 'Delivered' },
  { token: 91, when: 'Wed 16 Dec, 5:25 PM', rest: 'golir-mor', items: ['singara', 'butter-bun'], total: 267, status: 'Cancelled' },
]

export const dishById = (id: string) => dishes.find((x) => x.id === id)!
export const restById = (id: string) => restaurants.find((x) => x.id === id)!
export const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-US')}`
