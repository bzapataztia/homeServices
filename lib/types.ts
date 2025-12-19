export type FloorType = 'hardwood' | 'engineered' | 'laminate' | 'vinyl' | 'tile' | 'carpet';

export type InstallationMethod = 'float' | 'glue' | 'nail' | 'tile';

export interface Room {
    id: string;
    name: string;
    length: number; // in feet
    width: number; // in feet
    subfloor: 'concrete' | 'wood';
    existingMaterial?: FloorType;
    removeExisting: boolean;
    notes?: string;
    transitions: number; // Count of transitions needed
}

export interface MaterialSelection {
    id: string;
    name: string;
    pricePerSqFt: number;
    wasteFactor: number; // percentage, e.g., 0.10
}

export interface AddOn {
    id: string;
    name: string;
    type: 'fixed' | 'per_sqft' | 'per_linear_ft';
    price: number;
}

export interface QuoteItem {
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
}

export interface Quote {
    id: string;
    clientName: string;
    address: string;
    rooms: Room[];
    selectedMaterial: MaterialSelection;
    addOns: string[]; // IDs of selected add-ons
    // Calculated fields
    totalArea: number; // sq ft
    materialCost: number;
    laborCost: number;
    totalCost: number;
    lineItems: QuoteItem[];
}
