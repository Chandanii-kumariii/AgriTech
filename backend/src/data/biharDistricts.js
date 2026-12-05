export const BIHAR_DISTRICTS = [
  {
    id: 'patna',
    name: 'Patna',
    state: 'Bihar',
    latitude: 25.5941,
    longitude: 85.1376,
    agroZone: 'South Bihar Alluvial Plain',
  },
  {
    id: 'muzaffarpur',
    name: 'Muzaffarpur',
    state: 'Bihar',
    latitude: 26.1209,
    longitude: 85.3647,
    agroZone: 'North-West Alluvial Plain',
  },
  {
    id: 'darbhanga',
    name: 'Darbhanga',
    state: 'Bihar',
    latitude: 26.1542,
    longitude: 85.8918,
    agroZone: 'North-East Alluvial Plain',
  },
  {
    id: 'gaya',
    name: 'Gaya',
    state: 'Bihar',
    latitude: 24.7914,
    longitude: 85.0002,
    agroZone: 'South Bihar Dryland & Plain',
  },
  {
    id: 'bhagalpur',
    name: 'Bhagalpur',
    state: 'Bihar',
    latitude: 25.2425,
    longitude: 86.9842,
    agroZone: 'South-East Alluvial Plain',
  },
  {
    id: 'purnia',
    name: 'Purnia',
    state: 'Bihar',
    latitude: 25.7771,
    longitude: 87.4753,
    agroZone: 'North-East Kosi Belt',
  },
  {
    id: 'sitamarhi',
    name: 'Sitamarhi',
    state: 'Bihar',
    latitude: 26.5887,
    longitude: 85.5013,
    agroZone: 'North Bihar Flood-Prone Plain',
  },
  {
    id: 'samastipur',
    name: 'Samastipur',
    state: 'Bihar',
    latitude: 25.863,
    longitude: 85.781,
    agroZone: 'North-West Alluvial Plain',
  },
  {
    id: 'rohtas',
    name: 'Rohtas',
    state: 'Bihar',
    latitude: 24.9507,
    longitude: 84.0312,
    agroZone: 'South Bihar Sone Canal Belt',
  },
];

export function findBiharDistrict(districtId) {
  if (!districtId) return null;
  const normalized = String(districtId).trim().toLowerCase();
  return BIHAR_DISTRICTS.find((d) => d.id === normalized) || null;
}
