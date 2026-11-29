import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { GovDocument } from '../models/Document';
import { Translation } from '../models/Translation';
import { Invoice } from '../models/Invoice';
import { Notification } from '../models/Notification';
import { Approval } from '../models/Approval';
import { generateQRCodeDataURL } from '../services/pdf/qrService';
import { env } from '../config/environment';

export const seedDatabase = async (shouldDisconnect: boolean = true) => {
  console.log('[Seed] Starting database seeding...');
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }

  // Clean existing collections
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    GovDocument.deleteMany({}),
    Translation.deleteMany({}),
    Invoice.deleteMany({}),
    Notification.deleteMany({}),
    Approval.deleteMany({})
  ]);

  console.log('[Seed] Cleared existing records.');

  // 1. Create Departments
  const departmentsData = [
    {
      name: 'Department of Finance & Public Expenditure',
      code: 'FIN',
      description: 'Oversees financial resource mobilization, state budgeting, public fiscal policy and expenditure sanction.',
      contactEmail: 'finance.dept@gov.in',
      phone: '+91-11-23092523'
    },
    {
      name: 'Department of Higher Education & Research',
      code: 'EDU',
      description: 'Formulates policies for university education, academic grants, merit scholarships and university administration.',
      contactEmail: 'education.dept@gov.in',
      phone: '+91-11-23383936'
    },
    {
      name: 'Department of Health & Family Welfare',
      code: 'HLTH',
      description: 'Directs public healthcare systems, emergency medical infrastructure, epidemic surveillance and hospital procurement.',
      contactEmail: 'health.dept@gov.in',
      phone: '+91-11-23061863'
    },
    {
      name: 'Department of Information Technology & Digital Governance',
      code: 'IT',
      description: 'Drives digital transformation, e-governance systems, cyber resilience and government cloud infrastructure.',
      contactEmail: 'it.dept@gov.in',
      phone: '+91-11-24360199'
    }
  ];

  const createdDepartments = await Department.insertMany(departmentsData);
  const finDept = createdDepartments.find(d => d.code === 'FIN')!;
  const eduDept = createdDepartments.find(d => d.code === 'EDU')!;
  const hlthDept = createdDepartments.find(d => d.code === 'HLTH')!;
  const itDept = createdDepartments.find(d => d.code === 'IT')!;

  console.log(`[Seed] Created ${createdDepartments.length} departments.`);

  // 2. Create Users
  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash('Admin@123', salt);
  const officerPasswordHash = await bcrypt.hash('Officer@123', salt);
  const reviewerPasswordHash = await bcrypt.hash('Reviewer@123', salt);
  const citizenPasswordHash = await bcrypt.hash('Citizen@123', salt);

  const usersData = [
    {
      name: 'Dr. Rajiv Malhotra',
      email: 'admin@gov.in',
      passwordHash: defaultPasswordHash,
      role: 'SUPER_ADMIN',
      preferredLanguage: 'en',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Sunita Narain',
      email: 'deptadmin.fin@gov.in',
      passwordHash: defaultPasswordHash,
      role: 'DEPT_ADMIN',
      department: finDept._id,
      preferredLanguage: 'en',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Vikram Sharma',
      email: 'officer.sharma@gov.in',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      department: finDept._id,
      preferredLanguage: 'hi',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Anjali Verma',
      email: 'officer.edu@gov.in',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      department: eduDept._id,
      preferredLanguage: 'en',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Dr. Preeti Sengupta',
      email: 'officer.hlth@gov.in',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      department: hlthDept._id,
      preferredLanguage: 'bn',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Arunachalam Murthy',
      email: 'officer.it@gov.in',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      department: itDept._id,
      preferredLanguage: 'ta',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Ramesh Patel',
      email: 'reviewer.patel@gov.in',
      passwordHash: reviewerPasswordHash,
      role: 'REVIEWER',
      department: finDept._id,
      preferredLanguage: 'gu',
      isVerified: true,
      isActive: true
    },
    {
      name: 'Gurpreet Singh',
      email: 'citizen.kumar@gmail.com',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      preferredLanguage: 'pa',
      isVerified: true,
      isActive: true
    }
  ];

  const createdUsers = await User.insertMany(usersData);
  const adminUser = createdUsers.find(u => u.email === 'admin@gov.in')!;
  const finOfficer = createdUsers.find(u => u.email === 'officer.sharma@gov.in')!;
  const eduOfficer = createdUsers.find(u => u.email === 'officer.edu@gov.in')!;
  const hlthOfficer = createdUsers.find(u => u.email === 'officer.hlth@gov.in')!;
  const itOfficer = createdUsers.find(u => u.email === 'officer.it@gov.in')!;
  const reviewerUser = createdUsers.find(u => u.email === 'reviewer.patel@gov.in')!;

  // Update department administrator reference
  finDept.administrator = adminUser._id as any;
  await finDept.save();

  console.log(`[Seed] Created ${createdUsers.length} users.`);

  // 3. Create Sample Government Orders
  const ref1 = 'GO-FIN-2026-000101';
  const qr1 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref1}`);

  const doc1 = await GovDocument.create({
    referenceNo: ref1,
    title: 'Sanction of Special Financial Grant for Modernization of Digital State Infrastructure',
    subject: 'Financial sanction and budgetary allocation for high-speed fiber-optic deployment across all district collectorates and tehsils.',
    body: `GOVERNMENT OF INDIA / STATE ADMINISTRATION
