const { db, initSchema, runTransaction } = require('../config/database');
const env = require('../config/env');
const { hashPassword } = require('../utils/auth');

const movies = [
  // Now Showing (14 movies matching Relax Cinema list_moives.html)
  {
    id: 1,
    title: 'Inception',
    year: 2010,
    release_date: '2026-12-02',
    duration: '2h 28m',
    duration_minutes: 148,
    age_rating: 'PG-13',
    genres: ['Action', 'Sci-Fi'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'A skilled thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.',
    director: 'Christopher Nolan',
    cast_list: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
    language: 'English',
    rating: 8.8,
    rating_count_label: '2.5M ratings',
    poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    trailer_url: 'https://www.youtube.com/embed/YoHD9XEInc0',
    status: 'now_showing',
    is_trending: 1,
  },
  {
    id: 2,
    title: 'Interstellar',
    year: 2014,
    release_date: '2026-12-04',
    duration: '2h 49m',
    duration_minutes: 169,
    age_rating: 'PG-13',
    genres: ['Sci-Fi', 'Drama'],
    formats: ['2D', 'IMAX'],
    overview: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    director: 'Christopher Nolan',
    cast_list: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    language: 'English',
    rating: 8.7,
    rating_count_label: '2.1M ratings',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    trailer_url: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 3,
    title: 'The Dark Knight',
    year: 2008,
    release_date: '2026-12-05',
    duration: '2h 32m',
    duration_minutes: 152,
    age_rating: 'PG-13',
    genres: ['Action', 'Drama'],
    formats: ['2D', 'IMAX', '4DX'],
    overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological tests of his ability to fight injustice.',
    director: 'Christopher Nolan',
    cast_list: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine'],
    language: 'English',
    rating: 9.0,
    rating_count_label: '2.9M ratings',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    trailer_url: 'https://www.youtube.com/embed/EXeTwQWrcwY',
    status: 'now_showing',
    is_trending: 1,
  },
  {
    id: 4,
    title: 'Parasite',
    year: 2019,
    release_date: '2026-12-06',
    duration: '2h 12m',
    duration_minutes: 132,
    age_rating: 'R',
    genres: ['Drama', 'Comedy'],
    formats: ['2D'],
    overview: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    director: 'Bong Joon-ho',
    cast_list: ['Song Kang-ho', 'Lee Sun-kyun', 'Cho Yeo-jeong', 'Choi Woo-shik'],
    language: 'Korean',
    rating: 8.5,
    rating_count_label: '980K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    trailer_url: 'https://www.youtube.com/embed/5xH0HfJHsaY',
    status: 'now_showing',
    is_trending: 1,
  },
  {
    id: 5,
    title: 'Get Out',
    year: 2017,
    release_date: '2026-12-07',
    duration: '1h 44m',
    duration_minutes: 104,
    age_rating: 'R',
    genres: ['Horror', 'Sci-Fi'],
    formats: ['2D'],
    overview: 'A young African-American visits his white girlfriend\'s parents for the weekend, where his simmering uneasiness about their reception of him eventually reaches a boiling point.',
    director: 'Jordan Peele',
    cast_list: ['Daniel Kaluuya', 'Allison Williams', 'Bradley Whitford'],
    language: 'English',
    rating: 7.8,
    rating_count_label: '720K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg',
    trailer_url: 'https://www.youtube.com/embed/DzfpyUB60YY',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 6,
    title: 'Avengers: Endgame',
    year: 2019,
    release_date: '2026-12-08',
    duration: '3h 01m',
    duration_minutes: 181,
    age_rating: 'PG-13',
    genres: ['Action', 'Sci-Fi'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'After the devastating events of Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more.',
    director: 'Anthony & Joe Russo',
    cast_list: ['Robert Downey Jr.', 'Chris Evans', 'Scarlett Johansson', 'Mark Ruffalo'],
    language: 'English',
    rating: 8.4,
    rating_count_label: '1.3M ratings',
    poster: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
    trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c',
    status: 'now_showing',
    is_trending: 1,
  },
  {
    id: 7,
    title: 'The Hangover',
    year: 2009,
    release_date: '2026-12-09',
    duration: '1h 40m',
    duration_minutes: 100,
    age_rating: 'R',
    genres: ['Comedy'],
    formats: ['2D'],
    overview: 'Three buddies wake up from a bachelor party in Las Vegas, with no memory of the previous night and the bachelor missing.',
    director: 'Todd Phillips',
    cast_list: ['Bradley Cooper', 'Ed Helms', 'Zach Galifianakis'],
    language: 'English',
    rating: 7.7,
    rating_count_label: '860K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/uluhlXubGu1VxU63X9VHCLWDAYP.jpg',
    trailer_url: 'https://www.youtube.com/embed/tcdUhdOlz9M',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 8,
    title: 'A Quiet Place',
    year: 2018,
    release_date: '2026-12-10',
    duration: '1h 30m',
    duration_minutes: 90,
    age_rating: 'PG-13',
    genres: ['Horror', 'Drama'],
    formats: ['2D', '4DX'],
    overview: 'In a post-apocalyptic world, a family is forced to live in silence while hiding from monsters with ultra-sensitive hearing.',
    director: 'John Krasinski',
    cast_list: ['Emily Blunt', 'John Krasinski', 'Millicent Simmonds'],
    language: 'English',
    rating: 7.5,
    rating_count_label: '610K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/nAU74GmpUk7t5iklEp3bufwDq4n.jpg',
    trailer_url: 'https://www.youtube.com/embed/WR7cc5t7tv8',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 9,
    title: 'Spider-Man: Across the Spider-Verse',
    year: 2023,
    release_date: '2026-12-11',
    duration: '2h 20m',
    duration_minutes: 140,
    age_rating: 'PG',
    genres: ['Animation', 'Action', 'Sci-Fi'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
    director: 'Joaquim Dos Santos',
    cast_list: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac'],
    language: 'English',
    rating: 8.6,
    rating_count_label: '420K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    trailer_url: 'https://www.youtube.com/embed/cqGjhVJWtEg',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 10,
    title: 'Avatar: The Way of Water',
    year: 2022,
    release_date: '2026-12-12',
    duration: '3h 12m',
    duration_minutes: 192,
    age_rating: 'PG-13',
    genres: ['Action', 'Sci-Fi', 'Drama'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns, Jake must work with Neytiri to protect their home.',
    director: 'James Cameron',
    cast_list: ['Sam Worthington', 'Zoe Saldaña', 'Sigourney Weaver'],
    language: 'English',
    rating: 7.6,
    rating_count_label: '520K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
    trailer_url: 'https://www.youtube.com/embed/d9MyW72ELq0',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 11,
    title: 'Train to Busan',
    year: 2016,
    release_date: '2026-12-13',
    duration: '1h 58m',
    duration_minutes: 118,
    age_rating: 'R',
    genres: ['Horror', 'Action', 'Drama'],
    formats: ['2D', '4DX'],
    overview: 'While a zombie virus breaks out in South Korea, passengers struggle to survive on the train from Seoul to Busan.',
    director: 'Yeon Sang-ho',
    cast_list: ['Gong Yoo', 'Jung Yu-mi', 'Ma Dong-seok'],
    language: 'Korean',
    rating: 7.6,
    rating_count_label: '290K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/vVpEOvdxVBP2aV166j5Xlvb5Cdc.jpg',
    trailer_url: 'https://www.youtube.com/embed/pyWuHv2-Abk',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 12,
    title: '20th Century Girl',
    year: 2022,
    release_date: '2026-12-14',
    duration: '1h 59m',
    duration_minutes: 119,
    age_rating: 'PG-13',
    genres: ['Romance', 'Drama'],
    formats: ['2D'],
    overview: 'In 1999, a teen girl keeps close tabs on a boy in school on behalf of her deeply smitten best friend — then she gets swept up in a love story of her own.',
    director: 'Bang Woo-ri',
    cast_list: ['Kim Yoo-jung', 'Byeon Woo-seok', 'Park Jung-woo'],
    language: 'Korean',
    rating: 7.4,
    rating_count_label: '95K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/od22ftNnyag0TTxcnJhlsu3aLoU.jpg',
    trailer_url: 'https://www.youtube.com/embed/KFS4_qevE7M',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 13,
    title: 'Extreme Job',
    year: 2019,
    release_date: '2026-12-15',
    duration: '1h 51m',
    duration_minutes: 111,
    age_rating: 'PG-13',
    genres: ['Comedy', 'Action'],
    formats: ['2D'],
    overview: 'A team of narcotics detectives goes undercover at a fried chicken joint to stake out a gang, only for their chicken recipe to go viral.',
    director: 'Lee Byeong-heon',
    cast_list: ['Ryu Seung-ryong', 'Honey Lee', 'Jin Seon-kyu', 'Lee Dong-hwi'],
    language: 'Korean',
    rating: 7.1,
    rating_count_label: '82K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/n5zK9cC8H4N4Z1oJ7x0l4s9s9sK.jpg',
    trailer_url: 'https://www.youtube.com/embed/a6C5r5pX5m0',
    status: 'now_showing',
    is_trending: 0,
  },
  {
    id: 14,
    title: 'Coco',
    year: 2017,
    release_date: '2026-12-16',
    duration: '1h 45m',
    duration_minutes: 105,
    age_rating: 'PG',
    genres: ['Animation', 'Drama', 'Comedy'],
    formats: ['2D', '3D'],
    overview: 'Aspiring musician Miguel enters the Land of the Dead to find his great-great-grandfather, a legendary singer.',
    director: 'Lee Unkrich',
    cast_list: ['Anthony Gonzalez', 'Gael García Bernal', 'Benjamin Bratt'],
    language: 'English',
    rating: 8.4,
    rating_count_label: '640K ratings',
    poster: 'https://image.tmdb.org/t/p/w500/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg',
    trailer_url: 'https://www.youtube.com/embed/Rvr68u6k5sI',
    status: 'now_showing',
    is_trending: 0,
  },

  // Upcoming Movies (5 movies matching Relax Cinema moive_coming.html)
  {
    id: 101,
    title: 'Avengers: Doomsday',
    year: 2026,
    release_date: '2026-12-18',
    duration: '2h 45m',
    duration_minutes: 165,
    age_rating: 'PG-13',
    genres: ['Action', 'Sci-Fi'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'Earth\'s mightiest heroes reunite against a devastating new multiverse threat led by Doctor Doom.',
    director: 'Anthony & Joe Russo',
    cast_list: ['Robert Downey Jr.', 'Pedro Pascal', 'Vanessa Kirby'],
    language: 'English',
    rating: 9.1,
    rating_count_label: '120K anticipated',
    poster: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
    trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c',
    status: 'upcoming',
    is_trending: 0,
  },
  {
    id: 102,
    title: 'Avatar: Fire and Ash',
    year: 2026,
    release_date: '2026-12-26',
    duration: '3h 05m',
    duration_minutes: 185,
    age_rating: 'PG-13',
    genres: ['Action', 'Sci-Fi', 'Drama'],
    formats: ['2D', '3D', 'IMAX', '4DX'],
    overview: 'The Sully family encounters a fiery new Na\'vi tribe known as the Ash People across an uncharted region of Pandora.',
    director: 'James Cameron',
    cast_list: ['Sam Worthington', 'Zoe Saldaña', 'Oona Chaplin'],
    language: 'English',
    rating: 8.8,
    rating_count_label: '95K anticipated',
    poster: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
    trailer_url: 'https://www.youtube.com/embed/d9MyW72ELq0',
    status: 'upcoming',
    is_trending: 0,
  },
  {
    id: 103,
    title: 'Inside Out 2',
    year: 2026,
    release_date: '2027-01-08',
    duration: '1h 36m',
    duration_minutes: 96,
    age_rating: 'PG',
    genres: ['Animation', 'Comedy', 'Drama'],
    formats: ['2D', '3D'],
    overview: 'Riley enters her teenage years as Headquarters undergoes sudden demolition to make room for brand-new emotions.',
    director: 'Kelsey Mann',
    cast_list: ['Amy Poehler', 'Maya Hawke', 'Kensington Tallman'],
    language: 'English',
    rating: 8.1,
    rating_count_label: '68K anticipated',
    poster: 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0',
    status: 'upcoming',
    is_trending: 0,
  },
  {
    id: 104,
    title: 'Exhuma: The Return',
    year: 2027,
    release_date: '2027-01-22',
    duration: '2h 14m',
    duration_minutes: 134,
    age_rating: 'R',
    genres: ['Horror', 'Drama'],
    formats: ['2D', '4DX'],
    overview: 'A team of shamans and geomancers unearths another cursed grave tied to an ancient family secret.',
    director: 'Jang Jae-hyun',
    cast_list: ['Choi Min-sik', 'Kim Go-eun', 'Lee Do-hyun'],
    language: 'Korean',
    rating: 8.4,
    rating_count_label: '54K anticipated',
    poster: 'https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg',
    trailer_url: 'https://www.youtube.com/embed/DzfpyUB60YY',
    status: 'upcoming',
    is_trending: 0,
  },
  {
    id: 105,
    title: 'Love in Seoul',
    year: 2027,
    release_date: '2027-02-14',
    duration: '1h 55m',
    duration_minutes: 115,
    age_rating: 'PG-13',
    genres: ['Romance', 'Comedy'],
    formats: ['2D'],
    overview: 'Two strangers keep crossing paths through Seoul\'s rain-lit cafés and rooftop cinemas during one unforgettable winter.',
    director: 'Bang Woo-ri',
    cast_list: ['Kim Yoo-jung', 'Byeon Woo-seok'],
    language: 'Korean',
    rating: 8.0,
    rating_count_label: '42K anticipated',
    poster: 'https://image.tmdb.org/t/p/w500/od22ftNnyag0TTxcnJhlsu3aLoU.jpg',
    trailer_url: 'https://www.youtube.com/embed/KFS4_qevE7M',
    status: 'upcoming',
    is_trending: 0,
  },
];

const cinemas = [
  {
    name: 'Eden Garden Mall',
    address: 'City Center Blvd, Boeung Kak, Phnom Penh',
    opening_hours: 'Daily : 9am - 10pm',
    phone: '096 932 5235',
    image: '',
    map_url: 'https://maps.google.com/?q=Eden+Garden+Mall+Phnom+Penh',
  },
  {
    name: 'Chip Mong 271 Mega Mall',
    address: 'Street 271, Meanchey, Phnom Penh',
    opening_hours: 'Daily : 9am - 10pm',
    phone: '096 932 5235',
    image: '',
    map_url: 'https://maps.google.com/?q=Chip+Mong+271+Mega+Mall+Phnom+Penh',
  },
  {
    name: 'K Mall',
    address: 'Veng Sreng Blvd, Por Senchey, Phnom Penh',
    opening_hours: 'Daily : 9am - 10pm',
    phone: '096 932 5235',
    image: '',
    map_url: 'https://maps.google.com/?q=K+Mall+Phnom+Penh',
  },
  {
    name: 'Sen Sok Mall',
    address: 'Street 1003, Sen Sok, Phnom Penh',
    opening_hours: 'Daily : 9am - 10pm',
    phone: '096 932 5235',
    image: '',
    map_url: 'https://maps.google.com/?q=Sen+Sok+Mall+Phnom+Penh',
  },
  {
    name: 'The Olympia Mall',
    address: 'Oknha Tep Phan St (182), Prampi Makara, Phnom Penh',
    opening_hours: 'Daily : 9am - 10pm',
    phone: '096 932 5235',
    image: '',
    map_url: 'https://maps.google.com/?q=The+Olympia+Mall+Phnom+Penh',
  },
];

const ticketTypes = [
  { code: 'child', name: 'Child', age_range: '3y - 12y', person_count: 1, base_price: 3.0, weekend_surcharge: 0.5 },
  { code: 'adult', name: 'Adult', age_range: '13year+', person_count: 1, base_price: 5.5, weekend_surcharge: 1.0 },
  { code: 'couple', name: 'Couple', age_range: '2 Person', person_count: 2, base_price: 9.5, weekend_surcharge: 2.0 },
  { code: 'family', name: 'Family', age_range: '4 Person', person_count: 4, base_price: 15.0, weekend_surcharge: 3.0 },
];

const formatSurcharges = [
  { format: '2D', label: '2D (Standard)', surcharge_per_person: 0.0 },
  { format: '3D', label: '3D (+$1.00 / person)', surcharge_per_person: 1.0 },
  { format: 'IMAX', label: 'IMAX (+$2.50 / person)', surcharge_per_person: 2.5 },
  { format: '4DX', label: '4DX (+$4.00 / person)', surcharge_per_person: 4.0 },
];

const fnbItems = [
  {
    name: 'Year End Combo',
    category: 'combo',
    description: 'Best seller sharing set for movie night.',
    items_included: ['1x Popcorn (L)', '2x Soft Drink (M)', '1x Crunchy Tenders (6pcs)', '1x Midas Sandwich'],
    price: 8.99,
    original_price: 10.99,
    image: '',
    is_best_seller: 1,
  },
  {
    name: 'Popcorn & Drink (L)',
    category: 'combo',
    description: 'Large popcorn paired with a large soft drink.',
    items_included: ['1x Popcorn (L)', '1x Soft Drink (L)'],
    price: 7.99,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
  {
    name: 'Popcorn & Drink (M)',
    category: 'combo',
    description: 'Medium popcorn paired with a medium soft drink.',
    items_included: ['1x Popcorn (M)', '1x Soft Drink (M)'],
    price: 6.99,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
  {
    name: 'Popcorn (L)',
    category: 'popcorn',
    description: 'Freshly popped large caramel or salted popcorn.',
    items_included: ['1x Popcorn (L)'],
    price: 3.99,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
  {
    name: 'Popcorn (M)',
    category: 'popcorn',
    description: 'Freshly popped medium popcorn.',
    items_included: ['1x Popcorn (M)'],
    price: 2.99,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
  {
    name: 'Coca-Cola (L)',
    category: 'drink',
    description: 'Ice-cold large Coca-Cola.',
    items_included: ['1x Coca-Cola (L)'],
    price: 1.99,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
  {
    name: 'Coca-Cola (M)',
    category: 'drink',
    description: 'Ice-cold medium Coca-Cola.',
    items_included: ['1x Coca-Cola (M)'],
    price: 1.0,
    original_price: null,
    image: '',
    is_best_seller: 0,
  },
];

const promos = [
  {
    type: 'hero_slide',
    title: 'Welcome to RELAX CINEMA',
    subtitle: 'The Best from Korean & American cinema across Phnom Penh.',
    badge: 'Featured',
    image: '',
    cta_label: 'Explore Movies',
    cta_link: 'list_moives.html',
    sort_order: 1,
  },
  {
    type: 'hero_slide',
    title: 'Year End Combo',
    subtitle: '1x Popcorn (L), 2x Soft Drink (M), Crunchy Tenders & Midas Sandwich for only $8.99.',
    badge: 'Best Seller',
    image: '',
    cta_label: 'See Food & Drinks',
    cta_link: 'F&B.html',
    sort_order: 2,
  },
  {
    type: 'hero_slide',
    title: 'Screen IMAX Experience',
    subtitle: 'Crystal-clear laser projection and thunderous surround sound.',
    badge: 'IMAX',
    image: '',
    cta_label: 'Explore Movies',
    cta_link: 'list_moives.html',
    sort_order: 3,
  },
  {
    type: 'hero_slide',
    title: 'Screen 4DX Adventure',
    subtitle: 'Motion seats, wind, mist, and scents that put you inside the action.',
    badge: '4DX',
    image: '',
    cta_label: 'Explore Movies',
    cta_link: 'list_moives.html',
    sort_order: 4,
  },
  {
    type: 'hero_slide',
    title: 'Upcoming Blockbusters 2026–2027',
    subtitle: 'Avengers: Doomsday, Avatar: Fire and Ash, and more coming soon.',
    badge: 'Coming Soon',
    image: '',
    cta_label: 'View Upcoming',
    cta_link: 'moive_coming.html',
    sort_order: 5,
  },
  {
    type: 'hero_slide',
    title: 'Every Wednesday Buy 1 Get 1',
    subtitle: 'Bring your friend or partner every Wednesday for double the fun.',
    badge: 'Promo',
    image: '',
    cta_label: 'Choose a Movie',
    cta_link: 'moive_detail_trailer.html?id=1#bookingSection',
    sort_order: 6,
  },
  {
    type: 'promotion',
    title: 'Every Wednesday Buy 1 Get 1',
    subtitle: 'Buy one standard ticket on Wednesday and get a second ticket free.',
    badge: 'Wednesday Deal',
    image: '',
    cta_label: 'Choose a movie',
    cta_link: 'moive_detail_trailer.html?id=1#bookingSection',
    sort_order: 1,
  },
  {
    type: 'promotion',
    title: 'Year End Combo Deal',
    subtitle: 'Save $2.00 — now $8.99 (was $10.99).',
    badge: 'F&B Special',
    image: '',
    cta_label: 'See Food & Drinks',
    cta_link: 'F&B.html',
    sort_order: 2,
  },
];

function getNextDates(count) {
  const dates = [];
  const start = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function seed() {
  initSchema();

  runTransaction(() => {
    const upsertMovie = db.prepare(`
      INSERT INTO movies (
        id, title, year, release_date, duration, duration_minutes, age_rating,
        genres, formats, overview, director, cast_list, language, rating,
        rating_count_label, poster, trailer_url, status, is_trending
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        year = excluded.year,
        release_date = excluded.release_date,
        duration = excluded.duration,
        duration_minutes = excluded.duration_minutes,
        age_rating = excluded.age_rating,
        genres = excluded.genres,
        formats = excluded.formats,
        overview = excluded.overview,
        director = excluded.director,
        cast_list = excluded.cast_list,
        language = excluded.language,
        rating = excluded.rating,
        rating_count_label = excluded.rating_count_label,
        poster = excluded.poster,
        trailer_url = excluded.trailer_url,
        status = excluded.status,
        is_trending = excluded.is_trending
    `);

    for (const m of movies) {
      upsertMovie.run(
        m.id,
        m.title,
        m.year,
        m.release_date,
        m.duration,
        m.duration_minutes,
        m.age_rating,
        JSON.stringify(m.genres),
        JSON.stringify(m.formats),
        m.overview,
        m.director,
        JSON.stringify(m.cast_list),
        m.language,
        m.rating,
        m.rating_count_label,
        m.poster,
        m.trailer_url,
        m.status,
        m.is_trending
      );
    }

    const upsertCinema = db.prepare(`
      INSERT INTO cinemas (name, address, opening_hours, phone, image, map_url)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(name) DO UPDATE SET
        address = excluded.address,
        opening_hours = excluded.opening_hours,
        phone = excluded.phone,
        map_url = excluded.map_url
    `);
    for (const c of cinemas) {
      upsertCinema.run(c.name, c.address, c.opening_hours, c.phone, c.image, c.map_url);
    }

    const upsertTicketType = db.prepare(`
      INSERT INTO ticket_types (code, name, age_range, person_count, base_price, weekend_surcharge)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(code) DO UPDATE SET
        name = excluded.name,
        age_range = excluded.age_range,
        person_count = excluded.person_count,
        base_price = excluded.base_price,
        weekend_surcharge = excluded.weekend_surcharge
    `);
    for (const t of ticketTypes) {
      upsertTicketType.run(t.code, t.name, t.age_range, t.person_count, t.base_price, t.weekend_surcharge);
    }

    const upsertFormat = db.prepare(`
      INSERT INTO format_surcharges (format, label, surcharge_per_person)
      VALUES (?, ?, ?)
      ON CONFLICT(format) DO UPDATE SET
        label = excluded.label,
        surcharge_per_person = excluded.surcharge_per_person
    `);
    for (const f of formatSurcharges) {
      upsertFormat.run(f.format, f.label, f.surcharge_per_person);
    }

    const upsertFnb = db.prepare(`
      INSERT INTO fnb_items (name, category, description, items_included, price, original_price, image, is_best_seller)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(name) DO UPDATE SET
        category = excluded.category,
        description = excluded.description,
        items_included = excluded.items_included,
        price = excluded.price,
        original_price = excluded.original_price,
        is_best_seller = excluded.is_best_seller
    `);
    for (const item of fnbItems) {
      upsertFnb.run(
        item.name,
        item.category,
        item.description,
        JSON.stringify(item.items_included),
        item.price,
        item.original_price,
        item.image,
        item.is_best_seller
      );
    }

    const upsertPromo = db.prepare(`
      INSERT INTO promos (type, title, subtitle, badge, image, cta_label, cta_link, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(type, title) DO UPDATE SET
        subtitle = excluded.subtitle,
        badge = excluded.badge,
        cta_label = excluded.cta_label,
        cta_link = excluded.cta_link,
        sort_order = excluded.sort_order
    `);
    for (const p of promos) {
      upsertPromo.run(p.type, p.title, p.subtitle, p.badge, p.image, p.cta_label, p.cta_link, p.sort_order);
    }

    // Seed 14 days of showtimes for now-showing movies across all cinema branches.
    const insertShowtime = db.prepare(`
      INSERT OR IGNORE INTO showtimes (movie_id, cinema_id, show_date, show_time, format)
      VALUES (?, ?, ?, ?, ?)
    `);
    const allCinemaRows = db.prepare('SELECT id FROM cinemas').all();
    const dates = getNextDates(14);
    const defaultTimes = ['10:30 AM', '01:45 PM', '05:00 PM', '08:15 PM'];

    for (const movie of movies.filter((m) => m.status === 'now_showing')) {
      for (const cinema of allCinemaRows) {
        for (const date of dates) {
          for (const format of movie.formats) {
            for (const time of defaultTimes) {
              insertShowtime.run(movie.id, cinema.id, date, time, format);
            }
          }
        }
      }
    }
    // Seed default admin account (does not overwrite if already created).
    const existingAdmin = db
      .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
      .get(env.adminEmail);
    if (!existingAdmin) {
      db.prepare(
        `INSERT INTO users (full_name, email, phone, password_hash, role)
         VALUES (?, LOWER(?), ?, ?, 'admin')`
      ).run(env.adminName, env.adminEmail, '096 932 5235', hashPassword(env.adminPassword));
    }
  });

  console.log('Seed complete: Relax Cinema database initialized.');
  console.log(`Default admin: ${env.adminEmail} (password from ADMIN_PASSWORD / .env)`);
}

if (require.main === module) {
  seed();
}

module.exports = { seed };