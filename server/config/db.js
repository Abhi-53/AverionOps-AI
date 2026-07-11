import mongoose from 'mongoose';
import dns from 'dns';
import bcrypt from 'bcryptjs';

export let useMockMode = false;

// Mock database storage
export const store = {
  User: [],
  Employee: [],
  Candidate: [],
  Attendance: [],
  LeaveBalance: [],
  LeaveRequest: [],
  SalaryStructure: [],
  PayrollRun: [],
  Payslip: [],
  Project: [],
  Task: [],
  Asset: [],
  Ticket: [],
  Document: [],
  Notification: [],
  AuditLog: []
};

// Helper to match queries in-memory
const matchesQuery = (item, query) => {
  if (!query) return true;
  for (let key in query) {
    let val = query[key];
    if (key.includes('.')) {
      const parts = key.split('.');
      let current = item;
      for (let part of parts) {
        current = current ? current[part] : undefined;
      }
      if (current !== val) return false;
      continue;
    }
    if (key === '_id' || key === 'employeeId' || key === 'email') {
      if (item[key]?.toString().toLowerCase() !== val?.toString().toLowerCase()) {
        return false;
      }
    } else {
      if (item[key] !== val) return false;
    }
  }
  return true;
};

// Helper to apply updates in-memory
const applyUpdate = (item, update) => {
  if (!update) return item;
  if (update.$set) {
    for (let key in update.$set) {
      item[key] = update.$set[key];
    }
  } else {
    for (let key in update) {
      if (!key.startsWith('$')) {
        item[key] = update[key];
      }
    }
  }
  item.updatedAt = new Date().toISOString();
  return item;
};

// Chainable mock query
class MockQuery {
  constructor(promise) {
    this.promise = promise;
  }
  then(onResolve, onReject) {
    return this.promise.then(onResolve, onReject);
  }
  catch(onReject) {
    return this.promise.catch(onReject);
  }
  sort() { return this; }
  limit(n) {
    this.promise = this.promise.then(arr => Array.isArray(arr) ? arr.slice(0, n) : arr);
    return this;
  }
  select() { return this; }
  populate() { return this; }
  lean() { return this; }
  exec() { return this.promise; }
}

class MockModelInstance {
  constructor(modelName, data) {
    this._modelName = modelName;
    Object.assign(this, data);
    if (!this._id) {
      this._id = `${modelName.toLowerCase()}_${Math.random().toString(36).substring(2, 9)}`;
    }
    if (!this.createdAt) {
      this.createdAt = new Date().toISOString();
    }
    this.updatedAt = new Date().toISOString();
  }

  async save() {
    const list = store[this._modelName];
    const idx = list.findIndex(item => item._id === this._id);
    const dataToSave = { ...this };
    delete dataToSave._modelName;
    if (idx >= 0) {
      list[idx] = dataToSave;
    } else {
      list.push(dataToSave);
    }
    return this;
  }
}

