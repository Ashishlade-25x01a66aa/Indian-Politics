import { StateData } from '../types/game';

interface RawStateSeed {
  id: string;
  name: string;
  code: string;
  type: 'State' | 'Union Territory';
  capital: string;
  region: StateData['region'];
  lat: number;
  lng: number;
  populationLakhs: number;
  assemblySeats: number;
  lokSabhaSeats: number;
  rulingPartyId: string;
  oppositionLeaderPartyId: string;
  nextAssemblyElectionTurn: number;
  polygon: [number, number][];
  devBase: number;
  econBase: number;
  agriBase: number;
  gdpBillionINR: number;
}

const RAW_STATES: RawStateSeed[] = [
  {
    id: 'UP', name: 'Uttar Pradesh', code: 'UP', type: 'State', capital: 'Lucknow', region: 'North',
    lat: 26.85, lng: 80.95, populationLakhs: 2350, assemblySeats: 403, lokSabhaSeats: 80,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-kisan-sim', nextAssemblyElectionTurn: 14,
    devBase: 62, econBase: 64, agriBase: 76, gdpBillionINR: 2540,
    polygon: [[30.2, 77.6], [29.8, 79.8], [28.6, 81.2], [27.5, 83.8], [25.6, 84.5], [24.2, 83.2], [24.5, 79.8], [25.4, 78.2], [27.2, 77.4], [28.9, 77.2]],
  },
  {
    id: 'MH', name: 'Maharashtra', code: 'MH', type: 'State', capital: 'Mumbai', region: 'West',
    lat: 19.75, lng: 75.71, populationLakhs: 1270, assemblySeats: 288, lokSabhaSeats: 48,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 18,
    devBase: 77, econBase: 82, agriBase: 66, gdpBillionINR: 4040,
    polygon: [[21.7, 74.2], [21.5, 79.8], [20.4, 80.6], [18.8, 80.1], [16.5, 74.8], [15.9, 73.7], [19.1, 72.8], [20.9, 72.9]],
  },
  {
    id: 'WB', name: 'West Bengal', code: 'WB', type: 'State', capital: 'Kolkata', region: 'East',
    lat: 22.98, lng: 87.85, populationLakhs: 995, assemblySeats: 294, lokSabhaSeats: 42,
    rulingPartyId: 'ai-east-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 10,
    devBase: 67, econBase: 68, agriBase: 74, gdpBillionINR: 1710,
    polygon: [[27.1, 88.1], [26.8, 89.8], [25.2, 88.9], [23.8, 88.8], [21.6, 88.7], [21.7, 87.4], [23.5, 86.2], [25.3, 87.6]],
  },
  {
    id: 'BR', name: 'Bihar', code: 'BR', type: 'State', capital: 'Patna', region: 'East',
    lat: 25.09, lng: 85.31, populationLakhs: 1260, assemblySeats: 243, lokSabhaSeats: 40,
    rulingPartyId: 'ai-kisan-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 12,
    devBase: 54, econBase: 55, agriBase: 72, gdpBillionINR: 860,
    polygon: [[27.4, 84.1], [26.6, 87.9], [25.2, 87.7], [24.4, 86.8], [24.5, 83.6], [25.7, 83.8]],
  },
  {
    id: 'TN', name: 'Tamil Nadu', code: 'TN', type: 'State', capital: 'Chennai', region: 'South',
    lat: 11.12, lng: 78.65, populationLakhs: 770, assemblySeats: 234, lokSabhaSeats: 39,
    rulingPartyId: 'ai-dravid-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 9,
    devBase: 79, econBase: 80, agriBase: 68, gdpBillionINR: 2720,
    polygon: [[13.5, 79.8], [13.1, 80.3], [10.4, 79.9], [8.1, 77.5], [9.8, 77.2], [11.6, 76.6], [12.9, 77.9]],
  },
  {
    id: 'MP', name: 'Madhya Pradesh', code: 'MP', type: 'State', capital: 'Bhopal', region: 'Central',
    lat: 22.97, lng: 78.65, populationLakhs: 865, assemblySeats: 230, lokSabhaSeats: 29,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 20,
    devBase: 63, econBase: 63, agriBase: 78, gdpBillionINR: 1380,
    polygon: [[26.2, 77.9], [25.1, 81.9], [23.1, 82.2], [21.5, 79.9], [21.4, 74.6], [23.4, 74.4], [25.4, 76.2]],
  },
  {
    id: 'KA', name: 'Karnataka', code: 'KA', type: 'State', capital: 'Bengaluru', region: 'South',
    lat: 15.31, lng: 75.71, populationLakhs: 680, assemblySeats: 224, lokSabhaSeats: 28,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 22,
    devBase: 76, econBase: 79, agriBase: 67, gdpBillionINR: 2500,
    polygon: [[18.3, 77.2], [16.9, 77.8], [13.9, 78.4], [12.1, 77.4], [12.5, 74.9], [14.8, 74.1], [16.5, 74.6]],
  },
  {
    id: 'GJ', name: 'Gujarat', code: 'GJ', type: 'State', capital: 'Gandhinagar', region: 'West',
    lat: 22.25, lng: 71.19, populationLakhs: 715, assemblySeats: 182, lokSabhaSeats: 26,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 16,
    devBase: 78, econBase: 81, agriBase: 70, gdpBillionINR: 2420,
    polygon: [[24.6, 71.2], [24.2, 74.2], [21.6, 74.1], [20.4, 72.9], [21.2, 70.2], [22.8, 68.9], [23.9, 69.2]],
  },
  {
    id: 'RJ', name: 'Rajasthan', code: 'RJ', type: 'State', capital: 'Jaipur', region: 'North',
    lat: 27.02, lng: 74.21, populationLakhs: 815, assemblySeats: 200, lokSabhaSeats: 25,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 21,
    devBase: 64, econBase: 66, agriBase: 65, gdpBillionINR: 1520,
    polygon: [[30.1, 73.9], [29.1, 76.2], [27.3, 77.6], [24.2, 76.4], [24.4, 72.4], [26.3, 70.1], [28.3, 70.8]],
  },
  {
    id: 'AP', name: 'Andhra Pradesh', code: 'AP', type: 'State', capital: 'Amaravati', region: 'South',
    lat: 15.91, lng: 79.74, populationLakhs: 535, assemblySeats: 175, lokSabhaSeats: 25,
    rulingPartyId: 'ai-dravid-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 24,
    devBase: 70, econBase: 71, agriBase: 74, gdpBillionINR: 1450,
    polygon: [[18.9, 84.4], [17.4, 83.2], [15.4, 80.3], [13.5, 80.1], [13.9, 77.4], [16.2, 77.9], [17.8, 81.4]],
  },
  {
    id: 'OD', name: 'Odisha', code: 'OD', type: 'State', capital: 'Bhubaneswar', region: 'East',
    lat: 20.95, lng: 85.09, populationLakhs: 465, assemblySeats: 147, lokSabhaSeats: 21,
    rulingPartyId: 'ai-east-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 24,
    devBase: 64, econBase: 66, agriBase: 70, gdpBillionINR: 850,
    polygon: [[22.4, 86.7], [21.5, 87.3], [19.2, 84.9], [18.1, 82.2], [20.4, 82.7], [22.1, 83.9]],
  },
  {
    id: 'KL', name: 'Kerala', code: 'KL', type: 'State', capital: 'Thiruvananthapuram', region: 'South',
    lat: 10.85, lng: 76.27, populationLakhs: 358, assemblySeats: 140, lokSabhaSeats: 20,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-dravid-sim', nextAssemblyElectionTurn: 10,
    devBase: 82, econBase: 73, agriBase: 66, gdpBillionINR: 1130,
    polygon: [[12.6, 75.1], [11.9, 76.2], [10.1, 77.1], [8.3, 77.1], [8.6, 76.6], [10.5, 76.0], [12.1, 75.0]],
  },
  {
    id: 'TS', name: 'Telangana', code: 'TS', type: 'State', capital: 'Hyderabad', region: 'South',
    lat: 18.11, lng: 79.01, populationLakhs: 385, assemblySeats: 119, lokSabhaSeats: 17,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-dravid-sim', nextAssemblyElectionTurn: 22,
    devBase: 74, econBase: 77, agriBase: 68, gdpBillionINR: 1460,
    polygon: [[19.7, 78.6], [18.9, 80.5], [16.9, 80.6], [15.9, 78.2], [16.9, 77.4], [18.9, 77.5]],
  },
  {
    id: 'AS', name: 'Assam', code: 'AS', type: 'State', capital: 'Dispur', region: 'Northeast',
    lat: 26.20, lng: 92.93, populationLakhs: 358, assemblySeats: 126, lokSabhaSeats: 14,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 10,
    devBase: 61, econBase: 62, agriBase: 71, gdpBillionINR: 570,
    polygon: [[27.6, 95.6], [26.8, 94.9], [25.7, 93.4], [25.9, 90.1], [26.7, 89.9], [27.0, 92.8]],
  },
  {
    id: 'JH', name: 'Jharkhand', code: 'JH', type: 'State', capital: 'Ranchi', region: 'East',
    lat: 23.61, lng: 85.27, populationLakhs: 395, assemblySeats: 81, lokSabhaSeats: 14,
    rulingPartyId: 'ai-kisan-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 19,
    devBase: 58, econBase: 61, agriBase: 64, gdpBillionINR: 460,
    polygon: [[24.9, 84.1], [25.1, 87.5], [23.1, 86.9], [22.1, 85.9], [22.4, 83.9], [23.8, 83.5]],
  },
  {
    id: 'PB', name: 'Punjab', code: 'PB', type: 'State', capital: 'Chandigarh', region: 'North',
    lat: 31.14, lng: 75.34, populationLakhs: 308, assemblySeats: 117, lokSabhaSeats: 13,
    rulingPartyId: 'ai-nav-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 14,
    devBase: 72, econBase: 69, agriBase: 86, gdpBillionINR: 740,
    polygon: [[32.3, 75.4], [31.3, 76.7], [30.1, 76.5], [29.9, 74.1], [31.5, 74.5]],
  },
  {
    id: 'CG', name: 'Chhattisgarh', code: 'CG', type: 'State', capital: 'Raipur', region: 'Central',
    lat: 21.27, lng: 81.86, populationLakhs: 305, assemblySeats: 90, lokSabhaSeats: 11,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 20,
    devBase: 60, econBase: 63, agriBase: 72, gdpBillionINR: 510,
    polygon: [[23.8, 82.8], [22.9, 84.1], [20.1, 82.5], [18.1, 81.4], [19.8, 80.4], [22.4, 81.2]],
  },
  {
    id: 'HR', name: 'Haryana', code: 'HR', type: 'State', capital: 'Chandigarh', region: 'North',
    lat: 29.05, lng: 76.08, populationLakhs: 302, assemblySeats: 90, lokSabhaSeats: 10,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 18,
    devBase: 75, econBase: 77, agriBase: 80, gdpBillionINR: 1090,
    polygon: [[30.6, 77.2], [29.4, 77.4], [27.9, 77.3], [27.9, 75.8], [29.6, 74.7], [30.4, 76.5]],
  },
  {
    id: 'UK', name: 'Uttarakhand', code: 'UK', type: 'State', capital: 'Dehradun', region: 'North',
    lat: 30.06, lng: 79.01, populationLakhs: 116, assemblySeats: 70, lokSabhaSeats: 5,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 14,
    devBase: 71, econBase: 70, agriBase: 65, gdpBillionINR: 345,
    polygon: [[31.3, 78.9], [30.5, 80.7], [29.1, 80.1], [29.2, 78.2], [30.4, 77.7]],
  },
  {
    id: 'HP', name: 'Himachal Pradesh', code: 'HP', type: 'State', capital: 'Shimla', region: 'North',
    lat: 31.10, lng: 77.17, populationLakhs: 75, assemblySeats: 68, lokSabhaSeats: 4,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 16,
    devBase: 74, econBase: 70, agriBase: 69, gdpBillionINR: 210,
    polygon: [[33.1, 76.6], [32.3, 78.6], [30.7, 77.9], [30.9, 76.4], [32.3, 75.8]],
  },
  {
    id: 'AR', name: 'Arunachal Pradesh', code: 'AR', type: 'State', capital: 'Itanagar', region: 'Northeast',
    lat: 28.21, lng: 94.72, populationLakhs: 16, assemblySeats: 60, lokSabhaSeats: 2,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 24,
    devBase: 60, econBase: 58, agriBase: 65, gdpBillionINR: 42,
    polygon: [[29.2, 95.8], [28.2, 97.1], [27.2, 95.7], [27.1, 92.2], [28.0, 91.9]],
  },
  {
    id: 'GA', name: 'Goa', code: 'GA', type: 'State', capital: 'Panaji', region: 'West',
    lat: 15.29, lng: 74.12, populationLakhs: 16, assemblySeats: 40, lokSabhaSeats: 2,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-nav-sim', nextAssemblyElectionTurn: 14,
    devBase: 81, econBase: 79, agriBase: 58, gdpBillionINR: 100,
    polygon: [[15.75, 73.7], [15.65, 74.3], [14.95, 74.2], [14.95, 73.8]],
  },
  {
    id: 'MN', name: 'Manipur', code: 'MN', type: 'State', capital: 'Imphal', region: 'Northeast',
    lat: 24.66, lng: 93.90, populationLakhs: 32, assemblySeats: 60, lokSabhaSeats: 2,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 14,
    devBase: 58, econBase: 57, agriBase: 66, gdpBillionINR: 45,
    polygon: [[25.5, 94.3], [24.6, 94.6], [23.9, 93.7], [24.7, 93.1]],
  },
  {
    id: 'ME', name: 'Meghalaya', code: 'ME', type: 'State', capital: 'Shillong', region: 'Northeast',
    lat: 25.46, lng: 91.36, populationLakhs: 34, assemblySeats: 60, lokSabhaSeats: 2,
    rulingPartyId: 'ai-east-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 20,
    devBase: 59, econBase: 58, agriBase: 66, gdpBillionINR: 48,
    polygon: [[25.9, 91.9], [25.3, 92.6], [25.1, 90.2], [25.8, 90.1]],
  },
  {
    id: 'TR', name: 'Tripura', code: 'TR', type: 'State', capital: 'Agartala', region: 'Northeast',
    lat: 23.94, lng: 91.98, populationLakhs: 41, assemblySeats: 60, lokSabhaSeats: 2,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-east-sim', nextAssemblyElectionTurn: 20,
    devBase: 62, econBase: 60, agriBase: 68, gdpBillionINR: 78,
    polygon: [[24.4, 92.2], [23.6, 92.3], [23.0, 91.5], [23.9, 91.2]],
  },
  {
    id: 'MZ', name: 'Mizoram', code: 'MZ', type: 'State', capital: 'Aizawl', region: 'Northeast',
    lat: 23.16, lng: 92.93, populationLakhs: 13, assemblySeats: 40, lokSabhaSeats: 1,
    rulingPartyId: 'ai-east-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 22,
    devBase: 63, econBase: 59, agriBase: 63, gdpBillionINR: 35,
    polygon: [[24.3, 93.2], [22.9, 93.3], [22.0, 92.8], [23.4, 92.3]],
  },
  {
    id: 'NL', name: 'Nagaland', code: 'NL', type: 'State', capital: 'Kohima', region: 'Northeast',
    lat: 26.15, lng: 94.56, populationLakhs: 22, assemblySeats: 60, lokSabhaSeats: 1,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 20,
    devBase: 60, econBase: 58, agriBase: 67, gdpBillionINR: 39,
    polygon: [[27.0, 95.1], [25.8, 95.1], [25.4, 93.7], [26.6, 94.0]],
  },
  {
    id: 'SK', name: 'Sikkim', code: 'SK', type: 'State', capital: 'Gangtok', region: 'Northeast',
    lat: 27.53, lng: 88.51, populationLakhs: 7, assemblySeats: 32, lokSabhaSeats: 1,
    rulingPartyId: 'ai-east-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 24,
    devBase: 73, econBase: 68, agriBase: 66, gdpBillionINR: 47,
    polygon: [[28.0, 88.5], [27.4, 88.9], [27.1, 88.4], [27.6, 88.1]],
  },
  // 8 Union Territories
  {
    id: 'DL', name: 'Delhi (NCT)', code: 'DL', type: 'Union Territory', capital: 'New Delhi', region: 'North',
    lat: 28.61, lng: 77.20, populationLakhs: 210, assemblySeats: 70, lokSabhaSeats: 7,
    rulingPartyId: 'ai-nav-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 8,
    devBase: 82, econBase: 84, agriBase: 40, gdpBillionINR: 1120,
    polygon: [[28.88, 77.05], [28.82, 77.32], [28.44, 77.31], [28.48, 76.92]],
  },
  {
    id: 'JK', name: 'Jammu & Kashmir', code: 'JK', type: 'Union Territory', capital: 'Srinagar / Jammu', region: 'North',
    lat: 33.77, lng: 76.57, populationLakhs: 138, assemblySeats: 90, lokSabhaSeats: 5,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 25,
    devBase: 64, econBase: 62, agriBase: 68, gdpBillionINR: 245,
    polygon: [[34.7, 74.1], [34.6, 76.4], [32.5, 76.0], [32.6, 74.2]],
  },
  {
    id: 'PY', name: 'Puducherry', code: 'PY', type: 'Union Territory', capital: 'Puducherry', region: 'South',
    lat: 11.94, lng: 79.80, populationLakhs: 16, assemblySeats: 30, lokSabhaSeats: 1,
    rulingPartyId: 'ai-dravid-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 10,
    devBase: 76, econBase: 74, agriBase: 60, gdpBillionINR: 48,
    polygon: [[12.08, 79.72], [12.06, 79.88], [11.82, 79.86], [11.84, 79.71]],
  },
  {
    id: 'LA', name: 'Ladakh', code: 'LA', type: 'Union Territory', capital: 'Leh', region: 'North',
    lat: 34.15, lng: 77.57, populationLakhs: 3, assemblySeats: 0, lokSabhaSeats: 1,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 999,
    devBase: 61, econBase: 56, agriBase: 48, gdpBillionINR: 15,
    polygon: [[35.6, 76.8], [34.8, 79.4], [32.8, 78.9], [33.3, 76.3]],
  },
  {
    id: 'CH', name: 'Chandigarh', code: 'CH', type: 'Union Territory', capital: 'Chandigarh', region: 'North',
    lat: 30.73, lng: 76.77, populationLakhs: 12, assemblySeats: 0, lokSabhaSeats: 1,
    rulingPartyId: 'ai-nav-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 999,
    devBase: 85, econBase: 82, agriBase: 35, gdpBillionINR: 58,
    polygon: [[30.82, 76.70], [30.82, 76.86], [30.65, 76.86], [30.65, 76.70]],
  },
  {
    id: 'DN', name: 'Dadra & Nagar Haveli and Daman & Diu', code: 'DN', type: 'Union Territory', capital: 'Daman', region: 'West',
    lat: 20.39, lng: 72.83, populationLakhs: 6, assemblySeats: 0, lokSabhaSeats: 2,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 999,
    devBase: 74, econBase: 76, agriBase: 52, gdpBillionINR: 28,
    polygon: [[20.55, 72.75], [20.55, 73.15], [20.15, 73.15], [20.15, 72.75]],
  },
  {
    id: 'AN', name: 'Andaman & Nicobar Islands', code: 'AN', type: 'Union Territory', capital: 'Sri Vijaya Puram', region: 'South',
    lat: 11.74, lng: 92.65, populationLakhs: 4, assemblySeats: 0, lokSabhaSeats: 1,
    rulingPartyId: 'ai-bjp-sim', oppositionLeaderPartyId: 'ai-inc-sim', nextAssemblyElectionTurn: 999,
    devBase: 68, econBase: 64, agriBase: 55, gdpBillionINR: 14,
    polygon: [[13.5, 92.4], [13.5, 93.2], [10.4, 93.2], [10.4, 92.3]],
  },
  {
    id: 'LD', name: 'Lakshadweep', code: 'LD', type: 'Union Territory', capital: 'Kavaratti', region: 'South',
    lat: 10.56, lng: 72.64, populationLakhs: 1, assemblySeats: 0, lokSabhaSeats: 1,
    rulingPartyId: 'ai-inc-sim', oppositionLeaderPartyId: 'ai-bjp-sim', nextAssemblyElectionTurn: 999,
    devBase: 71, econBase: 62, agriBase: 50, gdpBillionINR: 6,
    polygon: [[11.6, 72.1], [11.6, 73.2], [9.8, 73.2], [9.8, 72.1]],
  },
];

