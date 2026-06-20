import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Movie from '../models/Movie';
import Theatre from '../models/Theatre';
import Show from '../models/Show';

dotenv.config();

const SEAT_ROWS = ['A','B','C','D','E','F','G','H','I','J','K','L','M'];
const SEAT_COLS_COUNT = 12;

function generateRandomOccupied(percentage: number = 0.25): string[] {
  const occupied: string[] = [];
  for (const row of SEAT_ROWS) {
    for (let col = 1; col <= SEAT_COLS_COUNT; col++) {
      if (Math.random() < percentage) {
        occupied.push(`${row}${col}`);
      }
    }
  }
  return occupied;
}

const movies = [
  // NOW SHOWING
  {
    title: 'Meg 2: The Trench',
    genre: ['Action', 'Sci-Fi', 'Horror'],
    duration: 116,
    rating: 'PG-13',
    starRating: 5.1,
    description: 'A research team encounters multiple threats while exploring the depths of the ocean, including a malevolent mining operation.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/4m1Au3YkjqsxF8iwQy0fPYSxE0h.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/4m1Au3YkjqsxF8iwQy0fPYSxE0h.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2023-08-04'),
    isNowShowing: true,
    cast: [
      { name: 'Jason Statham', role: 'Actor', character: 'Jonas Taylor', photo: 'https://image.tmdb.org/t/p/w185/whNwkEQYDeems7HbZhRhmRBMrDH.jpg' },
      { name: 'Jing Wu', role: 'Actor', character: 'Jiuming Zhang', photo: 'https://image.tmdb.org/t/p/w185/yUMdWS8Rf6PJxgN5jyGOLBWlJN5.jpg' },
      { name: 'Shuya Sophia Cai', role: 'Actress', character: 'Meiying', photo: 'https://image.tmdb.org/t/p/w185/n9PW7jXCOBm0PNas2wqUADJRsVL.jpg' },
    ],
  },
  {
    title: 'The Nun II',
    genre: ['Horror'],
    duration: 110,
    rating: 'R',
    starRating: 4.5,
    description: '1956 – France. A priest is murdered. An evil is spreading. The sequel to the worldwide smash hit follows Sister Irene as she once again comes face-to-face with Valak, the demon nun.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/5gzzkR7y3hnY8AD1wXjCnVlHba5.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/5gzzkR7y3hnY8AD1wXjCnVlHba5.jpg',
    formats: ['2D'],
    language: 'English',
    releaseDate: new Date('2023-09-08'),
    isNowShowing: true,
    cast: [
      { name: 'Taissa Farmiga', role: 'Actress', character: 'Sister Irene', photo: 'https://image.tmdb.org/t/p/w185/uRKkpBWUUFpEPJl8dS5bBTDHqmH.jpg' },
      { name: 'Jonas Bloquet', role: 'Actor', character: 'Frenchie', photo: 'https://image.tmdb.org/t/p/w185/qXl7nYDRTEZRO9l8MVdAJZqw4kp.jpg' },
    ],
  },
  {
    title: 'Fast X',
    genre: ['Action', 'Adventure', 'Crime'],
    duration: 141,
    rating: 'PG-13',
    starRating: 4.5,
    description: 'Dom Toretto and his family are targeted by the vengeful son of drug lord Hernan Reyes in the tenth and final chapter of the Fast & Furious saga.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/fiVW06jE7z9YnO4trhaMEdclSiC.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/fiVW06jE7z9YnO4trhaMEdclSiC.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2023-05-19'),
    isNowShowing: true,
    cast: [
      { name: 'Vin Diesel', role: 'Actor', character: 'Dom Toretto', photo: 'https://image.tmdb.org/t/p/w185/or15iYbMfGmKzL3GBLeqCLz4sTx.jpg' },
      { name: 'Jason Momoa', role: 'Actor', character: 'Dante Reyes', photo: 'https://image.tmdb.org/t/p/w185/6dEFBpZH8C8OijsynkSajQT99Pb.jpg' },
    ],
  },
  {
    title: 'Oppenheimer',
    genre: ['Drama', 'History', 'Thriller'],
    duration: 180,
    rating: 'R',
    starRating: 8.3,
    description: 'The story of J. Robert Oppenheimer\'s role in the development of the atomic bomb during World War II.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2023-07-21'),
    isNowShowing: true,
    cast: [
      { name: 'Cillian Murphy', role: 'Actor', character: 'J. Robert Oppenheimer', photo: 'https://image.tmdb.org/t/p/w185/dm6V24NjjvjMiCtbMkc8Y2WPm2e.jpg' },
      { name: 'Emily Blunt', role: 'Actress', character: 'Katherine Oppenheimer', photo: 'https://image.tmdb.org/t/p/w185/nGxUxi3PaOxb8xaHBMOiWFDMlRX.jpg' },
    ],
  },
  // COMING SOON
  {
    title: 'Dune: Part Two',
    genre: ['Sci-Fi', 'Adventure'],
    duration: 166,
    rating: 'PG-13',
    starRating: 8.5,
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/czembW0Rk1Ke7lCJGahbOhdCuhV.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/czembW0Rk1Ke7lCJGahbOhdCuhV.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2024-03-01'),
    isNowShowing: false,
    cast: [
      { name: 'Timothée Chalamet', role: 'Actor', character: 'Paul Atreides', photo: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg' },
      { name: 'Zendaya', role: 'Actress', character: 'Chani', photo: 'https://image.tmdb.org/t/p/w185/r3A7ev5G1alVsUaFSyQjj0FFKLQ.jpg' },
    ],
  },
  {
    title: 'Deadpool & Wolverine',
    genre: ['Action', 'Comedy', 'Superhero'],
    duration: 127,
    rating: 'R',
    starRating: 8.0,
    description: 'Deadpool joins forces with Wolverine in the Marvel Cinematic Universe for the first time.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2024-07-26'),
    isNowShowing: false,
    cast: [
      { name: 'Ryan Reynolds', role: 'Actor', character: 'Deadpool', photo: 'https://image.tmdb.org/t/p/w185/4SYTH5FdB0dAORV98Nwg3llgVnY.jpg' },
      { name: 'Hugh Jackman', role: 'Actor', character: 'Wolverine', photo: 'https://image.tmdb.org/t/p/w185/6YsFoeqnkgVBLZ7h6Gt0LJlsKjU.jpg' },
    ],
  },
  {
    title: 'Kingdom of the Planet of the Apes',
    genre: ['Sci-Fi', 'Action', 'Adventure'],
    duration: 145,
    rating: 'PG-13',
    starRating: 7.2,
    description: 'Many generations after Caesar\'s reign, a young ape goes on a journey that will lead him to question everything he\'s been taught.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
    formats: ['2D'],
    language: 'English',
    releaseDate: new Date('2024-05-10'),
    isNowShowing: false,
    cast: [
      { name: 'Owen Teague', role: 'Actor', character: 'Noa', photo: 'https://image.tmdb.org/t/p/w185/placeholder.jpg' },
    ],
  },
  {
    title: 'Inside Out 2',
    genre: ['Animation', 'Family', 'Comedy'],
    duration: 100,
    rating: 'PG',
    starRating: 7.9,
    description: 'Riley, now a teenager, experiences new emotions as Anxiety makes her presence known.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w780/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    formats: ['2D', '3D'],
    language: 'English',
    releaseDate: new Date('2024-06-14'),
    isNowShowing: false,
    cast: [
      { name: 'Amy Poehler', role: 'Voice', character: 'Joy', photo: 'https://image.tmdb.org/t/p/w185/placeholder.jpg' },
    ],
  },
];

