import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, AdCreativeType } from '../app/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const ads = [
    {
      title: 'Try CodeFlow Pro',
      advertiserName: 'CodeFlow',
      creativeType: AdCreativeType.VIDEO,
      creativeUrl: 'https://example.com/ads/codeflow.mp4',
      targetUrl: 'https://codeflow.example.com',
      durationSeconds: 15,
      creditReward: 10,
      maxImpressionsPerUser: 3,
      priority: 5,
      category: 'devtools',
    },
    {
      title: 'DBHost Cloud Databases',
      advertiserName: 'DBHost',
      creativeType: AdCreativeType.IMAGE,
      creativeUrl: 'https://example.com/ads/dbhost.png',
      targetUrl: 'https://dbhost.example.com',
      durationSeconds: 10,
      creditReward: 5,
      maxImpressionsPerUser: 5,
      priority: 3,
      category: 'infra',
    },
    {
      title: 'Interactive: API Testing Suite',
      advertiserName: 'ReqLab',
      creativeType: AdCreativeType.HTML5,
      creativeUrl: 'https://example.com/ads/reqlab/index.html',
      targetUrl: 'https://reqlab.example.com',
      durationSeconds: 20,
      creditReward: 15,
      maxImpressionsPerUser: 2,
      priority: 8,
      category: 'devtools',
    },
  ];

  for (const ad of ads) {
    await prisma.ad.create({ data: ad });
  }

  console.log(`Seeded ${ads.length} ads.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });