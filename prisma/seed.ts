import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding AnnapurnaConnect multi-supplier database...");

  await prisma.delivery.deleteMany();
  await prisma.foodListing.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("annapurna123", 10);

  // Bulk Food Suppliers (role: "MESS")
  const mess1 = await prisma.user.create({
    data: {
      email: "mess@annapurna.edu",
      passwordHash,
      name: "Ramesh Kulkarni",
      role: "MESS",
      organizationName: "Hostel-4 Annapurna Mess",
      supplierType: "Mess",
      location: "Hostel Block B Loading Bay, North Campus",
      zone: "North Campus",
      phone: "+91 98201 44120",
    },
  });

  const canteen1 = await prisma.user.create({
    data: {
      email: "canteen@annapurna.edu",
      passwordHash,
      name: "Meenakshi Iyer",
      role: "MESS",
      organizationName: "Central Academic Canteen",
      supplierType: "Canteen",
      location: "Main Quad Service Counter, Central Campus",
      zone: "Central Campus",
      phone: "+91 98201 55890",
    },
  });

  const restaurant1 = await prisma.user.create({
    data: {
      email: "restaurant@annapurna.edu",
      passwordHash,
      name: "Arjun Malhotra",
      role: "MESS",
      organizationName: "Spice Courtyard Bistro",
      supplierType: "Restaurant",
      location: "18 University Plaza, High Street",
      zone: "South Extension",
      phone: "+91 98201 66741",
    },
  });

  const cafe1 = await prisma.user.create({
    data: {
      email: "cafe@annapurna.edu",
      passwordHash,
      name: "Tara Kapoor",
      role: "MESS",
      organizationName: "Roast & Crumb Artisan Cafe",
      supplierType: "Cafe",
      location: "Innovation Park Ground Floor, East Hub",
      zone: "East City Hub",
      phone: "+91 98201 77432",
    },
  });

  const banquet1 = await prisma.user.create({
    data: {
      email: "banquet@annapurna.edu",
      passwordHash,
      name: "Devendra Joshi",
      role: "MESS",
      organizationName: "Grand Heritage Banquet Kitchen",
      supplierType: "Banquet Kitchen",
      location: "Convention Wing Rear Dock, Central Campus",
      zone: "Central Campus",
      phone: "+91 98201 88912",
    },
  });

  // Verified Partner NGOs
  const ngo1 = await prisma.user.create({
    data: {
      email: "ngo@annapurna.edu",
      passwordHash,
      name: "Ananya Deshmukh",
      role: "NGO",
      organizationName: "Asha Deep Community Kitchen",
      location: "14 Seva Marg, Near Gate 3",
      zone: "South Extension",
      phone: "+91 98112 33041",
    },
  });

  const ngo2 = await prisma.user.create({
    data: {
      email: "kitchen@annapurna.edu",
      passwordHash,
      name: "Suresh Nair",
      role: "NGO",
      organizationName: "Roti Bank Youth Shelter",
      location: "22 Station Road, East Hub",
      zone: "East City Hub",
      phone: "+91 98112 77812",
    },
  });

  // Delivery Partners
  const rider1 = await prisma.user.create({
    data: {
      email: "rider@annapurna.edu",
      passwordHash,
      name: "Vikram Singh",
      role: "DELIVERY",
      organizationName: "GreenWheel Rescue Fleet",
      location: "North Gate Dispatch Bay",
      zone: "North Campus",
      phone: "+91 99104 61209",
      vehicleInfo: "Electric Cargo Scooter · KA-04-EV-2219",
    },
  });

  const rider2 = await prisma.user.create({
    data: {
      email: "fleet@annapurna.edu",
      passwordHash,
      name: "Farhan Shaikh",
      role: "DELIVERY",
      organizationName: "Annapurna Volunteer Riders",
      location: "Central Hub Stand",
      zone: "Central Campus",
      phone: "+91 99104 88345",
      vehicleInfo: "Insulated Van · KA-04-VN-8802",
    },
  });

  const now = Date.now();
  const min = 60 * 1000;

  // 1. Urgent Mess Batch (18 mins left)
  await prisma.foodListing.create({
    data: {
      title: "Dal Tadka & Steamed Jeera Rice",
      description:
        "Freshly prepared hostel lunch packed in 3 insulated stainless steel cambros. Medium spice, tempered with cumin.",
      servings: 45,
      estimatedKg: 14.5,
      dietaryTag: "Veg",
      allergenNotes: "Contains cow ghee (dairy). Nut-free & gluten-free.",
      messName: mess1.organizationName,
      supplierType: "Mess",
      pickupLocation: mess1.location,
      zone: mess1.zone,
      distanceKm: 0.8,
      pickupQrToken: "AC-QR-MESS01",
      preparedAt: new Date(now - 102 * min),
      shelfLifeMinutes: 120,
      expiresAt: new Date(now + 18 * min),
      status: "AVAILABLE",
      messId: mess1.id,
    },
  });

  // 2. Expiring Soon Canteen Batch (42 mins left)
  await prisma.foodListing.create({
    data: {
      title: "Veg Pulao & Boondi Raita",
      description:
        "Aromatic basmati pulao with seasonal peas & carrots, packed with chilled raita containers.",
      servings: 60,
      estimatedKg: 18.0,
      dietaryTag: "Veg",
      allergenNotes: "Raita contains curd (dairy). Cashew-free.",
      messName: canteen1.organizationName,
      supplierType: "Canteen",
      pickupLocation: canteen1.location,
      zone: canteen1.zone,
      distanceKm: 1.4,
      pickupQrToken: "AC-QR-CANT02",
      preparedAt: new Date(now - 78 * min),
      shelfLifeMinutes: 120,
      expiresAt: new Date(now + 42 * min),
      status: "AVAILABLE",
      messId: canteen1.id,
    },
  });

  // 3. Restaurant Batch (1h 35m left)
  await prisma.foodListing.create({
    data: {
      title: "Kadai Paneer, Dal Makhani & Tandoori Rotis",
      description:
        "Unserved buffet surplus sealed in food-grade aluminum gastronorm trays straight from the warm kitchen line.",
      servings: 50,
      estimatedKg: 16.5,
      dietaryTag: "Veg",
      allergenNotes: "Contains dairy (paneer, cream, butter) and wheat.",
      messName: restaurant1.organizationName,
      supplierType: "Restaurant",
      pickupLocation: restaurant1.location,
      zone: restaurant1.zone,
      distanceKm: 1.9,
      pickupQrToken: "AC-QR-REST03",
      preparedAt: new Date(now - 35 * min),
      shelfLifeMinutes: 130,
      expiresAt: new Date(now + 95 * min),
      status: "AVAILABLE",
      messId: restaurant1.id,
    },
  });

  // 4. Cafe Batch - Vegan (2h 10m left)
  await prisma.foodListing.create({
    data: {
      title: "Roasted Veg Quinoa Bowls & Wholegrain Wraps",
      description:
        "Individually boxed cafe surplus — grilled zucchini, chickpeas, herbed quinoa, and whole-wheat hummus wraps.",
      servings: 32,
      estimatedKg: 9.8,
      dietaryTag: "Vegan",
      allergenNotes: "Contains sesame (tahini) and wheat. 100% dairy-free.",
      messName: cafe1.organizationName,
      supplierType: "Cafe",
      pickupLocation: cafe1.location,
      zone: cafe1.zone,
      distanceKm: 2.2,
      pickupQrToken: "AC-QR-CAFE04",
      preparedAt: new Date(now - 20 * min),
      shelfLifeMinutes: 150,
      expiresAt: new Date(now + 130 * min),
      status: "AVAILABLE",
      messId: cafe1.id,
    },
  });

  // 5. Banquet Kitchen Batch - Jain (2h 45m left)
  await prisma.foodListing.create({
    data: {
      title: "Jain Saffron Veg Biryani & Mirchi Salan",
      description:
        "Prepared without onion, garlic, or root vegetables for a corporate conference lunch; untouched sealed chafing pans.",
      servings: 90,
      estimatedKg: 27.0,
      dietaryTag: "Jain",
      allergenNotes: "No onion/garlic. Contains cashews and peanut salan.",
      messName: banquet1.organizationName,
      supplierType: "Banquet Kitchen",
      pickupLocation: banquet1.location,
      zone: banquet1.zone,
      distanceKm: 1.5,
      pickupQrToken: "AC-QR-BANQ05",
      preparedAt: new Date(now - 15 * min),
      shelfLifeMinutes: 180,
      expiresAt: new Date(now + 165 * min),
      status: "AVAILABLE",
      messId: banquet1.id,
    },
  });

  // 6. CLAIMED batch awaiting QR scan pickup verification at Restaurant
  const claimedListing = await prisma.foodListing.create({
    data: {
      title: "Rajma Masala & Steamed Basmati Rice",
      description:
        "Protein-rich red kidney bean curry with steamed rice packed in 4 sealed containers. Ready for QR pickup verification.",
      servings: 50,
      estimatedKg: 15.5,
      dietaryTag: "Vegan",
      allergenNotes: "Dairy-free, nut-free, gluten-free.",
      messName: restaurant1.organizationName,
      supplierType: "Restaurant",
      pickupLocation: restaurant1.location,
      zone: restaurant1.zone,
      distanceKm: 1.8,
      pickupQrToken: "AC-QR-CLAIM06",
      preparedAt: new Date(now - 50 * min),
      shelfLifeMinutes: 180,
      expiresAt: new Date(now + 130 * min),
      status: "CLAIMED",
      claimNotes: "Scan supplier QR code AC-QR-CLAIM06 at Bistro side entrance.",
      messId: restaurant1.id,
      claimedByNgoId: ngo1.id,
      claimedAt: new Date(now - 12 * min),
    },
  });

  await prisma.delivery.create({
    data: {
      foodListingId: claimedListing.id,
      riderId: rider1.id,
      pickupMode: "DELIVERY_PARTNER",
      status: "ASSIGNED",
      qrVerified: false,
      dropoffLocation: ngo1.location,
      dropoffOrgName: ngo1.organizationName,
      routeDistanceKm: 2.3,
      etaMinutes: 14,
      assignedAt: new Date(now - 11 * min),
      notes: "Insulated hot-box strapped to EV cargo rack.",
    },
  });

  // 7. IN_TRANSIT batch (QR Verified & Picked Up at Mess)
  const transitListing = await prisma.foodListing.create({
    data: {
      title: "Chana Masala & Whole Wheat Phulkas",
      description:
        "Surplus dinner batch sealed at 72°C inside food-grade insulated drums.",
      servings: 70,
      estimatedKg: 21.0,
      dietaryTag: "Vegan",
      allergenNotes: "Contains wheat (gluten). Dairy-free & nut-free.",
      messName: mess1.organizationName,
      supplierType: "Mess",
      pickupLocation: mess1.location,
      zone: mess1.zone,
      distanceKm: 0.8,
      pickupQrToken: "AC-QR-TRANS07",
      qrVerifiedAt: new Date(now - 8 * min),
      preparedAt: new Date(now - 65 * min),
      shelfLifeMinutes: 180,
      expiresAt: new Date(now + 115 * min),
      status: "IN_TRANSIT",
      claimNotes: "Prioritize Shelter Wing B dinner service.",
      messId: mess1.id,
      claimedByNgoId: ngo2.id,
      claimedAt: new Date(now - 24 * min),
    },
  });

  await prisma.delivery.create({
    data: {
      foodListingId: transitListing.id,
      riderId: rider1.id,
      pickupMode: "DELIVERY_PARTNER",
      status: "PICKED_UP",
      qrVerified: true,
      verificationMethod: "QR_SCAN",
      dropoffLocation: ngo2.location,
      dropoffOrgName: ngo2.organizationName,
      routeDistanceKm: 3.1,
      etaMinutes: 9,
      assignedAt: new Date(now - 23 * min),
      pickedUpAt: new Date(now - 8 * min),
      notes: "QR verified at Hostel-4 loading bay.",
    },
  });

  // 8. DELIVERED batch #1 (Canteen)
  const delivered1 = await prisma.foodListing.create({
    data: {
      title: "Sambar, Idli & Coconut Chutney",
      description:
        "Morning breakfast surplus from Central Canteen, safely packed in hot cases.",
      servings: 85,
      estimatedKg: 22.0,
      dietaryTag: "Vegan",
      allergenNotes: "Dairy-free, contains mustard & coconut.",
      messName: canteen1.organizationName,
      supplierType: "Canteen",
      pickupLocation: canteen1.location,
      zone: canteen1.zone,
      distanceKm: 1.4,
      pickupQrToken: "AC-QR-DELIV08",
      qrVerifiedAt: new Date(now - 195 * min),
      preparedAt: new Date(now - 240 * min),
      shelfLifeMinutes: 180,
      expiresAt: new Date(now - 60 * min),
      status: "DELIVERED",
      impactMealsLogged: 88,
      impactNotes:
        "Distributed hot at Gate 3 community breakfast drive to 88 daily-wage workers & families.",
      messId: canteen1.id,
      claimedByNgoId: ngo1.id,
      claimedAt: new Date(now - 210 * min),
    },
  });

  await prisma.delivery.create({
    data: {
      foodListingId: delivered1.id,
      riderId: rider1.id,
      pickupMode: "DELIVERY_PARTNER",
      status: "DELIVERED",
      qrVerified: true,
      verificationMethod: "QR_SCAN",
      dropoffLocation: ngo1.location,
      dropoffOrgName: ngo1.organizationName,
      routeDistanceKm: 2.1,
      etaMinutes: 12,
      assignedAt: new Date(now - 208 * min),
      pickedUpAt: new Date(now - 195 * min),
      deliveredAt: new Date(now - 181 * min),
      notes: "QR verified at pickup; temperature above 65°C on drop-off.",
    },
  });

  // 9. DELIVERED batch #2 (Banquet Kitchen)
  const delivered2 = await prisma.foodListing.create({
    data: {
      title: "Mixed Veg Sabzi & Paratha Meal Boxes",
      description:
        "Individually portioned biodegradable meal boxes from Grand Heritage Banquet Kitchen.",
      servings: 110,
      estimatedKg: 31.5,
      dietaryTag: "Veg",
      allergenNotes: "Contains wheat and traces of ghee.",
      messName: banquet1.organizationName,
      supplierType: "Banquet Kitchen",
      pickupLocation: banquet1.location,
      zone: banquet1.zone,
      distanceKm: 1.5,
      pickupQrToken: "AC-QR-DELIV09",
      qrVerifiedAt: new Date(now - 318 * min),
      preparedAt: new Date(now - 360 * min),
      shelfLifeMinutes: 210,
      expiresAt: new Date(now - 150 * min),
      status: "DELIVERED",
      impactMealsLogged: 110,
      impactNotes:
        "All 110 meal boxes served at East Hub night shelter within 35 minutes of pickup.",
      messId: banquet1.id,
      claimedByNgoId: ngo2.id,
      claimedAt: new Date(now - 335 * min),
    },
  });

  await prisma.delivery.create({
    data: {
      foodListingId: delivered2.id,
      riderId: rider2.id,
      pickupMode: "DELIVERY_PARTNER",
      status: "DELIVERED",
      qrVerified: true,
      verificationMethod: "QR_SCAN",
      dropoffLocation: ngo2.location,
      dropoffOrgName: ngo2.organizationName,
      routeDistanceKm: 3.4,
      etaMinutes: 16,
      assignedAt: new Date(now - 333 * min),
      pickedUpAt: new Date(now - 318 * min),
      deliveredAt: new Date(now - 301 * min),
      notes: "Delivered smoothly via insulated van.",
    },
  });

  console.log(
    "Seeded 9 users (5 bulk suppliers, 2 NGOs, 2 riders), 9 multi-supplier listings, and 4 deliveries."
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
