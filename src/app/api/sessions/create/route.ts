import { prisma } from '@/lib/prisma';

function generateCode() {
  return `DL-${Math.floor(
    10000 + Math.random() * 90000
  )}`;
}

export async function POST() {
  const agent = await prisma.agent.findFirst();

  if (!agent) {
    return Response.json(
      { error: 'Agent not found' },
      { status: 404 }
    );
  }

  const session = await prisma.session.create({
    data: {
      code: generateCode(),
      status: 'waiting',
      agentId: agent.id,
    },
  });

  return Response.json(session);
}