const theatres = [
  {
    name: 'The Grandview',
    location: 'Camp Aguinaldo, Quezon City',
    logo: 'CINEMA',
    screens: [{ screenNo: 1, totalSeats: 156 }, { screenNo: 2, totalSeats: 156 }],
    basePrice: { '2D': 280, '3D': 380 },
    amenities: ['Dolby Atmos', 'Recliner Seats', 'Parking'],
  },
  {
    name: 'Play Loft',
    location: 'Aurora Boulevard, Santa Mesa',
    logo: 'PL',
    screens: [{ screenNo: 1, totalSeats: 156 }, { screenNo: 2, totalSeats: 120 }],
    basePrice: { '2D': 250, '3D': 330 },
    amenities: ['4DX', 'Parking'],
  },
  {
    name: 'CinemaOne',
    location: 'A Cruz, Pasay City',
    logo: 'C1',
    screens: [{ screenNo: 1, totalSeats: 156 }],
    basePrice: { '2D': 220, '3D': 300 },
    amenities: ['IMAX', 'Food Court'],
  },
  {
    name: 'Cinemount',
    location: 'Baclaran, Paranaque City',
    logo: 'CM',
    screens: [{ screenNo: 1, totalSeats: 120 }, { screenNo: 2, totalSeats: 100 }],
    basePrice: { '2D': 200, '3D': 280 },
    amenities: ['Parking', 'Snack Bar'],
  },
];

const times = ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM'];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/movieticket');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Movie.deleteMany({}),
      Theatre.deleteMany({}),
      Show.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create demo user
    const hashedPassword = await bcrypt.hash('Demo@123', 12);
    await User.create({
      name: 'Demo User',
      email: 'demo@movieapp.com',
      password: hashedPassword,
      isDemo: true,
    });
    console.log('Created demo user');

    // Create movies
    const createdMovies = await Movie.insertMany(movies);
    console.log(`Created ${createdMovies.length} movies`);

    // Create theatres
    const createdTheatres = await Theatre.insertMany(theatres);
    console.log(`Created ${createdTheatres.length} theatres`);

    // Create shows for the next 7 days for now-showing movies
    const showDocs = [];
    const nowShowingMovies = createdMovies.filter((m) => m.isNowShowing);
    const today = new Date();

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const date = new Date(today);
      date.setDate(today.getDate() + dayOffset);
      const dateStr = date.toISOString().split('T')[0];

      for (const movie of nowShowingMovies) {
        for (const theatre of createdTheatres) {
          for (const screen of theatre.screens) {
            for (const format of movie.formats) {
              for (const time of times.slice(0, 5)) { // 5 time slots per screen
                showDocs.push({
                  movie: movie._id,
                  theatre: theatre._id,
                  screenNo: screen.screenNo,
                  format,
                  date: dateStr,
                  time,
                  pricePerSeat: theatre.basePrice[format as '2D' | '3D'],
                  occupiedSeats: dayOffset === 0 ? generateRandomOccupied(0.3) : generateRandomOccupied(0.15),
                  totalSeats: screen.totalSeats,
                });
              }
            }
          }
        }
      }
    }

    await Show.insertMany(showDocs);
    console.log(`Created ${showDocs.length} shows`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\nDemo credentials:');
    console.log('  Email: demo@movieapp.com');
    console.log('  Password: Demo@123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