DEPARTMENT OF FINANCE & PUBLIC EXPENDITURE

ORDER

Subject: Sanction of Special Financial Grant for Modernization of Digital State Infrastructure.

Reference: Proposal No. IT/2026/FIBER-04 dated 12th January 2026 from Department of IT.

1. Sanction of the Competent Authority is hereby accorded to the administrative approval and financial sanction of an amount not exceeding ₹15,00,00,000 (Rupees Fifteen Crores Only) for the implementation of the Digital State Infrastructure Modernization Project.

2. The expenditure involved shall be debitable under the Major Head "2052 - Secretariat General Services", Sub-Major Head "00", Minor Head "090 - Secretariat", Detailed Head "01 - Digital Transformation Initiatives".

3. The execution of the infrastructure works shall strictly adhere to the General Financial Rules (GFR) 2017 and relevant public procurement norms.

4. A comprehensive quarterly progress report and Utilization Certificates (UCs) shall be submitted to this Department within 30 days of the close of each financial quarter.

5. This order shall come into force with immediate effect.

By order and in the name of the Governor / Competent Authority,
Authorized Issuing Officer, Finance Department`,
    category: 'GOVERNMENT_ORDER',
    documentType: 'Official Government Order',
    language: 'en',
    department: finDept._id,
    author: finOfficer._id,
    status: 'PUBLISHED',
    priority: 'URGENT',
    recipients: ['All District Magistrates', 'State IT Mission Directorate', 'Director General of Accounts'],
    issueDate: new Date('2026-02-15'),
    effectiveDate: new Date('2026-02-15'),
    publishedAt: new Date('2026-02-16'),
    currentVersion: 1,
    qrCodeUrl: qr1,
    viewCount: 42,
    versions: [{
      versionNumber: 1,
      title: 'Sanction of Special Financial Grant for Modernization of Digital State Infrastructure',
      subject: 'Financial sanction and budgetary allocation for high-speed fiber-optic deployment across all district collectorates.',
      body: 'Sanction of the Competent Authority is hereby accorded...',
      modifiedBy: finOfficer._id,
      changeNotes: 'Initial Approved & Gazette Published',
      savedAt: new Date('2026-02-15')
    }]
  });

  // Multilingual Translations for Document 1 (Hindi & Punjabi)
  await Translation.create([
    {
      document: doc1._id,
      languageCode: 'hi',
      languageName: 'Hindi',
      translatedTitle: 'डिजिटल राज्य अवसंरचना के आधुनिकीकरण हेतु विशेष वित्तीय अनुदान की स्वीकृति',
      translatedSubject: 'सभी जिला समाहरणालयों एवं तहसीलों में हाई-स्पीड फाइबर ऑप्टिक परिनियोजन हेतु वित्तीय स्वीकृति एवं बजटीय आवंटन।',
      translatedBody: `भारत सरकार / राज्य प्रशासन
वित्त एवं सार्वजनिक व्यय विभाग

शासनादेश (सरकारी आदेश)

विषय: डिजिटल राज्य अवसंरचना के आधुनिकीकरण हेतु विशेष वित्तीय अनुदान की स्वीकृति।

संदर्भ: सूचना प्रौद्योगिकी विभाग का प्रस्ताव संख्या IT/2026/FIBER-04 दिनांक 12 जनवरी 2026।

1. डिजिटल राज्य अवसंरचना आधुनिकीकरण परियोजना के क्रियान्वयन हेतु ₹15,00,00,000 (पंद्रह करोड़ रुपये मात्र) की राशि की प्रशासनिक स्वीकृति एवं वित्तीय स्वीकृति एतद्द्वारा प्रदान की जाती है।

2. यह व्यय सामान्य वित्तीय नियमों (GFR) 2017 और सार्वजनिक खरीद मानकों के अनुसार किया जाएगा।

3. यह आदेश तत्काल प्रभाव से लागू होगा।

