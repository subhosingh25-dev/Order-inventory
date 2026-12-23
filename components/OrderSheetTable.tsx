'use client';

import type { OrderRecord, OrderVariant } from '@/lib/types';

interface OrderSheetTableProps {
  order: OrderRecord;
}

export function OrderSheetTable({ order }: OrderSheetTableProps) {
  const variants: OrderVariant[] =
    order.variants && order.variants.length > 0
      ? order.variants
      : [
          {
            color: order.color || 'Silver',
            size: order.sizes || 'Standard',
            ordered: order.totalPcs,
            delivered: order.deliveredPcs,
            weightPp: order.weightPerPc,
          },
        ];

  const weightPerPiece =
    order.totalPcs > 0
      ? order.totalWeight / order.totalPcs
      : order.weightPerPc || 0;

  // Group variants by uppercase color preserving order
  const colorGroups: { color: string; items: OrderVariant[] }[] = [];
  const groupMap = new Map<string, { color: string; items: OrderVariant[] }>();
  for (const v of variants) {
    const key = (v.color || 'Silver').toUpperCase();
    let grp = groupMap.get(key);
    if (!grp) {
      grp = { color: key, items: [] };
      groupMap.set(key, grp);
      colorGroups.push(grp);
    }
    grp.items.push(v);
  }

  const totalDataRows = variants.length + 1; // +1 for trailing blank row
  const grandTotal = colorGroups.reduce(
    (sum, g) =>
      sum +
      g.items.reduce(
        (s, it) =>
          s +
          (Number(it.ordered) || 0) *
            (it.weightPp !== undefined ? Number(it.weightPp) : weightPerPiece),
        0
      ),
    0
  );

  let renderedImageCell = false;
  let renderedGrandTotalCell = false;

  return (
    <div className="bg-white border border-black/25 p-5 shadow-sm print:shadow-none print:border-0 print:break-after-page last:print:break-after-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[12px] font-medium text-on-surface-variant tabular-nums">
        <span>
          <strong className="text-on-surface">{order.sku}</strong> ·{' '}
          {order.product}
        </span>
        <span>
          Manufacturer:{' '}
          <strong className="text-on-surface">{order.manufacturer}</strong> · A4
          Landscape
        </span>
      </div>

      <table className="w-full border-collapse text-center text-[13px] text-black tabular-nums border border-black">
        <thead>
          <tr className="bg-[#FFFF00] text-black font-bold">
            <th className="border border-black py-1.5 px-2.5 w-[130px]">
              IMAGE
            </th>
            <th className="border border-black py-1.5 px-2.5">COLOR</th>
            <th className="border border-black py-1.5 px-2.5">SIZE</th>
            <th className="border border-black py-1.5 px-2.5">PIECE</th>
            <th className="border border-black py-1.5 px-2.5">APX WEIGHT PP</th>
            <th className="border border-black py-1.5 px-2.5">
              APX TOTAL WEIGHT
            </th>
            <th className="border border-black py-1.5 px-2.5">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {colorGroups.flatMap((group) => {
            const groupRows = group.items.length;
            const groupWpp =
              group.items[0]?.weightPp !== undefined
                ? Number(group.items[0].weightPp)
                : weightPerPiece;
            const groupWeight = group.items.reduce(
              (s, it) =>
                s +
                (Number(it.ordered) || 0) *
                  (it.weightPp !== undefined
                    ? Number(it.weightPp)
                    : weightPerPiece),
              0
            );

            return group.items.map((item, itemIdx) => {
              const showImg = !renderedImageCell;
              if (showImg) renderedImageCell = true;
              const showGrand = !renderedGrandTotalCell;
              if (showGrand) renderedGrandTotalCell = true;

              return (
                <tr key={`${group.color}-${item.size}-${itemIdx}`}>
                  {showImg ? (
                    <td
                      rowSpan={totalDataRows}
                      className="border border-black p-1 align-middle"
                    >
                      {order.imageUrl ? (
                        <img
                          src={order.imageUrl}
                          alt={order.product}
                          referrerPolicy="no-referrer"
                          className="w-[112px] h-[112px] object-cover block mx-auto"
                        />
                      ) : (
                        <div className="w-[112px] h-[112px] flex items-center justify-center mx-auto bg-thumb-placeholder text-on-surface-variant text-[11px]">
                          NO IMAGE
                        </div>
                      )}
                    </td>
                  ) : null}

                  {itemIdx === 0 ? (
                    <td
                      rowSpan={groupRows}
                      className="border border-black py-1.5 px-2.5 align-middle"
                    >
                      {group.color}
                    </td>
                  ) : null}

                  <td className="border border-black py-1 px-2.5">
                    {item.size}
                  </td>
                  <td className="border border-black py-1 px-2.5">
                    {item.ordered}
                  </td>

                  {itemIdx === 0 ? (
                    <>
                      <td
                        rowSpan={groupRows}
                        className="border border-black py-1.5 px-2.5 align-middle"
                      >
                        {groupWpp.toFixed(1)}
                      </td>
                      <td
                        rowSpan={groupRows}
                        className="border border-black py-1.5 px-2.5 align-middle"
                      >
                        {groupWeight.toFixed(1)}
                      </td>
                    </>
                  ) : null}

                  {showGrand ? (
                    <td
                      rowSpan={totalDataRows}
                      className="border border-black py-1.5 px-2.5 align-middle font-semibold"
                    >
                      {grandTotal.toFixed(1)}
                    </td>
                  ) : null}
                </tr>
              );
            });
          })}

          <tr className="h-[26px]">
            <td className="border border-black" />
            <td className="border border-black" />
            <td className="border border-black" />
            <td className="border border-black" />
            <td className="border border-black" />
          </tr>
        </tbody>
      </table>
    </div>
  );
}
