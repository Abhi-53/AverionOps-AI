import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { 
  connectDB, User, Employee, Candidate, Attendance, LeaveBalance, 
  LeaveRequest, SalaryStructure, PayrollRun, Payslip, Project, Task, 
  Asset, Ticket, Document, Notification, AuditLog 
} from '../config/db.js';

dotenv.config();

const defaultPassword = 'EwmSecure@2026';
const defaultPasswordHash = bcrypt.hashSync(defaultPassword, 10);

// ─── 8 Role-based system accounts ───────────────────────────────────────────
const roleUsers = [
  { firstName: 'Super', lastName: 'Admin', email: 'superadmin@ewm.com', role: 'SUPER_ADMIN', department: 'Administration', employeeId: 'EMP001', dob: '1982-03-15', phone: '1111111111', gender: 'Male' },
  { firstName: 'Priya', lastName: 'Sharma', email: 'hrmanager@ewm.com', role: 'HR_MANAGER', department: 'Human Resources', employeeId: 'EMP002', dob: '1986-06-22', phone: '2222222222', gender: 'Female' },
  { firstName: 'Arjun', lastName: 'Mehta', email: 'manager@ewm.com', role: 'MANAGER', department: 'Engineering', employeeId: 'EMP003', dob: '1988-09-10', phone: '3333333333', gender: 'Male' },
  { firstName: 'Divya', lastName: 'Nair', email: 'teamlead@ewm.com', role: 'TEAM_LEAD', department: 'Engineering', employeeId: 'EMP004', dob: '1991-04-05', phone: '4444444444', gender: 'Female' },
  { firstName: 'Rohan', lastName: 'Verma', email: 'employee@ewm.com', role: 'EMPLOYEE', department: 'Engineering', employeeId: 'EMP005', dob: '1995-11-18', phone: '5555555555', gender: 'Male' },
  { firstName: 'Nisha', lastName: 'Kapoor', email: 'financeexecutive@ewm.com', role: 'FINANCE', department: 'Finance', employeeId: 'EMP006', dob: '1989-02-28', phone: '6666666666', gender: 'Female' },
  { firstName: 'Vikram', lastName: 'Singh', email: 'itadmin@ewm.com', role: 'IT_ADMIN', department: 'IT Support', employeeId: 'EMP007', dob: '1990-07-14', phone: '7777777777', gender: 'Male' },
  { firstName: 'Ananya', lastName: 'Bose', email: 'auditor@ewm.com', role: 'AUDITOR', department: 'Compliance', employeeId: 'EMP008', dob: '1985-12-01', phone: '8888888888', gender: 'Female' },
];

// ─── 8 additional realistic employees ───────────────────────────────────────
const extraEmployees = [
  { firstName: 'Kiran', lastName: 'Reddy', email: 'kiran.reddy@ewm.com', role: 'EMPLOYEE', department: 'Engineering', employeeId: 'EMP009', dob: '1997-05-20', phone: '9100000009', gender: 'Male' },
  { firstName: 'Aisha', lastName: 'Khan', email: 'aisha.khan@ewm.com', role: 'EMPLOYEE', department: 'Marketing', employeeId: 'EMP010', dob: '1996-08-12', phone: '9100000010', gender: 'Female' },
  { firstName: 'Ravi', lastName: 'Iyer', email: 'ravi.iyer@ewm.com', role: 'EMPLOYEE', department: 'Sales', employeeId: 'EMP011', dob: '1994-03-07', phone: '9100000011', gender: 'Male' },
  { firstName: 'Sneha', lastName: 'Pillai', email: 'sneha.pillai@ewm.com', role: 'EMPLOYEE', department: 'Finance', employeeId: 'EMP012', dob: '1998-10-25', phone: '9100000012', gender: 'Female' },
  { firstName: 'Manish', lastName: 'Gupta', email: 'manish.gupta@ewm.com', role: 'EMPLOYEE', department: 'IT Support', employeeId: 'EMP013', dob: '1993-01-16', phone: '9100000013', gender: 'Male' },
  { firstName: 'Pooja', lastName: 'Desai', email: 'pooja.desai@ewm.com', role: 'EMPLOYEE', department: 'Human Resources', employeeId: 'EMP014', dob: '1999-07-03', phone: '9100000014', gender: 'Female' },
  { firstName: 'Sameer', lastName: 'Patel', email: 'sameer.patel@ewm.com', role: 'TEAM_LEAD', department: 'Marketing', employeeId: 'EMP015', dob: '1987-11-30', phone: '9100000015', gender: 'Male' },
  { firstName: 'Lakshmi', lastName: 'Naidu', email: 'lakshmi.naidu@ewm.com', role: 'MANAGER', department: 'Sales', employeeId: 'EMP016', dob: '1984-04-18', phone: '9100000016', gender: 'Female' },
];