class MockModel {
  constructor(name) {
    this.name = name;
  }
  find(query) {
    const list = store[this.name] || [];
    const results = list.filter(item => matchesQuery(item, query)).map(item => new MockModelInstance(this.name, item));
    return new MockQuery(Promise.resolve(results));
  }
  findOne(query) {
    const list = store[this.name] || [];
    const found = list.find(item => matchesQuery(item, query));
    return new MockQuery(Promise.resolve(found ? new MockModelInstance(this.name, found) : null));
  }
  findById(id) {
    const list = store[this.name] || [];
    const found = list.find(item => item._id === id || item.employeeId === id);
    return new MockQuery(Promise.resolve(found ? new MockModelInstance(this.name, found) : null));
  }
  async create(doc) {
    const docs = Array.isArray(doc) ? doc : [doc];
    const created = docs.map(d => {
      const inst = new MockModelInstance(this.name, d);
      store[this.name].push({ ...inst });
      return inst;
    });
    return Array.isArray(doc) ? created : created[0];
  }
  async deleteMany(query) {
    const list = store[this.name] || [];
    const len = list.length;
    store[this.name] = list.filter(item => !matchesQuery(item, query));
    return { deletedCount: len - store[this.name].length };
  }
  async deleteOne(query) {
    const list = store[this.name] || [];
    const idx = list.findIndex(item => matchesQuery(item, query));
    if (idx >= 0) {
      list.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  }
  async updateMany(query, update) {
    let count = 0;
    (store[this.name] || []).forEach(item => {
      if (matchesQuery(item, query)) {
        applyUpdate(item, update);
        count++;
      }
    });
    return { matchedCount: count, modifiedCount: count };
  }
  async updateOne(query, update) {
    const found = (store[this.name] || []).find(item => matchesQuery(item, query));
    if (found) {
      applyUpdate(found, update);
      return { matchedCount: 1, modifiedCount: 1 };
    }
    return { matchedCount: 0, modifiedCount: 0 };
  }
  findOneAndUpdate(query, update, options = {}) {
    let found = (store[this.name] || []).find(item => matchesQuery(item, query));
    if (!found && options.upsert) {
      found = { _id: `${this.name.toLowerCase()}_${Math.random().toString(36).substring(2, 9)}` };
      store[this.name].push(found);
    }
    if (found) {
      applyUpdate(found, update);
      return new MockQuery(Promise.resolve(new MockModelInstance(this.name, found)));
    }
    return new MockQuery(Promise.resolve(null));
  }
  findByIdAndUpdate(id, update, options = {}) {
    return this.findOneAndUpdate({ _id: id }, update, options);
  }
  async countDocuments(query) {
    return (store[this.name] || []).filter(item => matchesQuery(item, query)).length;
  }
  aggregate() {
    return new MockQuery(Promise.resolve(store[this.name] || []));
  }
}

// Seed the In-Memory store with comprehensive enterprise data
const seedStore = () => {
  console.log('[DB] Seeding in-memory mock database store with enterprise data...');
  const hashedPassword = bcrypt.hashSync('EwmSecure@2026', 10);

  const allUsers = [
    { role: 'SUPER_ADMIN', email: 'superadmin@ewm.com', firstName: 'Super', lastName: 'Admin', dept: 'Administration', empId: 'EMP001', gender: 'Male', dob: '1982-03-15', phone: '1111111111' },
    { role: 'HR_MANAGER', email: 'hrmanager@ewm.com', firstName: 'Priya', lastName: 'Sharma', dept: 'Human Resources', empId: 'EMP002', gender: 'Female', dob: '1986-06-22', phone: '2222222222' },
    { role: 'MANAGER', email: 'manager@ewm.com', firstName: 'Arjun', lastName: 'Mehta', dept: 'Engineering', empId: 'EMP003', gender: 'Male', dob: '1988-09-10', phone: '3333333333' },
    { role: 'TEAM_LEAD', email: 'teamlead@ewm.com', firstName: 'Divya', lastName: 'Nair', dept: 'Engineering', empId: 'EMP004', gender: 'Female', dob: '1991-04-05', phone: '4444444444' },
    { role: 'EMPLOYEE', email: 'employee@ewm.com', firstName: 'Rohan', lastName: 'Verma', dept: 'Engineering', empId: 'EMP005', gender: 'Male', dob: '1995-11-18', phone: '5555555555' },
    { role: 'FINANCE', email: 'financeexecutive@ewm.com', firstName: 'Nisha', lastName: 'Kapoor', dept: 'Finance', empId: 'EMP006', gender: 'Female', dob: '1989-02-28', phone: '6666666666' },
    { role: 'IT_ADMIN', email: 'itadmin@ewm.com', firstName: 'Vikram', lastName: 'Singh', dept: 'IT Support', empId: 'EMP007', gender: 'Male', dob: '1990-07-14', phone: '7777777777' },
    { role: 'AUDITOR', email: 'auditor@ewm.com', firstName: 'Ananya', lastName: 'Bose', dept: 'Compliance', empId: 'EMP008', gender: 'Female', dob: '1985-12-01', phone: '8888888888' },
    { role: 'EMPLOYEE', email: 'kiran.reddy@ewm.com', firstName: 'Kiran', lastName: 'Reddy', dept: 'Engineering', empId: 'EMP009', gender: 'Male', dob: '1997-05-20', phone: '9100000009' },
    { role: 'EMPLOYEE', email: 'aisha.khan@ewm.com', firstName: 'Aisha', lastName: 'Khan', dept: 'Marketing', empId: 'EMP010', gender: 'Female', dob: '1996-08-12', phone: '9100000010' },
    { role: 'EMPLOYEE', email: 'ravi.iyer@ewm.com', firstName: 'Ravi', lastName: 'Iyer', dept: 'Sales', empId: 'EMP011', gender: 'Male', dob: '1994-03-07', phone: '9100000011' },
    { role: 'EMPLOYEE', email: 'sneha.pillai@ewm.com', firstName: 'Sneha', lastName: 'Pillai', dept: 'Finance', empId: 'EMP012', gender: 'Female', dob: '1998-10-25', phone: '9100000012' },
    { role: 'EMPLOYEE', email: 'manish.gupta@ewm.com', firstName: 'Manish', lastName: 'Gupta', dept: 'IT Support', empId: 'EMP013', gender: 'Male', dob: '1993-01-16', phone: '9100000013' },
    { role: 'EMPLOYEE', email: 'pooja.desai@ewm.com', firstName: 'Pooja', lastName: 'Desai', dept: 'Human Resources', empId: 'EMP014', gender: 'Female', dob: '1999-07-03', phone: '9100000014' },
    { role: 'TEAM_LEAD', email: 'sameer.patel@ewm.com', firstName: 'Sameer', lastName: 'Patel', dept: 'Marketing', empId: 'EMP015', gender: 'Male', dob: '1987-11-30', phone: '9100000015' },
    { role: 'MANAGER', email: 'lakshmi.naidu@ewm.com', firstName: 'Lakshmi', lastName: 'Naidu', dept: 'Sales', empId: 'EMP016', gender: 'Female', dob: '1984-04-18', phone: '9100000016' },
  ];

  const designationMap = {
    'SUPER_ADMIN': 'Super Administrator', 'HR_MANAGER': 'HR Manager', 'MANAGER': 'Engineering Manager',
    'TEAM_LEAD': 'Team Lead', 'EMPLOYEE': 'Software Engineer', 'FINANCE': 'Finance Manager',
    'IT_ADMIN': 'IT Systems Administrator', 'AUDITOR': 'Compliance Auditor'
  };
  const deptDesig = { Marketing: 'Marketing Specialist', Sales: 'Sales Executive', Finance: 'Financial Analyst', 'IT Support': 'IT Support Specialist', 'Human Resources': 'HR Coordinator' };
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

  allUsers.forEach((u, idx) => {
    const sal = salaryMap[u.role] || salaryMap['EMPLOYEE'];
    const gross = sal.basicSalary + sal.hra + sal.otherAllowances;
    const net = gross - sal.pf - sal.professionalTax - sal.incomeTax;

    store.User.push({ _id: `user_${u.empId}`, firstName: u.firstName, lastName: u.lastName, email: u.email, password: hashedPassword, role: u.role, department: u.dept, employeeId: u.empId, status: 'ACTIVE', accountStatus: 'ACTIVE', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    store.Employee.push({ _id: `emp_${u.empId}`, employeeId: u.empId, personal: { firstName: u.firstName, lastName: u.lastName, email: u.email, mobile: u.phone, address: '14 Technopark Road, Bangalore, KA 560103', gender: u.gender, bloodGroup: 'O+', dob: u.dob }, professional: { department: u.dept, designation: designationMap[u.role] || deptDesig[u.dept] || 'Employee', joiningDate: '2026-01-15', managerId: ['SUPER_ADMIN', 'HR_MANAGER'].includes(u.role) ? null : 'EMP002', employmentType: 'FULL_TIME', salaryGrade: u.role === 'SUPER_ADMIN' ? 'Grade CXO' : 'Grade SE' }, status: 'ACTIVE', documents: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    store.LeaveBalance.push({ _id: `bal_${u.empId}`, employeeId: u.empId, balances: { casualTotal: 12, casualUsed: idx % 4, sickTotal: 10, sickUsed: idx % 3, earnedTotal: 15, earnedUsed: idx % 5 }, updatedAt: new Date().toISOString() });
    store.SalaryStructure.push({ _id: `sal_${u.empId}`, employeeId: u.empId, structure: sal, updatedAt: new Date().toISOString() });

    const attDates = ['2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03', '2026-07-06', '2026-07-07', '2026-07-08', '2026-07-09'];
    attDates.forEach((date, dIdx) => {
      const isLate = Math.random() > 0.8;
      const isAbsent = Math.random() > 0.92;
      store.Attendance.push({ _id: `att_${u.empId}_${date}`, id: `ATT_${u.empId}_${dIdx}`, employeeId: u.empId, date, clockIn: isAbsent ? null : (isLate ? '09:40' : '09:00'), clockOut: isAbsent ? null : '18:00', workingHours: isAbsent ? 0 : (isLate ? 8.25 : 9.0), overtime: isAbsent ? 0 : 0.5, status: isAbsent ? 'ABSENT' : (isLate ? 'LATE' : 'PRESENT'), createdAt: new Date(date).toISOString() });
    });

    store.Payslip.push({ _id: `ps_june_${u.empId}`, id: `PS_JUNE_${u.empId}`, employeeId: u.empId, payrollRunId: 'PAY_JUNE_2026', period: 'June 2026', basicSalary: sal.basicSalary, hra: sal.hra, otherAllowances: sal.otherAllowances, bonus: 5000, overtime: 0, pf: sal.pf, professionalTax: sal.professionalTax, incomeTax: sal.incomeTax, netSalary: net + 5000, status: 'PAID', payslipUrl: '#', createdAt: new Date().toISOString() });
    store.Payslip.push({ _id: `ps_july_${u.empId}`, id: `PS_JULY_${u.empId}`, employeeId: u.empId, payrollRunId: 'PAY_JULY_2026', period: 'July 2026', basicSalary: sal.basicSalary, hra: sal.hra, otherAllowances: sal.otherAllowances, bonus: 0, overtime: 0, pf: sal.pf, professionalTax: sal.professionalTax, incomeTax: sal.incomeTax, netSalary: net, status: 'DRAFT', payslipUrl: '#', createdAt: new Date().toISOString() });
  });

  store.PayrollRun.push({ _id: 'run_june', id: 'PAY_JUNE_2026', month: 'June 2026', status: 'RELEASED', generatedBy: 'EMP006', approvedBy: 'EMP001', publishedAt: '2026-06-30T10:00:00.000Z', createdAt: new Date().toISOString() });
  store.PayrollRun.push({ _id: 'run_july', id: 'PAY_JULY_2026', month: 'July 2026', status: 'DRAFT', generatedBy: 'EMP006', approvedBy: null, publishedAt: null, createdAt: new Date().toISOString() });

  [{ id: 'LV001', employeeId: 'EMP005', leaveType: 'Casual Leave', startDate: '2026-07-10', endDate: '2026-07-11', reason: 'Family function in hometown', status: 'PENDING', approverId: null }, { id: 'LV002', employeeId: 'EMP004', leaveType: 'Sick Leave', startDate: '2026-07-03', endDate: '2026-07-03', reason: 'High viral fever', status: 'APPROVED', approverId: 'EMP002' }, { id: 'LV003', employeeId: 'EMP003', leaveType: 'Earned Leave', startDate: '2026-06-15', endDate: '2026-06-20', reason: 'Annual vacation', status: 'APPROVED', approverId: 'EMP001' }, { id: 'LV004', employeeId: 'EMP009', leaveType: 'Casual Leave', startDate: '2026-07-14', endDate: '2026-07-14', reason: 'Doctor appointment', status: 'PENDING', approverId: null }, { id: 'LV005', employeeId: 'EMP010', leaveType: 'Sick Leave', startDate: '2026-07-09', endDate: '2026-07-10', reason: 'Food poisoning', status: 'APPROVED', approverId: 'EMP002' }, { id: 'LV006', employeeId: 'EMP012', leaveType: 'Casual Leave', startDate: '2026-07-16', endDate: '2026-07-17', reason: 'Personal work', status: 'PENDING', approverId: null }].forEach(l => store.LeaveRequest.push({ _id: `leave_${l.id}`, ...l, createdAt: new Date().toISOString() }));

  [{ id: 'CAN001', name: 'Sameer Sen', email: 'sameer.sen@gmail.com', mobile: '9555123456', experience: 3.5, skills: ['React', 'Node.js', 'MongoDB'], status: 'SCREENING', aiAnalysis: { score: 85, matchedSkills: ['React', 'Node.js'], missingSkills: ['TypeScript'] }, interviews: [] }, { id: 'CAN002', name: 'Aisha Roy', email: 'aisha.roy@yahoo.com', mobile: '9555123457', experience: 5.0, skills: ['Selenium', 'Cypress', 'Vitest'], status: 'INTERVIEW', aiAnalysis: { score: 92, matchedSkills: ['Cypress'], missingSkills: ['CI/CD'] }, interviews: [{ round: 'Technical Round 1', scheduledAt: '2026-07-08T10:00:00Z', feedback: 'Strong skills', rating: 4.5 }] }, { id: 'CAN003', name: 'Kabir Khan', email: 'kabir.khan@gmail.com', mobile: '9555123458', experience: 2.0, skills: ['Python', 'SQL'], status: 'OFFER', aiAnalysis: { score: 78, matchedSkills: ['Python', 'SQL'], missingSkills: ['Pandas'] }, interviews: [] }, { id: 'CAN004', name: 'Meera Joshi', email: 'meera.joshi@gmail.com', mobile: '9555123459', experience: 4.0, skills: ['AWS', 'Terraform', 'Docker'], status: 'SCREENING', aiAnalysis: { score: 88, matchedSkills: ['AWS', 'Docker'], missingSkills: ['Helm'] }, interviews: [] }, { id: 'CAN005', name: 'Akash Das', email: 'akash.das@gmail.com', mobile: '9555123460', experience: 1.5, skills: ['Vue.js', 'Tailwind CSS'], status: 'REJECTED', aiAnalysis: { score: 62, matchedSkills: ['Vue.js'], missingSkills: ['React'] }, interviews: [] }].forEach(c => store.Candidate.push({ _id: `cand_${c.id}`, ...c, resumeUrl: '#', createdAt: new Date().toISOString() }));

  [{ id: 'PRJ001', name: 'EWM SaaS Platform v2.0', description: 'Full multi-tenant workforce platform.', status: 'ACTIVE', category: 'Software Development', managerId: 'EMP003', deadline: '2026-10-31' }, { id: 'PRJ002', name: 'AI-Powered HR Intelligence', description: 'LLM semantic vector indexing for HR policy.', status: 'ACTIVE', category: 'AI Research', managerId: 'EMP003', deadline: '2026-09-15' }, { id: 'PRJ003', name: 'Security Audit & Hardening', description: 'Upgrading RBAC and encryption.', status: 'ON_HOLD', category: 'Compliance', managerId: 'EMP008', deadline: '2026-08-30' }, { id: 'PRJ004', name: 'Mobile Workforce App', description: 'React Native cross-platform mobile app.', status: 'ACTIVE', category: 'Mobile', managerId: 'EMP015', deadline: '2026-11-30' }, { id: 'PRJ005', name: 'Finance Analytics Dashboard', description: 'Real-time payroll forecasting.', status: 'COMPLETED', category: 'Finance', managerId: 'EMP016', deadline: '2026-06-30' }].forEach(p => store.Project.push({ _id: `proj_${p.id}`, ...p, createdAt: new Date().toISOString() }));

  [{ id: 'TSK101', projectId: 'PRJ001', title: 'Complete DB Schema Migrations', assignedTo: 'EMP005', priority: 'HIGH', status: 'IN_PROGRESS', deadline: '2026-07-20' }, { id: 'TSK102', projectId: 'PRJ001', title: 'Implement JWT Cookie Sessions', assignedTo: 'EMP005', priority: 'MEDIUM', status: 'TODO', deadline: '2026-07-25' }, { id: 'TSK103', projectId: 'PRJ002', title: 'Vector Embeddings API Setup', assignedTo: 'EMP004', priority: 'HIGH', status: 'REVIEW', deadline: '2026-07-15' }, { id: 'TSK104', projectId: 'PRJ003', title: 'Audit Vector Database', assignedTo: 'EMP008', priority: 'LOW', status: 'TODO', deadline: '2026-08-01' }, { id: 'TSK105', projectId: 'PRJ001', title: 'OAuth2 Verification Controls', assignedTo: 'EMP007', priority: 'HIGH', status: 'IN_PROGRESS', deadline: '2026-07-18' }, { id: 'TSK106', projectId: 'PRJ004', title: 'Mobile UI Component Library', assignedTo: 'EMP009', priority: 'MEDIUM', status: 'IN_PROGRESS', deadline: '2026-08-10' }, { id: 'TSK107', projectId: 'PRJ004', title: 'Offline Sync Architecture', assignedTo: 'EMP015', priority: 'HIGH', status: 'TODO', deadline: '2026-09-01' }].forEach(t => store.Task.push({ _id: `task_${t.id}`, ...t, comments: [], createdAt: new Date().toISOString() }));

  [{ id: 'AST001', assetTag: 'AST-MBP-001', name: 'MacBook Pro M3 Max', category: 'Hardware', model: 'MacBook Pro 16"', serialNumber: 'C02XYZ123MB', assignedTo: 'EMP005', status: 'ASSIGNED' }, { id: 'AST002', assetTag: 'AST-MON-002', name: 'Dell UltraSharp 32" 4K', category: 'Monitor', model: 'U3223QE', serialNumber: 'CN088XYZZ2', assignedTo: 'EMP005', status: 'ASSIGNED' }, { id: 'AST003', assetTag: 'AST-LNV-003', name: 'ThinkPad T14 Gen 4', category: 'Hardware', model: 'Lenovo T14 Gen 4', serialNumber: 'L3N12456Y', assignedTo: 'EMP004', status: 'ASSIGNED' }, { id: 'AST004', assetTag: 'AST-YBK-004', name: 'YubiKey 5C NFC', category: 'Security Key', model: 'YubiKey 5C', serialNumber: 'YK9876543', assignedTo: null, status: 'AVAILABLE' }, { id: 'AST005', assetTag: 'AST-LNV-005', name: 'Lenovo IdeaPad 5 Pro', category: 'Hardware', model: 'IdeaPad 5 Pro 14', serialNumber: 'L5P0001456', assignedTo: 'EMP009', status: 'ASSIGNED' }, { id: 'AST006', assetTag: 'AST-KBD-006', name: 'Logitech MX Keys S', category: 'Peripheral', model: 'MX Keys S', serialNumber: 'LGK789900', assignedTo: 'EMP003', status: 'ASSIGNED' }, { id: 'AST007', assetTag: 'AST-RTR-007', name: 'Cisco RV340 Router', category: 'Network', model: 'RV340 Dual WAN', serialNumber: 'CSC9001112', assignedTo: null, status: 'AVAILABLE' }].forEach(a => store.Asset.push({ _id: `asset_${a.id}`, ...a, createdAt: new Date().toISOString() }));

  [{ id: 'TCK201', raisedBy: 'EMP005', category: 'IT', subject: 'MacBook keyboard spacebar sticky', description: 'Spacebar registers double-presses.', priority: 'MEDIUM', status: 'IN_PROGRESS', assignedTo: 'EMP007', comments: [{ text: 'Replacement keycap ordered.', author: 'EMP007', timestamp: new Date().toISOString() }] }, { id: 'TCK202', raisedBy: 'EMP004', category: 'HR', subject: 'PF Account UAN link failure', description: 'Cannot link EPF UAN with payroll portal.', priority: 'HIGH', status: 'OPEN', assignedTo: null, comments: [] }, { id: 'TCK203', raisedBy: 'EMP009', category: 'IT', subject: 'VPN access issues from home', description: 'Cannot connect to corporate VPN. Error 619.', priority: 'HIGH', status: 'OPEN', assignedTo: 'EMP007', comments: [] }, { id: 'TCK204', raisedBy: 'EMP010', category: 'HR', subject: 'Leave encashment policy', description: 'Need clarification on leave encashment for FY 2026.', priority: 'LOW', status: 'RESOLVED', assignedTo: 'EMP002', comments: [{ text: 'Policy document emailed.', author: 'EMP002', timestamp: new Date().toISOString() }] }, { id: 'TCK205', raisedBy: 'EMP012', category: 'IT', subject: 'Excel crashes on pivot tables', description: 'Excel 365 crashes with >50K rows.', priority: 'MEDIUM', status: 'OPEN', assignedTo: null, comments: [] }, { id: 'TCK206', raisedBy: 'EMP003', category: 'IT', subject: 'RAM upgrade request', description: 'Requesting 16GB to 32GB upgrade.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP007', comments: [] }, { id: 'TCK207', raisedBy: 'EMP013', category: 'IT', subject: 'Printer connectivity lost', description: 'HP LaserJet offline on all workstations.', priority: 'LOW', status: 'CLOSED', assignedTo: 'EMP007', comments: [{ text: 'Firmware updated. Resolved.', author: 'EMP007', timestamp: new Date().toISOString() }] }, { id: 'TCK208', raisedBy: 'EMP014', category: 'HR', subject: 'Incorrect payslip June 2026', description: 'HRA shows wrong amount.', priority: 'HIGH', status: 'IN_PROGRESS', assignedTo: 'EMP006', comments: [{ text: 'Finance reviewing.', author: 'EMP006', timestamp: new Date().toISOString() }] }, { id: 'TCK209', raisedBy: 'EMP011', category: 'IT', subject: 'CRM access denied', description: 'Cannot access Salesforce folder.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP007', comments: [] }, { id: 'TCK210', raisedBy: 'EMP016', category: 'HR', subject: 'Team leave overlap', description: 'Three sales members applied for same week.', priority: 'MEDIUM', status: 'OPEN', assignedTo: 'EMP002', comments: [] }].forEach(t => store.Ticket.push({ _id: `ticket_${t.id}`, ...t, createdAt: new Date().toISOString() }));

  [{ id: 'DOC001', fileName: 'EWM_Global_Code_Of_Conduct_2026.pdf', category: 'Compliance', size: '1.2 MB', uploadedAt: '2026-01-10', visibility: 'ORGANIZATION', ownerId: 'EMP001' }, { id: 'DOC002', fileName: 'Engineering_Git_Branching_SOP_v3.docx', category: 'Technical Specs', size: '540 KB', uploadedAt: '2026-03-15', visibility: 'DEPARTMENT', ownerId: 'EMP003' }, { id: 'DOC003', fileName: 'July_2026_Compliance_Review.xlsx', category: 'Compliance', size: '2.5 MB', uploadedAt: '2026-07-05', visibility: 'PRIVATE', ownerId: 'EMP008' }, { id: 'DOC004', fileName: 'Employee_Onboarding_Handbook.pdf', category: 'HR Policy', size: '3.1 MB', uploadedAt: '2026-01-05', visibility: 'ORGANIZATION', ownerId: 'EMP002' }, { id: 'DOC005', fileName: 'Q2_Finance_Budget_Forecast.xlsx', category: 'Finance', size: '890 KB', uploadedAt: '2026-04-01', visibility: 'DEPARTMENT', ownerId: 'EMP006' }, { id: 'DOC006', fileName: 'Security_Access_Policy_v2.pdf', category: 'Security', size: '780 KB', uploadedAt: '2026-02-14', visibility: 'ORGANIZATION', ownerId: 'EMP007' }].forEach(d => store.Document.push({ _id: `doc_${d.id}`, ...d, createdAt: new Date().toISOString() }));

  [{ id: 'NTF301', recipientId: 'EMP001', type: 'INFO', title: 'System Seed Completed', message: 'EWM Platform seeded with enterprise data.', isRead: false }, { id: 'NTF302', recipientId: 'EMP002', type: 'LEAVE', title: 'New Leave — Rohan Verma', message: 'EMP005 applied for Casual Leave July 10–11.', isRead: false }, { id: 'NTF303', recipientId: 'EMP002', type: 'LEAVE', title: 'New Leave — Kiran Reddy', message: 'EMP009 applied for Casual Leave July 14.', isRead: false }, { id: 'NTF304', recipientId: 'EMP005', type: 'TASK', title: 'Task Assigned', message: 'Assigned "Complete DB Schema Migrations".', isRead: false }, { id: 'NTF305', recipientId: 'EMP007', type: 'TASK', title: 'New IT Ticket — EMP009', message: 'VPN access issues — Priority: HIGH.', isRead: false }].forEach(n => store.Notification.push({ _id: `notif_${n.id}`, ...n, createdAt: new Date().toISOString() }));

  const nowMs = Date.now();
  const ago = (mins) => new Date(nowMs - mins * 60 * 1000).toISOString();
  [{ actorId: 'EMP001', actorName: 'Super Admin', action: 'SYSTEM_SEED', entityType: 'Database', entityId: 'ewmplatform', details: 'Enterprise database seeded with 16 users, 10 tickets, 5 projects.', ip: '127.0.0.1', timestamp: ago(1) }, { actorId: 'EMP001', actorName: 'Super Admin', action: 'USER_LOGIN', entityType: 'User', entityId: 'EMP001', details: 'Super Admin logged in from Admin Console.', ip: '203.45.67.90', timestamp: ago(5) }, { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'USER_LOGIN', entityType: 'User', entityId: 'EMP002', details: 'HR Manager logged in. Session token issued.', ip: '192.168.1.101', timestamp: ago(12) }, { actorId: 'EMP006', actorName: 'Nisha Kapoor', action: 'PAYROLL_GENERATE', entityType: 'Payroll', entityId: 'PAY_JULY_2026', details: 'Generated payroll draft for July 2026 — 16 employees.', ip: '192.168.1.114', timestamp: ago(25) }, { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'LEAVE_APPROVE', entityType: 'LeaveRequest', entityId: 'LV002', details: 'Approved Sick Leave for Divya Nair (EMP004).', ip: '192.168.1.101', timestamp: ago(45) }, { actorId: 'EMP007', actorName: 'Vikram Singh', action: 'ASSET_ASSIGN', entityType: 'Asset', entityId: 'AST001', details: 'Assigned MacBook Pro M3 Max to Rohan Verma (EMP005).', ip: '192.168.1.107', timestamp: ago(60) }, { actorId: 'EMP003', actorName: 'Arjun Mehta', action: 'PROJECT_CREATE', entityType: 'Project', entityId: 'PRJ004', details: 'Created project Mobile Workforce App.', ip: '192.168.1.103', timestamp: ago(80) }, { actorId: 'EMP001', actorName: 'Super Admin', action: 'IMPERSONATION_START', entityType: 'User', entityId: 'EMP005', details: 'Started impersonation session for Rohan Verma.', ip: '203.45.67.90', timestamp: ago(120) }, { actorId: 'EMP001', actorName: 'Super Admin', action: 'IMPERSONATION_STOP', entityType: 'User', entityId: 'EMP005', details: 'Impersonation session ended. Returned to Super Admin.', ip: '203.45.67.90', timestamp: ago(115) }, { actorId: 'EMP008', actorName: 'Ananya Bose', action: 'DOCUMENT_UPLOAD', entityType: 'Document', entityId: 'DOC003', details: 'Uploaded July_2026_Compliance_Review.xlsx.', ip: '192.168.1.108', timestamp: ago(150) }, { actorId: 'EMP005', actorName: 'Rohan Verma', action: 'TICKET_RAISE', entityType: 'Ticket', entityId: 'TCK201', details: 'Raised IT ticket: MacBook keyboard spacebar sticky.', ip: '192.168.1.105', timestamp: ago(180) }, { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'EMPLOYEE_INVITE', entityType: 'Employee', entityId: 'EMP016', details: 'Created employee profile for Lakshmi Naidu (Sales Manager).', ip: '192.168.1.101', timestamp: ago(240) }, { actorId: 'EMP006', actorName: 'Nisha Kapoor', action: 'PAYROLL_APPROVE', entityType: 'Payroll', entityId: 'PAY_JUNE_2026', details: 'Approved and released payroll for June 2026. 16 payslips disbursed.', ip: '192.168.1.114', timestamp: ago(300) }, { actorId: 'EMP001', actorName: 'Super Admin', action: 'ROLE_CHANGE', entityType: 'User', entityId: 'EMP015', details: 'Updated role for Sameer Patel: EMPLOYEE to TEAM_LEAD.', ip: '203.45.67.90', timestamp: ago(360) }, { actorId: 'EMP007', actorName: 'Vikram Singh', action: 'TICKET_RESOLVE', entityType: 'Ticket', entityId: 'TCK207', details: 'Resolved HP LaserJet printer ticket. Firmware update applied.', ip: '192.168.1.107', timestamp: ago(420) }, { actorId: 'EMP003', actorName: 'Arjun Mehta', action: 'TASK_ASSIGN', entityType: 'Task', entityId: 'TSK106', details: 'Assigned Mobile UI Component Library task to EMP009.', ip: '192.168.1.103', timestamp: ago(480) }, { actorId: 'EMP008', actorName: 'Ananya Bose', action: 'AUDIT_SYNC', entityType: 'Database', entityId: 'ewmplatform', details: 'Ledger integrity check complete. All hashes verified.', ip: '192.168.1.108', timestamp: ago(540) }, { actorId: 'EMP002', actorName: 'Priya Sharma', action: 'CANDIDATE_ADVANCE', entityType: 'Candidate', entityId: 'CAN002', details: 'Advanced Aisha Roy to INTERVIEW stage.', ip: '192.168.1.101', timestamp: ago(600) }].forEach((l, i) => store.AuditLog.push({ _id: `log_${i + 1}`, ...l, createdAt: l.timestamp }));

  console.log('[DB] In-memory store seeded:', Object.keys(store).map(k => `${k}: ${store[k].length}`).join(', '));
};



// Connect function — attempts MongoDB Atlas, falls back to in-memory mock only on failure
export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('[DB] MONGODB_URI not set — falling back to In-Memory Mock Mode.');
    useMockMode = true;
    seedStore();
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
    });
    console.log('[DB] Connected to MongoDB Atlas successfully.');
    useMockMode = false;
  } catch (err) {
    console.error('[DB] MongoDB Atlas connection failed:', err.message);
    console.warn('[DB] Falling back to In-Memory Mock Database Mode.');
    useMockMode = true;
    seedStore();
  }
};


// Dynamic Model Wrapper
class DynamicModel {
  constructor(name, schema) {
    this.name = name;
    this.mongooseModel = mongoose.models[name] || mongoose.model(name, schema);
    this.mockModel = new MockModel(name);
  }
  find(query) {
    if (useMockMode) return this.mockModel.find(query);
    return this.mongooseModel.find(query);
  }
  findOne(query) {
    if (useMockMode) return this.mockModel.findOne(query);
    return this.mongooseModel.findOne(query);
  }
  findById(id) {
    if (useMockMode) return this.mockModel.findById(id);
    return this.mongooseModel.findById(id);
  }
  async create(doc) {
    if (useMockMode) return this.mockModel.create(doc);
    return this.mongooseModel.create(doc);
  }
  async insertMany(docs) {
    if (useMockMode) return this.mockModel.create(docs);
    return this.mongooseModel.insertMany(docs);
  }
  async deleteMany(query) {
    if (useMockMode) return this.mockModel.deleteMany(query);
    return this.mongooseModel.deleteMany(query);
  }
  async deleteOne(query) {
    if (useMockMode) return this.mockModel.deleteOne(query);
    return this.mongooseModel.deleteOne(query);
  }
  async updateMany(query, update) {
    if (useMockMode) return this.mockModel.updateMany(query, update);
    return this.mongooseModel.updateMany(query, update);
  }
  async updateOne(query, update) {
    if (useMockMode) return this.mockModel.updateOne(query, update);
    return this.mongooseModel.updateOne(query, update);
  }
  findOneAndUpdate(query, update, options) {
    if (useMockMode) return this.mockModel.findOneAndUpdate(query, update, options);
    return this.mongooseModel.findOneAndUpdate(query, update, options);
  }
  findByIdAndUpdate(id, update, options) {
    if (useMockMode) return this.mockModel.findByIdAndUpdate(id, update, options);
    return this.mongooseModel.findByIdAndUpdate(id, update, options);
  }
  async countDocuments(query) {
    if (useMockMode) return this.mockModel.countDocuments(query);
    return this.mongooseModel.countDocuments(query);
  }
  aggregate(pipeline) {
    if (useMockMode) return this.mockModel.aggregate(pipeline);
    return this.mongooseModel.aggregate(pipeline);
  }
}

// User Schema Design
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  middleName: { type: String, default: '' },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  employeeId: { type: String, required: true, unique: true },
  dob: { type: String },
  phone: { type: String },
  emailVerified: { type: Boolean, default: false },
  accountStatus: { type: String, default: 'PENDING_VERIFICATION' },
  status: { type: String, default: 'PENDING_VERIFICATION' },
  gender: { type: String },
  otpCode: { type: String, default: null },
  otpExpiry: { type: Number, default: null },
  resetOtpCode: { type: String, default: null },
  resetOtpExpiry: { type: Number, default: null }
}, { timestamps: true });

// Exports
const dummySchema = new mongoose.Schema({}, { strict: false, timestamps: true });

export const User = new DynamicModel('User', userSchema);
export const Employee = new DynamicModel('Employee', dummySchema);
export const Candidate = new DynamicModel('Candidate', dummySchema);
export const Attendance = new DynamicModel('Attendance', dummySchema);
export const LeaveBalance = new DynamicModel('LeaveBalance', dummySchema);
export const LeaveRequest = new DynamicModel('LeaveRequest', dummySchema);
export const SalaryStructure = new DynamicModel('SalaryStructure', dummySchema);
export const PayrollRun = new DynamicModel('PayrollRun', dummySchema);
export const Payslip = new DynamicModel('Payslip', dummySchema);
export const Project = new DynamicModel('Project', dummySchema);
export const Task = new DynamicModel('Task', dummySchema);
export const Asset = new DynamicModel('Asset', dummySchema);
export const Ticket = new DynamicModel('Ticket', dummySchema);
export const Document = new DynamicModel('Document', dummySchema);
export const Notification = new DynamicModel('Notification', dummySchema);
export const AuditLog = new DynamicModel('AuditLog', dummySchema);

