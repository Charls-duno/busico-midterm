export interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
}

export interface Vessel {
    id: number;
    vessel_name: string;
    shipping_line: string;
}

export interface Container {
    id: number;
    container_number: string;
    iso_code: string;
    cargo_description: string | null;
    gross_weight_tons: string;
    arrival_timestamp: string;
    vessel?: Vessel | null;
}

export interface YardPlacement {
    id: number;
    container_id: number;
    yard_block: string;
    tier_level: number;
    yard_status: string;
    dwell_days: number;
    demurrage_fee: string;
    released_at: string | null;
    container?: (Container & { vessel?: Vessel | null }) | null;
}

export interface ActivityRow {
    id: number;
    container: string;
    iso: string;
    cargo: string | null;
    weight: number | null;
    vessel: string | null;
    line: string | null;
    block: string | null;
    tier: number | null;
    status: string | null;
    placement_id: number | null;
    dwell: number | null;
    demurrage: number | null;
    arrived: string | null;
    released: string | null;
}

export interface HistoryRow {
    id: number;
    container: string | null;
    vessel: string | null;
    block: string;
    tier: number;
    status: string;
    placed: string | null;
    released: string | null;
    dwell: number;
    fee: number;
}

export interface VesselRow {
    id: number;
    vessel: string;
    line: string;
    containers: number;
    in_yard: number;
    departed: number;
    demurrage: number;
}

export const statusLabel = (s: string) => (s === 'gated_out' ? 'Departed' : s.replace('_', ' '));

export const statusBadge = (s: string | null) =>
    s === 'in_yard'
        ? 'bg-green-100 text-green-800'
        : s === 'gated_out'
          ? 'bg-gray-200 text-gray-700'
          : 'bg-yellow-100 text-yellow-800';
