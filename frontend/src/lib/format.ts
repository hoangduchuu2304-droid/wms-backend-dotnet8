import {
  adjustmentStatusMap,
  inboundStatusMap,
  outboundStatusMap,
  transferStatusMap,
} from '../config/constants';

export function formatStatus(type: 'inbound' | 'outbound' | 'transfer' | 'adjustment', value: number) {
  const maps = {
    inbound: inboundStatusMap,
    outbound: outboundStatusMap,
    transfer: transferStatusMap,
    adjustment: adjustmentStatusMap,
  };

  return maps[type][value] ?? `Trạng thái ${value}`;
}
