require('dotenv').config();

const { connectDatabase } = require('../src/config/db');
const { getDashboardSnapshot } = require('../src/store/dataStore');

async function seed() {
  await connectDatabase();
  const snapshot = await getDashboardSnapshot();

  console.log(`Seed complete. Mode: ${snapshot.mode}`);
  console.log(`Hospitals: ${snapshot.summary.hospitals}`);
  console.log(`Blood entries: ${snapshot.bloodStocks.length}`);
  console.log(`User records: ${snapshot.users.length}`);
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