राज्यपाल / सक्षम प्राधिकारी के आदेश से एवं उनके नाम पर,
अधिकृत निर्गम अधिकारी, वित्त विभाग`,
      provider: 'bhashini-official',
      verificationStatus: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-02-16'),
      verificationNotes: 'Official terminology and amounts verified against gazette standards'
    },
    {
      document: doc1._id,
      languageCode: 'pa',
      languageName: 'Punjabi',
      translatedTitle: 'ਡਿਜੀਟਲ ਰਾਜ ਬੁਨਿਆਦੀ ਢਾਂਚੇ ਦੇ ਆਧੁਨਿਕੀਕਰਨ ਲਈ ਵਿਸ਼ੇਸ਼ ਵਿੱਤੀ ਗ੍ਰਾਂਟ ਦੀ ਪ੍ਰਵਾਨਗੀ',
      translatedSubject: 'ਸਾਰੇ ਜ਼ਿਲ੍ਹਾ ਕੁਲੈਕਟਰੇਟਾਂ ਅਤੇ ਤਹਿਸੀਲਾਂ ਵਿੱਚ ਹਾਈ-ਸਪੀਡ ਫਾਈਬਰ ਆਪਟਿਕ ਤੈਨਾਤੀ ਲਈ ਵਿੱਤੀ ਪ੍ਰਵਾਨਗੀ ਅਤੇ ਬਜਟ ਵੰਡ।',
      translatedBody: `ਭਾਰਤ ਸਰਕਾਰ / ਰਾਜ ਪ੍ਰਸ਼ਾਸਨ
ਵਿੱਤ ਅਤੇ ਜਨਤਕ ਖਰਚ ਵਿਭਾਗ

ਸਰਕਾਰੀ ਹੁਕਮ

ਵਿਸ਼ਾ: ਡਿਜੀਟਲ ਰਾਜ ਬੁਨਿਆਦੀ ਢਾਂਚੇ ਦੇ ਆਧੁਨਿਕੀਕਰਨ ਲਈ ਵਿਸ਼ੇਸ਼ ਵਿੱਤੀ ਗ੍ਰਾਂਟ ਦੀ ਪ੍ਰਵਾਨਗੀ।

1. ਡਿਜੀਟਲ ਰਾਜ ਬੁਨਿਆਦੀ ਢਾਂਚਾ ਆਧੁਨਿਕੀਕਰਨ ਪ੍ਰੋਜੈਕਟ ਨੂੰ ਲਾਗੂ ਕਰਨ ਲਈ ਸਮਰੱਥ ਅਧਿਕਾਰੀ ਦੁਆਰਾ ₹15,00,00,000 (ਪੰਦਰਾਂ ਕਰੋੜ ਰੁਪਏ) ਦੀ ਵਿੱਤੀ ਪ੍ਰਵਾਨਗੀ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ।
2. ਇਹ ਹੁਕਮ ਤੁਰੰਤ ਪ੍ਰਭਾਵ ਨਾਲ ਲਾਗੂ ਹੋਵੇਗਾ।

ਸਮਰੱਥ ਅਧਿਕਾਰੀ ਦੇ ਹੁਕਮ ਨਾਲ,
ਅਧਿਕਾਰਤ ਜਾਰੀਕਰਤਾ ਅਧਿਕਾਰੀ`,
      provider: 'bhashini-official',
      verificationStatus: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-02-16')
    }
  ]);

  // Document 2: Education Scholarship Notification
  const ref2 = 'GO-EDU-2026-000102';
  const qr2 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref2}`);

  await GovDocument.create({
    referenceNo: ref2,
    title: 'Merit-Cum-Means National Scholarship Scheme for Underprivileged Higher Education Students 2026',
    subject: 'Operational guidelines, eligibility criteria and application timelines for state merit-cum-means financial scholarship.',
    body: `DEPARTMENT OF HIGHER EDUCATION & RESEARCH
GOVERNMENT SCHOLARSHIP NOTIFICATION

Subject: Guidelines for Merit-Cum-Means Scholarship Scheme 2026-27.

1. Applications are invited from eligible undergraduate students studying in recognized government and government-aided institutions.
2. Annual household income ceiling is fixed at ₹2,50,000 per annum.
3. Total scholarship amount is ₹25,000 per annum credited via Direct Benefit Transfer (DBT).
4. Portal opens for submission from 1st March 2026.

Director of Higher Education`,
    category: 'NOTIFICATION',
    documentType: 'Public Notification',
    language: 'en',
    department: eduDept._id,
    author: eduOfficer._id,
    status: 'PUBLISHED',
    priority: 'ROUTINE',
    recipients: ['All Vice Chancellors', 'Principals of State Colleges', 'Director of Social Welfare'],
    issueDate: new Date('2026-02-20'),
    effectiveDate: new Date('2026-03-01'),
    publishedAt: new Date('2026-02-21'),
    currentVersion: 1,
    qrCodeUrl: qr2,
    viewCount: 189
  });

  // Document 3: In-Review Draft for testing approval workflow
  const ref3 = 'GO-FIN-2026-000103';
  const qr3 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref3}`);

  const doc3 = await GovDocument.create({
    referenceNo: ref3,
    title: 'Revised Travel Allowance Rules and Fuel Mileage Rates for State Field Personnel',
    subject: 'Revision of mileage entitlement and per diem rates for gazetted and non-gazetted staff on official duty.',
    body: `DEPARTMENT OF FINANCE & PUBLIC EXPENDITURE
