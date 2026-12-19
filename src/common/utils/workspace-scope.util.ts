import { PrismaService } from '../../prisma/prisma.service.js';

/** Legacy owner-wide scope; branch-scoped masters should use a branch-aware resolver. */
export async function getWorkspaceBusinessIds(prisma: PrismaService, businessId: string) {
  const activeBusiness = await prisma.business.findUnique({
    where: { id: businessId },
    select: { createdById: true },
  });
  if (!activeBusiness) return [businessId];

  const businesses = await prisma.business.findMany({
    where: { createdById: activeBusiness.createdById, isActive: true },
    select: { id: true },
  });
  return businesses.map(({ id }) => id);
}

/**
 * Every company is a primary company, GST or non-GST. An owner's companies share their master data (parties, items,
 * suppliers, party groups), while invoices, documents and payments stay with the company that made them.
 */
export async function getBranchBusinessIds(prisma: PrismaService, businessId: string, branchId: string) {
  const business = await prisma.business.findFirst({
    where: { id: businessId, branches: { some: { id: branchId, isActive: true } } },
    select: { createdById: true },
  });
  if (!business) return [];
  if (!business.createdById) return [businessId];
  const matches = await prisma.business.findMany({
    where: { createdById: business.createdById, isActive: true },
    select: { id: true },
  });
  return matches.map(({ id }) => id);
}

export async function getLogicalBranchIds(prisma: PrismaService, businessId: string, branchId: string) {
  const businessIds = await getBranchBusinessIds(prisma, businessId, branchId);
  if (!businessIds.length) return [];
  const matches = await prisma.branch.findMany({
    where: { businessId: { in: businessIds }, isActive: true },
    select: { id: true },
  });
  return matches.map(({ id }) => id);
}
