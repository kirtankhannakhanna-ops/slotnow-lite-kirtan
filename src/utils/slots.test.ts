import { generateSlots } from './slots';

function check(name: string, ok: boolean): void {
  if (!ok) {
    throw new Error(`FAILED: ${name}`);
  }
  console.log(`PASS: ${name}`);
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// 1. Open 10:00, close 12:00, duration 30, step 30, no bookings
check(
  'example 1: basic slots',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '12:00',
      durationMin: 30,
      stepMin: 30,
      bookings: [],
    }),
    ['10:00', '10:30', '11:00', '11:30']
  )
);

// 2. Booking 10:30 to 11:00 removes 10:30
check(
  'example 2: single booking removed',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '12:00',
      durationMin: 30,
      stepMin: 30,
      bookings: [{ start: '10:30', end: '11:00' }],
    }),
    ['10:00', '11:00', '11:30']
  )
);

// 3. Duration 60 with booking 11:00 to 11:30
check(
  'example 3: overlap check for 60 min service',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '13:00',
      durationMin: 60,
      stepMin: 30,
      bookings: [{ start: '11:00', end: '11:30' }],
    }),
    ['10:00', '11:30', '12:00']
  )
);

// 4. nowTime = 11:10 filters earlier slots
check(
  'example 4: nowTime filter',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '12:00',
      durationMin: 30,
      stepMin: 30,
      bookings: [],
      nowTime: '11:10',
    }),
    ['11:30']
  )
);

// 5. Close 11:30, duration 45, step 30
check(
  'example 5: end boundary check',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '11:30',
      durationMin: 45,
      stepMin: 30,
      bookings: [],
    }),
    ['10:00', '10:30']
  )
);

// 6. Closed day
check(
  'example 6: closed day returns empty',
  generateSlots({
    openTime: '10:00',
    closeTime: '18:00',
    durationMin: 30,
    bookings: [],
    isClosed: true,
  }).length === 0
);

// 7. Duration longer than window
check(
  'example 7: window too short returns empty',
  generateSlots({
    openTime: '10:00',
    closeTime: '10:30',
    durationMin: 60,
    bookings: [],
  }).length === 0
);

// 8. Touching bookings allowed (10:30-11:00 + 11:00-11:30)
check(
  'extra 8: adjacent touching bookings allowed',
  sameList(
    generateSlots({
      openTime: '10:00',
      closeTime: '12:00',
      durationMin: 30,
      stepMin: 30,
      bookings: [
        { start: '10:30', end: '11:00' },
        { start: '11:00', end: '11:30' },
      ],
    }),
    ['10:00', '11:30']
  )
);

// 9. Fully booked day
check(
  'extra 9: fully booked day returns empty',
  generateSlots({
    openTime: '10:00',
    closeTime: '11:00',
    durationMin: 30,
    stepMin: 30,
    bookings: [
      { start: '10:00', end: '10:30' },
      { start: '10:30', end: '11:00' },
    ],
  }).length === 0
);

console.log('ALL SLOT TESTS PASSED');