DRAFT OFFICE ORDER

Subject: Revision of Travel Allowance Rules and Fuel Mileage Rates for State Field Personnel.

1. In supersession of all previous orders on the subject, the competent authority has approved revised slabs for official conveyance allowance for state officers.
2. The revised rates shall apply to all departmental inspections and field duties conducted beyond 8 km radius from administrative headquarters.
3. Monthly logbook verification by the drawing and disbursing officer (DDO) remains mandatory.`,
    category: 'OFFICE_ORDER',
    documentType: 'Office Order',
    language: 'en',
    department: finDept._id,
    author: finOfficer._id,
    status: 'UNDER_REVIEW',
    priority: 'ROUTINE',
    recipients: ['All Department Heads', 'All District Treasury Officers'],
    issueDate: new Date('2026-03-01'),
    effectiveDate: new Date('2026-04-01'),
    currentVersion: 1,
    qrCodeUrl: qr3
  });

  await Approval.create({
    document: doc3._id,
    reviewer: reviewerUser._id,
    assignedBy: adminUser._id,
    status: 'PENDING',
    sequence: 1,
    remarks: 'Please verify revised mileage slabs against recent Central Finance guidelines.'
  });

  // Document 4: Health Pediatric ICU Units (Published)
  const ref4 = 'GO-HLTH-2026-000104';
  const qr4 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref4}`);

  const doc4 = await GovDocument.create({
    referenceNo: ref4,
    title: 'Sanction of ₹42,50,00,000 for Establishment of 24x7 Critical Care Pediatric ICU Units across 18 District Hospitals',
    subject: 'Administrative approval and financial sanction for specialized pediatric intensive care units, medical gas pipelines, and neonatal ventilators.',
    body: `GOVERNMENT OF INDIA / STATE ADMINISTRATION
DEPARTMENT OF HEALTH & FAMILY WELFARE

GOVERNMENT ORDER

Subject: Establishment of 24x7 Critical Care Pediatric Intensive Care Units (PICU) across 18 District Hospitals.

Reference: State Health Mission Cabinet Resolution No. SHM/2026/PICU-08 dated 18th January 2026.

1. Administrative approval and financial sanction of the Competent Authority is hereby accorded to the expenditure of ₹42,50,00,000 (Rupees Forty Two Crores Fifty Lakhs Only) for the establishment of specialized 24x7 Critical Care Pediatric Intensive Care Units across 18 designated District Hospitals.

2. The sanctioned funds comprise:
   (a) Capital expenditure of ₹32,00,00,000 for advanced medical equipment, neonatal ventilators, and central oxygen pipelines.
   (b) Operational expenditure of ₹10,50,00,000 for specialized nursing personnel and emergency pediatric telemedicine linkages.

3. All medical procurements shall be executed through the Government e-Marketplace (GeM) in strict compliance with public health safety standards.

4. The Chief Medical Officers (CMOs) of the respective districts shall act as the nodal implementation officers and submit monthly milestone audits.

By order and in the name of the Competent Authority,
Principal Secretary to Government, Health & Family Welfare`,
    category: 'GOVERNMENT_ORDER',
    documentType: 'Official Government Order',
    language: 'en',
    department: hlthDept._id,
    author: hlthOfficer._id,
    status: 'PUBLISHED',
    priority: 'IMMEDIATE',
    recipients: ['All District Chief Medical Officers', 'Directorate of Health Services', 'State Medical Supplies Corporation'],
    issueDate: new Date('2026-02-18'),
    effectiveDate: new Date('2026-02-18'),
    publishedAt: new Date('2026-02-19'),
    currentVersion: 1,
    qrCodeUrl: qr4,
    viewCount: 412
  });

  // Translations for Document 4 (Hindi & Bengali)
  await Translation.create([
    {
      document: doc4._id,
      languageCode: 'hi',
      languageName: 'Hindi',
      translatedTitle: '18 जिला अस्पतालों में 24x7 क्रिटिकल केयर पीडियाट्रिक आईसीयू इकाइयों की स्थापना हेतु ₹42,50,00,000 की स्वीकृति',
      translatedSubject: 'विशिष्ट बाल चिकित्सा गहन देखभाल इकाइयों, मेडिकल गैस पाइपलाइनों और नवजात वेंटिलेटरों के लिए प्रशासनिक स्वीकृति एवं वित्तीय मंजूरी।',
      translatedBody: `भारत सरकार / राज्य प्रशासन
स्वास्थ्य एवं परिवार कल्याण विभाग

शासनादेश

विषय: 18 जिला अस्पतालों में 24x7 क्रिटिकल केयर पीडियाट्रिक आईसीयू (PICU) इकाइयों की स्थापना।

1. सक्षम प्राधिकारी द्वारा 18 जिला अस्पतालों में 24x7 क्रिटिकल केयर पीडियाट्रिक आईसीयू इकाइयों की स्थापना हेतु ₹42,50,00,000 (बयालीस करोड़ पचास लाख रुपये मात्र) के व्यय की प्रशासनिक एवं वित्तीय स्वीकृति एतद्द्वारा प्रदान की जाती है।
2. सभी चिकित्सा खरीद गवर्नमेंट ई-मार्केटप्लेस (GeM) के माध्यम से की जाएगी।
3. संबंधित जिलों के मुख्य चिकित्सा अधिकारी (CMO) नोडल अधिकारी होंगे।

सक्षम प्राधिकारी के आदेश से,
प्रमुख सचिव, स्वास्थ्य एवं परिवार कल्याण विभाग`,
      provider: 'bhashini-official',
      verificationStatus: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-02-19')
    },
    {
      document: doc4._id,
      languageCode: 'bn',
      languageName: 'Bengali',
      translatedTitle: '১৮টি জেলা হাসপাতালে ২৪x৭ ক্রিটিক্যাল কেয়ার পেডিয়াট্রিক আইসিইউ ইউনিট স্থাপনের জন্য ₹৪২,৫০,০০,০০০ মঞ্জুরি',
      translatedSubject: 'বিশেষায়িত পেডিয়াট্রিক ইনটেনসিভ কেয়ার ইউনিট এবং নবজাতক ভেন্টিলেটর স্থাপনের জন্য প্রশাসনিক ও আর্থিক অনুমোদন।',
      translatedBody: `ভারত সরকার / রাজ্য প্রশাসন
স্বাস্থ্য ও পরিবার কল্যাণ বিভাগ

সরকারি আদেশ

বিষয়: ১৮টি জেলা হাসপাতালে ২৪x৭ ক্রিটিক্যাল কেয়ার পেডিয়াট্রিক ইনটেনসিভ কেয়ার ইউনিট (PICU) স্থাপন।

১. উপযুক্ত কর্তৃপক্ষের অনুমোদনে ১৮টি জেলা হাসপাতালে পেডিয়াট্রিক আইসিইউ স্থাপনের জন্য ₹৪২,৫০,০০,০০০ (বিয়াল্লিশ কোটি পঞ্চাশ লক্ষ টাকা) এর আর্থিক অনুমোদন প্রদান করা হলো।
২. সমস্ত চিকিৎসা সরঞ্জাম সরকারি ই-মার্কেটপ্লেস (GeM) এর মাধ্যমে সংগ্রহ করা হবে।

সক্ষম কর্তৃপক্ষের আদেশক্রমে,
প্রধান সচিব, স্বাস্থ্য ও পরিবার কল্যাণ বিভাগ`,
      provider: 'bhashini-official',
      verificationStatus: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-02-19')
    }
  ]);

  // Document 5: IT Department Sovereign Cloud Guidelines (Published)
  const ref5 = 'GO-IT-2026-000105';
  const qr5 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref5}`);

  const doc5 = await GovDocument.create({
    referenceNo: ref5,
    title: 'Mandatory Adoption of Sovereign Cloud Architecture and AI Security Guidelines for All State Portals',
    subject: 'Directives for migration of public service web applications to MeitY-empaneled sovereign cloud data centers and implementation of zero-trust cyber protocols.',
    body: `GOVERNMENT OF INDIA / STATE ADMINISTRATION
