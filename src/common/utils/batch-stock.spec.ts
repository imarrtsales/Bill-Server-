import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '@prisma/client';
import { adjustBatchStock } from './billing-transaction.util.js';

function fixture() {
  const stock = new Map([['batch-a', 10], ['batch-b', 4]]);
  const owner = new Map([['batch-a', 'item'], ['batch-b', 'item']]);
  const tx = {
    $queryRaw: vi.fn(async () => [...stock.keys()].map((id) => ({ id, itemId: owner.get(id) }))),
    itemBatch: {
      updateMany: vi.fn(async ({ where, data }: { where: { id: string; stockQty?: { gte: Prisma.Decimal } }; data: { stockQty: { increment?: Prisma.Decimal; decrement?: Prisma.Decimal } } }) => {
        const current = stock.get(where.id) ?? 0;
        if (where.stockQty && current < Number(where.stockQty.gte)) return { count: 0 };
        stock.set(where.id, current + Number(data.stockQty.increment ?? 0) - Number(data.stockQty.decrement ?? 0));
        return { count: 1 };
      }),
    },
  };
  return { tx: tx as unknown as Prisma.TransactionClient, stock: (id: string) => stock.get(id) };
}

describe('batch stock', () => {
  it('reduces the picked batch on sale and restores it on reversal, adding up repeated lines', async () => {
    const f = fixture();
    await adjustBatchStock(f.tx, [{ itemId: 'item', batchId: 'batch-a', quantity: 3 }, { itemId: 'item', batchId: 'batch-a', quantity: 2 }, { itemId: 'item', quantity: 9 }], 'decrement', false);
    expect(f.stock('batch-a')).toBe(5);
    expect(f.stock('batch-b')).toBe(4);
    await adjustBatchStock(f.tx, [{ itemId: 'item', batchId: 'batch-a', quantity: 5 }], 'increment');
    expect(f.stock('batch-a')).toBe(10);
  });

  it('refuses more than the batch holds when negative stock is off', async () => {
    const f = fixture();
    await expect(adjustBatchStock(f.tx, [{ itemId: 'item', batchId: 'batch-b', quantity: 5 }], 'decrement', false)).rejects.toThrow('Insufficient stock in the selected batch');
    expect(f.stock('batch-b')).toBe(4);
  });

  it('refuses a batch of another item', async () => {
    const f = fixture();
    await expect(adjustBatchStock(f.tx, [{ itemId: 'other-item', batchId: 'batch-a', quantity: 1 }], 'decrement')).rejects.toThrow('does not belong');
    await expect(adjustBatchStock(f.tx, [{ batchId: 'batch-a', quantity: 1 }], 'decrement')).rejects.toThrow('does not belong');
    expect(f.stock('batch-a')).toBe(10);
  });
});
