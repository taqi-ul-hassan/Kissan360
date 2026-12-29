// Kissan360 expanded SYNTHETIC demo seed.
// Drop-in replacement for backend/seed.js. All people, farms, machines,
// bookings and prices below are fictional demonstration data (emails are
// @example.test). Fresh-database only; in production it additionally
// requires ALLOW_DEMO_SEED=true. Never rely on these prices/costs for
// real planting or financial decisions.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { crops, recommend, defaults } from "./planning.js";

const db = new PrismaClient();
// Existing users: always a no-op, so restarts under NODE_ENV=production
// (needed for Secure session cookies) do not crash at the seed step.
if (await db.user.count()) {
  console.log("Seed skipped: users already exist.");
  await db.$disconnect();
  process.exit(0);
}
// Fresh database: demo seed needs DEMO_PASSWORD, plus an explicit opt-in
// in production so a wiped production DB cannot silently reseed demo
// accounts. Remove ALLOW_DEMO_SEED after seeding, before real user data.
if (
  (process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_SEED !== "true") ||
  !process.env.DEMO_PASSWORD
)
  throw Error(
    "Demo seed requires DEMO_PASSWORD (and ALLOW_DEMO_SEED=true in production)",
  );
const hash = await bcrypt.hash(process.env.DEMO_PASSWORD, 12);
const day = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

