const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('../config/db');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Scholarship = require('../models/Scholarship');
const Category = require('../models/Category');
const Notification = require('../models/Notification');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const defaultCategories = [
  { name: 'Computer Science & AI', type: 'studyField', description: 'Software engineering, AI, cybersecurity, and data science.' },
  { name: 'Engineering & Technology', type: 'studyField', description: 'Civil, mechanical, electrical, and aerospace engineering.' },
  { name: 'Medicine & Health Sciences', type: 'studyField', description: 'Clinical medicine, public health, and biotechnology.' },
  { name: 'Business & Economics', type: 'studyField', description: 'Finance, management, entrepreneurship, and global economics.' },
  { name: 'Environmental & Energy Studies', type: 'studyField', description: 'Renewable energy, climate science, and sustainability.' },
  { name: 'Law & Public Policy', type: 'studyField', description: 'International law, governance, and public administration.' },
  { name: "Bachelor's", type: 'degreeLevel', description: 'Undergraduate degree programs.' },
  { name: "Master's", type: 'degreeLevel', description: 'Graduate master degree programs.' },
  { name: 'PhD', type: 'degreeLevel', description: 'Doctoral and research fellowship programs.' },
  { name: 'Diploma', type: 'degreeLevel', description: 'Technical and specialized diploma programs.' },
  { name: 'Full Funding', type: 'fundingType', description: 'Covers full tuition, living stipend, travel, and insurance.' },
  { name: 'Partial Funding', type: 'fundingType', description: 'Covers partial tuition or fixed annual grant.' },
  { name: 'Tuition Waiver', type: 'fundingType', description: '100% exemption from university tuition fees.' },
  { name: 'Research Grant', type: 'fundingType', description: 'Dedicated funding for laboratory and doctoral research.' },
];

