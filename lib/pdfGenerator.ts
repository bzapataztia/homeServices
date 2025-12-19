import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Quote } from './types';

export const generateQuotationPDF = (quote: Quote) => {
    const doc = new jsPDF();

    // Color Definitions
    const primaryColor = '#4f46e5'; // Indigo 600
    const secondaryColor = '#6b7280'; // Gray 500

    // Header
    doc.setFontSize(22);
    doc.setTextColor(primaryColor);
    doc.text('Home Services Quotation', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.text('Flooring Vertical • Commercial Estimate', 14, 26);

    // Client Info Box
    doc.setDrawColor(200);
    doc.line(14, 32, 196, 32);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Client: ${quote.clientName || 'Valued Customer'}`, 14, 42);
    doc.text(`Address: ${quote.address || 'N/A'}`, 14, 48);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 42);

    // Table
    const tableColumn = ["Description", "Quantity", "Unit", "Unit Price", "Total"];
    const tableRows = quote.lineItems.map(item => [
        item.description,
        item.quantity,
        item.unit,
        `$${item.unitPrice.toFixed(2)}`,
        `$${item.total.toFixed(2)}`
    ]);

    autoTable(doc, {
        startY: 55,
        head: [tableColumn],
        body: tableRows,
        headStyles: { fillColor: primaryColor },
        foot: [['', '', '', 'Total:', `$${quote.totalCost.toLocaleString()}`]],
        footStyles: { fillColor: [240, 240, 240], textColor: 0, fontStyle: 'bold' },
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 3 },
    });

    // Summary Section
    const finalY = (doc as any).lastAutoTable.finalY + 10;

    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.text("Material Cost:", 140, finalY);
    doc.text(`$${quote.materialCost.toLocaleString()}`, 196, finalY, { align: 'right' });

    doc.text("Labor & Prep:", 140, finalY + 6);
    doc.text(`$${quote.laborCost.toLocaleString()}`, 196, finalY + 6, { align: 'right' });

    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("Grand Total:", 140, finalY + 15);
    doc.text(`$${quote.totalCost.toLocaleString()}`, 196, finalY + 15, { align: 'right' });

    // Disclaimer / Footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("This quote is valid for 30 days. Final price subject to on-site verification.", 14, 280);

    doc.save(`Quote_${quote.clientName?.replace(/\s+/g, '_') || 'Draft'}_${Date.now()}.pdf`);
};