// Deterministic PRNG (mulberry32) so reseeding a fresh database always
// produces the same demo dataset. No Math.random anywhere below.
let state = 3602026;
const rand = () => {
  state |= 0;
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const round500 = (n) => Math.max(500, Math.round(n / 500) * 500);

// [id, name, district, province, lat, lng] — coordinates are approximate
// district-headquarter locations so the weather service works for every
// farm (backend/weather.js only has built-in coordinates for 9 Punjab
// districts; other districts need lat/lng in farm.data).
// farmer1..farmer3 keep their original districts (Sahiwal/Okara/Gujranwala)
// for README/demo compatibility.
const farmers = [
  ["farmer1", "Muhammad Ramzan", "Sahiwal", "Punjab", 30.67, 73.1],
  ["farmer2", "Allah Ditta", "Okara", "Punjab", 30.81, 73.45],
  ["farmer3", "Chaudhry Nazar Hussain", "Gujranwala", "Punjab", 32.19, 74.19],
  ["farmer4", "Ghulam Mustafa", "Faisalabad", "Punjab", 31.45, 73.14],
  ["farmer5", "Malik Allah Bakhsh", "Multan", "Punjab", 30.2, 71.47],
  ["farmer6", "Haji Muhammad Nawaz", "Bahawalpur", "Punjab", 29.4, 71.68],
  ["farmer7", "Rana Shahid Mehmood", "Rahim Yar Khan", "Punjab", 28.42, 70.3],
  ["farmer8", "Ghulam Rasool Solangi", "Hyderabad", "Sindh", 25.38, 68.37],
  ["farmer9", "Abdul Sattar Mahar", "Sukkur", "Sindh", 27.71, 68.86],
  ["farmer10", "Nawab Ali Chandio", "Larkana", "Sindh", 27.56, 68.21],
  ["farmer11", "Bhaio Khan Laghari", "Mirpurkhas", "Sindh", 25.53, 69.01],
  ["farmer12", "Gul Muhammad Afridi", "Peshawar", "Khyber Pakhtunkhwa", 34.01, 71.58],
  ["farmer13", "Sher Ali Yousafzai", "Mardan", "Khyber Pakhtunkhwa", 34.2, 72.05],
  ["farmer14", "Fazal Rahman Khattak", "Swabi", "Khyber Pakhtunkhwa", 34.12, 72.47],
  ["farmer15", "Mir Ahmed Khan Raisani", "Quetta", "Balochistan", 30.18, 66.98],
  ["farmer16", "Haji Dost Muhammad Domki", "Sibi", "Balochistan", 29.54, 67.88],
  ["farmer17", "Ghulam Nabi", "Gilgit", "Gilgit-Baltistan", 35.92, 74.31],
  ["farmer18", "Muhammad Sadiq Awan", "Muzaffarabad", "Azad Kashmir", 34.37, 73.47],
];

// owner1/owner2 keep their original districts (Faisalabad/Multan).
const owners = [
  ["owner1", "Haji Muhammad Aslam", "Faisalabad", "Punjab"],
  ["owner2", "Malik Riaz Hussain", "Multan", "Punjab"],
  ["owner3", "Chaudhry Abdul Rehman", "Sahiwal", "Punjab"],
  ["owner4", "Rana Muhammad Iqbal", "Gujranwala", "Punjab"],
  ["owner5", "Sardar Allah Yar Khan", "Bahawalpur", "Punjab"],
  ["owner6", "Ghulam Nabi Shah", "Hyderabad", "Sindh"],
  ["owner7", "Abdul Karim Brohi", "Sukkur", "Sindh"],
  ["owner8", "Haji Sher Zaman", "Peshawar", "Khyber Pakhtunkhwa"],
  ["owner9", "Malak Amanullah Khan", "Mardan", "Khyber Pakhtunkhwa"],
  ["owner10", "Mir Jan Muhammad Jamali", "Quetta", "Balochistan"],
  ["owner11", "Haji Muhammad Yousuf", "Rahim Yar Khan", "Punjab"],
  ["owner12", "Wadera Noor Muhammad", "Larkana", "Sindh"],
];

// [machine name, unit, min rate PKR, max rate PKR, description]
const machineCatalog = [
  ["Tractor (75 hp)", "hour", 2500, 4000, "75 hp tractor with driver and fuel; ploughing, trolley and rotavator work."],
  ["Tractor (50 hp)", "hour", 1800, 2800, "50 hp tractor with driver; suitable for small and medium fields."],
  ["Combine harvester", "acre", 9000, 14000, "Wheat and rice harvesting with straw chopper, operator included."],
  ["Seed drill", "acre", 2500, 4000, "Zero-till seed drill for wheat sowing in rice stubble."],
  ["Laser leveler", "hour", 3000, 4500, "Laser land leveling with experienced operator."],
  ["Rotavator", "acre", 3500, 5500, "Rotavator for seedbed preparation, tractor included."],
  ["Thresher", "hour", 2000, 3500, "Wheat thresher with labour team of four."],
  ["Boom sprayer", "acre", 1200, 2000, "Tractor-mounted boom sprayer; chemical provided by farmer."],
  ["Rice transplanter", "acre", 8000, 12000, "Mechanical rice transplanting, nursery trays by farmer."],
  ["Potato digger", "acre", 6000, 9000, "Potato digging with conveyor, tractor included."],
  ["Maize sheller", "hour", 2200, 3200, "Maize shelling at your farm gate."],
  ["Disc plough", "acre", 4000, 6000, "Deep disc ploughing for hard and fallow land."],
];

const soils = ["Loam", "Clay", "Sand", "Silt"];
const irrigations = ["Canal", "Tubewell", "Rainfed", "Drip"];
const previousCrops = crops.map(([name]) => name);
const farmSuffixes = ["Fields", "Farm", "Agricultural Land", "Zameen", "Bagh"];
const expenseCategories = [
  ["Seeds", 4500],
  ["Fertilizer", 16000],
  ["Labour", 7000],
  ["Irrigation", 3500],
  ["Pesticide", 5000],
  ["Diesel", 4000],
  ["Machinery hire", 6000],
  ["Transport", 2500],
];
const incomeCategories = [
  ["Crop sales", 42000],
  ["Vegetable sales", 18000],
  ["Straw sales", 6000],
];
const taskTitles = [
  "Irrigation turn",
  "Inspect crop for pests",
  "Apply urea fertilizer",
  "Prepare land for sowing",
  "Check tubewell diesel",
  "Visit mandi for rates",
  "Repair water channel",
  "Spray weedicide",
];
const bookingStatuses = ["completed", "accepted", "pending", "completed", "cancelled", "accepted"];

const counts = { users: 0, farms: 0, plans: 0, entries: 0, tasks: 0, machines: 0, bookings: 0, prices: 0 };

await db.$transaction(
  async (tx) => {
    if (await tx.user.count()) return;

    await tx.user.create({
      data: {
        id: "admin",
        email: "admin@example.test",
        name: "Demo Administrator",
        role: "admin",
        verified: true,
        hash,
      },
    });
    counts.users++;

    // --- Machinery owners + listings -------------------------------------
    const machinesByDistrict = new Map();
    const allMachines = [];
    for (const [id, name, district] of owners) {
      await tx.user.create({
        data: { id, email: id + "@example.test", name, role: "owner", verified: true, hash },
      });
      counts.users++;
      const listingCount = id === "owner1" || id === "owner2" ? 2 : between(1, 3);
      const used = new Set();
      for (let j = 0; j < listingCount; j++) {
        let item = pick(machineCatalog);
        while (used.has(item[0])) item = pick(machineCatalog);
        used.add(item[0]);
        const [machineName, unit, lo, hi, description] = item;
        const rate = round500(lo + rand() * (hi - lo));
        const machine = await tx.machine.create({
          data: {
            name: machineName,
            userId: id,
            district,
            unit,
            rate,
            data: { description: description + " (Synthetic demo listing.)" },
          },
        });
        counts.machines++;
        const record = { id: machine.id, name: machineName, unit, rate, district, bookedOffsets: new Set() };
        allMachines.push(record);
        if (!machinesByDistrict.has(district)) machinesByDistrict.set(district, []);
        machinesByDistrict.get(district).push(record);
      }
    }

    // --- Farmers, farms, plans, Khata entries, tasks, bookings ----------
    for (const [index, [id, name, district, province, lat, lng]] of farmers.entries()) {
      await tx.user.create({
        data: { id, email: id + "@example.test", name, role: "farmer", verified: true, hash },
      });
      counts.users++;

      const farmCount = index % 3 === 2 ? 2 : 1; // every third farmer has two farms
      const farmRecords = [];
      for (let j = 0; j < farmCount; j++) {
        const acres = between(2, 25);
        const soil = pick(soils);
        const irrigation = pick(irrigations);
        const previousCrop = pick(previousCrops);
        const season = rand() < 0.6 ? "Rabi" : "Kharif";
        const data = {
          soil,
          water: irrigation === "Rainfed" ? "low" : irrigation === "Drip" ? "medium" : pick(["medium", "high"]),
          ph: Math.round((6.4 + rand() * 1.8) * 10) / 10,
          province,
          previousCrop,
          irrigation,
          ownership: rand() < 0.75 ? "owned" : "rented",
          crop: previousCrop,
          season,
          lat: Math.round((lat + (rand() - 0.5) * 0.18) * 10000) / 10000,
          lng: Math.round((lng + (rand() - 0.5) * 0.18) * 10000) / 10000,
        };
        const farm = await tx.farm.create({
          data: {
            userId: id,
            name: j === 0 ? `${district} ${pick(farmSuffixes)}` : `${name.split(" ").slice(-1)[0]} Family Farm`,
            district,
            acres,
            data,
          },
        });
        counts.farms++;
        farmRecords.push({ ...farm, acres, data, season });
      }

      // One crop plan per farmer, on the first farm, using the same
      // rule-based recommend() path as the original seed (no ML calls).
      const mainFarm = farmRecords[0];
      const input = {
        season: mainFarm.season,
        budget: round500(mainFarm.acres * between(60000, 140000)),
      };
      const results = await recommend(
        { ...mainFarm.data, acres: mainFarm.acres },
        input,
        defaults,
        async () => null,
      );
      await tx.plan.create({ data: { userId: id, farmId: mainFarm.id, data: { ...input, results } } });
      counts.plans++;

      // Digital Khata: 4-8 entries, amounts scaled by farm size, spread
      // over roughly the last four months.
      const entryCount = between(4, 8);
      const entries = [];
      for (let j = 0; j < entryCount; j++) {
        const income = j === entryCount - 1 || rand() < 0.25;
        const [category, perAcre] = pick(income ? incomeCategories : expenseCategories);
        entries.push({
          category,
          userId: id,
          farmId: pick(farmRecords).id,
          type: income ? "income" : "expense",
          amount: round500(perAcre * mainFarm.acres * (0.6 + rand() * 0.8)),
          date: day(-between(5, 120)),
          data: {
            payment: pick(["paid", "paid", "pending"]),
            crop: mainFarm.data.previousCrop,
            description: "Synthetic demo entry",
          },
        });
      }
      await tx.entry.createMany({ data: entries });
      counts.entries += entries.length;

      // Tasks: 2-4, due over the next two weeks.
      const taskCount = between(2, 4);
      const tasks = [];
      const usedTitles = new Set();
      for (let j = 0; j < taskCount; j++) {
        let title = pick(taskTitles);
        while (usedTitles.has(title)) title = pick(taskTitles);
        usedTitles.add(title);
        tasks.push({
          userId: id,
          farmId: pick(farmRecords).id,
          title,
          date: day(between(1, 14)),
          data: { priority: pick(["normal", "normal", "high", "low"]), kind: "field" },
        });
      }
      await tx.task.createMany({ data: tasks });
      counts.tasks += tasks.length;

      // Booking: prefer a machine in the farmer's own district; never
      // double-book the same machine on the same date offset.
      if (index % 6 !== 5) {
        const local = machinesByDistrict.get(district) || [];
        const machine = local.length ? pick(local) : pick(allMachines);
        let offset = between(-20, 10);
        while (machine.bookedOffsets.has(offset)) offset++;
        machine.bookedOffsets.add(offset);
        const units = machine.unit === "acre" ? mainFarm.acres : between(2, 8);
        await tx.booking.create({
          data: {
            userId: id,
            farmId: mainFarm.id,
            machineId: machine.id,
            start: new Date(day(offset)),
            end: new Date(day(offset)),
            units,
            amount: round500(units * machine.rate),
            status: bookingStatuses[index % bookingStatuses.length],
            data: { name: machine.name },
          },
        });
        counts.bookings++;
      }
    }

    await tx.notice.create({
      data: {
        userId: "admin",
        text: "Synthetic demo data: 18 fictional farmers and 12 machinery owners across Pakistan. Accounts, farm records, planning costs and prices are illustrative only.",
      },
    });

    // Mandi prices for every district used above (plus the original nine),
    // so crop plans can find a local quote in each region. Illustrative
    // PKR/kg derived from planning.js base prices with a fixed district
    // variation; four weekly points per crop.
    const priceDistricts = [
      ...new Set([
        "Lahore", "Faisalabad", "Multan", "Sahiwal", "Okara",
        "Gujranwala", "Sheikhupura", "Bahawalpur", "Rahim Yar Khan",
        ...farmers.map((f) => f[2]),
        ...owners.map((o) => o[2]),
      ]),
    ];
    const priceRows = priceDistricts.flatMap((market, i) =>
      crops.flatMap(([crop, , , , base]) =>
        [0, 7, 14, 21].map((n) => ({
          userId: "admin",
          market,
          crop,
          price: Math.round((base * (1 + ((i % 7) - 3) * 0.015) - n / 10) * 100) / 100,
          date: day(-n),
          source: "Demo · illustrative PKR/kg",
        })),
      ),
    );
    await tx.price.createMany({ data: priceRows });
    counts.prices = priceRows.length;
  },
  // Larger dataset than the original seed: allow more time, still bounded.
  { timeout: 120000, maxWait: 30000 },
);

console.log("Kissan360 synthetic demo seed complete:", counts);
await db.$disconnect();
