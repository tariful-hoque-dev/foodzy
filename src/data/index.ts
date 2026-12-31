/** Static sample content. Every restaurant, price, rating and person here is invented for the design. */

export type CategoryId = 'burger' | 'pizza' | 'biriyani' | 'chinese' | 'pasta' | 'dessert' | 'drink' | 'healthy' | 'fastfood' | 'grill' | 'japanese'
export type Category = { id: CategoryId; name: string; line: string; photo: string; focus: string }
export type Tone = 'ink' | 'brand' | 'leaf' | 'chili' | 'sun'
export type Restaurant = {
  id: string; name: string; mark: string; tone: Tone; area: string; cuisines: string[]; cats: CategoryId[]; cover: string
  rating: number; reviews: number; mins: [number, number]; fee: number; deal?: string; about: string; opens: string; closes: string; km: number
}
export type Dish = {
  id: string; name: string; cat: CategoryId; rest: string; price: number; was?: number; rating: number; sold: number
  photo: string; blurb: string; about: string; ingredients: string[]; veg?: boolean; tag?: string; kcal: number
}
export type OptionGroup = { id: string; title: string; hint: string; multi?: boolean; choices: { name: string; add: number }[] }
/** A photo shot from above, plus the circle that holds the plate. Units are fractions of the photo width. */
export type PlateShot = { id: string; cx: number; cy: number; r: number }

/** Unsplash photo ids (free to use under the Unsplash License). */
export const shots = {
  burgers: '1550547660-d9450f859349',
  cake: '1578985545062-69928b1d9587',
  kitchen: '1600565193348-f74bd3c7ccdf',
  rider: '1617347454431-f49d7ff5c3b1',
  table: '1466978913421-dad2ebd01d17',
  brunch: '1504754524776-8f4f37790ca0',
  friends: '1556910103-1c02745aae4d',
}

export const plates = {
  ramen: { id: '1569718212165-3a8278d5f624', cx: 0.528, cy: 0.527, r: 0.36 },
  pizza: { id: '1594007654729-407eedc4be65', cx: 0.536, cy: 0.868, r: 0.36 },
  bowl: { id: '1546069901-ba9599a7e63c', cx: 0.496, cy: 0.506, r: 0.338 },
  noodles: { id: '1607330289024-1535c6b4e1c1', cx: 0.495, cy: 0.765, r: 0.385 },
  salad: { id: '1540189549336-e6e99c3679fe', cx: 0.518, cy: 0.903, r: 0.452 },
  greens: { id: '1512621776951-a57141f2eefd', cx: 0.538, cy: 0.312, r: 0.306 },
} satisfies Record<string, PlateShot>

export const categories: Category[] = [
  { id: 'burger', name: 'Burgers', line: 'Two hands, no cutlery.', photo: '1568901346375-23c9450c58cd', focus: '50% 60%' },
  { id: 'pizza', name: 'Pizza', line: 'Blistered crusts, stretchy middles.', photo: '1574071318508-1cdbab80d002', focus: '50% 50%' },
  { id: 'biriyani', name: 'Biriyani', line: 'Slow pots, sealed lids, long grains.', photo: '1589302168068-964664d93dc0', focus: '60% 60%' },
  { id: 'chinese', name: 'Chinese', line: 'Wok smoke, soy and speed.', photo: '1585032226651-759b368d7246', focus: '55% 60%' },
  { id: 'pasta', name: 'Pasta', line: 'Twirl, do not cut.', photo: '1605888969139-42cca4308aa2', focus: '50% 75%' },
  { id: 'dessert', name: 'Desserts', line: 'Save room, or order it first.', photo: '1578985545062-69928b1d9587', focus: '50% 50%' },
  { id: 'drink', name: 'Drinks', line: 'Cold for the heat, hot for the rain.', photo: '1546173159-315724a31696', focus: '35% 50%' },
  { id: 'healthy', name: 'Healthy Food', line: 'Crisp things with good dressing.', photo: '1512621776951-a57141f2eefd', focus: '60% 45%' },
  { id: 'fastfood', name: 'Fast Food', line: 'Golden, salty, gone in minutes.', photo: '1626082927389-6cd097cdc6ec', focus: '50% 50%' },
  { id: 'grill', name: 'Grill & Curry', line: 'Straight off the coals, or out of the pan.', photo: '1603360946369-dc9bb6258143', focus: '45% 50%' },
  { id: 'japanese', name: 'Japanese', line: 'Broth, rice and very sharp knives.', photo: '1569718212165-3a8278d5f624', focus: '50% 50%' },
]