DEPARTMENT OF INFORMATION TECHNOLOGY & DIGITAL GOVERNANCE

CIRCULAR

Subject: Mandatory Adoption of Sovereign Cloud Architecture and AI Security Guidelines.

1. All government departments, public sector undertakings, and autonomous boards are hereby instructed to migrate their public web infrastructure to MeitY-empaneled Tier-IV data centers.
2. Web services processing citizen personal data must enforce Multi-Factor Authentication (MFA), end-to-end TLS 1.3 encryption, and periodic vulnerability audits.
3. Utilization of unverified third-party public AI APIs for confidential departmental drafting is strictly prohibited.
4. Compliance certification must be submitted to the State Cyber Security Operations Center (SOC) by 30th April 2026.

Director General, Information Technology`,
    category: 'CIRCULAR',
    documentType: 'Administrative Circular',
    language: 'en',
    department: itDept._id,
    author: itOfficer._id,
    status: 'PUBLISHED',
    priority: 'URGENT',
    recipients: ['All Departmental IT Nodal Officers', 'State Data Center Operations Wing', 'NIC State Coordinator'],
    issueDate: new Date('2026-02-25'),
    effectiveDate: new Date('2026-03-01'),
    publishedAt: new Date('2026-02-26'),
    currentVersion: 1,
    qrCodeUrl: qr5,
    viewCount: 290
  });

  // Translation for Document 5 (Tamil)
  await Translation.create([
    {
      document: doc5._id,
      languageCode: 'ta',
      languageName: 'Tamil',
      translatedTitle: 'அனைத்து அரசு இணையதளங்களுக்கும் இறையாண்மை கிளவுட் கட்டமைப்பு மற்றும் செயற்கை நுண்ணறிவு பாதுகாப்பு வழிகாட்டுதல்களை கட்டாயமாக பின்பற்றுதல்',
      translatedSubject: 'அரசு சேவைகளை தகுதிவாய்ந்த கிளவுட் தரவு மையங்களுக்கு மாற்றுவதற்கான வழிகாட்டுதல்கள்.',
      translatedBody: `இந்திய அரசு / மாநில நிர்வாகம்