const sampleScholarships = [
  {
    title: 'Global Excellence AI & Computing Fellowship',
    university: 'ETH Zurich',
    country: 'Switzerland',
    degreeLevel: "Master's",
    studyField: 'Computer Science & AI',
    fundingType: 'Full Funding',
    amount: 'CHF 32,000 / year + Full Tuition Waiver',
    deadline: addDays(55),
    isFeatured: true,
    status: 'Open',
    description:
      'The Global Excellence Fellowship at ETH Zurich supports outstanding international and domestic graduates pursuing a Master of Science in Computer Science, Machine Learning, or Robotics. Recipients receive full tuition exemption, a generous living stipend, and mentorship from world-leading AI research laboratories.',
    eligibilityRequirements: [
      "Bachelor's degree in Computer Science, Mathematics, or related engineering discipline",
      'Cumulative GPA of 3.7/4.0 (or top 10% of graduating cohort)',
      'Demonstrated proficiency in English (IELTS 7.0+ or TOEFL iBT 100+)',
      'Strong research proposal or technical project portfolio',
    ],
    benefits: [
      '100% tuition fee waiver for the entire 2-year Master program',
      'CHF 16,000 per semester living and accommodation allowance',
      'Round-trip international airfare and health insurance coverage',
      'Direct research assistantship placement in ETH AI Center',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Official Academic Transcripts',
      'Bachelor Degree Certificate or Enrollment Letter',
      'Statement of Purpose & Research Interest',
    ],
  },
  {
    title: 'Commonwealth Future Leaders Scholarship',
    university: 'University of Oxford',
    country: 'United Kingdom',
    degreeLevel: "Master's",
    studyField: 'Law & Public Policy',
    fundingType: 'Full Funding',
    amount: '£48,000 Total Value (Tuition + Stipend)',
    deadline: addDays(42),
    isFeatured: true,
    status: 'Open',
    description:
      'Designed for ambitious scholars committed to public policy, sustainable governance, and international law. The Commonwealth Future Leaders Scholarship covers complete Oxford tuition, college fees, and an annual living stipend while integrating fellows into an executive leadership seminar series.',
    eligibilityRequirements: [
      'Undergraduate degree with First Class or Upper Second Class Honours (2:1)',
      'Proven leadership experience in civic, academic, or community initiatives',
      'English language proficiency meeting Oxford standard requirements',
      'Commitment to return or contribute to sustainable development goals',
    ],
    benefits: [
      'Full Oxford University and College tuition fees',
      '£19,237 annual living allowance',
      'Visa application and NHS health surcharge reimbursement',
      'Access to Oxford Union and Leadership Mentorship Network',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Official Academic Transcripts',
      'Degree Certificates',
      'Leadership & Policy Impact Essay',
    ],
  },
  {
    title: 'DAAD STEM Innovation Scholarship',
    university: 'Technical University of Munich',
    country: 'Germany',
    degreeLevel: "Master's",
    studyField: 'Engineering & Technology',
    fundingType: 'Full Funding',
    amount: '€1,200 / month + Travel & Research Allowance',
    deadline: addDays(68),
    isFeatured: true,
    status: 'Open',
    description:
      'Hosted at TUM in Munich, this scholarship empowers talented engineering graduates specializing in autonomous systems, renewable energy grids, and mechatronics. Students collaborate with European industry leaders while completing an English-taught Master curriculum.',
    eligibilityRequirements: [
      "Completed Bachelor's degree in Mechanical, Electrical, or Aerospace Engineering",
      'Minimum GPA equivalent to 3.4/4.0',
      'At least 6 months of internship or academic lab experience',
      'English proficiency (IELTS 6.5 or TOEFL 88+); German is optional',
    ],
    benefits: [
      'No tuition fees at TUM plus €1,200 monthly stipend',
      'Comprehensive health, accident, and liability insurance',
      'Annual €460 study and research materials allowance',
      'German language preparatory course included',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Academic Transcripts',
      'Engineering Degree Certificate',
    ],
  },
  {
    title: 'National Merit Undergraduate Excellence Award',
    university: 'National University of Technology',
    country: 'Local / National',
    degreeLevel: "Bachelor's",
    studyField: 'Computer Science & AI',
    fundingType: 'Tuition Waiver',
    amount: '100% Tuition + $3,500 Annual Book Grant',
    deadline: addDays(35),
    isFeatured: true,
    status: 'Closing Soon',
    description:
      'A premier local scholarship supporting high-achieving high school graduates entering accredited Software Engineering, Data Science, and Cybersecurity undergraduate programs nationwide. Focuses on academic merit and technological innovation.',
    eligibilityRequirements: [
      'High school diploma with minimum 90% aggregate score or 3.8 GPA',
      'Strong performance in Mathematics and Physics national examinations',
      'Resident citizen or permanent resident eligible for local higher education',
    ],
    benefits: [
      'Full 4-year undergraduate tuition waiver',
      'Annual $3,500 textbook, laptop, and certification stipend',
      'Guaranteed summer software engineering internship placement',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'High School Transcripts',
      'High School Graduation Certificate',
    ],
  },
  {
    title: 'Knight-Hennessy Global Health & Medicine Grant',
    university: 'Stanford University',
    country: 'United States',
    degreeLevel: 'PhD',
    studyField: 'Medicine & Health Sciences',
    fundingType: 'Research Grant',
    amount: '$62,000 / year + Full Tuition',
    deadline: addDays(95),
    isFeatured: false,
    status: 'Open',
    description:
      'Supports doctoral researchers pioneering precision medicine, biomedical informatics, and global public health interventions at Stanford School of Medicine. Includes multidisciplinary cohort workshops and translational research funding.',
    eligibilityRequirements: [
      "Master's or Honours Bachelor's degree in Medicine, Biology, or Bioengineering",
      'Published research paper or substantive laboratory thesis',
      'Strong GRE / MCAT profile (where applicable) and English fluency',
    ],
    benefits: [
      'Full doctoral tuition and laboratory bench fees',
      '$62,000 annual fellowship stipend and relocation grant',
      'Funding for two international medical conferences per year',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Official University Transcripts',
      'Degree Certificates',
      'Doctoral Research Proposal',
    ],
  },
  {
    title: 'MEXT Sustainable Energy Doctoral Fellowship',
    university: 'University of Tokyo',
    country: 'Japan',
    degreeLevel: 'PhD',
    studyField: 'Environmental & Energy Studies',
    fundingType: 'Full Funding',
    amount: '¥148,000 / month + Full Tuition + Airfare',
    deadline: addDays(78),
    isFeatured: false,
    status: 'Open',
    description:
      'Sponsored to advance clean hydrogen systems, solar grid storage, and carbon-neutral urban engineering at the University of Tokyo. Open to international scholars with strong quantitative and experimental research backgrounds.',
    eligibilityRequirements: [
      "Master's degree in Environmental Engineering, Chemistry, or Physics",
      'GPA of 3.5/4.0 or above in graduate coursework',
      'Endorsement letter or research alignment with a UTokyo laboratory',
    ],
    benefits: [
      'Complete exemption from entrance and tuition fees',
      'Monthly living stipend of ¥148,000',
      'Round-trip economy airfare from home country to Tokyo',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Graduate & Undergraduate Transcripts',
      'Degree Certificates',
    ],
  },
  {
    title: 'Lester B. Pearson International Undergraduate Scholarship',
    university: 'University of Toronto',
    country: 'Canada',
    degreeLevel: "Bachelor's",
    studyField: 'Business & Economics',
    fundingType: 'Full Funding',
    amount: 'CAD $65,000 / year (Tuition, Books & Residence)',
    deadline: addDays(50),
    isFeatured: true,
    status: 'Open',
    description:
      'Recognizes exceptional international students who demonstrate outstanding academic achievement, creativity, and leadership within their schools and communities. Covers four years of undergraduate study at the University of Toronto.',
    eligibilityRequirements: [
      'Currently in final year of secondary school or recently graduated',
      'Minimum 92% academic average in core subjects',
      'Demonstrated extracurricular leadership and social impact',
    ],
    benefits: [
      'Four-year full international undergraduate tuition',
      'On-campus residence and meal plan for all four years',
      'Incidental fees and textbook allowance included',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Secondary School Transcripts',
      'School Nomination / Merit Certificate',
    ],
  },
  {
    title: 'Singapore ASEAN Digital Economy Scholarship',
    university: 'National University of Singapore',
    country: 'Singapore',
    degreeLevel: "Master's",
    studyField: 'Business & Economics',
    fundingType: 'Partial Funding',
    amount: 'SGD 28,000 Tuition Grant + Living Support',
    deadline: addDays(62),
    isFeatured: false,
    status: 'Open',
    description:
      'Tailored for aspiring FinTech architects, digital transformation strategists, and quantitative analysts joining NUS Business School or School of Computing. Combines rigorous financial modeling with Asia-Pacific industry immersion.',
    eligibilityRequirements: [
      "Bachelor's degree with strong quantitative or business background",
      'Minimum 1 year of industry or startup experience preferred',
      'IELTS 7.0 or TOEFL 95+',
    ],
    benefits: [
      'SGD 28,000 tuition fee reduction',
      'Priority access to NUS Enterprise startup incubator',
      'Executive career coaching and regional corporate networking',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'University Transcripts',
      'Bachelor Degree Certificate',
    ],
  },
  {
    title: 'Australia Awards Clean Tech & Climate Scholarship',
    university: 'University of Melbourne',
    country: 'Australia',
    degreeLevel: "Master's",
    studyField: 'Environmental & Energy Studies',
    fundingType: 'Full Funding',
    amount: 'AUD $52,000 / year + Relocation & Stipend',
    deadline: addDays(84),
    isFeatured: false,
    status: 'Open',
    description:
      'Equips emerging environmental leaders with advanced training in climate resilience, water resource engineering, and biodiversity conservation at the University of Melbourne.',
    eligibilityRequirements: [
      "Bachelor's degree in Environmental Science, Civil Engineering, or Geography",
      'Minimum 3.3/4.0 GPA and demonstrated community climate advocacy',
      'English proficiency (IELTS 6.5 overall, no band below 6.0)',
    ],
    benefits: [
      'Full tuition fees for up to 2 years',
      'AUD $3,200/month living allowance and establishment grant',
      'Overseas Student Health Cover (OSHC) and return flights',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Academic Transcripts',
      'Degree Certificate',
    ],
  },
  {
    title: 'National Technical Innovation Diploma Grant',
    university: 'Polytechnic Institute of Applied Sciences',
    country: 'Local / National',
    degreeLevel: 'Diploma',
    studyField: 'Engineering & Technology',
    fundingType: 'Partial Funding',
    amount: '75% Tuition Coverage + Lab Certification Stipend',
    deadline: addDays(28),
    isFeatured: false,
    status: 'Closing Soon',
    description:
      'Supports local technical students enrolling in intensive 2-year applied diplomas in Industrial Automation, Cloud Infrastructure, and Renewable Power Systems.',
    eligibilityRequirements: [
      'Completed secondary education with Mathematics and Science passes',
      'Strong technical aptitude and hands-on workshop interest',
    ],
    benefits: [
      '75% reduction on all diploma tuition fees',
      'Free industry certification exam vouchers (AWS, Cisco, PLC)',
      'Apprenticeship placement with regional engineering firms',
    ],
    requiredDocuments: [
      'Curriculum Vitae (CV)',
      'Secondary School Transcripts',
      'Completion Certificate',
    ],
  },
];