export const restaurants: Restaurant[] = [
  { id: 'boro-bari', name: 'Boro Bari Kacchi', mark: 'BB', tone: 'ink', area: 'Old Dhaka', cuisines: ['Biriyani', 'Mughlai'], cats: ['biriyani', 'grill'], cover: '1633945274405-b6c8069047b0', rating: 4.8, reviews: 2140, mins: [30, 40], fee: 49, deal: '20% off', about: 'Kacchi cooked in sealed copper pots twice a day. When the second pot is empty, the shutters come down.', opens: '11 AM', closes: '11 PM', km: 3.4 },
  { id: 'double-stack', name: 'Double Stack', mark: 'DS', tone: 'brand', area: 'Gulshan 1', cuisines: ['Burgers', 'Fried chicken'], cats: ['burger', 'fastfood'], cover: '1594212699903-ec8a3eca50f5', rating: 4.5, reviews: 1760, mins: [20, 30], fee: 29, deal: 'Buy 1, get 1', about: 'Smashed patties, soft buns baked next door and fries that survive the ride.', opens: '12 PM', closes: '3 AM', km: 2.1 },
  { id: 'brick-basil', name: 'Brick & Basil', mark: 'B&', tone: 'leaf', area: 'Banani', cuisines: ['Pizza', 'Italian'], cats: ['pizza', 'pasta'], cover: '1594007654729-407eedc4be65', rating: 4.6, reviews: 980, mins: [25, 35], fee: 0, deal: 'Free delivery', about: 'Two-day dough, a brick oven and a short menu that rarely changes.', opens: '12 PM', closes: '11:30 PM', km: 2.8 },
  { id: 'kacha-lonka', name: 'Kacha Lonka Grill', mark: 'KL', tone: 'chili', area: 'Dhanmondi', cuisines: ['Kebab', 'Grill'], cats: ['grill'], cover: '1555939594-58d7cb561ad1', rating: 4.7, reviews: 1320, mins: [25, 35], fee: 39, about: 'A charcoal counter with twelve skewers on at any time and a green chilli chutney that means it.', opens: '5 PM', closes: '1 AM', km: 1.2 },
  { id: 'nori-house', name: 'Nori House', mark: 'NH', tone: 'ink', area: 'Banani', cuisines: ['Japanese', 'Sushi'], cats: ['japanese'], cover: '1579871494447-9811cf80d66c', rating: 4.9, reviews: 610, mins: [35, 45], fee: 59, about: 'Eight seats, one long counter and rolls cut to order.', opens: '1 PM', closes: '10:30 PM', km: 3.0 },
  { id: 'lal-wok', name: 'Lal Wok', mark: 'LW', tone: 'chili', area: 'Gulshan 2', cuisines: ['Chinese', 'Thai'], cats: ['chinese'], cover: '1534422298391-e4f8c172dddb', rating: 4.6, reviews: 1140, mins: [20, 30], fee: 35, deal: '15% off', about: 'One long wok station, dumplings pleated in the window and noodles that arrive still springy.', opens: '11:30 AM', closes: '11 PM', km: 2.6 },
  { id: 'semolina', name: 'Semolina', mark: 'Se', tone: 'sun', area: 'Dhanmondi', cuisines: ['Pasta', 'Italian'], cats: ['pasta'], cover: '1473093295043-cdd812d0e601', rating: 4.7, reviews: 530, mins: [25, 35], fee: 45, about: 'Fresh pasta rolled every afternoon, sauces that start before breakfast.', opens: '12 PM', closes: '10:30 PM', km: 1.8 },
  { id: 'mishti-crumb', name: 'Mishti & Crumb', mark: 'M&', tone: 'brand', area: 'Dhanmondi', cuisines: ['Desserts', 'Bakery'], cats: ['dessert'], cover: '1488477181946-6428a0291777', rating: 4.8, reviews: 890, mins: [20, 30], fee: 35, about: 'A small bakery with a very full glass counter.', opens: '9 AM', closes: '10 PM', km: 1.6 },
  { id: 'shobuj-bowl', name: 'Shobuj Bowl', mark: 'Sb', tone: 'leaf', area: 'Uttara', cuisines: ['Healthy', 'Salads'], cats: ['healthy'], cover: '1543353071-873f17a7a088', rating: 4.5, reviews: 420, mins: [20, 30], fee: 39, deal: '15% off', about: 'Market greens, grains and dressings made that morning.', opens: '8 AM', closes: '9 PM', km: 4.1 },
  { id: 'golir-mor', name: 'Golir Mor Snacks', mark: 'GM', tone: 'sun', area: 'Mirpur 10', cuisines: ['Fast food', 'Snacks'], cats: ['fastfood'], cover: '1606491956689-2ea866880c84', rating: 4.6, reviews: 2480, mins: [15, 25], fee: 25, about: 'The corner cart that got a kitchen. Still folds every singara by hand.', opens: '3 PM', closes: '10 PM', km: 0.9 },
  { id: 'grill-yard', name: 'Grill Yard', mark: 'GY', tone: 'ink', area: 'Banani', cuisines: ['Steak', 'Barbecue'], cats: ['grill'], cover: '1544025162-d76694265947', rating: 4.7, reviews: 760, mins: [30, 40], fee: 55, deal: '10% off', about: 'Ribs, steaks and a smoker that never really gets switched off.', opens: '4 PM', closes: '12 AM', km: 2.9 },
  { id: 'cha-ghor', name: 'Cha Ghor No. 9', mark: '9', tone: 'leaf', area: 'Mohammadpur', cuisines: ['Drinks', 'Breakfast'], cats: ['drink', 'dessert'], cover: '1533089860892-a7c6f0a88666', rating: 4.4, reviews: 540, mins: [15, 20], fee: 19, about: 'Strong tea from six in the morning, cold glasses from noon.', opens: '6 AM', closes: '12 AM', km: 0.7 },
]

