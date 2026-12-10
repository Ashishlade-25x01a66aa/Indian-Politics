import { AIParty } from '../types/game';

export const INITIAL_AI_PARTIES: AIParty[] = [
  {
    id: 'ai-bjp-sim',
    name: 'Rashtriya Vikas Sangh',
    abbreviation: 'RVS',
    symbol: 'Sun & Pillar',
    color: '#FF6B1A',
    ideology: 'Development-focused',
    president: 'Devendra Kulkarni',
    funds: 4500,
    nationalPopularity: 31,
    statePopularity: {
      UP: 39, GJ: 46, MP: 42, RJ: 38, MH: 34, HR: 36, UK: 42, HP: 39, AS: 37, DL: 35,
      KA: 35, BR: 30, JH: 33, CG: 37, OD: 33, WB: 28, TN: 11, KL: 14, AP: 12, TS: 21, PB: 16,
    },
    strategy: 'Reform Blitz',
    isNational: true,
    strongholdStates: ['UP', 'GJ', 'MP', 'RJ', 'UK'],
  },
  {
    id: 'ai-inc-sim',
    name: 'Bharatiya Janhit Congress',
    abbreviation: 'BJC',
    symbol: 'Open Torch',
    color: '#00B4D8',
    ideology: 'Social welfare',
    president: 'Meenakshi Deshmukh',
    funds: 3600,
    nationalPopularity: 24,
    statePopularity: {
      KA: 36, TS: 35, HP: 38, RJ: 33, MP: 31, CG: 34, PB: 31, KL: 33, MH: 26, HR: 33,
      UP: 18, GJ: 24, BR: 17, WB: 14, TN: 18, OD: 18, AS: 29, DL: 25,
    },
    strategy: 'Alliance Builder',
    isNational: true,
    strongholdStates: ['KA', 'TS', 'HP', 'KL', 'CG'],
  },
  {
    id: 'ai-kisan-sim',
    name: 'Samajik Kisan Morcha',
    abbreviation: 'SKM',
    symbol: 'Plough & Grain',
    color: '#10B981',
    ideology: 'Agriculture-focused',
    president: 'Harpreet Singh Gill',
    funds: 2200,
    nationalPopularity: 15,
    statePopularity: {
      UP: 28, BR: 31, PB: 36, HR: 22, RJ: 16, JH: 24, MP: 12,
    },
    strategy: 'Populist Surge',
    isNational: false,
    strongholdStates: ['UP', 'BR', 'PB'],
  },
  {
    id: 'ai-dravid-sim',
    name: 'Dakshin Pragati Kazhagam',
    abbreviation: 'DPK',
    symbol: 'Rising Star',
    color: '#E11D48',
    ideology: 'Industrial development',
    president: 'Karthikeyan Sundaram',
    funds: 2100,
    nationalPopularity: 11,
    statePopularity: {
      TN: 44, PY: 41, AP: 35, TS: 26, KL: 22, KA: 12,
    },
    strategy: 'Regional Fortress',
    isNational: false,
    strongholdStates: ['TN', 'PY', 'AP'],
  },
  {
    id: 'ai-east-sim',
    name: 'Purvanchal Ganatantra Dal',
    abbreviation: 'PGD',
    symbol: 'Conch Shell',
    color: '#2DD4BF',
    ideology: 'Mixed ideology',
    president: 'Subhashree Chatterjee',
    funds: 1950,
    nationalPopularity: 10,
    statePopularity: {
      WB: 42, OD: 34, AS: 22, TR: 28, MN: 24, JH: 22, BR: 15,
    },
    strategy: 'Regional Fortress',
    isNational: false,
    strongholdStates: ['WB', 'OD', 'TR'],
  },
  {
    id: 'ai-nav-sim',
    name: 'Navbharat Swaraj Party',
    abbreviation: 'NSP',
    symbol: 'Green Leaf & Gear',
    color: '#A855F7',
    ideology: 'Environmental protection',
    president: 'Anirudh Sharma',
    funds: 1600,
    nationalPopularity: 9,
    statePopularity: {
      DL: 36, PB: 28, MH: 22, GA: 27, GJ: 16, HR: 14, UK: 14, CH: 34,
    },
    strategy: 'Anti-Incumbency Wave',
    isNational: true,
    strongholdStates: ['DL', 'PB', 'CH'],
  },
];

export const INDIAN_FIRST_NAMES = [
  'Aarav', 'Aditi', 'Alok', 'Ananya', 'Anil', 'Arjun', 'Asha', 'Bhavna', 'Chandan', 'Deepak',
  'Devika', 'Dinesh', 'Gaurav', 'Geeta', 'Harish', 'Indira', 'Jagdish', 'Jaya', 'Karan', 'Kavita',
  'Kishore', 'Lakshmi', 'Mahesh', 'Manish', 'Meera', 'Mohan', 'Nandini', 'Nikhil', 'Nirmala', 'Pankaj',
  'Pooja', 'Prakash', 'Pratibha', 'Priya', 'Raghav', 'Rajesh', 'Ramesh', 'Rashmi', 'Ravi', 'Rekha',
  'Rohit', 'Sandeep', 'Sanjay', 'Sarita', 'Satish', 'Seema', 'Shankar', 'Shilpa', 'Siddharth', 'Sneha',
  'Subhash', 'Sudha', 'Suman', 'Suresh', 'Swati', 'Uday', 'Uma', 'Vandana', 'Vijay', 'Vikram', 'Vinod', 'Vivek',
];

export const INDIAN_LAST_NAMES = [
  'Agarwal', 'Banerjee', 'Bhat', 'Bhattacharya', 'Chauhan', 'Choudhary', 'Das', 'Desai', 'Deshmukh', 'Dubey',
  'Dutta', 'Gowda', 'Gupta', 'Iyer', 'Jain', 'Jha', 'Joshi', 'Kapoor', 'Khan', 'Kulkarni',
  'Kumar', 'Mahajan', 'Malhotra', 'Mehta', 'Mishra', 'Mukherjee', 'Nair', 'Naidu', 'Pandey', 'Patel',
  'Patil', 'Pillai', 'Prasad', 'Rao', 'Rathore', 'Reddy', 'Roy', 'Sahoo', 'Saxena', 'Sen',
  'Sharma', 'Shinde', 'Shukla', 'Singh', 'Sinha', 'Srivastava', 'Subramanian', 'Thakur', 'Tiwari', 'Trivedi',
  'Verma', 'Yadav',
];

export function generateFictionalName(seed: number): string {
  const first = INDIAN_FIRST_NAMES[Math.abs(seed * 7 + 3) % INDIAN_FIRST_NAMES.length];
  const last = INDIAN_LAST_NAMES[Math.abs(seed * 13 + 11) % INDIAN_LAST_NAMES.length];
  return `${first} ${last}`;
}
