/**
 * Curated States/Provinces/Regions/Districts, Festivals & Culture
 * for major countries around the world.
 * Any country not listed here automatically loads its states/provinces
 * live via the free countriesnow.space API in CountryRegionsExplorer.
 */
export const WORLD_REGIONS = {
  'United States': {
    festivals: ['Thanksgiving', 'Independence Day (4th of July)', 'Mardi Gras', 'Halloween', 'Coachella'],
    culture: ['Jazz & Blues Music', 'Hollywood Cinema', 'American Diner Food', 'Native American Heritage'],
    regions: [
      'California', 'Texas', 'New York', 'Florida', 'Illinois', 'Pennsylvania', 'Ohio', 'Georgia',
      'North Carolina', 'Michigan', 'New Jersey', 'Virginia', 'Washington', 'Arizona', 'Massachusetts',
      'Tennessee', 'Indiana', 'Missouri', 'Maryland', 'Wisconsin', 'Colorado', 'Minnesota',
      'South Carolina', 'Alabama', 'Louisiana', 'Kentucky', 'Oregon', 'Oklahoma', 'Connecticut',
      'Utah', 'Iowa', 'Nevada', 'Arkansas', 'Mississippi', 'Kansas', 'New Mexico', 'Nebraska',
      'Idaho', 'West Virginia', 'Hawaii', 'New Hampshire', 'Maine', 'Montana', 'Rhode Island',
      'Delaware', 'South Dakota', 'North Dakota', 'Alaska', 'Vermont', 'Wyoming',
    ],
  },
  Japan: {
    festivals: ['Hanami (Cherry Blossom)', 'Gion Matsuri', 'Tanabata', 'Obon Festival', 'New Year (Shogatsu)'],
    culture: ['Tea Ceremony', 'Kimono', 'Samurai & Zen Heritage', 'Sushi & Ramen', 'Origami & Anime'],
    regions: [
      'Tokyo', 'Kyoto', 'Osaka', 'Hokkaido', 'Okinawa', 'Nara', 'Hiroshima', 'Fukuoka',
      'Kanagawa (Yokohama)', 'Aichi (Nagoya)', 'Hyogo (Kobe)', 'Nagano', 'Shizuoka',
      'Ishikawa (Kanazawa)', 'Chiba', 'Saitama', 'Miyagi (Sendai)', 'Kagoshima', 'Kumamoto', 'Nagasaki',
    ],
  },
  France: {
    festivals: ['Bastille Day', 'Cannes Film Festival', 'Nice Carnival', 'Fête de la Musique', 'Tour de France'],
    culture: ['French Cuisine & Pastries', 'Eiffel Tower & Louvre', 'Haute Couture Fashion', 'Impressionist Art'],
    regions: [
      'Île-de-France (Paris)', 'Provence-Alpes-Côte d’Azur', 'Auvergne-Rhône-Alpes', 'Nouvelle-Aquitaine',
      'Occitanie', 'Normandy', 'Brittany', 'Grand Est', 'Hauts-de-France', 'Loire Valley',
      'Burgundy', 'Corsica', 'Centre-Val de Loire',
    ],
  },
  Italy: {
    festivals: ['Venice Carnival', 'Palio di Siena', 'Infiorata', 'Ferragosto', 'Battle of the Oranges'],
    culture: ['Renaissance Art', 'Pizza & Pasta', 'Opera Music', 'Roman Architecture', 'Gelato'],
    regions: [
      'Lazio (Rome)', 'Lombardy (Milan)', 'Veneto (Venice)', 'Tuscany (Florence)', 'Campania (Naples)',
      'Sicily', 'Emilia-Romagna (Bologna)', 'Piedmont (Turin)', 'Puglia', 'Liguria (Cinque Terre)',
      'Sardinia', 'Calabria', 'Umbria', 'Abruzzo', 'Marche', 'Trentino-Alto Adige',
    ],
  },
  'United Kingdom': {
    festivals: ['Notting Hill Carnival', 'Edinburgh Fringe', 'Guy Fawkes Night', 'Highland Games', 'Wimbledon'],
    culture: ['Afternoon Tea', 'British Literature', 'Royal Heritage', 'Fish and Chips', 'Bagpipes'],
    regions: [
      'Greater London', 'Scotland (Edinburgh)', 'Wales (Cardiff)', 'Northern Ireland (Belfast)',
      'Manchester', 'Birmingham', 'Liverpool', 'Yorkshire', 'Cornwall', 'Kent', 'Oxfordshire',
      'Cambridgeshire', 'Devon', 'Lake District (Cumbria)', 'Highlands',
    ],
  },
  China: {
    festivals: ['Chinese New Year', 'Mid-Autumn Festival', 'Dragon Boat Festival', 'Lantern Festival'],
    culture: ['Great Wall of China', 'Dim Sum & Peking Duck', 'Calligraphy', 'Kung Fu & Tai Chi', 'Silk Art'],
    regions: [
      'Beijing', 'Shanghai', 'Guangdong', 'Sichuan', 'Shaanxi (Xi’an)', 'Zhejiang', 'Jiangsu',
      'Yunnan', 'Tibet', 'Fujian', 'Hunan', 'Shandong', 'Henan', 'Hubei', 'Xinjiang',
      'Inner Mongolia', 'Guangxi (Guilin)', 'Hong Kong', 'Macau',
    ],
  },
  Brazil: {
    festivals: ['Rio Carnival', 'Festa Junina', 'Parintins Folklore Festival', 'Réveillon'],
    culture: ['Samba & Bossa Nova', 'Capoeira', 'Football Heritage', 'Feijoada', 'Amazon Rainforest'],
    regions: [
      'Rio de Janeiro', 'São Paulo', 'Bahia (Salvador)', 'Minas Gerais', 'Amazonas', 'Paraná',
      'Rio Grande do Sul', 'Pernambuco', 'Ceará', 'Santa Catarina', 'Federal District (Brasília)',
      'Pará', 'Goiás', 'Maranhão',
    ],
  },
  Australia: {
    festivals: ['Vivid Sydney', 'Australia Day', 'Melbourne Cup', 'Woodford Folk Festival'],
    culture: ['Aboriginal Dreamtime Art', 'Great Barrier Reef', 'Surfing Culture', 'Vegemite & BBQ'],
    regions: [
      'New South Wales (Sydney)', 'Victoria (Melbourne)', 'Queensland (Brisbane)', 'Western Australia (Perth)',
      'South Australia (Adelaide)', 'Tasmania', 'Northern Territory', 'Australian Capital Territory (Canberra)',
    ],
  },
  Canada: {
    festivals: ['Canada Day', 'Calgary Stampede', 'Winterlude', 'Montreal Jazz Festival'],
    culture: ['Maple Syrup & Poutine', 'Ice Hockey', 'Indigenous Heritage', 'Rocky Mountains'],
    regions: [
      'Ontario (Toronto)', 'Quebec (Montreal)', 'British Columbia (Vancouver)', 'Alberta (Calgary)',
      'Manitoba', 'Saskatchewan', 'Nova Scotia', 'New Brunswick', 'Newfoundland and Labrador',
      'Prince Edward Island', 'Yukon', 'Northwest Territories', 'Nunavut',
    ],
  },
  Germany: {
    festivals: ['Oktoberfest', 'Christmas Markets', 'Cologne Carnival', 'Berlin Film Festival'],
    culture: ['Classical Music', 'Castles (Neuschwanstein)', 'Pretzels & Bratwurst', 'Engineering Heritage'],
    regions: [
      'Bavaria (Munich)', 'Berlin', 'Hamburg', 'North Rhine-Westphalia', 'Baden-Württemberg',
      'Hesse (Frankfurt)', 'Saxony (Dresden)', 'Lower Saxony', 'Rhineland-Palatinate', 'Brandenburg',
    ],
  },
  Spain: {
    festivals: ['La Tomatina', 'Running of the Bulls', 'Las Fallas', 'Feria de Abril'],
    culture: ['Flamenco Dance', 'Paella & Tapas', 'Gaudí Architecture', 'Bullfighting History'],
    regions: [
      'Madrid', 'Catalonia (Barcelona)', 'Andalusia (Seville)', 'Valencia', 'Basque Country',
      'Galicia', 'Canary Islands', 'Balearic Islands (Mallorca)', 'Castile and León', 'Aragon',
    ],
  },
  Egypt: {
    festivals: ['Sham El-Nessim', 'Eid al-Fitr', 'Abu Simbel Sun Festival', 'Mulid Festivals'],
    culture: ['Pyramids of Giza', 'Ancient Hieroglyphics', 'Koshari & Falafel', 'Nile River Heritage'],
    regions: [
      'Cairo', 'Giza', 'Alexandria', 'Luxor', 'Aswan', 'Red Sea (Hurghada)', 'South Sinai (Sharm el-Sheikh)',
      'Port Said', 'Suez', 'Faiyum', 'Minya', 'Asyut',
    ],
  },
  Nepal: {
    festivals: ['Dashain', 'Tihar', 'Holi', 'Indra Jatra', 'Buddha Jayanti'],
    culture: ['Mount Everest', 'Pashupatinath Temple', 'Newari Architecture', 'Dal Bhat & Momos'],
    regions: [
      'Bagmati (Kathmandu)', 'Gandaki (Pokhara)', 'Lumbini', 'Koshi', 'Madhesh', 'Karnali', 'Sudurpashchim',
      'Chitwan', 'Mustang', 'Solukhumbu', 'Bhaktapur', 'Lalitpur',
    ],
  },
  Thailand: {
    festivals: ['Songkran', 'Loy Krathong', 'Yi Peng Lantern Festival', 'Phi Ta Khon'],
    culture: ['Muay Thai', 'Pad Thai & Tom Yum', 'Grand Palace', 'Traditional Thai Massage'],
    regions: [
      'Bangkok', 'Chiang Mai', 'Phuket', 'Krabi', 'Ayutthaya', 'Chonburi (Pattaya)',
      'Surat Thani (Koh Samui)', 'Chiang Rai', 'Sukhothai', 'Nakhon Ratchasima',
    ],
  },
  Mexico: {
    festivals: ['Día de los Muertos', 'Cinco de Mayo', 'Guelaguetza', 'Independence Day'],
    culture: ['Mariachi Music', 'Tacos & Mole', 'Mayan & Aztec Pyramids', 'Folk Art'],
    regions: [
      'Mexico City', 'Jalisco (Guadalajara)', 'Oaxaca', 'Yucatán', 'Quintana Roo (Cancún)',
      'Nuevo León (Monterrey)', 'Puebla', 'Chiapas', 'Guanajuato', 'Baja California',
    ],
  },
  'South Korea': {
    festivals: ['Chuseok', 'Seollal', 'Boryeong Mud Festival', 'Jinju Lantern Festival'],
    culture: ['K-Pop & K-Drama', 'Hanbok', 'Kimchi & Bibimbap', 'Gyeongbokgung Palace'],
    regions: [
      'Seoul', 'Busan', 'Jeju Island', 'Incheon', 'Gyeonggi-do', 'Daegu', 'Gwangju',
      'Daejeon', 'Gangwon-do', 'Gyeongsangbuk-do (Gyeongju)',
    ],
  },
  Turkey: {
    festivals: ['Cappadocia Hot Air Balloon', 'Ramadan & Eid', 'Whirling Dervishes (Şeb-i Arus)'],
    culture: ['Hagia Sophia', 'Turkish Baklava & Kebab', 'Carpet Weaving', 'Turkish Tea & Coffee'],
    regions: [
      'Istanbul', 'Ankara', 'Izmir', 'Antalya', 'Cappadocia (Nevşehir)', 'Bursa',
      'Konya', 'Trabzon', 'Gaziantep', 'Muğla (Bodrum)',
    ],
  },
  Indonesia: {
    festivals: ['Nyepi (Day of Silence)', 'Galungan', 'Eid al-Fitr', 'Bali Arts Festival'],
    culture: ['Batik Art', 'Gamelan Music', 'Nasi Goreng & Rendang', 'Borobudur Temple'],
    regions: [
      'Jakarta', 'Bali', 'Yogyakarta', 'West Java (Bandung)', 'East Java (Surabaya)',
      'Central Java', 'Sumatra', 'Sulawesi', 'Kalimantan', 'Lombok', 'Papua',
    ],
  },
  'United Arab Emirates': {
    festivals: ['Dubai Shopping Festival', 'UAE National Day', 'Eid al-Fitr', 'Sharjah Light Festival'],
    culture: ['Burj Khalifa', 'Desert Safari', 'Arabic Coffee & Dates', 'Bedouin Heritage'],
    regions: [
      'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain',
    ],
  },
  Pakistan: {
    festivals: ['Eid al-Fitr', 'Basant', 'Shandur Polo Festival', 'Pakistan Day'],
    culture: ['Lahore Heritage', 'Biryani & Nihari', 'Truck Art', 'Sufi Qawwali Music'],
    regions: [
      'Punjab (Lahore)', 'Sindh (Karachi)', 'Khyber Pakhtunkhwa (Peshawar)', 'Balochistan (Quetta)',
      'Islamabad', 'Gilgit-Baltistan', 'Azad Kashmir',
    ],
  },
  Bangladesh: {
    festivals: ['Pohela Boishakh', 'Eid al-Fitr', 'Durga Puja', 'Ekushey February'],
    culture: ['Sundarbans', 'Jamdani Sari', 'Hilsa Fish & Biryani', 'Baul Folk Music'],
    regions: [
      'Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh',
    ],
  },
  'Sri Lanka': {
    festivals: ['Esala Perahera', 'Sinhala & Tamil New Year', 'Vesak', 'Kataragama Festival'],
    culture: ['Ceylon Tea', 'Sigiriya Rock', 'Kandyan Dance', 'Rice and Curry'],
    regions: [
      'Western (Colombo)', 'Central (Kandy)', 'Southern (Galle)', 'Northern (Jaffna)',
      'Eastern (Trincomalee)', 'North Central (Anuradhapura)', 'Uva (Ella)', 'Sabaragamuwa',
    ],
  },
};