const d = (id: string, name: string, cat: CategoryId, rest: string, price: number, rating: number, sold: number, kcal: number, photo: string, blurb: string, about: string, ingredients: string, extra: Partial<Dish> = {}): Dish =>
  ({ id, name, cat, rest, price, rating, sold, kcal, photo, blurb, about, ingredients: ingredients.split(', '), ...extra })

export const dishes: Dish[] = [
  d('kacchi-biryani', 'Mutton kacchi biriyani', 'biriyani', 'boro-bari', 420, 4.9, 3200, 780, '1589302168068-964664d93dc0', 'Sealed-pot mutton with potato', 'Raw marinated mutton and half-cooked chinigura rice go into one pot, the lid is sealed with dough, and nobody touches it for two hours. It comes with a whole potato, a boiled egg and a wedge of lime.', 'Mutton, Chinigura rice, Potato, Yoghurt, Saffron, Ghee, Fried onion, Aloo bukhara', { was: 480, tag: 'Best seller' }),
  d('beef-tehari', 'Old Dhaka beef tehari', 'biriyani', 'boro-bari', 260, 4.8, 2100, 690, '1645177628172-a94c1f96e6db', 'Mustard oil, small-cut beef', 'Small pieces of beef cooked in mustard oil until the rice takes on the colour and the heat. The green chillies are not decoration.', 'Beef, Kalijira rice, Mustard oil, Green chilli, Onion, Garam masala'),
  d('clay-pot-pulao', 'Clay pot saffron biriyani', 'biriyani', 'boro-bari', 280, 4.7, 940, 560, '1642821373181-696a54913e93', 'Fragrant rice, mint, raita', 'Light, bright rice finished in the clay pot it is served in, with a bowl of cool raita on the side.', 'Basmati rice, Saffron, Mint, Green chilli, Ghee, Yoghurt', { veg: true }),
  d('butter-chicken', 'Butter chicken with rice', 'grill', 'boro-bari', 360, 4.7, 1260, 720, '1585937421612-70a008356fbe', 'Silky tomato gravy, steamed rice', 'Smoky chicken in a slow tomato and butter gravy, with enough rice to finish the bowl properly.', 'Chicken, Tomato, Butter, Cream, Fenugreek, Basmati rice'),
  d('shahi-paneer', 'Shahi paneer', 'grill', 'boro-bari', 310, 4.5, 420, 540, '1631452180519-c014fe946bc7', 'Paneer in saffron cream', 'Soft paneer in a rich, gently sweet gravy. Order bread. Order more bread than that.', 'Paneer, Cream, Cashew, Saffron, Tomato, Cardamom', { veg: true }),
  d('classic-smash', 'Classic double smash', 'burger', 'double-stack', 340, 4.7, 2600, 820, '1568901346375-23c9450c58cd', 'Two patties, cheddar, house sauce', 'Two thin patties pressed hard on the flat-top, cheddar between, pickles where they belong.', 'Beef, Cheddar, Brioche bun, Onion, Pickle, House sauce', { was: 390, tag: 'Buy 1, get 1' }),
  d('garden-stack', 'Garden stack burger', 'burger', 'double-stack', 290, 4.4, 640, 610, '1586190848861-99aa4a171e90', 'Crisp lettuce, tomato, red onion', 'A tall, fresh one with plenty of crunch.', 'Beef, Lettuce, Tomato, Red onion, Cheese, Sesame bun'),
  d('sesame-classic', 'Sesame cheese classic', 'burger', 'double-stack', 270, 4.5, 1120, 640, '1571091718767-18b5b1457add', 'The one you had as a kid, improved', 'One thick patty, melted cheese and a toasted sesame bun. Nothing clever, everything right.', 'Beef, Cheese, Lettuce, Tomato, Sesame bun, Mayonnaise'),
  d('pulled-chicken', 'Creamy pulled chicken bun', 'burger', 'double-stack', 310, 4.5, 870, 700, '1606755962773-d324e0a13086', 'Slaw, chipotle mayo', 'Slow-cooked chicken pulled apart and folded through smoky mayo, with slaw for the crunch.', 'Chicken, Cabbage, Chipotle, Mayonnaise, Brioche bun'),
  d('fried-chicken', 'Crisp fried chicken, 4 pc', 'fastfood', 'double-stack', 360, 4.6, 1900, 890, '1626082927389-6cd097cdc6ec', 'Buttermilk brine, craggy crust', 'Brined for a day, dredged twice, fried once.', 'Chicken, Buttermilk, Flour, Paprika, Garlic, Black pepper', { tag: 'Best seller' }),
  d('parmesan-fries', 'Parmesan herb fries', 'fastfood', 'double-stack', 180, 4.6, 1480, 430, '1573080496219-bb080dd4f877', 'Skin-on, loaded with cheese', 'Hand-cut fries tossed with parmesan and parsley while they are still too hot to touch.', 'Potato, Parmesan, Parsley, Sea salt, Garlic', { veg: true }),
  d('margherita', 'Brick oven margherita', 'pizza', 'brick-basil', 520, 4.7, 1340, 840, '1574071318508-1cdbab80d002', 'Tomato, basil, mozzarella', 'Ninety seconds in the oven. Leopard spots on the crust, basil added after.', 'Wheat dough, Tomato, Mozzarella, Basil, Olive oil', { veg: true }),
  d('pepperoni', 'Beef pepperoni', 'pizza', 'brick-basil', 640, 4.8, 1720, 980, '1628840042765-356cda07504e', 'Edge-to-edge pepperoni', 'More pepperoni than is sensible, curled and crisp at the rim.', 'Wheat dough, Beef pepperoni, Mozzarella, Tomato, Oregano', { tag: 'Best seller' }),
  d('farmhouse', 'Farmhouse feast pizza', 'pizza', 'brick-basil', 580, 4.6, 830, 910, '1594007654729-407eedc4be65', 'Beef, peppers, two cheeses', 'A generous, untidy pizza with something good in every bite.', 'Wheat dough, Beef, Red pepper, Mozzarella, Parmesan, Tomato'),
  d('bbq-chicken-pizza', 'Smoky chicken pizza', 'pizza', 'brick-basil', 560, 4.5, 690, 890, '1565299624946-b28f40a0ae38', 'Roast chicken, red onion, basil', 'Roast chicken over a smoky tomato base, finished with red onion and basil.', 'Wheat dough, Chicken, Red onion, Mozzarella, Basil, Tomato', { was: 640 }),
  d('penne-arrabbiata', 'Penne arrabbiata', 'pasta', 'semolina', 380, 4.5, 480, 610, '1621996346565-e3dbc646d9a9', 'Tomato, garlic, slow heat', 'Tubes of pasta in a sauce that starts sweet and finishes warm.', 'Penne, Tomato, Garlic, Red chilli, Parmesan', { veg: true }),
  d('spaghetti-ragu', 'Slow beef ragu spaghetti', 'pasta', 'semolina', 450, 4.8, 1010, 740, '1605888969139-42cca4308aa2', 'Six-hour beef and tomato sauce', 'Beef and tomato cooked low for six hours, then wrapped around long strands of spaghetti.', 'Spaghetti, Beef, Tomato, Carrot, Onion, Parmesan', { tag: 'Top rated' }),
  d('pesto-farfalle', 'Pesto bow-tie pasta', 'pasta', 'semolina', 410, 4.6, 520, 580, '1473093295043-cdd812d0e601', 'Basil pesto, cherry tomato', 'Bow ties, bright green pesto and cherry tomatoes that pop.', 'Farfalle, Basil, Cherry tomato, Pine nut, Olive oil, Parmesan', { veg: true }),
  d('charcoal-seekh', 'Charcoal seekh platter', 'grill', 'kacha-lonka', 390, 4.8, 1450, 640, '1603360946369-dc9bb6258143', 'Beef skewers, fries, tomato', 'Hand-pressed beef seekh, grilled over charcoal until the edges catch. Served over fries that soak up everything good.', 'Beef mince, Coriander seed, Garlic, Chilli flakes, Potato, Tomato', { tag: 'Hot today' }),
  d('chicken-tikka', 'Smoked chicken tikka', 'grill', 'kacha-lonka', 320, 4.7, 1180, 480, '1599487488170-d11ec9c172f0', 'Overnight marinade, live coals', 'Chicken thigh in yoghurt and mustard overnight, then straight onto the coals.', 'Chicken thigh, Yoghurt, Mustard oil, Kashmiri chilli, Ginger, Lime'),
  d('roast-chicken', 'Pepper roast chicken', 'grill', 'kacha-lonka', 450, 4.6, 720, 610, '1610057099443-fde8c4d50f91', 'With garlicky greens', 'Black pepper crust, wilted greens underneath to catch the juices.', 'Chicken, Black pepper, Kale, Garlic, Pomegranate, Butter'),
  d('mixed-grill', 'Kacha Lonka mixed grill', 'grill', 'kacha-lonka', 890, 4.9, 530, 1240, '1555939594-58d7cb561ad1', 'Feeds two, or one brave person', 'Everything on the grill, on one board, with four sauces.', 'Beef, Chicken, Lamb, Potato, Red pepper, Mushroom'),
  d('ramen', 'Spicy prawn ramen', 'japanese', 'nori-house', 480, 4.9, 1110, 640, '1569718212165-3a8278d5f624', 'Soft egg, long-simmered broth', 'A twelve-hour broth, springy noodles, prawns and an egg that is exactly as soft as it should be.', 'Wheat noodles, Prawn, Egg, Snow peas, Sesame, Chilli oil', { tag: 'Top rated' }),
  d('salmon-roll', 'Salmon crunch roll, 8 pc', 'japanese', 'nori-house', 620, 4.8, 690, 420, '1579871494447-9811cf80d66c', 'Salmon, avocado, crumbs', 'Cut to order and packed with ice underneath, so it lands cold.', 'Salmon, Sushi rice, Avocado, Nori, Tempura crumbs'),
  d('sushi-boat', 'Sushi boat for sharing', 'japanese', 'nori-house', 1450, 4.9, 260, 980, '1553621042-f6e147245754', 'Thirty pieces, chef’s choice', 'A bit of everything from the counter, arranged like it matters. Because it does.', 'Salmon, Tuna, Prawn, Sushi rice, Nori, Cucumber'),
  d('chow-mein', 'Wok-fired chow mein', 'chinese', 'lal-wok', 290, 4.7, 1630, 560, '1585032226651-759b368d7246', 'Egg noodles, dark soy, crunch', 'Noodles thrown around a very hot wok until the edges catch.', 'Egg noodles, Soy sauce, Carrot, Cabbage, Spring onion, Chilli', { tag: 'Best seller' }),
  d('dumplings', 'Hand-pleated dumplings, 8 pc', 'chinese', 'lal-wok', 320, 4.8, 1290, 410, '1534422298391-e4f8c172dddb', 'Steamed, with chilli soy', 'Thin skins, juicy middles, pleated by hand all afternoon.', 'Flour, Chicken, Ginger, Spring onion, Soy sauce, Chilli oil'),
  d('egg-fried-rice', 'Garden fried rice', 'chinese', 'lal-wok', 240, 4.4, 610, 520, '1603133872878-684f208fb84b', 'Wok-tossed with peas and egg', 'Day-old rice, a very hot wok and just enough soy. Simple, and very hard to stop eating.', 'Jasmine rice, Egg, Green peas, Carrot, Spring onion, Soy sauce'),
  d('prawn-pad-thai', 'Prawn pad thai', 'chinese', 'lal-wok', 420, 4.5, 560, 590, '1559314809-0d155014e29e', 'Tamarind, peanut, lime', 'Rice noodles with tamarind and river prawns. Squeeze the lime over all of it.', 'Rice noodles, Prawn, Tamarind, Peanut, Bean sprouts, Lime', { was: 490 }),
  d('coconut-noodles', 'Coconut curry noodle bowl', 'chinese', 'lal-wok', 390, 4.8, 740, 620, '1607330289024-1535c6b4e1c1', 'Chicken, snap peas, lime', 'Creamy, gently spiced coconut broth with noodles, chicken and snap peas.', 'Noodles, Chicken, Coconut milk, Snap peas, Lime, Turmeric'),
  d('singara', 'Hand-folded singara, 4 pc', 'fastfood', 'golir-mor', 80, 4.8, 5200, 320, '1601050690597-df0568f70950', 'Potato, peanut, green chilli', 'Thin, blistered pastry around spiced potato and peanuts. Best in the first ten minutes, so we ride fast.', 'Flour, Potato, Peanut, Panch phoron, Green chilli', { veg: true, tag: 'Under ৳100' }),
  d('butter-bun', 'Butter buns with bhaji', 'fastfood', 'golir-mor', 150, 4.6, 1650, 480, '1606491956689-2ea866880c84', 'Toasted buns, spiced mash', 'Soft buns toasted in too much butter, with a thick vegetable bhaji for dipping.', 'Buns, Butter, Potato, Tomato, Onion, Coriander', { veg: true }),
  d('loaded-tacos', 'Street corner tacos, 3 pc', 'fastfood', 'golir-mor', 270, 4.5, 780, 540, '1599974579688-8dbdd335c77f', 'Beef, onion, coriander', 'Three small tacos, properly messy.', 'Corn tortilla, Beef, Onion, Coriander, Lime'),
  d('shawarma', 'Loaded chicken shawarma', 'fastfood', 'golir-mor', 220, 4.7, 1840, 610, '1529006557810-274b9b2fc783', 'Fries inside, as it should be', 'Shaved chicken, garlic sauce and hot fries, all inside the same bread.', 'Chicken, Flatbread, Potato, Garlic sauce, Red onion, Parsley'),
  d('steak-frites', 'Steak and fries', 'grill', 'grill-yard', 980, 4.8, 460, 920, '1600891964092-4316c288032e', 'Sirloin, herb butter, fries', 'Sirloin rested properly, sliced, and put next to a serious pile of fries.', 'Beef sirloin, Potato, Butter, Parsley, Black pepper', { tag: 'Top rated' }),
  d('smoked-ribs', 'Sticky smoked ribs', 'grill', 'grill-yard', 1150, 4.7, 390, 1180, '1544025162-d76694265947', 'Eight hours of smoke', 'Ribs that let go of the bone the moment you look at them.', 'Beef ribs, Smoked paprika, Garlic, Brown sugar, Tomato', { was: 1280 }),
  d('grilled-chicken', 'Herb grilled chicken', 'grill', 'grill-yard', 520, 4.5, 580, 540, '1598515214211-89d3c73ae83b', 'Buttered vegetables, mash', 'Char-marked chicken breast with peas, carrots and a spoon of mash.', 'Chicken breast, Peas, Carrot, Potato, Thyme, Butter'),
  d('rainbow-bowl', 'Rainbow chickpea bowl', 'healthy', 'shobuj-bowl', 330, 4.6, 720, 380, '1512621776951-a57141f2eefd', 'Avocado, chickpea, greens', 'A bowl that looks like the vegetable stall and tastes like someone dressed it well.', 'Chickpea, Avocado, Cherry tomato, Red cabbage, Sweet potato, Lemon', { veg: true }),
  d('salmon-bowl', 'Warm salmon grain bowl', 'healthy', 'shobuj-bowl', 460, 4.7, 540, 450, '1546069901-ba9599a7e63c', 'Salmon, egg, crunchy greens', 'Warm salmon over grains, with soft egg, greens and a sesame dressing.', 'Salmon, Brown rice, Egg, Lettuce, Sweetcorn, Red cabbage', { was: 540, tag: '15% off' }),
  d('walnut-salad', 'Walnut and feta salad', 'healthy', 'shobuj-bowl', 310, 4.5, 360, 340, '1540189549336-e6e99c3679fe', 'Feta, walnut, red onion', 'Curly greens, salty feta and toasted walnuts, dressed at the last second.', 'Lettuce, Feta, Walnut, Red onion, Carrot, Olive oil', { veg: true }),
  d('chocolate-cake', 'Dark chocolate drip cake', 'dessert', 'mishti-crumb', 290, 4.9, 1580, 520, '1578985545062-69928b1d9587', 'One generous slice', 'Three layers, dark ganache and a slice size nobody complains about.', 'Dark chocolate, Butter, Egg, Flour, Cream', { veg: true, tag: 'Best seller' }),
  d('raspberry-slice', 'Raspberry cream slice', 'dessert', 'mishti-crumb', 320, 4.7, 610, 410, '1565958011703-44f9829ba187', 'Light sponge, sharp berries', 'Vanilla sponge, soft cream and raspberries sharp enough to keep it honest.', 'Raspberry, Cream, Flour, Egg, Vanilla', { veg: true }),
  d('sundae', 'Brownie fudge sundae', 'dessert', 'mishti-crumb', 260, 4.6, 920, 580, '1563805042-7684c019e1cb', 'Packed in an ice sleeve', 'Brownie, vanilla ice cream and hot fudge, packed cold with the fudge on the side.', 'Vanilla ice cream, Brownie, Fudge, Cream', { veg: true }),
  d('donuts', 'Glazed donuts, box of 3', 'dessert', 'mishti-crumb', 240, 4.6, 1330, 690, '1551024601-bec78aea704b', 'Dark glaze, too many sprinkles', 'Three pillowy rings, two glazes and an unreasonable number of sprinkles.', 'Flour, Butter, Dark chocolate, Sugar, Milk', { veg: true }),
  d('pancakes', 'Honey pancake stack', 'dessert', 'cha-ghor', 280, 4.6, 870, 640, '1567620905732-2d1ec7ab7445', 'Ten thin ones, warm honey', 'A tall stack with butter between the layers and honey poured over at the door of the kitchen.', 'Flour, Egg, Milk, Honey, Butter', { veg: true }),
  d('mango-cooler', 'Green mango cooler', 'drink', 'cha-ghor', 140, 4.7, 2300, 160, '1546173159-315724a31696', 'Mango, lime, black salt', 'Sweet, sour and salty, over a lot of ice.', 'Mango, Lime, Black salt, Mint', { veg: true }),
  d('lemon-tea', 'Iced lemon tea', 'drink', 'cha-ghor', 110, 4.5, 1420, 90, '1556679343-c7306c1976bc', 'Strong tea, too much lime', 'Black tea brewed strong, chilled fast and finished with lime.', 'Black tea, Lime, Honey, Ice', { veg: true }),
  d('iced-coffee', 'Slow iced coffee', 'drink', 'cha-ghor', 180, 4.5, 1040, 120, '1461023058943-07fcbe16d735', 'Milk poured last', 'Strong coffee over ice with the milk poured in last, so you get to stir it.', 'Coffee, Milk, Ice', { veg: true }),
  d('berry-smoothie', 'Dark berry smoothie', 'drink', 'cha-ghor', 220, 4.4, 480, 210, '1553530666-ba11a7da3888', 'Berries, yoghurt, honey', 'Thick enough to need the wide straw.', 'Mixed berries, Yoghurt, Honey, Mint', { veg: true }),
]

