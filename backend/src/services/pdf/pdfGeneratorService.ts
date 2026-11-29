import PDFDocument from 'pdfkit';
import fs from 'fs';
import { IGovDocument } from '../../models/Document';
import { IInvoice } from '../../models/Invoice';
import { generateQRCodeBuffer } from './qrService';
import { env } from '../../config/environment';

const getUnicodeFontPath = (): string | null => {
  const candidates = [
    'C:\\Windows\\Fonts\\ARIALUNI.ttf',
    'C:\\Windows\\Fonts\\arial.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {}
  }
  return null;
};

export const generateDocumentPDF = async (doc: IGovDocument, deptName: string): Promise<Buffer> => {
  return new Promise(async (resolve, reject) => {
    try {
      const pdf = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: doc.title,
          Author: deptName,
          Subject: doc.subject,
          Keywords: `${doc.referenceNo}, ${doc.category}`
        }
      });

      const unicodeFont = getUnicodeFontPath();
      if (unicodeFont) {
        try {
          pdf.registerFont('IndicFont', unicodeFont);
        } catch {
          // Fallback to standard
        }
      }

      const fontRegular = unicodeFont ? 'IndicFont' : 'Helvetica';
      const fontBold = unicodeFont ? 'IndicFont' : 'Helvetica-Bold';

      const buffers: Buffer[] = [];
      pdf.on('data', chunk => buffers.push(chunk));
      pdf.on('end', () => resolve(Buffer.concat(buffers)));
      pdf.on('error', err => reject(err));

      // Public verification URL
      const verifyUrl = `${env.CLIENT_URL}/track/${doc.referenceNo}`;
      const qrBuffer = await generateQRCodeBuffer(verifyUrl);

      // Top Bar: Seal & QR Code
      pdf
        .rect(50, 40, 495, 3)
        .fill('#1e3a8a'); // Navy Blue top border

      // QR Code on right
      pdf.image(qrBuffer, 445, 50, { width: 80 });

      // Header Text
      pdf
        .font(fontBold)
        .fontSize(14)
        .fillColor('#0f172a')
        .text('GOVERNMENT OF INDIA / STATE ADMINISTRATION', 50, 52, { width: 380, align: 'left' });

      pdf
        .font(fontBold)
        .fontSize(12)
        .fillColor('#1e40af')
        .text(deptName.toUpperCase(), 50, 70, { width: 380, align: 'left' });

      pdf
        .font(fontRegular)
        .fontSize(9)
        .fillColor('#64748b')
        .text(`Official Gazette Publication & Order Portal | Digital Verification Verified`, 50, 86, { width: 380, align: 'left' });

      pdf.moveDown(1.5);
      const currentY = 120;
      pdf.rect(50, currentY, 495, 1).fill('#cbd5e1');

      // Reference No & Date
      pdf.y = currentY + 12;
      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#0f172a')
        .text(`Ref. No: `, 50, pdf.y, { continued: true })
        .font(fontRegular)
        .text(doc.referenceNo);

      const rightY = pdf.y - 12;
      pdf
        .font(fontBold)
        .fontSize(10)
        .text(`Issue Date: `, 380, rightY, { continued: true })
        .font(fontRegular)
        .text(new Date(doc.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }));

      pdf.moveDown(0.8);

      // Category & Priority
      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#0f172a')
        .text(`Category: `, 50, pdf.y, { continued: true })
        .font(fontRegular)
        .text(`${doc.category.replace(/_/g, ' ')}  |  Priority: ${doc.priority}`);

      pdf.moveDown(1.2);

      // Subject
      pdf
        .font(fontBold)
        .fontSize(11)
        .fillColor('#1e3a8a')
        .text('SUBJECT: ', 50, pdf.y, { continued: true })
        .font(fontBold)
        .fillColor('#0f172a')
        .text(doc.subject);

      pdf.moveDown(1.2);

      // Body Content
      pdf
        .font(fontRegular)
        .fontSize(10)
        .fillColor('#1e293b')
        .lineGap(4);

      const cleanBody = (doc.body || '').replace(/<[^>]*>/g, '');
      pdf.text(cleanBody, {
        align: 'justify',
        width: 495
      });

      pdf.moveDown(2);

      // Signoff Block
      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#0f172a')
        .text('By Order and in the name of the Competent Authority,', { align: 'right' });

      pdf
        .font(fontRegular)
        .fontSize(9)
        .fillColor('#475569')
        .text('Digitally Authenticated Official Document', { align: 'right' })
        .text(`${deptName}`, { align: 'right' });

      // Footer
      const bottomY = 780;
      pdf.rect(50, bottomY - 10, 495, 0.5).fill('#e2e8f0');

      pdf
        .font(fontRegular)
        .fontSize(8)
        .fillColor('#94a3b8')
        .text(`Scan QR code or visit ${verifyUrl} to verify document authenticity.`, 50, bottomY, {
          align: 'center',
          width: 495
        });

      pdf.end();
    } catch (err) {
      reject(err);
    }
  });
};

