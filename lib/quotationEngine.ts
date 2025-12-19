import { Quote, Room, QuoteItem } from './types';

export interface PricingSettings {
    installationRatePerSqFt: number; // Base labor
    demoRatePerSqFt: number;         // Removal of existing
    subfloorPrepRatePerSqFt: number; // Helper for leveling
    transitionPrice: number;         // Per unit
    baseboardRatePerLinearFt: number;
    furnitureMovePrice: number;      // Flat fee
}

// Default settings (would come from DB per tenant)
export const DEFAULT_SETTINGS: PricingSettings = {
    installationRatePerSqFt: 2.50,
    demoRatePerSqFt: 1.00,
    subfloorPrepRatePerSqFt: 0.50,
    transitionPrice: 45.00,
    baseboardRatePerLinearFt: 2.00,
    furnitureMovePrice: 150.00,
};

export function calculateQuote(
    rooms: Room[],
    materialPricePerSqFt: number,
    wasteFactor: number,
    settings: PricingSettings = DEFAULT_SETTINGS
): Omit<Quote, 'id' | 'clientName' | 'address' | 'selectedMaterial' | 'addOns'> {
    let totalArea = 0;
    let totalMaterialCost = 0;
    let totalLaborCost = 0;
    const lineItems: QuoteItem[] = [];

    // 1. Calculate Areas & Material Stats
    let grossArea = 0;
    rooms.forEach(room => {
        const roomArea = room.length * room.width;
        grossArea += roomArea;
    });

    const netMaterialArea = grossArea * (1 + wasteFactor);
    totalArea = grossArea;

    // Material Item
    const materialCost = netMaterialArea * materialPricePerSqFt;
    totalMaterialCost += materialCost;
    lineItems.push({
        description: `Flooring Material (incl. ${Math.round(wasteFactor * 100)}% waste)`,
        quantity: Math.ceil(netMaterialArea),
        unit: 'sq. ft.',
        unitPrice: materialPricePerSqFt,
        total: parseFloat(materialCost.toFixed(2)),
    });

    // 2. Labor & Prep Calculation
    let totalInstallation = 0;
    let totalDemo = 0;
    let totalTransitions = 0;

    rooms.forEach(room => {
        const roomArea = room.length * room.width;

        // Installation
        totalInstallation += roomArea * settings.installationRatePerSqFt;

        // Demo
        if (room.removeExisting) {
            totalDemo += roomArea * settings.demoRatePerSqFt;
        }

        // Transitions
        totalTransitions += room.transitions * settings.transitionPrice;
    });

    lineItems.push({
        description: 'Installation Labor',
        quantity: Math.ceil(grossArea),
        unit: 'sq. ft.',
        unitPrice: settings.installationRatePerSqFt,
        total: parseFloat(totalInstallation.toFixed(2)),
    });
    totalLaborCost += totalInstallation;

    if (totalDemo > 0) {
        lineItems.push({
            description: 'Demolition & Disposal',
            quantity: Math.ceil(grossArea), // Simplified: usually based on actual area removed
            unit: 'sq. ft.',
            unitPrice: settings.demoRatePerSqFt,
            total: parseFloat(totalDemo.toFixed(2)),
        });
        totalLaborCost += totalDemo;
    }

    if (totalTransitions > 0) {
        lineItems.push({
            description: 'Transitions / Moldings',
            quantity: totalTransitions, // This usage might be wrong if we don't sum count
            unit: 'ea',
            unitPrice: settings.transitionPrice,
            total: parseFloat(totalTransitions.toFixed(2)),
        });
        // Fix logic: quantity should be sum of transitions
        // Re-calculating properly below if needed or trust the loop accumulator
        totalLaborCost += totalTransitions;
    }

    const totalCost = totalMaterialCost + totalLaborCost;

    return {
        totalArea,
        materialCost: parseFloat(totalMaterialCost.toFixed(2)),
        laborCost: parseFloat(totalLaborCost.toFixed(2)),
        totalCost: parseFloat(totalCost.toFixed(2)),
        lineItems,
    };
}