const spice: OptionGroup = { id: 'spice', title: 'How hot?', hint: 'Choose 1', choices: [{ name: 'Mild', add: 0 }, { name: 'Dhaka normal', add: 0 }, { name: 'Extra jhal', add: 0 }] }
const size = (s: string, l: string, add: number): OptionGroup => ({ id: 'size', title: 'Size', hint: 'Choose 1', choices: [{ name: s, add: 0 }, { name: l, add }] })
const extras = (...c: [string, number][]): OptionGroup => ({ id: 'extras', title: 'Add something', hint: 'Optional, choose any', multi: true, choices: c.map(([name, add]) => ({ name, add })) })

export const optionsFor: Record<CategoryId, OptionGroup[]> = {
  biriyani: [size('Half plate', 'Full plate', 160), spice, extras(['Borhani, 250 ml', 60], ['Extra potato', 30], ['Shami kebab', 70])],
  grill: [size('Regular', 'For two', 280), spice, extras(['Butter naan', 50], ['Mint chutney', 20], ['Green salad', 60])],
  burger: [size('Single', 'Make it a meal', 140), extras(['Extra patty', 110], ['Cheese slice', 40], ['Jalapeños', 30])],
  pizza: [size('10 inch', '14 inch', 260), extras(['Stuffed crust', 120], ['Extra mozzarella', 90], ['Chilli oil', 25])],
  pasta: [size('Regular', 'Large', 130), extras(['Extra parmesan', 50], ['Garlic bread', 80], ['Grilled chicken', 110])],
  chinese: [size('Regular', 'Large', 120), spice, extras(['Fried egg', 40], ['Prawn crackers', 70], ['Chilli oil', 20])],
  japanese: [spice, extras(['Soft egg', 50], ['Pickled ginger', 30], ['Miso soup', 90])],
  fastfood: [size('Regular', 'Family pack', 190), extras(['Garlic dip', 25], ['Tamarind chutney', 15], ['Extra green chilli', 0])],
  healthy: [size('Regular', 'Large', 90), extras(['Grilled chicken', 110], ['Feta', 70], ['Seeds and nuts', 40])],
  dessert: [size('Regular', 'For two', 230), extras(['Vanilla scoop', 60], ['Birthday candle', 20])],
  drink: [size('350 ml', '500 ml', 50), { id: 'ice', title: 'Ice', hint: 'Choose 1', choices: [{ name: 'Less ice', add: 0 }, { name: 'Normal', add: 0 }] }],
}