export function createInitialStates(startingStateId: string, startingPopularity: number): Record<string, StateData> {
  const result: Record<string, StateData> = {};

  RAW_STATES.forEach((raw, idx) => {
    const isStart = raw.id === startingStateId;
    const rev = Math.round(raw.gdpBillionINR * 1.45);
    const exp = Math.round(rev * 0.94);

    result[raw.id] = {
      id: raw.id,
      name: raw.name,
      code: raw.code,
      type: raw.type,
      capital: raw.capital,
      region: raw.region,
      lat: raw.lat,
      lng: raw.lng,
      populationLakhs: raw.populationLakhs,
      assemblySeats: raw.assemblySeats,
      lokSabhaSeats: raw.lokSabhaSeats,
      rulingPartyId: raw.rulingPartyId,
      oppositionLeaderPartyId: raw.oppositionLeaderPartyId,
      incumbencyMonths: 14 + (idx % 24),
      playerPopularity: isStart ? startingPopularity : Math.max(1.5, Number((startingPopularity * 0.18).toFixed(1))),
      nextAssemblyElectionTurn: raw.nextAssemblyElectionTurn,
      polygon: raw.polygon,
      stats: {
        development: raw.devBase,
        economy: raw.econBase,
        employment: Math.max(42, raw.econBase - 6 + (idx % 7)),
        agriculture: raw.agriBase,
        education: Math.min(92, raw.devBase + 3),
        healthcare: Math.max(46, raw.devBase - 2),
        infrastructure: raw.devBase,
        electricity: Math.min(96, raw.devBase + 8),
        drinkingWater: Math.min(92, raw.devBase + 4),
        publicSatisfaction: 52 + (idx % 12),
        gdpBillionINR: raw.gdpBillionINR,
        budgetCrores: Math.round(raw.gdpBillionINR * 3.2),
        debtCrores: Math.round(raw.gdpBillionINR * 8.5),
        monthlyRevenueCrores: rev,
        monthlyExpenditureCrores: exp,
      },
    };
  });

  return result;
}