const defaultUsers = [...roleUsers, ...extraEmployees];

const designationMap = {
  'SUPER_ADMIN': 'Super Administrator',
  'HR_MANAGER': 'HR Manager',
  'MANAGER': 'Engineering Manager',
  'TEAM_LEAD': 'Team Lead',
  'EMPLOYEE': 'Software Engineer',
  'FINANCE': 'Finance Manager',
  'IT_ADMIN': 'IT Systems Administrator',
  'AUDITOR': 'Compliance Auditor'
};

const deptDesignationMap = {
  'Marketing': 'Marketing Specialist',
  'Sales': 'Sales Executive',
  'Finance': 'Financial Analyst',
  'IT Support': 'IT Support Specialist',
  'Human Resources': 'HR Coordinator',
  'Engineering': 'Software Engineer',
  'Compliance': 'Compliance Officer',
  'Administration': 'Administrator'
};

const salaryMap = {
  'SUPER_ADMIN': { basicSalary: 120000, hra: 50000, otherAllowances: 20000, pf: 12000, professionalTax: 200, incomeTax: 18000 },
  'HR_MANAGER': { basicSalary: 60000, hra: 25000, otherAllowances: 10000, pf: 7200, professionalTax: 200, incomeTax: 4500 },
  'MANAGER': { basicSalary: 80000, hra: 32000, otherAllowances: 12000, pf: 9600, professionalTax: 200, incomeTax: 7000 },
  'TEAM_LEAD': { basicSalary: 55000, hra: 22000, otherAllowances: 8000, pf: 6600, professionalTax: 200, incomeTax: 4000 },
  'EMPLOYEE': { basicSalary: 45000, hra: 18000, otherAllowances: 6000, pf: 5400, professionalTax: 200, incomeTax: 2500 },
  'FINANCE': { basicSalary: 62000, hra: 25500, otherAllowances: 9000, pf: 7440, professionalTax: 200, incomeTax: 4800 },
  'IT_ADMIN': { basicSalary: 50000, hra: 20000, otherAllowances: 7000, pf: 6000, professionalTax: 200, incomeTax: 3500 },
  'AUDITOR': { basicSalary: 58000, hra: 24000, otherAllowances: 8500, pf: 6960, professionalTax: 200, incomeTax: 4200 }
};

const gradeMap = {
  'SUPER_ADMIN': 'Grade CXO',
  'HR_MANAGER': 'Grade L3',
  'MANAGER': 'Grade L3',
  'TEAM_LEAD': 'Grade L2',
  'FINANCE': 'Grade L2',
  'IT_ADMIN': 'Grade L2',
  'AUDITOR': 'Grade L2',
  'EMPLOYEE': 'Grade SE'
};