export const offers = [
  { code: 'FOODZY20', big: '20%', text: 'off your order, up to ৳150', note: 'Every restaurant, all day', tone: 'brand' as const },
  { code: 'ADDA2', big: '1 + 1', text: 'on every burger at Double Stack', note: 'Dine with a friend, or don’t', tone: 'ink' as const },
  { code: 'BRISTI', big: '৳0', text: 'delivery whenever it rains', note: 'Orders over ৳300', tone: 'leaf' as const },
  { code: 'MISHTI15', big: '15%', text: 'off dessert after 9 PM', note: 'Mishti & Crumb only', tone: 'white' as const },
]

/** Placeholder quotes that show the layout. They are not real customer reviews and the page says so. */
export const sampleReviews = [
  { dish: 'kacchi-biryani', rating: 5, text: 'The lid was still sealed when it reached the fourth floor. My mother asked which wedding it came from.', area: 'Dhanmondi' },
  { dish: 'ramen', rating: 5, text: 'Broth and noodles came in separate bowls, with a note on how long to wait.', area: 'Banani' },
  { dish: 'singara', rating: 4, text: 'Still crackling. That is the whole review.', area: 'Mirpur' },
]

export const places = [
  { id: 'home', label: 'Home', line: 'House 24, Road 7, Dhanmondi', note: 'Fourth floor, green gate' },
  { id: 'work', label: 'Office', line: 'Level 9, Plot 11, Gulshan 1', note: 'Leave at reception' },
  { id: 'ma', label: 'Ma’s place', line: 'Block C, Lane 3, Mirpur 10', note: 'Call before arriving' },
]

