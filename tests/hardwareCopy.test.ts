import { describe, expect, it } from 'vitest';
import { formatNodeSpecsForCopy } from '../client/src/utils/hardwareCopy';
import type { HardwareNode, NodeComponent } from '../client/src/types';

function makeComponent(overrides: Partial<NodeComponent> = {}): NodeComponent {
  return {
    id: 'comp-1',
    node_id: 'node-1',
    category: 'CPU',
    model_spec: 'Intel Core i5-8500',
    summary: '6 cores / 6 threads',
    quantity: 1,
    custom_fields: [],
    sort_order: 0,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function makeNode(overrides: Partial<HardwareNode> = {}): HardwareNode {
  return {
    id: 'node-1',
    name: 'HP EliteDesk 800 G4 SFF',
    node_role: 'Proxmox Host',
    node_type: 'Server',
    status: 'Active',
    ip_address: '10.0.10.20',
    location: 'Desk Rack',
    os: 'Proxmox VE 8.3',
    notes: '',
    custom_fields: [],
    sort_order: 0,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    components: [],
    ...overrides,
  };
}

describe('formatNodeSpecsForCopy', () => {
  it('formats a standard node with multiple components and quantities', () => {
    const node = makeNode({
      components: [
        makeComponent({
          id: 'c1',
          category: 'CPU',
          model_spec: 'Intel Core i5-8500',
          summary: '6 cores / 6 threads',
          quantity: 1,
        }),
        makeComponent({
          id: 'c2',
          category: 'RAM',
          model_spec: '16GB Crucial DDR4-2666 UDIMM',
          summary: '32GB',
          quantity: 2,
        }),
      ],
    });

    expect(formatNodeSpecsForCopy(node)).toBe(
      [
        'HP EliteDesk 800 G4 SFF',
        '- CPU: Intel Core i5-8500 (6 cores / 6 threads)',
        '- RAM (×2): 16GB Crucial DDR4-2666 UDIMM (32GB)',
      ].join('\n')
    );
  });

  it('handles spec-only, summary-only, neither, and duplicate spec/summary', () => {
    const node = makeNode({
      name: '  TrueNAS Vault  ',
      components: [
        makeComponent({
          id: 'c1',
          category: 'MOBO',
          model_spec: 'ASRock B550M Pro4',
          summary: '',
        }),
        makeComponent({
          id: 'c2',
          category: 'Storage',
          model_spec: '',
          summary: '4TB NVMe',
        }),
        makeComponent({
          id: 'c3',
          category: 'Case',
          model_spec: '   ',
          summary: '   ',
        }),
        makeComponent({
          id: 'c4',
          category: 'NIC',
          model_spec: 'Intel X550-T2',
          summary: 'intel x550-t2',
        }),
      ],
    });

    expect(formatNodeSpecsForCopy(node)).toBe(
      [
        'TrueNAS Vault',
        '- MOBO: ASRock B550M Pro4',
        '- Storage: 4TB NVMe',
        '- Case',
        '- NIC: Intel X550-T2',
      ].join('\n')
    );
  });

  it('appends valid custom fields and ignores blank keys or values', () => {
    const node = makeNode({
      components: [
        makeComponent({
          id: 'c1',
          category: 'CPU',
          model_spec: 'Ryzen 5 PRO 4650G',
          summary: '6C/12T',
          custom_fields: [
            { key: 'TDP', value: '65W' },
            { key: '  ', value: 'ignored' },
            { key: 'Socket', value: '' },
            { key: ' Cooler ', value: ' Noctua L9a ' },
          ],
        }),
        makeComponent({
          id: 'c2',
          category: 'PSU',
          model_spec: '',
          summary: '',
          custom_fields: [{ key: 'Wattage', value: '450W' }],
        }),
      ],
    });

    expect(formatNodeSpecsForCopy(node)).toBe(
      [
        'HP EliteDesk 800 G4 SFF',
        '- CPU: Ryzen 5 PRO 4650G (6C/12T) [TDP: 65W, Cooler: Noctua L9a]',
        '- PSU [Wattage: 450W]',
      ].join('\n')
    );
  });

  it('returns "No components" for a node with zero components', () => {
    const node = makeNode({ name: 'Spare Box', components: [] });
    expect(formatNodeSpecsForCopy(node)).toBe('Spare Box\nNo components');
  });
});
