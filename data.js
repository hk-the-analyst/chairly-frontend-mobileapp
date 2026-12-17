// Sample data for the Chairly mobile demo. Nothing here is real.
// "Today" in the demo is Wednesday 16 December 2026.
window.CHAIRLY_DATA = {
  today: { iso: '2026-12-16', label: 'Wed 16 Dec' },

  accounts: {
    pro: { email: 'priya@chairly.app', password: 'chairly2026' },
    practice: { email: 'demo@chairly.app', password: 'chairly2026' }
  },

  // ---------- Professional (hygienist / assistant) ----------
  pro: {
    name: 'Priya S.', first: 'Priya', initials: 'PS', role: 'RDH · 9 yrs',
    rating: '4.9', offices: 31, shifts: 128, home: 'Riverside',
    skills: ['Local anaesthesia', 'Nitrous permit', 'Perio', 'CareStack charting', 'Dexis sensors']
  },

  themes: {
    green: { bg: '#EDF3EC', fg: '#346538' },
    blue: { bg: '#E1F3FE', fg: '#1F6C9F' },
    amber: { bg: '#FBF3DB', fg: '#956400' },
    rose: { bg: '#FDEBEC', fg: '#9F2F2D' },
    stone: { bg: '#F1EFEA', fg: '#4A4946' }
  },

  // Shifts a professional sees in Discover
  shifts: [
    {
      id: 's1', office: 'Riverside Dental', initials: 'RD', theme: 'green',
      dist: 3.1, drive: 9, dow: 'THU', day: '17', date: 'Thu 17 Dec', start: '8:00 am', end: '5:00 pm', short: '8:00–5:00',
      hours: 8, rate: 58, role: 'Hygiene', badge: 'Worked here 12×', instant: true,
      tags: ['Hygiene', '8 patients', 'CareStack office', 'Free parking'],
      note: 'Two perio maintenance visits. Lunch 12–1. Dr. Patel says: “Priya, we’d love you back!”',
      facts: { Patients: '8, 2 perio maint.', Needs: 'Local anaesthesia', Parking: 'Staff spots 4–9', Lunch: '1 hr, 12:00', 'Ask for': 'Dr. Patel · Gina', Software: 'CareStack · Dexis' },
      rating: '4.8 from 52 temps', listTag: 'Instant book'
    },
    {
      id: 's2', office: 'Bright Smiles Pediatric', initials: 'BS', theme: 'amber',
      dist: 9.2, drive: 21, dow: 'SAT', day: '19', date: 'Sat 19 Dec', start: '8:00 am', end: '3:00 pm', short: '8:00–3:00',
      hours: 7, rate: 55, role: 'Pediatric', badge: 'Half-day Saturday', counter: [50, 60],
      tags: ['Pediatric', '10 patients', 'Sealants', 'Nitrous certified'],
      note: 'Kids’ office, short visits. Ends at 3 pm.',
      quote: '“Short visits, great assistants. Wear fun scrubs if you have them!” · Office manager',
      facts: { Patients: '10 kids, sealants', Needs: 'Nitrous permit', Parking: 'Free, back lot', Lunch: '30 min, 12:00', 'Ask for': 'Marisol, front desk', Software: 'Dentrix' },
      rating: '4.8 from 40 temps', listTag: 'Rate open to counter'
    },
    {
      id: 's3', office: 'Oak Park Family Dental', initials: 'OP', theme: 'blue',
      dist: 6.4, drive: 15, dow: 'TUE', day: '22', date: 'Tue 22 Dec', start: '8:00 am', end: '5:00 pm', short: '8:00–5:00',
      hours: 8, rate: 60, role: 'Hygiene', badge: 'New to you · 4.8 rating',
      tags: ['Hygiene', '9 patients', 'Cavitron', 'Paid same week'],
      note: 'Long-term opening too: the office is hiring a permanent hygienist.',
      facts: { Patients: '9, adult recall', Needs: 'Local anaesthesia', Parking: 'Street, free', Lunch: '1 hr, 12:30', 'Ask for': 'Dr. Lee', Software: 'CareStack · Schick' },
      rating: '4.8 from 19 temps', listTag: 'Also hiring permanent'
    },
    {
      id: 's4', office: 'Lakeview Dental Care', initials: 'LV', theme: 'stone',
      dist: 7.8, drive: 18, dow: 'WED', day: '23', date: 'Wed 23 Dec', start: '7:30 am', end: '4:30 pm', short: '7:30–4:30',
      hours: 8, rate: 57, role: 'Hygiene', badge: 'CareStack office', counter: [52, 62],
      tags: ['Hygiene', '8 patients', 'CareStack office', 'Paid next day'],
      note: 'Steady recall day, one new-patient exam in the afternoon.',
      facts: { Patients: '8, 1 new patient', Needs: 'Local anaesthesia', Parking: 'Garage, validated', Lunch: '1 hr, 12:00', 'Ask for': 'Kim, office lead', Software: 'CareStack · Dexis' },
      rating: '4.7 from 33 temps', listTag: 'Rate open to counter'
    },
    {
      id: 's5', office: 'Hillcrest Dental', initials: 'HC', theme: 'rose',
      dist: 4.0, drive: 11, dow: 'MON', day: '28', date: 'Mon 28 Dec', start: '8:00 am', end: '5:00 pm', short: '8:00–5:00',
      hours: 8, rate: 59, role: 'Hygiene', badge: 'Holiday week',
      tags: ['Hygiene', '7 patients', 'Perio', 'Free parking'],
      note: 'Quiet holiday-week schedule with two scaling and root planing visits.',
      facts: { Patients: '7, 2 SRP', Needs: 'Local anaesthesia', Parking: 'Free lot', Lunch: '1 hr, 12:00', 'Ask for': 'Dr. Okafor', Software: 'CareStack' },
      rating: '4.9 from 27 temps', listTag: 'Instant book', instant: true
    }
  ],

  // Professional's history
  payouts: {
    pending: { office: 'Maple Court Dental', date: 'Mon 14 Dec', hours: 8, amount: 456 },
    paid: [
      { office: 'Hillcrest Dental', date: 'Thu 10 Dec', amount: 464 },
      { office: 'Oak Park Family Dental', date: 'Tue 8 Dec', amount: 480 },
      { office: 'Riverside Dental', date: 'Fri 4 Dec', amount: 464 },
      { office: 'Lakeview Dental Care', date: 'Wed 2 Dec', amount: 456 }
    ]
  },
  done: [
    { office: 'Maple Court Dental', date: 'Mon 14 Dec', amount: 456, status: 'Paying out tomorrow' },
    { office: 'Oak Park Family Dental', date: 'Tue 8 Dec', amount: 480, status: 'Paid', rate: true }
  ],

  officeWelcome: {
    s1: { who: 'Gina, front desk', lines: ['Hi Priya! So happy you’re coming back Thursday. Park behind the building, staff spots 4–9.', 'Two perio maintenance patients in the morning. Cavitron is in op 2.'] },
    s5: { who: 'Dr. Okafor', lines: ['Thanks for picking up the 28th, Priya. It’s a quiet day, so come say hi to the team at 7:45.'] },
    posted: { who: 'Dana, practice manager', lines: ['Thanks for taking this one! Your patient list arrives at 7:00 am.'] }
  },

  quickReplies: ['Running 10 min late', 'I’ve arrived', 'Dress code?'],

  verify: [
    { label: 'RDH licence · checked with state board', state: 'done' },
    { label: 'Local anaesthesia & nitrous permits', state: 'done' },
    { label: 'CPR / BLS card · upload a photo', state: 'upload' },
    { label: 'Background check · with your consent', state: 'next' },
    { label: 'Payout method and tax form', state: 'next' }
  ],

  radius: { 5: { ring: 38, offices: 6 }, 10: { ring: 72, offices: 14 }, 15: { ring: 98, offices: 22 }, 25: { ring: 140, offices: 37 } },

  // Extra content for the laptop layout of the professional app
  desk: {
    handle: 'priya.s', onTime: '98%', years: 9,
    highlights: [
      { n: 'Perio', i: 'PM', theme: 'green' }, { n: 'Anaesthesia', i: 'LA', theme: 'blue' },
      { n: 'Nitrous', i: 'N2', theme: 'amber' }, { n: 'CareStack', i: 'CS', theme: 'stone' }, { n: 'Availability', i: 'AV', theme: 'stone', href: '#/pro/radius' }
    ],
    suggest: [
      { n: 'Harbor Dental', d: '4.2 mi · hiring permanent', i: 'HD', theme: 'blue' },
      { n: 'Maple Orthodontics', d: '7.8 mi · Saturday shifts', i: 'MO', theme: 'amber' },
      { n: 'Nguyen Family Care', d: '5.0 mi · $61/hr', i: 'NF', theme: 'green' }
    ],
    workedAt: [
      { name: 'Riverside Dental', sub: '$58/hr · 4.9', meta: '12 shifts', theme: 'green' },
      { name: 'Oak Park Family Dental', sub: '$60/hr · 4.8', meta: '9 shifts', theme: 'blue' },
      { name: 'Hillcrest Dental', sub: '$58/hr · 4.9', meta: '8 shifts', theme: 'rose' },
      { name: 'Lakeview Dental Care', sub: '$57/hr · 4.7', meta: '6 shifts', theme: 'stone' },
      { name: 'Maple Court Dental', sub: '$57/hr · 5.0', meta: '5 shifts', theme: 'amber' },
      { name: 'Bright Smiles Pediatric', sub: '$55/hr · 4.8', meta: '4 shifts', theme: 'green' }
    ],
    reviews: [
      { q: '“Priya had our schedule running smoothly by 9 am. We rebook her every time she’s free.”', by: 'Dr. Patel, Riverside Dental', when: '4 Dec' },
      { q: '“Gentle with anxious patients and her charting was spotless.”', by: 'Lakeview Dental Care', when: '2 Dec' },
      { q: '“Great with our perio patients. The day ran faster than any we’ve had.”', by: 'Hillcrest Dental', when: '10 Dec' }
    ]
  },

  // ---------- Practice (admin on the phone) ----------
  practice: {
    org: 'Riverside Dental Group', user: 'Dana Reyes', first: 'Dana', initials: 'DR', title: 'Practice manager',
    locations: [
      { name: 'Riverside', dist: 3.1 }, { name: 'Oak Park', dist: 6.4 }, { name: 'Hillcrest', dist: 4.0 }, { name: 'Maple Court', dist: 5.2 }
    ],
    localRate: { Hygienist: 56, 'Dental assistant': 26 },
    fee: 0.15,
    stats: { fillRate: 92, protectedValue: 13600, medianFill: '2.4 hrs' }
  },

  gaps: [
    { id: 'g1', date: 'Thu 17 Dec', iso: '2026-12-17', start: '08:00', end: '17:00', loc: 'Riverside', role: 'Hygienist', why: 'Approved leave · 8 patients booked', risk: 1400, status: 'matches' },
    { id: 'g2', date: 'Mon 21 Dec', iso: '2026-12-21', start: '07:30', end: '16:00', loc: 'Riverside', role: 'Dental assistant', why: 'Monday call-out pattern (3 of last 5)', risk: 800, status: 'predicted' },
    { id: 'g3', date: 'Tue 22 Dec', iso: '2026-12-22', start: '08:00', end: '17:00', loc: 'Oak Park', role: 'Hygienist', why: 'Role vacant 47 days', risk: 1500, status: 'not-offered' }
  ],

  // The open shift the admin panel also shows
  openShift: {
    id: 'g1', role: 'Hygienist', loc: 'Riverside', iso: '2026-12-17', start: '08:00', end: '17:00', rate: 58,
    patients: '8 · 2 perio maintenance', notes: 'Covering approved leave (Maria T.)', risk: 1400,
    progress: [
      { t: '9:02', text: 'Offered to 2 own part-timers · 1 declined' },
      { t: '11:05', text: 'Offered to group float pool · no reply' },
      { t: '15:10', text: 'Shown in the Chairly app, 10 mi · 3 likes' }
    ],
    likes: ['m1', 'm2', 'm3']
  },

  talent: {
    m1: { initials: 'PS', name: 'Priya S.', role: 'RDH, 9 yrs', facts: 'Worked here 12 times · last in October · local anaesthesia certified', tier: 'Past temp here', rating: '4.9 from 31 offices', show: 98, rate: 58, dist: '3.1 mi', fav: true },
    m2: { initials: 'JM', name: 'Jordan M.', role: 'RDH, 4 yrs', facts: 'Worked at 2 CareStack offices nearby · knows CareStack charting', tier: 'CareStack network', rating: '4.8 from 12 offices', show: 96, rate: 58, dist: '6.4 mi', fav: true },
    m3: { initials: 'AL', name: 'Ana L.', role: 'RDH, 15 yrs', facts: 'Perio focus · asked for $62 · available all of December', tier: 'CareStack network', rating: '5.0 from 8 offices', show: 100, rate: 62, dist: '9.2 mi', fav: false },
    m4: { initials: 'MR', name: 'Maya R.', role: 'RDH, 6 yrs', facts: 'Has worked here before · perio comfortable', tier: 'Past temp here', rating: '4.9 from 22 offices', show: 98, rate: 58, dist: '4.2 mi', fav: true },
    m5: { initials: 'DK', name: 'Daniel K.', role: 'RDH, 11 yrs', facts: 'Float pool · weekday mornings', tier: 'Float pool', rating: '4.8 from 40 offices', show: 97, rate: 57, dist: '5.0 mi', fav: true },
    m6: { initials: 'NT', name: 'Nina T.', role: 'RDH, 7 yrs', facts: 'Own part-timer · Tue and Thu', tier: 'Own part-timer', rating: '4.9', show: 99, rate: 55, dist: '2.4 mi', fav: true },
    m7: { initials: 'DV', name: 'Devon K.', role: 'Dental assistant, 5 yrs', facts: 'Float pool · knows Dr. Lee’s setups', tier: 'Float pool', rating: '4.7', show: 95, rate: 28, dist: '4.8 mi', fav: true, assistant: true },
    m8: { initials: 'SR', name: 'Sofia R.', role: 'Dental assistant, 2 yrs', facts: 'Chairly network · X-ray certified', tier: 'Chairly network', rating: '4.6', show: 93, rate: 26, dist: '7.5 mi', fav: false, assistant: true }
  },

  invoices: [
    { issued: '1 Dec 2026', desc: 'Filled shifts, November', pay: 2784, fee: 418 },
    { issued: '1 Nov 2026', desc: 'Filled shifts, October', pay: 1856, fee: 278 },
    { issued: '1 Oct 2026', desc: 'Filled shifts, September', pay: 2320, fee: 348 }
  ],

  postExamples: [
    'Need an RDH this Friday, 8 to 5. Three perio patients.',
    'Assistant for Dr. Lee Monday 7:30 to 4',
    'Hygienist at Oak Park Tue 22 Dec 8-5, 9 patients'
  ]
};