export const generateInvoicePDF = async (inv: IInvoice, deptName: string): Promise<Buffer> => {
  return new Promise(async (resolve, reject) => {
    try {
      const pdf = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: `Invoice ${inv.invoiceNo}`,
          Author: deptName
        }
      });

      const unicodeFont = getUnicodeFontPath();
      if (unicodeFont) {
        try {
          pdf.registerFont('IndicFont', unicodeFont);
        } catch {}
      }
      const fontRegular = unicodeFont ? 'IndicFont' : 'Helvetica';
      const fontBold = unicodeFont ? 'IndicFont' : 'Helvetica-Bold';

      const buffers: Buffer[] = [];
      pdf.on('data', chunk => buffers.push(chunk));
      pdf.on('end', () => resolve(Buffer.concat(buffers)));
      pdf.on('error', err => reject(err));

      const verifyUrl = `${env.CLIENT_URL}/invoices?no=${inv.invoiceNo}`;
      const qrBuffer = await generateQRCodeBuffer(verifyUrl);

      // Top bar
      pdf.rect(50, 40, 495, 4).fill('#0f766e'); // Teal Header
      pdf.image(qrBuffer, 455, 52, { width: 70 });

      // Title & Department
      pdf
        .font(fontBold)
        .fontSize(16)
        .fillColor('#0f172a')
        .text('OFFICIAL GOVERNMENT INVOICE / CHALLAN', 50, 52);

      pdf
        .font(fontRegular)
        .fontSize(11)
        .fillColor('#0f766e')
        .text(deptName.toUpperCase(), 50, 72);

      pdf
        .font(fontRegular)
        .fontSize(9)
        .fillColor('#64748b')
        .text(`Government Financial Regulations Compliance`, 50, 88);

      pdf.rect(50, 115, 495, 1).fill('#cbd5e1');

      // Invoice Details & Recipient
      pdf.y = 125;
      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#0f172a')
        .text(`Invoice No: `, 50, 125, { continued: true })
        .font(fontRegular)
        .text(inv.invoiceNo);

      pdf
        .font(fontBold)
        .fontSize(10)
        .text(`Date: `, 320, 125, { continued: true })
        .font(fontRegular)
        .text(new Date(inv.createdAt).toLocaleDateString('en-IN'));

      pdf.moveDown(0.8);

      // Billed To
      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#0f766e')
        .text('BILLED TO / RECIPIENT:');

      pdf
        .font(fontBold)
        .fontSize(10)
        .fillColor('#1e293b')
        .text(inv.recipient.name);

      if (inv.recipient.organization) {
        pdf.font(fontRegular).fontSize(9).text(inv.recipient.organization);
      }
      if (inv.recipient.address) {
        pdf.font(fontRegular).fontSize(9).text(inv.recipient.address);
      }
      if (inv.recipient.email) {
        pdf.font(fontRegular).fontSize(9).text(`Email: ${inv.recipient.email}`);
      }
      if (inv.recipient.taxId) {
        pdf.font(fontRegular).fontSize(9).text(`Tax/GST ID: ${inv.recipient.taxId}`);
      }

      pdf.moveDown(1.5);

      // Items Table Header
      const tableTop = pdf.y;
      pdf.rect(50, tableTop, 495, 20).fill('#f1f5f9');
      
      pdf
        .font(fontBold)
        .fontSize(9)
        .fillColor('#334155')
        .text('#', 60, tableTop + 5)
        .text('ITEM DESCRIPTION', 90, tableTop + 5)
        .text('QTY', 330, tableTop + 5)
        .text('UNIT PRICE', 380, tableTop + 5)
        .text('AMOUNT', 470, tableTop + 5);

      let itemY = tableTop + 25;
      inv.items.forEach((item, index) => {
        pdf
          .font(fontRegular)
          .fontSize(9)
          .fillColor('#1e293b')
          .text(String(index + 1), 60, itemY)
          .text(item.description, 90, itemY, { width: 230 })
          .text(String(item.quantity), 330, itemY)
          .text(`${inv.currency} ${item.unitPrice.toLocaleString('en-IN')}`, 380, itemY)
          .text(`${inv.currency} ${item.amount.toLocaleString('en-IN')}`, 470, itemY);

        itemY += 20;
        pdf.rect(50, itemY - 4, 495, 0.5).fill('#e2e8f0');
      });

      // Totals
      pdf.y = itemY + 15;
      const totalBoxY = pdf.y;

      pdf
        .font(fontRegular)
        .fontSize(10)
        .fillColor('#475569')
        .text('Subtotal:', 350, totalBoxY)
        .text(`${inv.currency} ${inv.subtotal.toLocaleString('en-IN')}`, 460, totalBoxY);

      pdf
        .font(fontRegular)
        .text(`Tax / GST (${inv.taxRate}%):`, 350, totalBoxY + 18)
        .text(`${inv.currency} ${inv.taxAmount.toLocaleString('en-IN')}`, 460, totalBoxY + 18);

      pdf.rect(340, totalBoxY + 36, 205, 1).fill('#cbd5e1');

      pdf
        .font(fontBold)
        .fontSize(12)
        .fillColor('#0f766e')
        .text('Total Amount:', 350, totalBoxY + 44)
        .text(`${inv.currency} ${inv.totalAmount.toLocaleString('en-IN')}`, 460, totalBoxY + 44);

      if (inv.notes) {
        pdf
          .font(fontBold)
          .fontSize(9)
          .fillColor('#334155')
          .text('Notes / Instructions:', 50, totalBoxY)
          .font(fontRegular)
          .fontSize(9)
          .fillColor('#64748b')
          .text(inv.notes, 50, totalBoxY + 14, { width: 280 });
      }

      // Footer
      pdf
        .font(fontRegular)
        .fontSize(8)
        .fillColor('#94a3b8')
        .text(`Generated by Official Government Multilingual Invoice Module. Ref: ${inv.invoiceNo}`, 50, 780, {
          align: 'center',
          width: 495
        });

      pdf.end();
    } catch (err) {
      reject(err);
    }
  });
};
