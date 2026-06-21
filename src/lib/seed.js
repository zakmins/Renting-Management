// seed.js — realistic demo data generated on first load so the app never looks
// empty. Dates are computed relative to "today" so the dashboard, charts and
// upcoming lists always look alive. Users can wipe this from Settings.

import { addDays, addMonths, format, startOfMonth } from 'date-fns'

const iso = (date) => format(date, 'yyyy-MM-dd')

// Unsplash cover photos (remote URLs keep storage small vs. base64).
const PHOTOS = {
  riad: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=70',
  sea: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=70',
  loft: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=70',
  cabin: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1000&q=70',
}

export function buildSeedData(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const thisMonth = startOfMonth(today)

  const properties = [
    {
      id: 'prop_riad',
      name: 'Riad El Djazair',
      location: 'Casbah, Algiers',
      address: '12 Rue Sidi Ramdane, Casbah, Algiers',
      coverPhoto: PHOTOS.riad,
      bedrooms: 3,
      bathrooms: 2,
      beds: 4,
      maxGuests: 6,
      pricePerNight: 9500,
      amenities: ['WiFi', 'AC', 'Kitchen', 'TV', 'Washer', 'Heating'],
      description:
        'A restored traditional riad in the heart of the old Casbah, with a sunlit central courtyard, hand-painted tiles and a rooftop terrace overlooking the bay.',
      colorTag: '#7C3AED',
      status: 'active',
      createdAt: iso(addMonths(today, -8)),
    },
    {
      id: 'prop_sea',
      name: 'Sidi Fredj Sea View',
      location: 'Sidi Fredj, Tipaza',
      address: 'Marina Promenade, Sidi Fredj',
      coverPhoto: PHOTOS.sea,
      bedrooms: 2,
      bathrooms: 1,
      beds: 3,
      maxGuests: 4,
      pricePerNight: 12000,
      amenities: ['WiFi', 'AC', 'Parking', 'Kitchen', 'Pool', 'TV'],
      description:
        'Bright two-bedroom apartment steps from the marina, with a wide balcony facing the Mediterranean and access to a shared pool.',
      colorTag: '#2563EB',
      status: 'active',
      createdAt: iso(addMonths(today, -6)),
    },
    {
      id: 'prop_loft',
      name: 'Hydra Garden Loft',
      location: 'Hydra, Algiers',
      address: '5 Chemin des Glycines, Hydra',
      coverPhoto: PHOTOS.loft,
      bedrooms: 1,
      bathrooms: 1,
      beds: 1,
      maxGuests: 2,
      pricePerNight: 7000,
      amenities: ['WiFi', 'AC', 'Parking', 'Kitchen', 'Washer', 'TV', 'Heating'],
      description:
        'A calm, plant-filled loft on a quiet leafy street in Hydra — perfect for couples and business travellers. Fast WiFi and a cosy reading nook.',
      colorTag: '#10B981',
      status: 'active',
      createdAt: iso(addMonths(today, -4)),
    },
    {
      id: 'prop_cabin',
      name: 'Chréa Pine Cabin',
      location: 'Chréa, Blida',
      address: 'Route du Parc National, Chréa',
      coverPhoto: PHOTOS.cabin,
      bedrooms: 2,
      bathrooms: 1,
      beds: 3,
      maxGuests: 5,
      pricePerNight: 6500,
      amenities: ['WiFi', 'Parking', 'Kitchen', 'Heating', 'TV'],
      description:
        'A snug wooden cabin in the cedar forest of Chréa, with a wood stove and mountain views. A favourite winter escape for families.',
      colorTag: '#F59E0B',
      status: 'archived',
      createdAt: iso(addMonths(today, -10)),
    },
  ]

  // Helper to build a reservation with derived-friendly fields.
  let counter = 0
  const make = (o) => {
    counter += 1
    return {
      id: `res_${String(counter).padStart(3, '0')}`,
      guestEmail: '',
      numGuests: 2,
      deposit: 0,
      source: 'Direct',
      notes: '',
      createdAt: iso(addMonths(today, -2)),
      ...o,
    }
  }

  const reservations = [
    // ---- Past stays (revenue history for charts) ----
    make({
      propertyId: 'prop_riad', guestName: 'Yacine Belkacem', guestPhone: '+213 661 23 45 67',
      guestEmail: 'yacine.b@example.com', numGuests: 4,
      checkIn: iso(addMonths(thisMonth, -5)), checkOut: iso(addDays(addMonths(thisMonth, -5), 4)),
      totalAmount: 38000, amountPaid: 38000, deposit: 10000, source: 'Airbnb', status: 'checked-out',
      notes: 'Lovely family, left the riad spotless.',
    }),
    make({
      propertyId: 'prop_sea', guestName: 'Amel Cherifi', guestPhone: '+213 770 11 22 33', numGuests: 3,
      checkIn: iso(addDays(addMonths(thisMonth, -5), 12)), checkOut: iso(addDays(addMonths(thisMonth, -5), 17)),
      totalAmount: 60000, amountPaid: 60000, source: 'Booking.com', status: 'checked-out',
    }),
    make({
      propertyId: 'prop_loft', guestName: 'Karim Haddad', guestPhone: '+213 555 99 88 77', numGuests: 2,
      checkIn: iso(addMonths(thisMonth, -4)), checkOut: iso(addDays(addMonths(thisMonth, -4), 3)),
      totalAmount: 21000, amountPaid: 21000, source: 'Direct', status: 'checked-out',
    }),
    make({
      propertyId: 'prop_riad', guestName: 'Sophie Marchetti', guestPhone: '+33 6 12 34 56 78',
      guestEmail: 'sophie.m@example.fr', numGuests: 5,
      checkIn: iso(addDays(addMonths(thisMonth, -3), 5)), checkOut: iso(addDays(addMonths(thisMonth, -3), 12)),
      totalAmount: 66500, amountPaid: 66500, deposit: 15000, source: 'Airbnb', status: 'checked-out',
    }),
    make({
      propertyId: 'prop_sea', guestName: 'Mohamed Larbi', guestPhone: '+213 661 44 55 66', numGuests: 4,
      checkIn: iso(addMonths(thisMonth, -2)), checkOut: iso(addDays(addMonths(thisMonth, -2), 5)),
      totalAmount: 60000, amountPaid: 60000, source: 'Referral', status: 'checked-out',
    }),
    make({
      propertyId: 'prop_loft', guestName: 'Amel Cherifi', guestPhone: '+213 770 11 22 33', numGuests: 2,
      checkIn: iso(addDays(addMonths(thisMonth, -1), 8)), checkOut: iso(addDays(addMonths(thisMonth, -1), 11)),
      totalAmount: 21000, amountPaid: 21000, source: 'Direct', status: 'checked-out',
      notes: 'Returning guest — second stay this year.',
    }),
    make({
      propertyId: 'prop_riad', guestName: 'Nabil Saïdi', guestPhone: '+213 698 00 11 22', numGuests: 6,
      checkIn: iso(addDays(addMonths(thisMonth, -1), 18)), checkOut: iso(addDays(addMonths(thisMonth, -1), 22)),
      totalAmount: 38000, amountPaid: 20000, deposit: 10000, source: 'Booking.com', status: 'checked-out',
      notes: 'Balance to be settled by bank transfer.',
    }),

    // ---- This month (current activity + occupancy) ----
    make({
      propertyId: 'prop_sea', guestName: 'Lina Boumediene', guestPhone: '+213 550 33 44 55', numGuests: 4,
      checkIn: iso(addDays(today, -2)), checkOut: iso(addDays(today, 3)),
      totalAmount: 60000, amountPaid: 30000, deposit: 12000, source: 'Airbnb', status: 'checked-in',
      notes: 'Currently staying. Paid half on arrival.',
    }),
    make({
      propertyId: 'prop_loft', guestName: 'Thomas Berger', guestPhone: '+49 151 2345678',
      guestEmail: 'thomas.berger@example.de', numGuests: 1,
      checkIn: iso(addDays(today, 1)), checkOut: iso(addDays(today, 5)),
      totalAmount: 28000, amountPaid: 0, source: 'Booking.com', status: 'confirmed',
      notes: 'Business trip. Will pay on arrival.',
    }),
    make({
      propertyId: 'prop_riad', guestName: 'Fatima Zohra', guestPhone: '+213 661 77 88 99', numGuests: 4,
      checkIn: iso(addDays(today, 4)), checkOut: iso(addDays(today, 9)),
      totalAmount: 47500, amountPaid: 47500, deposit: 15000, source: 'Direct', status: 'confirmed',
    }),

    // ---- Upcoming (pipeline) ----
    make({
      propertyId: 'prop_sea', guestName: 'Yacine Belkacem', guestPhone: '+213 661 23 45 67',
      guestEmail: 'yacine.b@example.com', numGuests: 3,
      checkIn: iso(addDays(today, 12)), checkOut: iso(addDays(today, 16)),
      totalAmount: 48000, amountPaid: 15000, deposit: 15000, source: 'Airbnb', status: 'confirmed',
      notes: 'Returning guest. Deposit received.',
    }),
    make({
      propertyId: 'prop_loft', guestName: 'Clara Nguyen', guestPhone: '+213 540 12 34 56', numGuests: 2,
      checkIn: iso(addDays(today, 20)), checkOut: iso(addDays(today, 23)),
      totalAmount: 21000, amountPaid: 0, source: 'Other', status: 'pending',
      notes: 'Awaiting confirmation.',
    }),
    make({
      propertyId: 'prop_riad', guestName: 'Omar Tlemçani', guestPhone: '+213 770 65 43 21', numGuests: 5,
      checkIn: iso(addMonths(today, 1)), checkOut: iso(addDays(addMonths(today, 1), 6)),
      totalAmount: 57000, amountPaid: 20000, deposit: 20000, source: 'Direct', status: 'confirmed',
    }),
  ]

  const blockedDates = [
    {
      id: 'blk_001',
      propertyId: 'prop_sea',
      start: iso(addDays(today, 7)),
      end: iso(addDays(today, 10)),
      reason: 'Pool maintenance & deep clean',
    },
    {
      id: 'blk_002',
      propertyId: 'prop_riad',
      start: iso(addDays(today, 28)),
      end: iso(addDays(today, 31)),
      reason: 'Owner personal use',
    },
  ]

  return { properties, reservations, blockedDates }
}
