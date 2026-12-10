const mk = (routeId, capacity, times) => times.map((time, i) => ({ id: `${routeId}-${i + 1}`, routeId, time, capacity }));

export const seed = {
  routes: [
    { id: 'city', name: 'Hostel to City Centre', minutes: 25, stops: ['Hostel Gate', 'Main Market', 'Bus Stand', 'City Centre'] },
    { id: 'railway', name: 'Hostel to Railway Station', minutes: 40, stops: ['Hostel Gate', 'Bypass Chowk', 'Civil Lines', 'Railway Station'] },
    { id: 'airport', name: 'Hostel to Airport', minutes: 70, stops: ['Hostel Gate', 'Toll Plaza', 'Highway Crossing', 'Airport Terminal'] },
  ],
  trips: [
    ...mk('city', 30, ['07:30', '09:00', '12:00', '15:30', '18:00']),
    ...mk('railway', 30, ['06:00', '10:00', '14:00', '19:00']),
    ...mk('airport', 20, ['04:30', '08:00', '13:00', '21:00']),
  ],
  bookings: [],
  notices: [],
};