export const seedDatabase = async () => {
  try {
    console.log('[SEED] Checking database and running conditional seed operations...');

    // ─── 1. Users, Employee Profiles, Leave Balances, Salary Structures ──────
    for (const u of defaultUsers) {
      const userData = {
        firstName: u.firstName,
        middleName: '',
        lastName: u.lastName,
        email: u.email.toLowerCase(),
        password: defaultPasswordHash,
        role: u.role,
        department: u.department,
        employeeId: u.employeeId,
        dob: u.dob,
        phone: u.phone,
        emailVerified: true,
        accountStatus: 'ACTIVE',
        status: 'ACTIVE',
        gender: u.gender
      };

      const existingUser = await User.findOne({ email: u.email.toLowerCase() });
      if (!existingUser) {
        await User.create(userData);
      }

      const existingEmployee = await Employee.findOne({ employeeId: u.employeeId });
      if (!existingEmployee) {
        const designation = designationMap[u.role] || deptDesignationMap[u.department] || 'Employee';
        await Employee.create({
          employeeId: u.employeeId,
          personal: {
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            mobile: u.phone,
            address: '14 Technopark Road, Bangalore, Karnataka 560103',
            gender: u.gender,
            bloodGroup: ['O+', 'A+', 'B+', 'AB+', 'O-'][Math.floor(Math.random() * 5)],
            dob: u.dob
          },
          professional: {
            department: u.department,
            designation,
            joiningDate: '2026-01-15',
            managerId: (u.role === 'SUPER_ADMIN' || u.role === 'HR_MANAGER') ? null : 'EMP002',
            employmentType: 'FULL_TIME',
            salaryGrade: gradeMap[u.role] || 'Grade SE'
          },
          status: 'ACTIVE',
          documents: []
        });
      }

      const existingBalance = await LeaveBalance.findOne({ employeeId: u.employeeId });
      if (!existingBalance) {
        await LeaveBalance.create({
          employeeId: u.employeeId,
          balances: {
            casualTotal: 12,
            casualUsed: Math.floor(Math.random() * 4),
            sickTotal: 10,
            sickUsed: Math.floor(Math.random() * 3),
            earnedTotal: 15,
            earnedUsed: Math.floor(Math.random() * 5)
          }
        });
      }

      const existingSalary = await SalaryStructure.findOne({ employeeId: u.employeeId });
      if (!existingSalary) {
        const sal = salaryMap[u.role] || salaryMap['EMPLOYEE'];
        await SalaryStructure.create({
          employeeId: u.employeeId,
          structure: sal
        });
      }
    }
    console.log('[SEED] Users, Employees, Leave Balances, Salary Structures — done.');

    // ─── 2. Candidates ────────────────────────────────────────────────────────
    if (await Candidate.countDocuments({}) === 0) {
      await Candidate.create([
        { id: 'CAN001', name: 'Sameer Sen', email: 'sameer.sen@gmail.com', mobile: '9555123456', resumeUrl: '#', experience: 3.5, skills: ['React', 'Node.js', 'MongoDB'], status: 'SCREENING', aiAnalysis: { score: 85, matchedSkills: ['React', 'Node.js'], missingSkills: ['TypeScript', 'AWS'] }, interviews: [] },
        { id: 'CAN002', name: 'Aisha Roy', email: 'aisha.roy@yahoo.com', mobile: '9555123457', resumeUrl: '#', experience: 5.0, skills: ['Selenium', 'Cypress', 'Vitest'], status: 'INTERVIEW', aiAnalysis: { score: 92, matchedSkills: ['Cypress'], missingSkills: ['CI/CD'] }, interviews: [{ round: 'Technical Round 1', interviewerId: 'EMP002', scheduledAt: '2026-07-08T10:00:00Z', feedback: 'Very strong automation skills', rating: 4.5 }] },
        { id: 'CAN003', name: 'Kabir Khan', email: 'kabir.khan@gmail.com', mobile: '9555123458', resumeUrl: '#', experience: 2.0, skills: ['Python', 'SQL', 'Data Analytics'], status: 'OFFER', aiAnalysis: { score: 78, matchedSkills: ['Python', 'SQL'], missingSkills: ['Pandas'] }, interviews: [] },
        { id: 'CAN004', name: 'Meera Joshi', email: 'meera.joshi@gmail.com', mobile: '9555123459', resumeUrl: '#', experience: 4.0, skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes'], status: 'SCREENING', aiAnalysis: { score: 88, matchedSkills: ['AWS', 'Docker'], missingSkills: ['Helm'] }, interviews: [] },
        { id: 'CAN005', name: 'Akash Das', email: 'akash.das@gmail.com', mobile: '9555123460', resumeUrl: '#', experience: 1.5, skills: ['Vue.js', 'Tailwind CSS', 'GraphQL'], status: 'REJECTED', aiAnalysis: { score: 62, matchedSkills: ['Vue.js'], missingSkills: ['React', 'Next.js'] }, interviews: [] },
      ]);
      console.log('[SEED] Candidates — done.');
    }

    // ─── 3. Attendance Records (last 2 weeks) ─────────────────────────────────
    if (await Attendance.countDocuments({}) === 0) {
      const attendanceDates = ['2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03', '2026-07-06', '2026-07-07', '2026-07-08', '2026-07-09'];
      for (const emp of defaultUsers) {
        for (const date of attendanceDates) {
          const rand = Math.random();
          let status = 'PRESENT', clockIn = '09:00', clockOut = '18:00', workingHours = 9.0, overtime = 0.5;
          if (rand > 0.88) { status = 'ABSENT'; clockIn = null; clockOut = null; workingHours = 0; overtime = 0; }
          else if (rand > 0.78) { status = 'LATE'; clockIn = '09:' + (30 + Math.floor(Math.random() * 30)).toString().padStart(2,'0'); workingHours = 8.25; overtime = 0; }
          await Attendance.create({ id: 'ATT' + Math.random().toString(36).substr(2, 9), employeeId: emp.employeeId, date, clockIn, clockOut, workingHours, overtime, status });
        }
      }
      console.log('[SEED] Attendance records — done.');
    }

    // ─── 4. Leave Requests ────────────────────────────────────────────────────
    if (await LeaveRequest.countDocuments({}) === 0) {
      await LeaveRequest.create([
        { id: 'LV001', employeeId: 'EMP005', leaveType: 'Casual Leave', startDate: '2026-07-10', endDate: '2026-07-11', reason: 'Family function in hometown', status: 'PENDING', approverId: null },
        { id: 'LV002', employeeId: 'EMP004', leaveType: 'Sick Leave', startDate: '2026-07-03', endDate: '2026-07-03', reason: 'High viral fever and body ache', status: 'APPROVED', approverId: 'EMP002' },
        { id: 'LV003', employeeId: 'EMP003', leaveType: 'Earned Leave', startDate: '2026-06-15', endDate: '2026-06-20', reason: 'Annual vacation trip to Ladakh', status: 'APPROVED', approverId: 'EMP001' },
        { id: 'LV004', employeeId: 'EMP009', leaveType: 'Casual Leave', startDate: '2026-07-14', endDate: '2026-07-14', reason: 'Doctor appointment', status: 'PENDING', approverId: null },
        { id: 'LV005', employeeId: 'EMP010', leaveType: 'Sick Leave', startDate: '2026-07-09', endDate: '2026-07-10', reason: 'Food poisoning', status: 'APPROVED', approverId: 'EMP002' },
        { id: 'LV006', employeeId: 'EMP012', leaveType: 'Casual Leave', startDate: '2026-07-16', endDate: '2026-07-17', reason: 'Personal work', status: 'PENDING', approverId: null },
      ]);
      console.log('[SEED] Leave Requests — done.');
    }

    // ─── 5. Payroll Runs & Payslips ───────────────────────────────────────────
    const juneRunId = 'PAY_JUNE_2026';
    const julyRunId = 'PAY_JULY_2026';
    if (await PayrollRun.countDocuments({}) === 0) {
      await PayrollRun.create([
        { id: juneRunId, month: 'June 2026', status: 'RELEASED', generatedBy: 'EMP006', approvedBy: 'EMP001', publishedAt: '2026-06-30T10:00:00.000Z' },
        { id: julyRunId, month: 'July 2026', status: 'DRAFT', generatedBy: 'EMP006', approvedBy: null, publishedAt: null }
      ]);
      for (const u of defaultUsers) {
        const sal = salaryMap[u.role] || salaryMap['EMPLOYEE'];
        const gross = sal.basicSalary + sal.hra + sal.otherAllowances;
        const deductions = sal.pf + sal.professionalTax + sal.incomeTax;
        const net = gross - deductions;
        await Payslip.create([
          { id: 'PS_JUNE_' + u.employeeId, employeeId: u.employeeId, payrollRunId: juneRunId, period: 'June 2026', basicSalary: sal.basicSalary, hra: sal.hra, otherAllowances: sal.otherAllowances, bonus: 5000, overtime: 0, pf: sal.pf, professionalTax: sal.professionalTax, incomeTax: sal.incomeTax, netSalary: net + 5000, status: 'PAID', payslipUrl: '#' },
          { id: 'PS_JULY_' + u.employeeId, employeeId: u.employeeId, payrollRunId: julyRunId, period: 'July 2026', basicSalary: sal.basicSalary, hra: sal.hra, otherAllowances: sal.otherAllowances, bonus: 0, overtime: 0, pf: sal.pf, professionalTax: sal.professionalTax, incomeTax: sal.incomeTax, netSalary: net, status: 'DRAFT', payslipUrl: '#' }
        ]);
      }
      console.log('[SEED] Payroll Runs and Payslips — done.');
    }

    // ─── 6. Projects & Tasks ──────────────────────────────────────────────────
    if (await Project.countDocuments({}) === 0) {
      await Project.create([
        { id: 'PRJ001', name: 'EWM SaaS Platform v2.0', description: 'Full multi-tenant workforce platform with role-based access controls, audit trails, and AI features.', status: 'ACTIVE', category: 'Software Development', managerId: 'EMP003', deadline: '2026-10-31' },
        { id: 'PRJ002', name: 'AI-Powered HR Intelligence', description: 'Implementing local LLM semantic vector indexing for HR policy search and smart scheduling.', status: 'ACTIVE', category: 'AI Research', managerId: 'EMP003', deadline: '2026-09-15' },
        { id: 'PRJ003', name: 'Security Audit & Hardening', description: 'Upgrading database schemas, encryption standards, and RBAC permissions across all modules.', status: 'ON_HOLD', category: 'Compliance', managerId: 'EMP008', deadline: '2026-08-30' },
        { id: 'PRJ004', name: 'Mobile Workforce App', description: 'React Native cross-platform mobile app for remote employee attendance and task management.', status: 'ACTIVE', category: 'Mobile', managerId: 'EMP015', deadline: '2026-11-30' },
        { id: 'PRJ005', name: 'Finance Analytics Dashboard', description: 'Real-time payroll forecasting and budget analysis dashboard for the Finance team.', status: 'COMPLETED', category: 'Finance', managerId: 'EMP016', deadline: '2026-06-30' },
      ]);
      await Task.create([
        { id: 'TSK101', projectId: 'PRJ001', title: 'Complete DB Schema Migrations', assignedTo: 'EMP005', priority: 'HIGH', status: 'IN_PROGRESS', deadline: '2026-07-20', comments: [{ text: 'Mongoose models defined and tested.', author: 'EMP005', timestamp: '2026-07-09T08:00:00.000Z' }] },
        { id: 'TSK102', projectId: 'PRJ001', title: 'Implement JWT Cookie Sessions', assignedTo: 'EMP005', priority: 'MEDIUM', status: 'TODO', deadline: '2026-07-25', comments: [] },
        { id: 'TSK103', projectId: 'PRJ002', title: 'Vector Embeddings API Setup', assignedTo: 'EMP004', priority: 'HIGH', status: 'REVIEW', deadline: '2026-07-15', comments: [{ text: 'API working on local environment.', author: 'EMP004', timestamp: '2026-07-08T14:30:00.000Z' }] },
        { id: 'TSK104', projectId: 'PRJ003', title: 'Audit Vector Database safety', assignedTo: 'EMP008', priority: 'LOW', status: 'TODO', deadline: '2026-08-01', comments: [] },
        { id: 'TSK105', projectId: 'PRJ001', title: 'OAuth2 Verification Controls', assignedTo: 'EMP007', priority: 'HIGH', status: 'IN_PROGRESS', deadline: '2026-07-18', comments: [] },
        { id: 'TSK106', projectId: 'PRJ004', title: 'Mobile UI Component Library', assignedTo: 'EMP009', priority: 'MEDIUM', status: 'IN_PROGRESS', deadline: '2026-08-10', comments: [] },
        { id: 'TSK107', projectId: 'PRJ004', title: 'Offline Sync Architecture', assignedTo: 'EMP015', priority: 'HIGH', status: 'TODO', deadline: '2026-09-01', comments: [] },
      ]);
      console.log('[SEED] Projects and Tasks — done.');
    }

    // ─── 7. Assets & Tickets ──────────────────────────────────────────────────
    if (await Asset.countDocuments({}) === 0) {
      await Asset.create([
        { id: 'AST001', assetTag: 'AST-MBP-001', name: 'MacBook Pro M3 Max', category: 'Hardware', model: 'MacBook Pro 16" (M3 Max)', serialNumber: 'C02XYZ123MB', assignedTo: 'EMP005', status: 'ASSIGNED' },
        { id: 'AST002', assetTag: 'AST-MON-002', name: 'Dell UltraSharp 32" 4K', category: 'Monitor', model: 'U3223QE', serialNumber: 'CN088XYZZ2', assignedTo: 'EMP005', status: 'ASSIGNED' },
        { id: 'AST003', assetTag: 'AST-LNV-003', name: 'ThinkPad T14 Gen 4', category: 'Hardware', model: 'Lenovo T14 Gen 4 AMD', serialNumber: 'L3N12456Y', assignedTo: 'EMP004', status: 'ASSIGNED' },
        { id: 'AST004', assetTag: 'AST-YBK-004', name: 'YubiKey 5C NFC', category: 'Security Key', model: 'YubiKey 5C NFC', serialNumber: 'YK9876543', assignedTo: null, status: 'AVAILABLE' },
        { id: 'AST005', assetTag: 'AST-LNV-005', name: 'Lenovo IdeaPad 5 Pro', category: 'Hardware', model: 'IdeaPad 5 Pro 14', serialNumber: 'L5P0001456', assignedTo: 'EMP009', status: 'ASSIGNED' },
        { id: 'AST006', assetTag: 'AST-KBD-006', name: 'Logitech MX Keys S', category: 'Peripheral', model: 'MX Keys S Wireless', serialNumber: 'LGK789900', assignedTo: 'EMP003', status: 'ASSIGNED' },
        { id: 'AST007', assetTag: 'AST-RTR-007', name: 'Cisco RV340 Router', category: 'Network', model: 'RV340 Dual WAN', serialNumber: 'CSC9001112', assignedTo: null, status: 'AVAILABLE' },
      ]);
      console.log('[SEED] Assets — done.');
    }

    if (await Ticket.countDocuments({}) === 0) {
      await Ticket.create([
        { id: 'TCK201', raisedBy: 'EMP005', category: 'IT', subject: 'MacBook keyboard spacebar sticky', description: 'The spacebar key of my MacBook Pro is sticky and often registers double-presses.', priority: 'MEDIUM', status: 'IN_PROGRESS', assignedTo: 'EMP007', comments: [{ text: 'IT support has ordered a replacement keycap kit. ETA 3 days.', author: 'EMP007', timestamp: '2026-07-09T10:15:00.000Z' }] },
        { id: 'TCK202', raisedBy: 'EMP004', category: 'HR', subject: 'PF Account UAN link failure', description: 'Unable to link EPF UAN with payroll portal. Getting validation error on submission.', priority: 'HIGH', status: 'OPEN', assignedTo: null, comments: [] },
        { id: 'TCK203', raisedBy: 'EMP009', category: 'IT', subject: 'VPN access issues from home network', description: 'Cannot connect to EWM corporate VPN from home. Authentication fails with Error 619.', priority: 'HIGH', status: 'OPEN', assignedTo: 'EMP007', comments: [] },
        { id: 'TCK204', raisedBy: 'EMP010', category: 'HR', subject: 'Leave encashment policy clarification', description: 'Need official clarification on earned leave encashment policy for FY 2026.', priority: 'LOW', status: 'RESOLVED', assignedTo: 'EMP002', comments: [{ text: 'Sent official policy document via email. Leave encashment is processed in Q4.', author: 'EMP002', timestamp: '2026-07-08T15:00:00.000Z' }] },
        { id: 'TCK205', raisedBy: 'EMP012', category: 'IT', subject: 'Excel crashes on large pivot tables', description: 'Microsoft Excel 365 crashes consistently when opening pivot tables larger than 50,000 rows.', priority: 'MEDIUM', status: 'OPEN', assignedTo: null, comments: [] },
        { id: 'TCK206', raisedBy: 'EMP003', category: 'IT', subject: 'Request: Additional RAM for workstation', description: 'Requesting upgrade from 16GB to 32GB RAM for running local Docker containers.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP007', comments: [] },
        { id: 'TCK207', raisedBy: 'EMP013', category: 'IT', subject: 'Printer connectivity lost', description: 'HP LaserJet M404dn lost network connection. Shows offline on all workstations in IT Support.', priority: 'LOW', status: 'CLOSED', assignedTo: 'EMP007', comments: [{ text: 'Printer firmware updated and reconnected to office WiFi. Resolved.', author: 'EMP007', timestamp: '2026-07-07T16:00:00.000Z' }] },
        { id: 'TCK208', raisedBy: 'EMP014', category: 'HR', subject: 'Incorrect payslip for June 2026', description: 'June 2026 payslip shows wrong HRA amount — ₹23,500 instead of ₹25,000.', priority: 'HIGH', status: 'IN_PROGRESS', assignedTo: 'EMP006', comments: [{ text: 'Finance team reviewing the discrepancy. Will issue revised payslip by EOD.', author: 'EMP006', timestamp: '2026-07-09T11:00:00.000Z' }] },
        { id: 'TCK209', raisedBy: 'EMP011', category: 'IT', subject: 'CRM access permission denied', description: 'Unable to access Salesforce CRM dashboard. Permission denied error for "Sales_Reports_2026" folder.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP007', comments: [] },
        { id: 'TCK210', raisedBy: 'EMP016', category: 'HR', subject: 'Team leave overlap approval needed', description: 'Three sales team members applied for leave on the same week. Need guidance on approval policy.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP002', comments: [] },
      ]);
      console.log('[SEED] Tickets — done.');
    }

    // ─── 8. Documents ─────────────────────────────────────────────────────────
    if (await Document.countDocuments({}) === 0) {
      await Document.create([
        { id: 'DOC001', fileName: 'EWM_Global_Code_Of_Conduct_2026.pdf', category: 'Compliance', size: '1.2 MB', uploadedAt: '2026-01-10', visibility: 'ORGANIZATION', ownerId: 'EMP001' },
        { id: 'DOC002', fileName: 'Engineering_Git_Branching_SOP_v3.docx', category: 'Technical Specs', size: '540 KB', uploadedAt: '2026-03-15', visibility: 'DEPARTMENT', ownerId: 'EMP003' },
        { id: 'DOC003', fileName: 'July_2026_Compliance_Review.xlsx', category: 'Compliance', size: '2.5 MB', uploadedAt: '2026-07-05', visibility: 'PRIVATE', ownerId: 'EMP008' },
        { id: 'DOC004', fileName: 'Employee_Onboarding_Handbook.pdf', category: 'HR Policy', size: '3.1 MB', uploadedAt: '2026-01-05', visibility: 'ORGANIZATION', ownerId: 'EMP002' },
        { id: 'DOC005', fileName: 'Q2_Finance_Budget_Forecast.xlsx', category: 'Finance', size: '890 KB', uploadedAt: '2026-04-01', visibility: 'DEPARTMENT', ownerId: 'EMP006' },
        { id: 'DOC006', fileName: 'Security_Access_Policy_v2.pdf', category: 'Security', size: '780 KB', uploadedAt: '2026-02-14', visibility: 'ORGANIZATION', ownerId: 'EMP007' },
      ]);
      console.log('[SEED] Documents — done.');
    }

    // ─── 9. Notifications ─────────────────────────────────────────────────────
    if (await Notification.countDocuments({}) === 0) {
      await Notification.create([
        { id: 'NTF301', recipientId: 'EMP001', type: 'INFO', title: 'System Seed Completed', message: 'EWM Platform database has been seeded with enterprise sample data.', isRead: false, createdAt: new Date().toISOString() },
        { id: 'NTF302', recipientId: 'EMP002', type: 'LEAVE', title: 'New Leave Application — Rohan Verma', message: 'EMP005 (Rohan Verma) applied for Casual Leave from July 10–11.', isRead: false, createdAt: new Date().toISOString() },
        { id: 'NTF303', recipientId: 'EMP002', type: 'LEAVE', title: 'New Leave Application — Kiran Reddy', message: 'EMP009 (Kiran Reddy) applied for Casual Leave on July 14.', isRead: false, createdAt: new Date().toISOString() },
        { id: 'NTF304', recipientId: 'EMP005', type: 'TASK', title: 'Task Assigned: DB Schema Migrations', message: 'You have been assigned task "Complete DB Schema Migrations" on project EWM SaaS Platform v2.0.', isRead: false, createdAt: new Date().toISOString() },
        { id: 'NTF305', recipientId: 'EMP007', type: 'TASK', title: 'New IT Ticket — EMP009', message: 'EMP009 raised an IT ticket: "VPN access issues from home network" — Priority: HIGH.', isRead: false, createdAt: new Date().toISOString() },
        { id: 'NTF306', recipientId: 'EMP001', type: 'INFO', title: 'Payroll Draft Generated — July 2026', message: 'Finance Executive Nisha Kapoor generated a draft payroll run for July 2026. Awaiting approval.', isRead: true, createdAt: new Date(Date.now() - 24*60*60*1000).toISOString() },
      ]);
      console.log('[SEED] Notifications — done.');
    }

    // ─── 10. Audit Logs (comprehensive) ──────────────────────────────────────
    if (await AuditLog.countDocuments({}) === 0) {
      const now = new Date();
      const ago = (mins) => new Date(now.getTime() - mins * 60 * 1000).toISOString();

      await AuditLog.create([
        { actorId: 'EMP001', actorName: 'Super Admin', action: 'SYSTEM_SEED', entityType: 'Database', entityId: 'ewmplatform', details: 'Initial enterprise database seed completed. 16 users, 7 projects, 10 tickets seeded.', ip: '127.0.0.1', timestamp: ago(1) },
        { actorId: 'EMP001', actorName: 'Super Admin', action: 'USER_LOGIN', entityType: 'User', entityId: 'EMP001', details: 'Super Admin logged in from Admin Console successfully.', ip: '203.45.67.90', timestamp: ago(5) },
        { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'USER_LOGIN', entityType: 'User', entityId: 'EMP002', details: 'HR Manager logged in. Session token issued.', ip: '192.168.1.101', timestamp: ago(12) },
        { actorId: 'EMP006', actorName: 'Nisha Kapoor', action: 'PAYROLL_GENERATE', entityType: 'Payroll', entityId: 'PAY_JULY_2026', details: 'Generated payroll draft for July 2026 covering 16 active employees.', ip: '192.168.1.114', timestamp: ago(25) },
        { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'LEAVE_APPROVE', entityType: 'LeaveRequest', entityId: 'LV002', details: 'Approved Sick Leave for Divya Nair (EMP004) — July 3, 2026.', ip: '192.168.1.101', timestamp: ago(45) },
        { actorId: 'EMP007', actorName: 'Vikram Singh', action: 'ASSET_ASSIGN', entityType: 'Asset', entityId: 'AST001', details: 'Assigned MacBook Pro M3 Max (AST-MBP-001) to Rohan Verma (EMP005).', ip: '192.168.1.107', timestamp: ago(60) },
        { actorId: 'EMP003', actorName: 'Arjun Mehta', action: 'PROJECT_CREATE', entityType: 'Project', entityId: 'PRJ004', details: 'Created project "Mobile Workforce App" with deadline Nov 30, 2026.', ip: '192.168.1.103', timestamp: ago(80) },
        { actorId: 'EMP001', actorName: 'Super Admin', action: 'IMPERSONATION_START', entityType: 'User', entityId: 'EMP005', details: 'Super Admin started impersonation session for Rohan Verma (EMPLOYEE).', ip: '203.45.67.90', timestamp: ago(120) },
        { actorId: 'EMP001', actorName: 'Super Admin', action: 'IMPERSONATION_STOP', entityType: 'User', entityId: 'EMP005', details: 'Impersonation session ended. Returned to Super Admin context.', ip: '203.45.67.90', timestamp: ago(115) },
        { actorId: 'EMP008', actorName: 'Ananya Bose', action: 'DOCUMENT_UPLOAD', entityType: 'Document', entityId: 'DOC003', details: 'Uploaded July_2026_Compliance_Review.xlsx to Compliance vault.', ip: '192.168.1.108', timestamp: ago(150) },
        { actorId: 'EMP005', actorName: 'Rohan Verma', action: 'TICKET_RAISE', entityType: 'Ticket', entityId: 'TCK201', details: 'Raised IT ticket: MacBook keyboard spacebar sticky. Priority: MEDIUM.', ip: '192.168.1.105', timestamp: ago(180) },
        { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'EMPLOYEE_INVITE', entityType: 'Employee', entityId: 'EMP016', details: 'Created employee profile for Lakshmi Naidu (EMP016) — Sales Manager.', ip: '192.168.1.101', timestamp: ago(240) },
        { actorId: 'EMP006', actorName: 'Nisha Kapoor', action: 'PAYROLL_APPROVE', entityType: 'Payroll', entityId: 'PAY_JUNE_2026', details: 'Approved and released payroll for June 2026. 16 payslips disbursed.', ip: '192.168.1.114', timestamp: ago(300) },
        { actorId: 'EMP001', actorName: 'Super Admin', action: 'ROLE_CHANGE', entityType: 'User', entityId: 'EMP015', details: 'Updated role for Sameer Patel (EMP015) from EMPLOYEE to TEAM_LEAD.', ip: '203.45.67.90', timestamp: ago(360) },
        { actorId: 'EMP007', actorName: 'Vikram Singh', action: 'TICKET_RESOLVE', entityType: 'Ticket', entityId: 'TCK207', details: 'Resolved IT ticket TCK207: HP LaserJet printer firmware update applied.', ip: '192.168.1.107', timestamp: ago(420) },
        { actorId: 'EMP003', actorName: 'Arjun Mehta', action: 'TASK_ASSIGN', entityType: 'Task', entityId: 'TSK106', details: 'Assigned task "Mobile UI Component Library" to Kiran Reddy (EMP009).', ip: '192.168.1.103', timestamp: ago(480) },
        { actorId: 'EMP008', actorName: 'Ananya Bose', action: 'AUDIT_SYNC', entityType: 'Database', entityId: 'ewmplatform', details: 'Auditor triggered cryptographic ledger integrity check. All log hashes verified.', ip: '192.168.1.108', timestamp: ago(540) },
        { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'CANDIDATE_ADVANCE', entityType: 'Candidate', entityId: 'CAN002', details: 'Advanced candidate Aisha Roy to INTERVIEW stage. Technical round scheduled.', ip: '192.168.1.101', timestamp: ago(600) },
      ]);
      console.log('[SEED] Audit Logs (18 entries) — done.');
    }

    console.log('[SEED] All conditional seed operations completed successfully!');
  } catch (error) {
    console.error('[SEED] Error during database seeding:', error);
    throw error;
  }
};

// CLI execution
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      await mongoose.disconnect();
      console.log('[SEED] Script completed. Database disconnected.');
      process.exit(0);
    } catch (err) {
      console.error('[SEED] Script failed:', err);
      process.exit(1);
    }
  })();
}
