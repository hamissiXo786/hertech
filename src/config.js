// Single source of truth for HerTech business data and copy lists.
// Every line ending in `// PLACEHOLDER` must be replaced before launch.

export const site = {
  name: 'HerTech',
  parent: 'iDigital Domain',
  tagline: 'a division of iDigital Domain',

  phoneDisplay: '000 000 0000', // PLACEHOLDER
  phoneTel: '+27000000000', // PLACEHOLDER
  whatsapp: '27000000000', // PLACEHOLDER

  address: { street: '123 Placeholder Street', suburb: 'Your Suburb', city: 'City', postcode: '0000', country: 'ZA' }, // PLACEHOLDER
  mapQuery: '123 Placeholder Street, Your Suburb, City, 0000, South Africa', // PLACEHOLDER

  hours: [
    { days: 'Monday to Friday', time: '08:00 to 17:30' }, // PLACEHOLDER
    { days: 'Saturday', time: '09:00 to 14:00' }, // PLACEHOLDER
    { days: 'Sunday and public holidays', time: 'Closed' }, // PLACEHOLDER
  ],

  warrantyDays: 90, // PLACEHOLDER

  stats: [
    { value: '2,000+', label: 'Phones repaired' }, // PLACEHOLDER
    { value: '8', label: 'Years on the bench' }, // PLACEHOLDER
    { value: '90-day', label: 'Repair warranty' }, // PLACEHOLDER
    { value: '4.9★', label: 'Average rating' }, // PLACEHOLDER
  ],

  brands: ['Samsung', 'iPhone', 'Huawei', 'Xiaomi', 'Oppo', 'Vivo', 'Hisense', 'Tecno', 'Nokia', 'Motorola'],

  services: [
    { id: 'screen', title: 'Cracked screens', blurb: 'Shattered, flickering or dead touch. Back to crisp in a few hours.', icon: 'smartphone', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'backglass', title: 'Back glass', blurb: 'Cracked back panel replaced, so your phone feels new again.', icon: 'layers', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'battery', title: 'Batteries', blurb: 'Dies by lunch or swells? A fresh battery gives you your day back.', icon: 'battery-charging', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'port', title: 'Charging ports', blurb: 'Loose cable, slow charging or nothing at all. We clean or replace.', icon: 'plug-zap', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'water', title: 'Water damage', blurb: 'Dropped in the sink or caught in the rain? Bring it in fast.', icon: 'droplets', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'camera', title: 'Cameras & lenses', blurb: 'Blurry, black or cracked lens. Photos you can be proud of again.', icon: 'camera', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'audio', title: 'Sound & mic', blurb: 'Crackly speaker or a mic nobody can hear? We sort it out.', icon: 'mic', priceFrom: 'R___' }, // PLACEHOLDER
    { id: 'software', title: 'Software issues', blurb: 'Stuck, slow or looping on restart. We fix it without wiping your memories where we can.', icon: 'settings', priceFrom: 'R___' }, // PLACEHOLDER
  ],

  issues: [
    { id: 'screen', label: 'Cracked screen' },
    { id: 'backglass', label: 'Back glass' },
    { id: 'battery', label: 'Battery' },
    { id: 'port', label: 'Charging port' },
    { id: 'water', label: 'Water damage' },
    { id: 'camera', label: 'Camera' },
    { id: 'audio', label: 'Speaker or mic' },
    { id: 'software', label: 'Software problem' },
    { id: 'other', label: 'Something else' },
  ],

  times: [
    { id: 'morning', label: 'Morning' },
    { id: 'midday', label: 'Midday' },
    { id: 'afternoon', label: 'Afternoon' },
  ],

  damage: [
    { img: 'damage-screen', title: 'Spiderweb screens', caption: 'From a small crack to a full spiderweb. New glass, same phone.' },
    { img: 'damage-back', title: 'Smashed back glass', caption: 'Cracked backs replaced cleanly, no sharp edges.' },
    { img: 'damage-shattered', title: 'Shattered and dead', caption: 'Display black after a hard fall? Often still saveable.' },
    { img: 'damage-water', title: 'Water and moisture', caption: 'Switch off, bring it in. The sooner, the better the odds.' },
    { img: 'damage-board', title: 'Board-level faults', caption: 'No power, no charge. We trace the fault, not guess.' },
    { img: 'damage-trio', title: 'Every make and model', caption: 'Android or iPhone, new or ten years old, we take a look.' },
  ],

  why: [
    { icon: 'shield-check', title: 'Repair warranty', body: 'Every repair is covered. If the fix fails, we sort it out at no cost.' },
    { icon: 'gem', title: 'Quality parts', body: 'We use parts we trust and tell you exactly what goes into your phone.' },
    { icon: 'stethoscope', title: 'Honest diagnosis first', body: 'We look before we touch, explain in plain language, and only fix what is needed.' },
    { icon: 'heart-handshake', title: 'Woman-owned', body: 'Run by women who know the bench, and who treat your phone like their own.' },
  ],

  reviews: [
    { name: 'Thandi M.', suburb: 'Your Suburb', rating: 5, quote: 'Dropped my phone on tiles on Monday, had it back by lunch. Looks brand new.' }, // PLACEHOLDER
    { name: 'Lerato K.', suburb: 'Your Suburb', rating: 5, quote: 'They explained what was wrong in plain language and did not upsell me. Rare.' }, // PLACEHOLDER
    { name: 'Nomsa D.', suburb: 'Your Suburb', rating: 5, quote: 'My phone fell in the bath. I was sure it was gone. It works perfectly.' }, // PLACEHOLDER
    { name: 'Aisha P.', suburb: 'Your Suburb', rating: 4, quote: 'Fast, friendly and fair on price. The WhatsApp updates were a nice touch.' }, // PLACEHOLDER
    { name: 'Zanele S.', suburb: 'Your Suburb', rating: 5, quote: 'New battery and it lasts all day again. I should have done this a year ago.' }, // PLACEHOLDER
    { name: 'Carmen v. W.', suburb: 'Your Suburb', rating: 5, quote: 'Cracked screen fixed in two hours while I had coffee. Highly recommend.' }, // PLACEHOLDER
  ],

  accessories: [
    { icon: 'smartphone', label: 'Back covers' },
    { icon: 'shield', label: 'Screen protectors' },
    { icon: 'battery-full', label: 'Power banks' },
    { icon: 'cable', label: 'Chargers & cables' },
    { icon: 'headphones', label: 'Earphones' },
    { icon: 'earbuds', label: 'Earbuds' },
    { icon: 'headphones', label: 'Headphones' },
    { icon: 'package-search', label: "Ask what's in stock" },
  ],

  careTips: [
    { title: 'Fit a screen protector on day one', body: 'A tempered glass protector costs a fraction of a screen repair and takes the hit for you.' },
    { title: 'Choose a case with raised edges', body: 'A lip around the screen and camera keeps glass off the floor when it lands face down.' },
    { title: 'Keep your charge between 20% and 80%', body: 'Batteries age fastest at the extremes. Top up often rather than running flat.' },
    { title: 'Use the right charger', body: 'Stick to the charger that came with the phone or a reputable brand. Cheap ones can damage the battery and port.' },
    { title: 'Keep it out of the heat', body: 'Do not leave it on a car dashboard or in direct sun. Heat is a battery killer.' },
    { title: 'If it gets wet, switch it off', body: 'Power down, do not charge it, and bring it in. Rice does not help and can push moisture deeper.' },
    { title: 'Clean the charging port gently', body: 'Lint builds up and stops cables seating. Use a wooden toothpick, never metal, with the phone off.' },
    { title: 'Keep the software updated', body: 'Updates fix security holes and bugs, and often improve battery life.' },
    { title: 'Back up your photos and chats', body: 'Turn on cloud backup so a dead phone never means lost memories.' },
    { title: 'Know the warning signs', body: 'A swollen battery, a screen lifting at the edge, or sudden overheating means stop using it and bring it in right away.' },
  ],

  bench: [
    { stage: 'Drop-off', at: '0h', img: 'bench-dropoff', label: 'You tell us what happened and we log your phone in.' },
    { stage: 'Diagnose', at: '0h30', img: null, label: 'We test it properly and give you an honest quote before any work.' },
    { stage: 'Parts', at: '1h', img: 'bench-parts', label: 'We pick the right part for your exact model.' },
    { stage: 'Fix', at: '1h30–2h30', img: null, label: 'Careful hands, proper tools, no shortcuts.' },
    { stage: 'Quality check', at: '2h45', img: 'bench-check', label: 'Touch, camera, sound and charging all tested before you hear from us.' },
  ],

  images: {
    'damage-screen': { alt: 'Phone with a spiderweb crack across the screen', credit: { author: 'Fotografia Lui Vlad', url: 'https://unsplash.com/photos/pKw0NaV8Ubk' } }, // PLACEHOLDER
    'damage-back': { alt: 'Phone with a smashed back glass panel', credit: { author: 'Joseph Sharp', url: 'https://unsplash.com/photos/veX5rbTX-sg' } }, // PLACEHOLDER
    'damage-shattered': { alt: 'Phone with a shattered, unresponsive display', credit: { author: 'Laura Rivera', url: 'https://unsplash.com/photos/3a7SyW0h8vQ' } }, // PLACEHOLDER
    'damage-water': { alt: 'Phone with water droplets on the screen', credit: { author: 'Maximus Mazar', url: 'https://unsplash.com/photos/kU7Hp3fdyhs' } }, // PLACEHOLDER
    'damage-board': { alt: 'Opened phone showing the logic board', credit: { author: 'Aweek Jiang', url: 'https://unsplash.com/photos/kpZuxqH0tvM' } }, // PLACEHOLDER
    'damage-trio': { alt: 'Three damaged phones lined up on a workbench', credit: { author: 'Eirik Solheim', url: 'https://unsplash.com/photos/mWTOR3Rx8l8' } }, // PLACEHOLDER
    'bench-dropoff': { alt: 'A phone handed across the counter at drop-off', credit: { author: 'PR MEDIA', url: 'https://unsplash.com/photos/iuU2aZdzp_M' } }, // PLACEHOLDER
    'bench-parts': { alt: 'Replacement phone parts laid out on a mat', credit: { author: 'Fotografia Lui Vlad', url: 'https://unsplash.com/photos/RjWRUHIjdUY' } }, // PLACEHOLDER
    'bench-check': { alt: 'A repaired phone being tested at the bench', credit: { author: 'Arabian Infotech Qatar Qatar', url: 'https://unsplash.com/photos/M64oBzDDjsY' } }, // PLACEHOLDER
    accessories: { alt: 'Phone cases, chargers and earbuds on display', credit: { author: 'Kamil Switalski', url: 'https://unsplash.com/photos/5Gm4pwlyoYg' } }, // PLACEHOLDER
    technician: { alt: 'HerTech technician repairing a phone at her bench', credit: { author: 'ThisisEngineering', url: 'https://unsplash.com/photos/lAbYmLWrT9o' } }, // PLACEHOLDER
    og: { alt: 'HerTech cellphone repairs', credit: { author: 'Sayan Majhi', url: 'https://unsplash.com/photos/1NTICHW1vTY' } }, // PLACEHOLDER
  },

  launch: { noindex: true },
};
