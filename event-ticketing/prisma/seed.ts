import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

async function main() {
  // 1. Seed Organizer & Customer users
  const organizer = await prisma.user.upsert({
    where: { email: "organizer@bookzy.demo" },
    update: {},
    create: {
      email: "organizer@bookzy.demo",
      name: "Demo Organizer",
      role: "ORGANIZER",
    },
  });

  await prisma.user.upsert({
    where: { email: "customer@bookzy.demo" },
    update: {},
    create: {
      email: "customer@bookzy.demo",
      name: "Demo Customer",
      role: "CUSTOMER",
    },
  });

  // 2. Seed Organization
  const org = await prisma.organization.upsert({
    where: { slug: "bookzy-live" },
    update: {},
    create: {
      name: "Bookzy Live Events",
      slug: "bookzy-live",
      ownerId: organizer.id,
    },
  });

  // 3. Seed Venue, Sections, and Seats (idempotent check by venue name + org)
  let venue = await prisma.venue.findFirst({
    where: { organizationId: org.id, name: "Grand Arena" },
    include: { sections: { include: { seats: true } } },
  });

  if (!venue) {
    venue = await prisma.venue.create({
      data: {
        organizationId: org.id,
        name: "Grand Arena",
        address: "100 Congress Ave",
        city: "Austin",
        sections: {
          create: [
            {
              name: "VIP",
              sortOrder: 1,
              seats: {
                create: ["A", "B"].flatMap((rowLabel) =>
                  [1, 2, 3, 4, 5].map((num) => ({
                    rowLabel,
                    seatNumber: String(num),
                  }))
                ),
              },
            },
            {
              name: "General",
              sortOrder: 2,
              seats: {
                create: ["C", "D"].flatMap((rowLabel) =>
                  [1, 2, 3, 4, 5, 6, 7, 8].map((num) => ({
                    rowLabel,
                    seatNumber: String(num),
                  }))
                ),
              },
            },
          ],
        },
      },
      include: { sections: { include: { seats: true } } },
    });
  }

  const allSeats = venue.sections.flatMap((section) =>
    section.seats.map((seat) => ({
      seatId: seat.id,
      priceCents: section.name === "VIP" ? 12000 : 4500,
    }))
  );

  // 4. Seed two published events with EventSeat rows
  const eventsData = [
    {
      slug: "indie-rock-night-2027",
      title: "Indie Rock Night",
      description:
        "An intimate evening of live indie rock performances at Grand Arena.",
      startsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      slug: "tech-builders-summit-2027",
      title: "Tech Builders Summit",
      description:
        "Full-day engineering talks, live demos, and networking with founders.",
      startsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const data of eventsData) {
    const existing = await prisma.event.findUnique({
      where: { slug: data.slug },
    });

    if (!existing) {
      await prisma.event.create({
        data: {
          organizationId: org.id,
          venueId: venue.id,
          title: data.title,
          slug: data.slug,
          description: data.description,
          startsAt: data.startsAt,
          status: "PUBLISHED",
          eventSeats: {
            create: allSeats.map((s) => ({
              seatId: s.seatId,
              priceCents: s.priceCents,
              status: "AVAILABLE",
            })),
          },
        },
      });
    }
  }

  console.log("Seed completed: 2 users, 1 org, 1 venue (26 seats), 2 events.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