தகவல் தொழில்நுட்பம் மற்றும் டிஜிட்டல் ஆளுமைத் துறை

சுற்றறிக்கை

பொருள்: இறையாண்மை கிளவுட் கட்டமைப்பு மற்றும் செயற்கை நுண்ணறிவு பாதுகாப்பு நெறிமுறைகள்.

1. அனைத்து அரசுத் துறைகளும் தங்களது பொது இணையதள உள்கட்டமைப்பை MeitY அங்கீகரிக்கப்பட்ட கிளவுட் மையங்களுக்கு மாற்ற அறிவுறுத்தப்படுகிறார்கள்.
2. குடிமக்களின் தனிப்பட்ட தரவை செயலாக்கும் தளங்கள் பன்முக அங்கீகாரத்தை (MFA) கட்டாயமாக்க வேண்டும்.

இயக்குநர், தகவல் தொழில்நுட்பத் துறை`,
      provider: 'bhashini-official',
      verificationStatus: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-02-26')
    }
  ]);

  // Document 6: Finance DA Release Order (Published)
  const ref6 = 'GO-FIN-2026-000106';
  const qr6 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref6}`);

  await GovDocument.create({
    referenceNo: ref6,
    title: 'Sanction and Disbursement of 4% Additional Dearness Allowance (DA) and Dearness Relief for State Employees and Pensioners',
    subject: 'Revision of Dearness Allowance rates from 50% to 54% with retrospective effect from 1st January 2026.',
    body: `GOVERNMENT OF INDIA / STATE ADMINISTRATION
DEPARTMENT OF FINANCE & PUBLIC EXPENDITURE

GOVERNMENT ORDER

Subject: Grant of Dearness Allowance to State Government Employees and Dearness Relief to State Pensioners.

1. The Governor / Competent Authority is pleased to order that the Dearness Allowance payable to State Government Employees shall be enhanced from the existing rate of 50% to 54% of Basic Pay with effect from 1st January 2026.
2. The arrears for the months of January and February 2026 shall be disbursed along with the salary of March 2026.
3. The provisions of this order shall also apply mutatis mutandis to all regular university teaching and non-teaching personnel.
4. Total estimated expenditure of ₹285,00,00,000 shall be accommodated within the current fiscal budgetary provisions.

Joint Secretary (Expenditure), Finance Department`,
    category: 'GOVERNMENT_ORDER',
    documentType: 'Official Government Order',
    language: 'en',
    department: finDept._id,
    author: finOfficer._id,
    status: 'PUBLISHED',
    priority: 'IMMEDIATE',
    recipients: ['All Drawing and Disbursing Officers', 'Accountant General', 'Treasury Directorate'],
    issueDate: new Date('2026-03-01'),
    effectiveDate: new Date('2026-01-01'),
    publishedAt: new Date('2026-03-02'),
    currentVersion: 1,
    qrCodeUrl: qr6,
    viewCount: 954
  });

  // Document 7: Higher Education University Guidelines (Approved)
  const ref7 = 'GO-EDU-2026-000107';
  const qr7 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref7}`);

  await GovDocument.create({
    referenceNo: ref7,
    title: 'State University Faculty Recruitment Norms, Merit Scoring Criteria and Reservation Roster Regulation 2026',
    subject: 'Harmonized standards for recruitment of Assistant Professors, Associate Professors, and Research Chairs across state universities.',
    body: `DEPARTMENT OF HIGHER EDUCATION & RESEARCH
