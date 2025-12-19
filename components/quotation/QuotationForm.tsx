'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, Home, ArrowRight, User, MapPin } from 'lucide-react';
import { Room, MaterialSelection, Quote } from '@/lib/types';
import { calculateQuote, DEFAULT_SETTINGS } from '@/lib/quotationEngine';
import { cn } from '@/lib/utils';
import { generateQuotationPDF } from '@/lib/pdfGenerator';

const MOCK_MATERIALS: MaterialSelection[] = [
    { id: 'm1', name: 'Oak Hardwood 3"', pricePerSqFt: 5.99, wasteFactor: 0.10 },
    { id: 'm2', name: 'Luxury Vinyl Plank (Grey)', pricePerSqFt: 3.49, wasteFactor: 0.08 },
    { id: 'm3', name: 'Porcelain Tile 12x24', pricePerSqFt: 2.89, wasteFactor: 0.15 },
];

export function QuotationForm() {
    const [clientName, setClientName] = useState('');
    const [address, setAddress] = useState('');

    const [rooms, setRooms] = useState<Room[]>([
        { id: '1', name: 'Living Room', length: 15, width: 20, subfloor: 'concrete', removeExisting: false, transitions: 1 }
    ]);
    const [selectedMaterialId, setSelectedMaterialId] = useState<string>(MOCK_MATERIALS[0].id);
    const [quote, setQuote] = useState<Quote | null>(null);

    const selectedMaterial = MOCK_MATERIALS.find(m => m.id === selectedMaterialId)!;

    useEffect(() => {
        const calculation = calculateQuote(
            rooms,
            selectedMaterial.pricePerSqFt,
            selectedMaterial.wasteFactor,
            DEFAULT_SETTINGS
        );

        // Merge calculation with client info to form full Quote object
        setQuote({
            ...calculation,
            id: 'temp-id',
            clientName: clientName,
            address: address,
            rooms: rooms,
            selectedMaterial: selectedMaterial,
            addOns: []
        });
    }, [rooms, selectedMaterial, clientName, address]);

    const addRoom = () => {
        const newRoom: Room = {
            id: Math.random().toString(36).substr(2, 9),
            name: 'New Room',
            length: 10,
            width: 10,
            subfloor: 'concrete',
            removeExisting: false,
            transitions: 1
        };
        setRooms([...rooms, newRoom]);
    };

    const updateRoom = (id: string, field: keyof Room, value: any) => {
        setRooms(rooms.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const removeRoom = (id: string) => {
        setRooms(rooms.filter(r => r.id !== id));
    };

    const handleDownloadPdf = () => {
        if (quote) {
            generateQuotationPDF(quote);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Inputs */}
            <div className="lg:col-span-2 space-y-8">

                {/* Client Info Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <User className="w-5 h-5 text-indigo-600" />
                        Client Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Client Name</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="e.g. John Doe"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="w-full pl-10 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Job Address</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="e.g. 123 Main St"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="w-full pl-10 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Material Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Home className="w-5 h-5 text-indigo-600" />
                        Select Material
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {MOCK_MATERIALS.map(mat => (
                            <button
                                key={mat.id}
                                onClick={() => setSelectedMaterialId(mat.id)}
                                className={cn(
                                    "p-4 rounded-xl border-2 text-left transition-all",
                                    selectedMaterialId === mat.id
                                        ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200"
                                        : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                                )}
                            >
                                <div className="font-semibold text-gray-900">{mat.name}</div>
                                <div className="text-sm text-gray-500">${mat.pricePerSqFt}/sq.ft</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Rooms Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <Calculator className="w-5 h-5 text-indigo-600" />
                            Room Measurements
                        </h2>
                        <button
                            onClick={addRoom}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 transition-colors"
                        >
                            <Plus className="w-4 h-4" /> Add This Room
                        </button>
                    </div>

                    <div className="space-y-4">
                        {rooms.map((room, index) => (
                            <div key={room.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200 relative group">
                                <button
                                    onClick={() => removeRoom(room.id)}
                                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Room Name</label>
                                        <input
                                            type="text"
                                            value={room.name}
                                            onChange={(e) => updateRoom(room.id, 'name', e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Length (ft)</label>
                                        <input
                                            type="number"
                                            value={room.length}
                                            onChange={(e) => updateRoom(room.id, 'length', parseFloat(e.target.value) || 0)}
                                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Width (ft)</label>
                                        <input
                                            type="number"
                                            value={room.width}
                                            onChange={(e) => updateRoom(room.id, 'width', parseFloat(e.target.value) || 0)}
                                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 items-center">
                                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={room.removeExisting}
                                            onChange={(e) => updateRoom(room.id, 'removeExisting', e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        Remove Old Floor
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <span className="text-gray-500">Subfloor:</span>
                                        <select
                                            value={room.subfloor}
                                            onChange={(e) => updateRoom(room.id, 'subfloor', e.target.value)}
                                            className="px-2 py-1 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="concrete">Concrete</option>
                                            <option value="wood">Wood/Plywood</option>
                                        </select>
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <span className="text-gray-500">Transitions:</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={room.transitions}
                                            onChange={(e) => updateRoom(room.id, 'transitions', parseFloat(e.target.value) || 0)}
                                            className="w-16 px-2 py-1 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Summary */}
            <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-indigo-100 sticky top-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 border-b pb-4">Quotation Summary</h3>

                    <div className="space-y-4 mb-6">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Total Area</span>
                            <span className="font-medium text-gray-900">{quote?.totalArea.toLocaleString()} sq.ft.</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Material Cost</span>
                            <span className="font-medium text-gray-900">${quote?.materialCost.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Labor & Prep</span>
                            <span className="font-medium text-gray-900">${quote?.laborCost.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="border-t border-dashed border-gray-200 py-4 mb-4">
                        <div className="flex justify-between items-end">
                            <span className="text-gray-600 font-medium">Total Estimate</span>
                            <span className="text-3xl font-bold text-indigo-600">${quote?.totalCost.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cost Breakdown</h4>
                        {quote?.lineItems.map((item, i) => (
                            <div key={i} className="flex justify-between text-xs text-gray-500">
                                <span>{item.description} ({item.quantity} {item.unit})</span>
                                <span>${item.total.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleDownloadPdf}
                        className="w-full mt-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 flex justify-center items-center gap-2 transition-colors"
                    >
                        Generate PDF <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
