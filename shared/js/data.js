/* Content for both concepts. Facts come from the client's current site; anything invented for the demo says so. */
(() => {
  const L3 = window.L3;
  L3.brand = {
    name: 'Logistics 365', legal: 'Logistics Three Sixty-Five Limited', tag: 'Connecting Africa 24/7/365', email: 'info@logistics365.co.ke',
    offices: [
      { city: 'Mombasa', role: 'Headquarters', lines: ['Transpares Building', 'Mombasa - Nairobi Highway', 'Mombasa, Kenya'], phones: [['+254 725 013 570', '+254725013570'], ['+254 20 205 0574', '+254202050574']], map: 'https://www.google.com/maps/search/?api=1&query=Transpares+Building+Mombasa' },
      { city: 'Nairobi', role: 'Branch', lines: ['Block D, Sameer Business Park', 'Unit D1B, 2nd floor', 'Nairobi, Kenya'], phones: [['+254 773 708 555', '+254773708555']], map: 'https://www.google.com/maps/search/?api=1&query=Sameer+Business+Park+Block+D+Nairobi' },
    ],
    phone: ['+254 725 013 570', '+254725013570'], social: [['Facebook', 'https://www.facebook.com/Logistics365'], ['Instagram', 'https://www.instagram.com/logistics365/'], ['LinkedIn', 'https://www.linkedin.com/company/logistics365-limited/']],
  };

  L3.services = [
    { id: 'road', name: 'Road freight', short: 'Road', page: 'road-freight', start: { kind: 'boxed', from: 'mombasa', to: 'kampala' },
      runs: { title: 'From Mombasa by road', kind: 'boxed', list: [['mombasa', 'nairobi', 'ftl'], ['mombasa', 'kampala', 'ftl'], ['mombasa', 'kigali', 'ftl'], ['mombasa', 'juba', 'ftl']] }, line: 'Containers, steel, vehicles and chilled cargo across Central and Eastern Africa.', photo: 'road-kenya', alt: 'A long, straight highway through farmland in Kenya', photo2: 'truck-front', alt2: 'A Transpares truck and car carrier loaded with new pickups',
      lead: 'Trucks for general cargo and for the loads that need care: perishables, sensitive goods, out-of-gauge machinery. Containers are checked for humidity, leaks and floor condition before anything goes in.',
      points: ['Full truckloads, part loads and container haulage', 'Car carriers built by our group company for the Mombasa to Juba run', 'Steel from the Mombasa transit yard to factories in Kampala', 'Schedules set around your delivery slot'], good: 'Best when cargo is already in East Africa, or has just landed at Mombasa.', mode: 'road' },
    { id: 'sea', name: 'Ocean freight', short: 'Sea', page: 'ocean-freight', start: { kind: 'boxed', from: 'shanghai', to: 'mombasa' },
      runs: { title: 'Into Mombasa by sea', kind: 'boxed', list: [['dubai', 'mombasa', 'fcl'], ['mumbai', 'mombasa', 'fcl'], ['shanghai', 'mombasa', 'fcl'], ['rotterdam', 'mombasa', 'fcl']] }, line: 'From a single pallet to a heavy lift, in and out of Mombasa.', photo: 'sea-ship', alt: 'A loaded container ship on a calm green sea', photo2: 'mombasa-ship', alt2: 'A container ship alongside at the port of Mombasa',
      lead: 'Full containers, shared containers and break-bulk, booked with our associate Seaworld Express Lines, a virtual shipping line run by long-standing logistics partners.',
      points: ['Full container (FCL) and shared container (LCL)', 'Heavy lifts and break-bulk, planned with the ship’s stowage planner', 'Customs clearance at the Port of Mombasa', 'Onward trucking or rail inland'], good: 'Best value for anything heavy or bulky that can wait a few weeks.', mode: 'sea' },
    { id: 'air', name: 'Air freight', short: 'Air', page: 'air-freight', start: { kind: 'boxed', from: 'dubai', to: 'nairobi' },
      runs: { title: 'Into Nairobi by air', kind: 'boxed', kg: 300, list: [['dubai', 'nairobi', 'air'], ['mumbai', 'nairobi', 'air'], ['london', 'nairobi', 'air'], ['shanghai', 'nairobi', 'air']] }, line: 'Imports and exports, small or large, when days matter.', photo: 'air-load', alt: 'Netted pallets going up into the hold of an aircraft', photo2: 'aircraft', alt2: 'Pallets being loaded into an aircraft on the apron',
      lead: 'We book air freight for imports and exports on domestic and international routes, and look after the paperwork at both ends.',
      points: ['Consignments of any size', 'Collection, clearance and delivery to the door', 'Chilled handling for flowers and fresh produce', 'Chargeable weight worked out before you commit'], good: 'Best for urgent, light or perishable cargo.', mode: 'air' },
    { id: 'rail', name: 'Rail freight', short: 'Rail', page: 'rail-freight', start: { kind: 'boxed', from: 'mombasa', to: 'nairobi', pick: 'rail' },
      runs: { title: 'Train to Nairobi, truck beyond', kind: 'boxed', list: [['mombasa', 'nairobi', 'rail'], ['mombasa', 'kampala', 'rail'], ['mombasa', 'kigali', 'rail'], ['mombasa', 'juba', 'rail']] }, line: 'Containers off the coast by train, then door to door by truck.', photo: 'railyard', alt: 'Container trains and trucks at an inland depot', photo2: 'mombasa-rail', alt2: 'Containers stacked beside the railway lines at the port of Mombasa',
      lead: 'Rail takes the long haul inland and our trucks take the last leg, so you deal with one team from the point of origin to the final door, including across the border into Uganda.',
      points: ['Containers from Mombasa inland by rail', 'Road collection and delivery at either end', 'Suited to steady, scheduled volumes', 'One file and one contact for the whole move'], good: 'Best for regular container volumes heading inland.', mode: 'rail' },
    { id: 'fresh', name: 'Fresh solutions', short: 'Fresh', page: 'fresh-solutions', start: { kind: 'fresh', from: 'nairobi', to: 'rotterdam' },
      runs: { title: 'Out of Kenya, kept cold', kind: 'fresh', list: [['nairobi', 'dubai', 'air'], ['nairobi', 'rotterdam', 'air'], ['nairobi', 'london', 'air'], ['mombasa', 'rotterdam', 'fcl']] }, line: 'Cold chain for avocados, flowers and other fresh exports.', photo: 'avocados', alt: 'Hands holding Hass avocados on the tree', photo2: 'flowers', alt2: 'Rows of flowers in bloom under a greenhouse roof',
      lead: 'Refrigerated trucks, reefer containers and trusted air and sea partners keep produce cold from the packhouse to the buyer. We export Hass and Fuerte avocados and crude avocado oil to Europe and Asia, and move flowers with our associate Seafast.',
      points: ['Refrigerated trucks and reefer containers', 'GLOBALG.A.P. (GGN 4069453105232) and GRASP certified', 'Members of FPEAK and the Kenya Flower Council', 'In Rwanda as Seafast Logistics 365, working with Bella Flowers'], good: 'Best for anything with a shelf life.', mode: 'air' },
    { id: 'heavy', name: 'Heavy lift and project cargo', short: 'Heavy lift', page: 'heavy-lift', start: { kind: 'plant', from: 'mombasa', to: 'juba' },
      runs: { title: 'From Mombasa, once the route is surveyed', kind: 'plant', piece: { q: 1, l: 560, w: 290, h: 300, kg: 24000 }, list: [['mombasa', 'nairobi', 'ftl'], ['mombasa', 'kampala', 'ftl'], ['mombasa', 'kigali', 'ftl'], ['mombasa', 'juba', 'ftl']] }, line: 'Transformers, plant and machinery, surveyed before they move.', photo: 'port-lift', alt: 'A wrapped piece of project cargo being lifted on the quay', photo2: 'low-loader', alt2: 'An excavator on a Transpares low-loader',
      lead: 'With our associate Transpares (K) Ltd we move oversized equipment for energy, mining, construction and telecoms. Every route is investigated first, and you get a survey report covering the road, the lift, the packing and the lashing.',
      points: ['Route survey before dispatch', 'Lifting, packing and lashing plan', 'Stowage planned with multipurpose heavy-lift carriers', 'Our people on site for loading and discharge'], good: 'Best for anything that will not fit in a container.', mode: 'road' },
    { id: 'relief', name: 'Humanitarian logistics', short: 'Relief', page: 'humanitarian-logistics', start: { kind: 'aid', from: 'mombasa', to: 'juba' },
      runs: { title: 'Vehicles, on our own car carriers', kind: 'cars', list: [['mombasa', 'juba', 'ftl'], ['mombasa', 'kampala', 'ftl'], ['mombasa', 'kigali', 'ftl'], ['nairobi', 'juba', 'ftl']] }, line: 'Aid cargo and vehicles into hard-to-reach places.', photo: 'land-cruisers', alt: 'A line of white Land Cruisers waiting for clearance', photo2: 'car-carrier', alt2: 'Land Cruiser pickups strapped onto a two-deck car carrier',
      lead: 'NGOs and government bodies use us for relief cargo in East Africa: vehicles for aid agencies, reefers of rations for the UN mission in South Sudan, and hand-washing stations delivered to all 47 counties of Kenya.',
      points: ['Hospital and medical equipment, school-in-a-box kits', 'Vehicles and spare parts', 'Dry and refrigerated containers', 'More than 25 years of relief experience on the team'], good: 'Best for aid agencies, NGOs and government programmes.', mode: 'road' },
    { id: 'store', name: 'Warehousing', short: 'Storage', page: 'warehousing', start: { kind: 'boxed', from: 'mombasa', to: 'nairobi' },
      runs: { title: 'Onward from the Mombasa yard', kind: 'steel', list: [['mombasa', 'nairobi', 'ftl'], ['mombasa', 'kampala', 'ftl'], ['mombasa', 'kigali', 'ftl'], ['mombasa', 'juba', 'ftl']] }, line: 'Guarded storage for local and transit cargo.', photo: 'ware-aisle', alt: 'A long aisle between full warehouse racks', photo2: 'ware-fork', alt2: 'A forklift placing a wrapped pallet in a warehouse',
      lead: 'Spacious, guarded warehouses for goods staying in Kenya or passing through, and a transit yard in Mombasa where steel is sorted by size and type before it goes inland.',
      points: ['Short and long-term storage', 'Transit-bound cargo held and documented', 'Sorting, stacking and picking to your delivery plan', 'Release and onward transport from the same team'], good: 'Best when your delivery dates and your ship’s dates do not match.', mode: 'road' },
  ];
  L3.service = (id) => L3.services.find((s) => s.id === id);
  L3.jobFor = (id) => L3.work.find((w) => w.shows.includes(id));

  L3.work = [
    { id: 'juba', title: 'Land Cruisers from Mombasa to Juba', photo: 'car-carrier', alt: 'Land Cruiser pickups strapped onto a two-deck car carrier', service: 'relief', shows: ['relief'], link: 'See the Land Cruisers go to Juba',
      text: 'Working with outside hauliers was a challenge at first, so the group built its own car carriers. They take Toyotas to UN agencies and NGOs in South Sudan.',
      quote: 'Their dedication in service is unmatched and we were especially impressed with the dedicated Client Manager who was assigned to us. She constantly kept us up to date on the shipments until after delivery to the various sites.', by: 'Seafast Logistics UK' },
    { id: 'steel', title: 'About 15,000 tonnes of steel a month', photo: 'steel', alt: 'A forklift loading coils of wire rod onto a truck', service: 'road', shows: ['road', 'store'], link: 'See how we move 15,000 tonnes of steel a month',
      text: 'Coils, wire rod and billets are cleared at the port, sorted by size in our Mombasa transit yard and sent on to Kampala as each factory asks for them.',
      quote: 'Our Business relationship with L365 Ltd has stretched over 10 years and during our interactions, we have seen the Company grow over this period.', by: 'Steel & Tube Industries Limited, Kampala' },
    { id: 'amref', title: 'Hand-washing stations in all 47 counties', photo: 'handwash', alt: 'Rows of blue hand-washing stations in a warehouse', service: 'relief', shows: [], link: '',
      text: 'During Covid-19 we handled the full distribution and delivery of hand-washing stations across Kenya with Amref Kenya.',
      quote: 'During this time, we enjoyed a cordial business relationship which was positively enhanced by their timelines in service delivery and their performance met our expectation', by: 'Amref Kenya' },
  ];

  L3.people = [
    { name: 'Yakub Parpia', role: 'General Manager, Mombasa HQ', photo: 'yakub', does: 'Runs day-to-day operations and keeps service up to standard.' },
    { name: 'Natasha Dass', role: 'General Manager, Nairobi', photo: 'natasha', does: 'Opens new markets and looks after quality assurance to ISO 9001:2015.' },
    { name: 'Cornel Obwaka', role: 'Port Operations', photo: 'cornel', does: 'Gets cargo through the port on time and on budget.' },
    { name: 'Solomon Naftali', role: 'Customs Declaration', photo: 'solomon', does: 'Files customs declarations in line with the EAC Customs Management Act.' },
    { name: 'Steve Ogolla', role: 'Client Service', photo: 'steve', does: 'Leads the team you speak to while your cargo is moving.' },
    { name: 'Rachel Muchiri', role: 'Business Development', photo: 'rachel', does: 'Finds the right service and partners for new clients.' },
  ];

  /* the comparison on the services pages. Times and prices beside it are worked out from the sample rates below. */
  L3.modes = [
    { id: 'road', name: 'Road', from: 'mombasa', to: 'kampala', pick: 'ftl', best: 'Cargo already in East Africa, or just landed at Mombasa' },
    { id: 'rail', name: 'Rail', from: 'mombasa', to: 'nairobi', pick: 'rail', best: 'Regular container volumes heading inland' },
    { id: 'sea', name: 'Sea', from: 'dubai', to: 'mombasa', pick: 'fcl', best: 'Heavy or bulky cargo that can wait a few weeks' },
    { id: 'air', name: 'Air', from: 'dubai', to: 'nairobi', pick: 'air', best: 'Urgent, light or perishable cargo' },
  ];

  /* answers taken from the company's own pages and from how the calculator works */
  L3.faq = [
    ['Which documents do you need?', 'A commercial invoice, a packing list and the bill of lading or air waybill. Our declarations team will tell you if your goods need anything else.'],
    ['How is my cargo charged?', 'On its weight or on the space it takes, whichever is greater. The quote page works out both for road, rail, sea and air.'],
    ['Where do you deliver?', 'Across Kenya, and over the border to Kampala, Kigali and Juba. Sea and air freight connects Mombasa and Nairobi with the rest of the world.'],
    ['Can you keep my cargo cold?', 'Yes. We use refrigerated trucks and reefer containers, with air and sea partners who handle fresh produce.'],
    ['Do you move cargo that will not fit in a container?', 'Yes. Every oversized move starts with a route survey that covers the road, the lift, the packing and the lashing.'],
  ];

  L3.badges = [['GLOBALG.A.P.', 'GGN 4069453105232'], ['GRASP', 'Certified'], ['FPEAK', 'Member'], ['Kenya Flower Council', 'Member']];

  /* ---------------------------------------------------------------- places: [lng, lat]. Road distances from Mombasa: Northern Corridor Transport Observatory */
  L3.places = {
    mombasa: { name: 'Mombasa', c: 'Kenya', at: [39.67, -4.04], ea: 1, sea: 1, air: 1, rail: 1, road: 0 }, nairobi: { name: 'Nairobi', c: 'Kenya', at: [36.82, -1.29], ea: 1, air: 1, rail: 1, road: 481 },
    kampala: { name: 'Kampala', c: 'Uganda', at: [32.58, .35], ea: 1, air: 1, road: 1170 }, kigali: { name: 'Kigali', c: 'Rwanda', at: [30.06, -1.94], ea: 1, air: 1, road: 1682 }, juba: { name: 'Juba', c: 'South Sudan', at: [31.58, 4.85], ea: 1, air: 1, road: 1662 },
    shanghai: { name: 'Shanghai', c: 'China', at: [121.7, 31.0], sea: 1, air: 1, sail: [26, 34], fly: [3, 6], z: 3 }, mumbai: { name: 'Mumbai', c: 'India', at: [72.85, 18.95], sea: 1, air: 1, sail: [10, 15], fly: [2, 4], z: 1 }, dubai: { name: 'Dubai', c: 'UAE', at: [55.05, 25.0], sea: 1, air: 1, sail: [10, 15], fly: [1, 3], z: 1 },
    rotterdam: { name: 'Rotterdam', c: 'Netherlands', at: [4.1, 51.95], sea: 1, air: 1, sail: [26, 36], fly: [2, 4], z: 3 }, london: { name: 'London', c: 'United Kingdom', at: [.4, 51.45], sea: 1, air: 1, sail: [27, 36], fly: [2, 4], z: 3 },
  };
  /* Lines drawn on the map */
  L3.lines = {
    inland: [[39.67, -4.04], [38.57, -3.39], [38.1, -2.6], [36.82, -1.29]], kampala: [[36.82, -1.29], [36.07, -.3], [35.27, .51], [34.27, .64], [33.2, .44], [32.58, .35]], kigali: [[32.58, .35], [31.73, -.34], [30.65, -.61], [30.06, -1.94]], juba: [[34.27, .64], [34.17, 1.08], [32.9, 2.25], [32.3, 2.77], [32.05, 3.6], [31.58, 4.85]],
    shanghai: [[121.9, 30.6], [122.6, 26], [114.8, 19.5], [109.4, 9.5], [104.6, 1.6], [100, 4.2], [95, 6.1], [80, 5.1], [60, .8], [46, -2.6], [39.9, -4.1]], mumbai: [[72.6, 18.8], [68, 14], [56, 4], [45, -2.4], [39.9, -4.1]], dubai: [[55.05, 25.2], [56.5, 26.4], [59.4, 24], [60, 20], [55, 9], [48, 1.4], [39.9, -4.1]],
    rotterdam: [[4, 52], [1.6, 51], [-5.6, 48.8], [-9.9, 43.5], [-9.7, 37], [-5.6, 35.95], [3, 37.6], [11, 37.7], [16, 35.6], [25, 34], [32.35, 31.5], [32.6, 29.7], [35, 26], [38.6, 20.4], [42.4, 14], [43.4, 12.4], [46.500, 12.100], [51.900, 12.300], [52.800, 9], [48, 1.300], [39.900, -4.100]],
  };

  /* ---------------------------------------------------------------- SAMPLE RATES. Placeholders for the demo: replace with the client's rate card. US dollars. */
  L3.rates = {
    sample: true, kes: 129,
    air: { min: 95, perKg: { 1: 2.4, 3: 3.1, ea: 1.7 } }, lcl: { min: 120, perRT: { 1: 62, 3: 96 }, handling: 85 }, fcl: { 20: { 1: 950, 3: 2100 }, 40: { 1: 1500, 3: 3300 } },
    road: { ftl: 1.95, base: 180, kgKm: .00026, minLtl: 60, box20: 1.45 }, rail: { 20: 520, 40: 740 }, clear: 140, cold: { air: 1.1, road: 1.35, sea: 1.5 }, spread: [.92, 1.16],
  };
  L3.boxes = { 20: { name: '20 ft container', L: 589, W: 235, H: 239, max: 28200, vol: 33.1 }, 40: { name: '40 ft container', L: 1203, W: 235, H: 239, max: 26700, vol: 67.6 }, '40h': { name: '40 ft high cube', L: 1203, W: 235, H: 269, max: 26500, vol: 76.2 } };

  L3.cargo = [
    { id: 'boxed', photo: 'ware-fork', unit: ['pallet', 'pallets'], icon: 'boxes', name: 'Boxes and pallets', hint: 'Cartons, crates, pallets', piece: { q: 6, l: 120, w: 100, h: 130, kg: 340 } }, { id: 'fresh', photo: 'avocados', unit: ['chilled pallet', 'chilled pallets'], icon: 'fresh', name: 'Fresh produce', hint: 'Kept cold all the way', piece: { q: 8, l: 120, w: 100, h: 160, kg: 520 }, cold: 1, svc: 'fresh' },
    { id: 'cars', photo: 'land-cruisers', unit: ['vehicle', 'vehicles'], icon: 'cars', name: 'Vehicles', hint: 'Cars, pickups, vans', piece: { q: 2, l: 490, w: 180, h: 195, kg: 2100 }, svc: 'relief', single: 1 }, { id: 'steel', photo: 'steel', unit: ['coil of steel', 'coils of steel'], icon: 'steel', name: 'Steel', hint: 'Coils, rod, billets', piece: { q: 5, l: 150, w: 125, h: 125, kg: 4800 }, single: 1, svc: 'road' },
    { id: 'plant', photo: 'low-loader', unit: ['machine', 'machines'], icon: 'heavy', name: 'Machinery', hint: 'Plant, transformers', piece: { q: 1, l: 420, w: 220, h: 230, kg: 9500 }, single: 1, svc: 'heavy' }, { id: 'aid', photo: 'handwash', unit: ['pallet', 'pallets'], icon: 'relief', name: 'Relief supplies', hint: 'Kits, rations, medical', piece: { q: 12, l: 120, w: 100, h: 110, kg: 260 }, svc: 'relief' },
  ];

  /* ---------------------------------------------------------------- demo shipments; dates are days from today, so the demo never goes stale */
  L3.shipments = [
    { ref: 'L365-24071', box: 'LTFU3650245', cargo: 'Water pumps and fittings', from: 'shanghai', to: 'kampala', mode: 'Sea, then road', gear: '1 × 40 ft high cube', kg: 18400, pcs: 212, terms: 'CIF Mombasa', carrier: 'MV Kilindini Star, voyage 118W', legs: ['shanghai', 'inland', 'kampala'], towns: [['Nairobi', 36.82, -1.29, 'to-r'], ['Nakuru', 36.07, -.3, 'to-l'], ['Malaba', 34.27, .64, 'to-t']], pos: [35.75, .12], icon: 'road', at: .84, now: 'On the road to Malaba', eta: 3, nowStep: 5, contact: 'Client service, Mombasa',
      steps: [['Booked', 'Shanghai', -41], ['Loaded on board', 'Shanghai', -36], ['Arrived at port', 'Mombasa', -8], ['Customs cleared', 'Mombasa', -4], ['Left the port', 'Mombasa', -2], ['On the road', 'Past Nakuru', 0], ['Border crossing', 'Malaba', 1], ['Delivery', 'Kampala', 3]], docs: [['Bill of lading', 1], ['Commercial invoice', 1], ['Packing list', 1], ['Customs entry', 1], ['Delivery note', 0]] },
    { ref: 'L365-24088', awb: '365-20260446', cargo: 'Cut roses, chilled at 2 to 4 °C', from: 'nairobi', to: 'rotterdam', mode: 'Air', gear: '3 air cargo pallets', kg: 3260, pcs: 640, terms: 'FCA Nairobi', carrier: 'Freighter, departed 02:15', legs: ['air:nairobi>rotterdam'], pos: [17.4, 36.6], icon: 'air', at: .72, nowStep: 5, now: 'In the air, on time', eta: 0, contact: 'Fresh desk, Nairobi',
      steps: [['Booked', 'Nairobi', -3], ['Collected from farm', 'Naivasha', -1], ['Cold store', 'Nairobi airport', -1], ['Phytosanitary check', 'Nairobi airport', -1], ['Departed', 'Nairobi', 0], ['In the air', 'Over the Mediterranean', 0], ['Arrival and clearance', 'Amsterdam', 0], ['Delivery', 'Flower auction', 1]], docs: [['Air waybill', 1], ['Phytosanitary certificate', 1], ['Commercial invoice', 1], ['Temperature log', 1], ['Proof of delivery', 0]] },
    { ref: 'L365-24102', cargo: 'Five Land Cruisers for an aid agency', from: 'mombasa', to: 'juba', mode: 'Road, car carrier', gear: 'Two-deck car carrier', kg: 10900, pcs: 5, terms: 'DAP Juba', carrier: 'Car carrier, 5 bays', legs: ['inland', 'kampala>malaba', 'juba'], towns: [['Nairobi', 36.82, -1.29, 'to-r'], ['Nakuru', 36.07, -.3, 'to-l'], ['Malaba', 34.27, .64, 'to-l']], pos: [36.82, -1.29], icon: 'road', at: .36, nowStep: 4, now: 'Resting overnight at Nairobi', eta: 6, contact: 'Client service, Mombasa',
      steps: [['Booked', 'Mombasa', -6], ['Off the ship', 'Mombasa', -4], ['Customs cleared', 'Mombasa', -2], ['Loaded and lashed', 'Mombasa', -1], ['Overnight stop', 'Nairobi', 0], ['Border crossing', 'Malaba', 2], ['Border crossing', 'Nimule', 5], ['Handover', 'Juba', 6]], docs: [['Bill of lading', 1], ['Transit declaration', 1], ['Inspection photos', 1], ['Insurance', 1], ['Handover note', 0]] },
  ];
})();
