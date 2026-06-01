import { prisma } from '@/lib/prisma';

export async function GET() {
  const existing = await prisma.agent.findUnique({
    where: {
      email: 'admin@deeplevel.com',
    },
  });

  if (existing) {
    return Response.json(existing);
  }

  const agent = await prisma.agent.create({
    data: {
      email: 'admin@deeplevel.com',
      passwordHash: 'TEMP_HASH',
      name: 'DeepLevel Admin',
    },
  });

  return Response.json(agent);
}
