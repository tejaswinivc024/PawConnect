const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const User = require("../models/User");
const Animal = require("../models/Animal");

const SEED_PETS = [
  {
    name: "Bella",
    species: "Dog",
    breed: "Beagle",
    age: 2,
    gender: "Female",
    location: "Bengaluru, Karnataka",
    healthStatus: "Vaccinated, Dewormed & Microchipped",
    description:
      "Curious and affectionate Beagle who loves morning park walks, scent games, and curling up beside her favourite humans.",
    image:
      "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Cooper",
    species: "Dog",
    breed: "Labrador Mix",
    age: 4,
    gender: "Male",
    location: "Mysuru, Karnataka",
    healthStatus: "Neutered, Vaccinated & Vet Cleared",
    description:
      "Gentle, well-mannered adult Labrador mix who walks calmly on a leash and gets along wonderfully with older children.",
    image:
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Milo",
    species: "Dog",
    breed: "Pug",
    age: 3,
    gender: "Male",
    location: "Pune, Maharashtra",
    healthStatus: "Vaccinated & Healthy",
    description:
      "Charming apartment-friendly Pug with a playful streak, gentle manners, and a fondness for sunny afternoon naps.",
    image:
      "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Daisy",
    species: "Dog",
    breed: "Pembroke Welsh Corgi",
    age: 1,
    gender: "Female",
    location: "Hyderabad, Telangana",
    healthStatus: "Puppy Shots Complete & Dewormed",
    description:
      "Bright-eyed young Corgi eager to learn tricks, enjoy structured play sessions, and bring cheerful energy to a loving home.",
    image:
      "https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Bruno",
    species: "Dog",
    breed: "French Bulldog",
    age: 5,
    gender: "Male",
    location: "Chennai, Tamil Nadu",
    healthStatus: "Neutered & Annual Checkup Complete",
    description:
      "Calm, loyal companion who thrives in quieter indoor spaces and enjoys short neighbourhood strolls.",
    image:
      "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Luna",
    species: "Cat",
    breed: "Domestic Shorthair Tabby",
    age: 2,
    gender: "Female",
    location: "Bengaluru, Karnataka",
    healthStatus: "Spayed, Vaccinated & Litter Trained",
    description:
      "Graceful tabby cat who loves sunlit window perches, feather toys, and quiet evening companionship.",
    image:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Oliver",
    species: "Cat",
    breed: "Ginger Tabby",
    age: 1,
    gender: "Male",
    location: "Mumbai, Maharashtra",
    healthStatus: "Vaccinated, Dewormed & Healthy",
    description:
      "Warm-hearted ginger kitten with a curious nature, soft purr, and plenty of playful energy for interactive wand games.",
    image:
      "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Cleo",
    species: "Cat",
    breed: "British Shorthair Mix",
    age: 4,
    gender: "Female",
    location: "Pune, Maharashtra",
    healthStatus: "Spayed, Microchipped & Vet Cleared",
    description:
      "Poised and affectionate indoor cat who settles smoothly into calm households and appreciates gentle brushing.",
    image:
      "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&crop=top&w=900&h=720&q=85",
  },
  {
    name: "Simba",
    species: "Cat",
    breed: "Bengal Mix",
    age: 3,
    gender: "Male",
    location: "Hyderabad, Telangana",
    healthStatus: "Neutered & Vaccinated",
    description:
      "Alert, intelligent cat who enjoys climbing cat trees, puzzle feeders, and bonding closely with his caregiver.",
    image:
      "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Clover",
    species: "Rabbit",
    breed: "Mini Rex",
    age: 1,
    gender: "Female",
    location: "Bengaluru, Karnataka",
    healthStatus: "Vet Checked & Litter Box Trained",
    description:
      "Velvet-soft Mini Rex rabbit who enjoys fresh leafy greens, calm indoor free-roam time, and gentle head rubs.",
    image:
      "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&crop=top&w=900&h=720&q=85",
  },
  {
    name: "Hazel",
    species: "Rabbit",
    breed: "Holland Lop",
    age: 2,
    gender: "Female",
    location: "Mysuru, Karnataka",
    healthStatus: "Spayed, Dental Checked & Healthy",
    description:
      "Sweet-natured Holland Lop rabbit with floppy ears who loves willow chew toys and peaceful indoor enclosures.",
    image:
      "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&crop=center&w=900&h=750&q=85",
  },
  {
    name: "Pippin",
    species: "Other",
    breed: "Syrian Hamster",
    age: 1,
    gender: "Male",
    location: "Chennai, Tamil Nadu",
    healthStatus: "Vet Examined & Healthy",
    description:
      "Active little Syrian hamster who enjoys deep bedding tunnels, exercise wheels, and quiet evening handling.",
    image:
      "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Rio",
    species: "Other",
    breed: "Green-Cheeked Conure",
    age: 3,
    gender: "Male",
    location: "Bengaluru, Karnataka",
    healthStatus: "Avian Vet Checked & Healthy",
    description:
      "Sociable, bright companion bird who enjoys foraging toys, soft whistles, and spending supervised time out of the cage.",
    image:
      "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&crop=top&w=900&h=720&q=85",
  },
  {
    name: "Peanut",
    species: "Other",
    breed: "American Guinea Pig",
    age: 2,
    gender: "Female",
    location: "Mumbai, Maharashtra",
    healthStatus: "Vet Checked & Vitamin C Supplemented",
    description:
      "Gentle guinea pig who greets caregivers with cheerful wheeks at veggie time and loves cozy fleece hideouts.",
    image:
      "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=900&q=80",
  },
];

async function runSeed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for pet seeding.");

  const shelter = await User.findOne({ role: "shelter" });
  if (!shelter) {
    console.log(
      "No registered shelter user found in database. Register a shelter account first before seeding pets."
    );
    await mongoose.disconnect();
    return;
  }

  let insertedCount = 0;
  for (const pet of SEED_PETS) {
    const exists = await Animal.findOne({
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
    });

    if (!exists) {
      await Animal.create({
        ...pet,
        shelter: shelter._id,
        status: "Available",
      });
      insertedCount++;
    }
  }

  const totalAnimals = await Animal.countDocuments({ status: "Available" });
  console.log(
    `Seed complete: inserted ${insertedCount} new pets under shelter "${shelter.name}". Total available pets: ${totalAnimals}.`
  );
  await mongoose.disconnect();
}

runSeed().catch(async (err) => {
  console.error("Seed error:", err);
  await mongoose.disconnect();
  process.exit(1);
});
