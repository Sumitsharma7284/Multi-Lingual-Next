import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { GovDocument } from '../models/Document';
import { Translation } from '../models/Translation';
import { Invoice } from '../models/Invoice';
import { generateToken, verifyToken } from '../utils/jwt';
import { generateOrderReferenceNo, generateInvoiceNo } from '../utils/referenceGenerator';
import { translateContent } from '../services/translation/translationService';
import { generateOfficialDraft, suggestMissingFields, improveWritingTone } from '../services/ai/aiWritingService';
import { formatDictationText } from '../services/voice/voiceService';
import { generateDocumentPDF, generateInvoicePDF } from '../services/pdf/pdfGeneratorService';

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ [PASS] ${message}`);
    testsPassed++;
  } else {
    console.error(`  ✗ [FAIL] ${message}`);
    testsFailed++;
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log(' RUNNING GOV ORDER PUBLISHING PLATFORM AUTOMATED TESTS');
  console.log('======================================================\n');

  try {
    await connectDB();
    console.log('[Test Suite] Connected to MongoDB test database.\n');

    // 1. JWT & Auth Tests
    console.log('--- Test Group 1: JWT & Authentication ---');
    const token = generateToken({
      id: 'test-user-id-123',
      email: 'test@gov.in',
      role: 'SUPER_ADMIN',
      name: 'Test Administrator'
    });
    assert(typeof token === 'string' && token.length > 20, 'generateToken creates valid JWT token');

    const decoded = verifyToken(token);
    assert(decoded.email === 'test@gov.in' && decoded.role === 'SUPER_ADMIN', 'verifyToken correctly decodes claims');

    // 2. Reference Number Generation Tests
    console.log('\n--- Test Group 2: Reference & Invoice Number Generator ---');
    const orderRef = await generateOrderReferenceNo('FIN');
    assert(orderRef.startsWith('GO-FIN-'), `Order ref number properly prefixed: ${orderRef}`);

    const invoiceNo = await generateInvoiceNo('IT');
    assert(invoiceNo.startsWith('INV-IT-'), `Invoice number properly prefixed: ${invoiceNo}`);

    // 3. Multilingual Translation Service Tests
    console.log('\n--- Test Group 3: Multilingual Translation Engine ---');
    const translationHi = await translateContent({
      text: 'Government Order regarding Sanction of financial grants. Reference: GO-2026-000124. Amount: ₹50,000.',
      sourceLanguage: 'en',
      targetLanguage: 'hi'
    });
    assert(translationHi.translatedText.includes('शासनादेश'), 'Translates official terminology to Hindi');
    assert(translationHi.translatedText.includes('GO-2026-000124'), 'Preserves official reference number token');
    assert(translationHi.translatedText.includes('₹50,000'), 'Preserves currency amount token');

    const translationPa = await translateContent({
      text: 'Government Order regarding Department of Finance',
      sourceLanguage: 'en',
      targetLanguage: 'pa'
    });
    assert(translationPa.translatedText.includes('ਸਰਕਾਰੀ ਹੁਕਮ'), 'Translates official terminology to Punjabi');

    // 4. AI Writing & Field Suggestion Tests
    console.log('\n--- Test Group 4: AI Writing Assistant ---');
    const draft = await generateOfficialDraft({
      category: 'GOVERNMENT_ORDER',
      departmentName: 'Department of Higher Education',
      subject: 'Implementation of National Digital Library Access in Universities',
      keyPoints: [
        'Free high-speed digital library access for all enrolled students.',
        'Institutional nodal officers must be designated within 15 days.'
      ]
    });
    assert(draft.title.includes('Implementation of National Digital Library Access'), 'Draft generates proper title');
    assert(draft.body.includes('DEPARTMENT OF HIGHER EDUCATION'), 'Draft formats authoritative departmental header');

    const suggestions = suggestMissingFields({
      title: 'Short',
      subject: ''
    });
    assert(suggestions.some(s => s.field === 'subject'), 'Detects missing mandatory subject field');
    assert(suggestions.some(s => s.field === 'department'), 'Detects missing mandatory department field');

    const tone = await improveWritingTone({
      text: 'We are writing this to tell you that you must do this fast.',
      action: 'formalize'
    });
    assert(tone.improvedText.includes('it is hereby notified that'), 'Transforms colloquial text to formal government phrasing');

    // 5. Voice Dictation Formatting Tests
    console.log('\n--- Test Group 5: Voice Dictation Formatter ---');
    const formattedVoice = formatDictationText('Sanction is accorded comma effective immediately full stop new paragraph All officers must comply');
    assert(formattedVoice.includes(','), 'Replaces spoken comma keyword with punctuation');
    assert(formattedVoice.includes('.'), 'Replaces spoken full stop keyword with period');
    assert(formattedVoice.includes('\n\n'), 'Replaces spoken new paragraph keyword with newlines');

    // 6. PDF Generation Tests
    console.log('\n--- Test Group 6: Multilingual PDF Generation ---');
    const mockDept = { name: 'Department of Finance & Public Expenditure' };
    const mockDoc: any = {
      referenceNo: 'GO-TEST-2026-000999',
      title: 'Annual State Audit Guideline and Verification Framework',
      subject: 'Mandatory verification procedures for state procurement.',
      body: 'In accordance with public financial governance principles, all accounts must undergo digital verification.',
      category: 'GOVERNMENT_ORDER',
      priority: 'ROUTINE',
      issueDate: new Date()
    };
    const pdfBuffer = await generateDocumentPDF(mockDoc, mockDept.name);
    assert(Buffer.isBuffer(pdfBuffer) && pdfBuffer.length > 1000, `Generated official PDF buffer (${pdfBuffer.length} bytes)`);

    const mockInvoice: any = {
      invoiceNo: 'INV-TEST-2026-00001',
      recipient: { name: 'National Informatics Centre', address: 'CGO Complex, Lodhi Road, New Delhi' },
      items: [{ description: 'Cloud compute services', quantity: 2, unitPrice: 50000, amount: 100000 }],
      subtotal: 100000,
      taxRate: 18,
      taxAmount: 18000,
      totalAmount: 118000,
      currency: 'INR',
      createdAt: new Date()
    };
    const invoicePdfBuffer = await generateInvoicePDF(mockInvoice, mockDept.name);
    assert(Buffer.isBuffer(invoicePdfBuffer) && invoicePdfBuffer.length > 1000, `Generated official Invoice PDF buffer (${invoicePdfBuffer.length} bytes)`);

    console.log('\n======================================================');
    console.log(` TEST SUMMARY: ${testsPassed} PASSED, ${testsFailed} FAILED`);
    console.log('======================================================\n');

    await disconnectDB();
    if (testsFailed > 0) {
      process.exit(1);
    }
  } catch (err: any) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTestSuite();