const ensureBootstrapData = async ({ seedDemoStudent = true } = {}) => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@smartscholarship.edu').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
  const adminName = process.env.ADMIN_NAME || 'Platform Administrator';

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      fullName: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      country: 'Global',
    });
    console.log(`Seeded default admin: ${adminEmail}`);
  }

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(defaultCategories);
    console.log(`Seeded ${defaultCategories.length} default categories.`);
  }

  const scholarshipCount = await Scholarship.countDocuments();
  if (scholarshipCount === 0) {
    await Scholarship.insertMany(
      sampleScholarships.map((s) => ({
        ...s,
        createdBy: adminUser._id,
      }))
    );
    console.log(`Seeded ${sampleScholarships.length} sample scholarships.`);
  }

  if (seedDemoStudent) {
    const demoStudentEmail = 'student@smartscholarship.edu';
    const existingStudent = await User.findOne({ email: demoStudentEmail });
    if (!existingStudent) {
      const student = await User.create({
        fullName: 'Aya Mansour',
        email: demoStudentEmail,
        password: 'Student@123456',
        role: 'student',
        country: 'Morocco',
      });
      await StudentProfile.create({
        user: student._id,
        phone: '+212 600 123 456',
        nationality: 'Moroccan',
        currentEducationLevel: "Bachelor's",
        institution: 'Mohammed V University',
        fieldOfStudy: 'Computer Science & AI',
        gpa: '3.85 / 4.0',
        graduationYear: '2026',
        languages: 'English, French, Arabic',
        bio: 'Final-year Computer Science student passionate about distributed systems and AI for healthcare.',
      });
      await Notification.create({
        recipient: student._id,
        title: 'Welcome to Smart Scholarship Platform',
        message: 'Explore featured local and international scholarships tailored to your profile.',
        type: 'system',
      });
      console.log(`Seeded demo student: ${demoStudentEmail}`);
    }
  }
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await ensureBootstrapData({ seedDemoStudent: true });
      console.log('Database seeding completed successfully.');
      process.exit(0);
    } catch (error) {
      console.error('Database seeding failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = { ensureBootstrapData };