REGULATORY POLICY DIRECTIVE

Subject: State University Faculty Recruitment Guidelines and Reservation Compliance.

1. All state-funded universities and affiliated colleges shall enforce uniform Academic Performance Indicator (API) scores approved by UGC.
2. The 200-point reservation roster system for SC, ST, OBC, EWS, and Persons with Benchmark Disabilities must be uploaded publicly on university portals prior to advertisement.
3. Selection committees shall record digital audio-visual recordings of interviews for institutional transparency.`,
    category: 'POLICY_DOCUMENT',
    documentType: 'Policy Guidelines',
    language: 'en',
    department: eduDept._id,
    author: eduOfficer._id,
    status: 'APPROVED',
    priority: 'ROUTINE',
    recipients: ['Registrars of All State Universities', 'Higher Education Council'],
    issueDate: new Date('2026-03-02'),
    effectiveDate: new Date('2026-04-01'),
    currentVersion: 1,
    qrCodeUrl: qr7
  });

  // Document 8: Health AED Procurement (Under Review - waiting for reviewer)
  const ref8 = 'GO-HLTH-2026-000108';
  const qr8 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref8}`);

  const doc8 = await GovDocument.create({
    referenceNo: ref8,
    title: 'Emergency Sanction for Deployment of Automated External Defibrillators (AED) in Metro Stations and Bus Terminals',
    subject: 'Life-saving cardiac emergency response initiative to install public access defibrillators and train transport personnel in CPR.',
    body: `DEPARTMENT OF HEALTH & FAMILY WELFARE
DRAFT GOVERNMENT ORDER

Subject: Installation of Automated External Defibrillators in Public Transport Hubs.

1. Administrative sanction of ₹6,80,00,000 is proposed for procuring 450 public-access AED units with IoT health-check connectivity.
2. State Road Transport Corporation and Metro Rail Corporation staff will undergo certified BLS training.`,
    category: 'GOVERNMENT_ORDER',
    documentType: 'Draft Order',
    language: 'en',
    department: hlthDept._id,
    author: hlthOfficer._id,
    status: 'UNDER_REVIEW',
    priority: 'URGENT',
    recipients: ['Transport Commissioner', 'Metro Rail Managing Director'],
    issueDate: new Date('2026-03-03'),
    effectiveDate: new Date('2026-04-01'),
    currentVersion: 1,
    qrCodeUrl: qr8
  });

  await Approval.create({
    document: doc8._id,
    reviewer: reviewerUser._id,
    assignedBy: adminUser._id,
    status: 'PENDING',
    sequence: 1,
    remarks: 'Review requested on proposed IoT maintenance SLA and medical equipment warranty clauses.'
  });

  // Document 9: IT Recruitment Drive (Submitted)
  const ref9 = 'GO-IT-2026-000109';
  const qr9 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref9}`);

  const doc9 = await GovDocument.create({
    referenceNo: ref9,
    title: 'Recruitment Notification for Senior Cloud Security Architects and AI Research Fellows in Digital Governance Mission',
    subject: 'Lateral recruitment of specialized domain experts on contractual basis for State Enterprise Architecture.',
    body: `DEPARTMENT OF INFORMATION TECHNOLOGY
RECRUITMENT NOTIFICATION

Subject: Engagement of Cloud and AI Technical Specialists.