export const person = { name: 'User', email: 'user@example.com', phone: '01700 000 000', since: 'March 2025' }

export const pastOrders = [
  { token: 132, when: 'Sat 26 Dec, 8:14 PM', rest: 'kacha-lonka', items: ['charcoal-seekh', 'chicken-tikka'], total: 785, status: 'Delivered' },
  { token: 118, when: 'Tue 22 Dec, 1:02 PM', rest: 'shobuj-bowl', items: ['rainbow-bowl'], total: 386, status: 'Delivered' },
  { token: 97, when: 'Fri 18 Dec, 9:40 PM', rest: 'brick-basil', items: ['pepperoni', 'margherita', 'farmhouse'], total: 1827, status: 'Delivered' },
  { token: 91, when: 'Wed 16 Dec, 5:25 PM', rest: 'golir-mor', items: ['singara', 'butter-bun'], total: 267, status: 'Cancelled' },
]

export const dishById = (id: string) => dishes.find((x) => x.id === id)!
export const restById = (id: string) => restaurants.find((x) => x.id === id)!
export const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-US')}`

/** The choices a dish comes with when nobody changes anything. */
export const usualPicks = (d: Dish) => optionsFor[d.cat].filter((g) => !g.multi).map((g) => g.choices[g.id === 'spice' || g.id === 'ice' ? 1 : 0].name)

/* ---------- Search ---------- */
/** Evens out case, spaces and the many ways people spell biriyani and kacchi. */
export const plain = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim().replace(/\bbri(?=y|a)/g, 'biri').replace(/ry/g, 'riy').replace(/ria/g, 'riya').replace(/(?:ch|c)ch/g, 'ch')
/** True when every word of the search is somewhere in the text. */
export const hit = (q: string, text: string) => { const t = plain(text); return plain(q).split(' ').every((w) => t.includes(w)) }
export const dishText = (x: Dish) => [x.name, x.blurb, restById(x.rest).name, restById(x.rest).area, categories.find((c) => c.id === x.cat)!.name, ...x.ingredients].join(' ')
export const restText = (r: Restaurant) => [r.name, r.area, ...r.cuisines].join(' ')
/** The page that has results for a search. */
export const searchPath = (q: string) => {
  const s = encodeURIComponent(q.trim())
  if (!s) return '/explore'
  return !dishes.some((x) => hit(q, dishText(x))) && restaurants.some((r) => hit(q, restText(r))) ? `/restaurants?q=${s}` : `/explore?q=${s}`
}
