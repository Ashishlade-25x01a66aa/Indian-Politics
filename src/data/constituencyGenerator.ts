import { Constituency, LocalIssue, StateData } from '../types/game';

const REGIONAL_SUFFIXES = [
  'North', 'South', 'East', 'West', 'Central', 'Rural', 'Urban', 'Cantonment', 'City', 'Nagar',
  'Ganj', 'Pur', 'Palli', 'Garh', 'Kheda', 'Bazar', 'Vihar', 'Colony', 'Town', 'Hills',
];

const STATE_REAL_SEEDS: Record<string, string[]> = {
  UP: ['Lucknow', 'Varanasi', 'Kanpur', 'Agra', 'Prayagraj', 'Gorakhpur', 'Meerut', 'Noida', 'Ghaziabad', 'Ayodhya', 'Jhansi', 'Bareilly', 'Aligarh', 'Mathura', 'Moradabad', 'Azamgarh'],
  MH: ['Mumbai South', 'Mumbai North', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Chhatrapati Sambhajinagar', 'Kolhapur', 'Solapur', 'Amravati', 'Satara', 'Sangli', 'Jalgaon', 'Nanded'],
  WB: ['Kolkata North', 'Kolkata South', 'Howrah', 'Darjeeling', 'Siliguri', 'Asansol', 'Durgapur', 'Malda', 'Murshidabad', 'Hooghly', 'Bardhaman', 'Medinipur'],
  BR: ['Patna Sahib', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia', 'Begusarai', 'Nalanda', 'Saran', 'Vaishali', 'Munger', 'Arrah'],
  TN: ['Chennai Central', 'Chennai South', 'Madurai', 'Coimbatore', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore', 'Thanjavur', 'Erode', 'Kanyakumari', 'Thoothukudi'],
  MP: ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Rewa', 'Sagar', 'Satna', 'Chhindwara', 'Vidisha', 'Ratlam', 'Dewas'],
  KA: ['Bengaluru South', 'Bengaluru North', 'Bengaluru Central', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad', 'Belagavi', 'Kalaburagi', 'Shivamogga', 'Tumakuru', 'Ballari', 'Udupi'],
  GJ: ['Ahmedabad East', 'Ahmedabad West', 'Gandhinagar', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Anand', 'Bharuch', 'Navsari'],
  RJ: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar', 'Bharatpur', 'Sikar', 'Bhilwara', 'Chittorgarh', 'Pali'],
  AP: ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Kakinada', 'Rajahmundry', 'Kurnool', 'Nellore', 'Anantapur', 'Kadapa', 'Eluru', 'Ongole'],
  OD: ['Bhubaneswar', 'Cuttack', 'Puri', 'Sambalpur', 'Rourkela', 'Berhampur', 'Balasore', 'Koraput', 'Kendrapara', 'Jajpur'],
  KL: ['Thiruvananthapuram', 'Ernakulam', 'Kozhikode', 'Thrissur', 'Kannur', 'Kollam', 'Kottayam', 'Palakkad', 'Malappuram', 'Alappuzha'],
  TS: ['Hyderabad', 'Secunderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Mahbubnagar', 'Medak', 'Adilabad'],
  AS: ['Guwahati', 'Dibrugarh', 'Jorhat', 'Silchar', 'Tezpur', 'Nagaon', 'Barpeta', 'Karimganj', 'Dhubri', 'Lakhimpur'],
  JH: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Dumka', 'Giridih', 'Palamu', 'Deoghar'],
  PB: ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Gurdaspur', 'Hoshiarpur', 'Ferozepur', 'Sangrur'],
  CG: ['Raipur', 'Bilaspur', 'Durg', 'Korba', 'Raigarh', 'Bastar', 'Rajnandgaon', 'Sarguja'],
  HR: ['Gurugram', 'Faridabad', 'Karnal', 'Rohtak', 'Hisar', 'Ambala', 'Kurukshetra', 'Sonipat', 'Sirsa', 'Bhiwani'],
  DL: ['New Delhi', 'Chandni Chowk', 'East Delhi', 'West Delhi', 'North East Delhi', 'North West Delhi', 'South Delhi'],
  JK: ['Srinagar', 'Jammu', 'Baramulla', 'Anantnag', 'Udhampur'],
};

const ALL_ISSUES: LocalIssue[] = [
  'Employment & Youth',
  'Roads & Infrastructure',
  'Agriculture & Irrigation',
  'Healthcare & Hospitals',
  'Education & Schools',
  'Electricity & Water',
  'Industrial Growth',
  'Environment & Pollution',
];

function seededFraction(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeConstituencyName(state: StateData, index: number, type: 'MLA' | 'MP'): string {
  const seeds = STATE_REAL_SEEDS[state.id];
  if (seeds && index < seeds.length && type === 'MP') {
    return seeds[index];
  }
  const baseList = seeds && seeds.length > 0 ? seeds : [state.capital, `${state.name} Central`, `${state.name} Valley`, `${state.name} Coastal`];
  const base = baseList[index % baseList.length];
  if (index < baseList.length) {
    return type === 'MLA' ? `${base} Assembly` : base;
  }
  const suffix = REGIONAL_SUFFIXES[Math.floor(index / baseList.length) % REGIONAL_SUFFIXES.length];
  const tier = Math.floor(index / (baseList.length * REGIONAL_SUFFIXES.length));
  return tier > 0 ? `${base} ${suffix} ${tier + 1}` : `${base} ${suffix}`;
}

export function generateStateMLAConstituencies(state: StateData): Constituency[] {
  const count = state.assemblySeats;
  if (count <= 0) return [];
  const totalPop = state.populationLakhs * 100000;
  const avgPop = Math.round(totalPop / count);

  const list: Constituency[] = [];
  for (let i = 0; i < count; i++) {
    const seed = state.id.charCodeAt(0) * 1000 + state.id.charCodeAt(1) * 100 + i + 1;
    const f1 = seededFraction(seed);
    const f2 = seededFraction(seed + 19);
    const f3 = seededFraction(seed + 43);

    const pop = Math.max(45000, Math.round(avgPop * (0.82 + f1 * 0.36)));
    const voters = Math.round(pop * (0.64 + f2 * 0.08));
    const isMetro = state.id === 'DL' || state.id === 'CH' || i % 5 === 0;
    const urbanShare = isMetro ? Math.round(62 + f3 * 33) : Math.round(18 + f2 * 38);
    const ruralShare = 100 - urbanShare;

    const incumbentPartyId = f3 > 0.38 ? state.rulingPartyId : state.oppositionLeaderPartyId;

    list.push({
      id: `${state.id}-MLA-${i + 1}`,
      number: i + 1,
      name: makeConstituencyName(state, i, 'MLA'),
      stateId: state.id,
      type: 'MLA',
      population: pop,
      voters,
      ruralShare,
      urbanShare,
      development: Math.min(95, Math.max(30, Math.round(state.stats.development + (f1 - 0.5) * 20))),
      employment: Math.min(95, Math.max(30, Math.round(state.stats.employment + (f2 - 0.5) * 20))),
      agriculture: Math.min(95, Math.max(15, Math.round(state.stats.agriculture + (ruralShare > 55 ? 8 : -12)))),
      education: Math.min(95, Math.max(35, Math.round(state.stats.education + (f3 - 0.5) * 18))),
      healthcare: Math.min(95, Math.max(35, Math.round(state.stats.healthcare + (f1 - 0.5) * 18))),
      keyIssue: ALL_ISSUES[(i + Math.floor(f2 * 8)) % ALL_ISSUES.length],
      incumbentPartyId,
      playerSupportBonus: 0,
      campaignBudgetAllocated: 0,
    });
  }
  return list;
}

export function generateAllLokSabhaConstituencies(states: Record<string, StateData>): Constituency[] {
  const all: Constituency[] = [];
  let globalNumber = 1;

  Object.values(states).forEach((state) => {
    const count = state.lokSabhaSeats;
    const totalPop = state.populationLakhs * 100000;
    const avgPop = Math.max(120000, Math.round(totalPop / Math.max(1, count)));

    for (let i = 0; i < count; i++) {
      const seed = state.id.charCodeAt(0) * 500 + i * 17 + 7;
      const f1 = seededFraction(seed);
      const f2 = seededFraction(seed + 29);
      const f3 = seededFraction(seed + 61);

      const pop = Math.round(avgPop * (0.85 + f1 * 0.3));
      const voters = Math.round(pop * 0.68);
      const urbanShare = state.id === 'DL' || state.id === 'CH' ? 92 : Math.round(22 + f2 * 45);

      all.push({
        id: `${state.id}-MP-${i + 1}`,
        number: globalNumber++,
        name: makeConstituencyName(state, i, 'MP'),
        stateId: state.id,
        type: 'MP',
        population: pop,
        voters,
        ruralShare: 100 - urbanShare,
        urbanShare,
        development: Math.min(95, Math.max(35, Math.round(state.stats.development + (f1 - 0.5) * 16))),
        employment: Math.min(95, Math.max(35, Math.round(state.stats.employment + (f2 - 0.5) * 16))),
        agriculture: Math.min(95, Math.max(20, Math.round(state.stats.agriculture + (f3 - 0.5) * 14))),
        education: Math.min(95, Math.max(40, Math.round(state.stats.education + (f2 - 0.5) * 14))),
        healthcare: Math.min(95, Math.max(35, Math.round(state.stats.healthcare + (f1 - 0.5) * 16))),
        keyIssue: ALL_ISSUES[(i + Math.floor(f3 * 8)) % ALL_ISSUES.length],
        incumbentPartyId: f3 > 0.42 ? state.rulingPartyId : state.oppositionLeaderPartyId,
        playerSupportBonus: 0,
        campaignBudgetAllocated: 0,
      });
    }
  });

  return all;
}