1. Applications are invited for 25 technical positions on 3-year fixed contractual engagement.
2. Eligibility criteria, remuneration matrices, and screening tests are detailed in Annexure A.`,
    category: 'RECRUITMENT_NOTIFICATION',
    documentType: 'Recruitment Notification',
    language: 'en',
    department: itDept._id,
    author: itOfficer._id,
    status: 'SUBMITTED',
    priority: 'ROUTINE',
    recipients: ['Public Service Commission', 'Employment Directorate'],
    issueDate: new Date('2026-03-03'),
    effectiveDate: new Date('2026-03-15'),
    currentVersion: 1,
    qrCodeUrl: qr9
  });

  await Approval.create({
    document: doc9._id,
    reviewer: reviewerUser._id,
    assignedBy: adminUser._id,
    status: 'PENDING',
    sequence: 1,
    remarks: 'Please verify remuneration scales with Finance Department ceilings before gazette notification.'
  });

  // Document 10: Finance Municipal Property Tax Guidelines (Draft)
  const ref10 = 'GO-FIN-2026-000110';
  const qr10 = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${ref10}`);

  await GovDocument.create({
    referenceNo: ref10,
    title: 'Draft Administrative Instructions on Municipal Property Tax GIS Survey and Revenue Modernization',
    subject: 'Standard operating procedures for drone-assisted GIS parcel mapping and unified property tax billing.',
    body: `DEPARTMENT OF FINANCE
WORKING DRAFT CIRCULAR

Subject: GIS Property Tax Parcel Mapping.

1. Urban Local Bodies (ULBs) shall integrate spatial property identifiers with the unified state revenue register...`,
    category: 'CIRCULAR',
    documentType: 'Draft Circular',
    language: 'en',
    department: finDept._id,
    author: finOfficer._id,
    status: 'DRAFT',
    priority: 'ROUTINE',
    recipients: ['Urban Local Bodies Directorate'],
    issueDate: new Date('2026-03-04'),
    effectiveDate: new Date('2026-04-01'),
    currentVersion: 1,
    qrCodeUrl: qr10
  });

  console.log('[Seed] Created 10 sample government orders with translations and approvals.');

  // 4. Create Sample Invoices
  await Invoice.create([
    {
      invoiceNo: 'INV-FIN-2026-00001',
      recipient: {
        name: 'Bharat Broadband Network Ltd',
        organization: 'BBNL Enterprises',
        email: 'billing@bbnl.gov.in',
        address: 'Plate A, 6th Floor, NBCC Complex, Lodhi Road, New Delhi',
        taxId: '07AAACB1234F1Z8'
      },
      department: finDept._id,
      language: 'en',
      items: [
        {
          description: 'Quarterly Dedicated Leased Line High Speed Fiber Bandwidth (10 Gbps)',
          quantity: 1,
          unitPrice: 450000,
          amount: 450000
        },
        {
          description: 'Network Maintenance & Managed Security SLA Support',
          quantity: 3,
          unitPrice: 25000,
          amount: 75000
        }
      ],
      subtotal: 525000,
      taxRate: 18,
      taxAmount: 94500,
      totalAmount: 619500,
      currency: 'INR',
      status: 'ISSUED',
      notes: 'Payment to be settled via RTGS into Treasury Account Head 8443 within 30 days.',
      createdBy: finOfficer._id
    },
    {
      invoiceNo: 'INV-HLTH-2026-00001',
      recipient: {
        name: 'MedTech Life Systems Pvt Ltd',
        organization: 'MedTech Solutions',
        email: 'accounts@medtechlife.in',
        address: 'Sector 62, Electronic City, Noida, Uttar Pradesh',
        taxId: '09AABCM9876Q1Z2'
      },
      department: hlthDept._id,
      language: 'en',
      items: [
        {
          description: 'Advanced Neonatal Ventilators with High-Frequency Oscillation',
          quantity: 10,
          unitPrice: 850000,
          amount: 8500000
        },
        {
          description: 'Multi-parameter Pediatric Patient Monitors with Central Telemetry Station',
          quantity: 18,
          unitPrice: 120000,
          amount: 2160000
        }
      ],
      subtotal: 10660000,
      taxRate: 12,
      taxAmount: 1279200,
      totalAmount: 11939200,
      currency: 'INR',
      status: 'ISSUED',
      notes: 'Sanctioned under State Health Mission PICU Project Head 2210.',
      createdBy: hlthOfficer._id
    },
    {
      invoiceNo: 'INV-IT-2026-00001',
      recipient: {
        name: 'National Informatics Centre Services Inc',
        organization: 'NICSI Public Sector',
        email: 'billing@nicsi.nic.in',
        address: 'Hall No. 2&3, 6th Floor, NBCC Tower, Bhikaji Cama Place, New Delhi',
        taxId: '07AAACN5432B1Z5'
      },
      department: itDept._id,
      language: 'en',
      items: [
        {
          description: 'MeitY Empaneled Sovereign Cloud Compute & NVMe Storage Hosting (Annual Reserved)',
          quantity: 1,
          unitPrice: 1850000,
          amount: 1850000
        },
        {
          description: 'Annual 24x7 Security Operations Center (SOC) Log Monitoring & DDoS Mitigation',
          quantity: 1,
          unitPrice: 650000,
          amount: 650000
        }
      ],
      subtotal: 2500000,
      taxRate: 18,
      taxAmount: 450000,
      totalAmount: 2950000,
      currency: 'INR',
      status: 'PAID',
      notes: 'Cleared via Electronic Government Treasury Transfer on 28-Feb-2026.',
      createdBy: itOfficer._id
    }
  ]);

  console.log('[Seed] Database seeding completed successfully.');
  if (shouldDisconnect) {
    await disconnectDB();
  }
};

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]:', err);
      process.exit(1);
    });
}
