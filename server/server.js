import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDB, User, Employee, Candidate, Attendance, LeaveBalance, LeaveRequest, SalaryStructure, PayrollRun, Payslip, Project, Task, Asset, Ticket, Document, Notification, AuditLog } from './config/db.js';
import { seedDatabase } from './scripts/seed.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'ewm_platform_super_secret_jwt_key_2026';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'ewm_platform_refresh_secret_key_2026';

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// --- MONGODB DATABASE HELPERS ---
const readDB = async () => {
  try {
    const [users, employees, candidates, attendance, leaveBalancesDoc, leaveRequests, salaryStructuresDoc, payrollRuns, payslips, projects, tasks, assets, tickets, documents, notifications, auditLogs] = await Promise.all([
      User.find({}).lean(),
      Employee.find({}).lean(),
      Candidate.find({}).lean(),
      Attendance.find({}).lean(),
      LeaveBalance.find({}).lean(),
      LeaveRequest.find({}).lean(),
      SalaryStructure.find({}).lean(),
      PayrollRun.find({}).lean(),
      Payslip.find({}).lean(),
      Project.find({}).lean(),
      Task.find({}).lean(),
      Asset.find({}).lean(),
      Ticket.find({}).lean(),
      Document.find({}).lean(),
      Notification.find({}).lean(),
      AuditLog.find({}).lean()
    ]);

    const leaveBalances = {};
    leaveBalancesDoc.forEach(b => {
      if (b.employeeId) leaveBalances[b.employeeId] = b.balances;
    });

    const salaryStructures = {};
    salaryStructuresDoc.forEach(s => {
      if (s.employeeId) salaryStructures[s.employeeId] = s.structure;
    });

    return {
      users,
      employees,
      candidates,
      attendance,
      leaveBalances,
      leaveRequests,
      salaryStructures,
      payrollRuns,
      payslips,
      projects,
      tasks,
      assets,
      tickets,
      documents,
      notifications,
      auditLogs
    };
  } catch (error) {
    console.error('Error reading MongoDB Atlas database', error);
    return {
      users: [], employees: [], candidates: [], attendance: [],
      leaveBalances: {}, leaveRequests: [], salaryStructures: {},
      payrollRuns: [], payslips: [], projects: [], tasks: [],
      assets: [], tickets: [], documents: [], notifications: [], auditLogs: []
    };
  }
};

const writeDB = async (db) => {
  try {
    await Promise.all([
      Employee.deleteMany({}).then(() => db.employees.length && Employee.insertMany(db.employees)),
      Candidate.deleteMany({}).then(() => db.candidates.length && Candidate.insertMany(db.candidates)),
      Attendance.deleteMany({}).then(() => db.attendance.length && Attendance.insertMany(db.attendance)),
      LeaveBalance.deleteMany({}).then(() => {
        const balancesDocs = Object.keys(db.leaveBalances).map(empId => ({
          employeeId: empId,
          balances: db.leaveBalances[empId]
        }));
        return balancesDocs.length && LeaveBalance.insertMany(balancesDocs);
      }),
      LeaveRequest.deleteMany({}).then(() => db.leaveRequests.length && LeaveRequest.insertMany(db.leaveRequests)),
      SalaryStructure.deleteMany({}).then(() => {
        const structDocs = Object.keys(db.salaryStructures).map(empId => ({
          employeeId: empId,
          structure: db.salaryStructures[empId]
        }));
        return structDocs.length && SalaryStructure.insertMany(structDocs);
      }),
      PayrollRun.deleteMany({}).then(() => db.payrollRuns.length && PayrollRun.insertMany(db.payrollRuns)),
      Payslip.deleteMany({}).then(() => db.payslips.length && Payslip.insertMany(db.payslips)),
      Project.deleteMany({}).then(() => db.projects.length && Project.insertMany(db.projects)),
      Task.deleteMany({}).then(() => db.tasks.length && Task.insertMany(db.tasks)),
      Asset.deleteMany({}).then(() => db.assets.length && Asset.insertMany(db.assets)),
      Ticket.deleteMany({}).then(() => db.tickets.length && Ticket.insertMany(db.tickets)),
      Document.deleteMany({}).then(() => db.documents.length && Document.insertMany(db.documents)),
      Notification.deleteMany({}).then(() => db.notifications.length && Notification.insertMany(db.notifications)),
      AuditLog.deleteMany({}).then(() => db.auditLogs.length && AuditLog.insertMany(db.auditLogs))
    ]);
  } catch (error) {
    console.error('Error synchronizing database with MongoDB Atlas', error);
  }
};

// --- AUTH MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Authentication token missing.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token is invalid or expired.' });
    }
    req.user = user;
    next();
  });
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication token missing.' });
    }
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access forbidden: Insufficient permissions.' });
    }
    next();
  };
};

// --- AUDIT LOGGER HELPER ---
const logAuditServer = (db, actorId, actorName, action, entityType, entityId, details, req) => {
  const ip = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1') : '127.0.0.1';
  const newLog = {
    actorId,
    actorName,
    action,
    entityType,
    entityId,
    details,
    ip,
    timestamp: new Date().toISOString()
  };
  db.auditLogs.unshift(newLog);
};

// --- SYSTEM JOINING NOTIFICATIONS ENGINE ---
const triggerJoiningNotifications = (db, newUser) => {
  const userName = `${newUser.firstName} ${newUser.lastName}`;
  const userId = newUser.employeeId;
  const dept = newUser.department;
  const role = newUser.role;

  // 1. Super Admin notifications
  const superAdmins = db.users.filter(u => u.role === 'SUPER_ADMIN');
  superAdmins.forEach(sa => {
    db.notifications.unshift({
      id: 'NTF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      recipientId: sa.employeeId,
      type: 'INFO',
      title: 'New Account Joined',
      message: `New Employee ${userName} has joined the organization as ${role.replace('_', ' ')}.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });

  // 2. HR Managers notifications
  const hrManagers = db.users.filter(u => u.role === 'HR_MANAGER');
  hrManagers.forEach(hr => {
    db.notifications.unshift({
      id: 'NTF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      recipientId: hr.employeeId,
      type: 'INFO',
      title: 'New Employee Added',
      message: `${userName} has registered and completed verification.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });

  // 3. Department Manager notification
  if (dept) {
    const deptManagers = db.users.filter(u => u.role === 'MANAGER' && u.department === dept);
    deptManagers.forEach(m => {
      db.notifications.unshift({
        id: 'NTF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        recipientId: m.employeeId,
        type: 'INFO',
        title: 'Department Team Member Joined',
        message: `${userName} has joined your department (${dept}).`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    });
  }

  // 4. Team Lead notification
  if (role === 'EMPLOYEE' && dept) {
    const teamLeads = db.users.filter(u => u.role === 'TEAM_LEAD' && u.department === dept);
    teamLeads.forEach(tl => {
      db.notifications.unshift({
        id: 'NTF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        recipientId: tl.employeeId,
        type: 'TASK',
        title: 'New Team Associate',
        message: `${userName} has joined your team under ${dept}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    });
  }
};

// --- AUTH ROUTING ---

// POST: Register User (Create Pending Verification state)
app.post('/api/auth/register', async (req, res) => {
  const {
    firstName, middleName, lastName, email, phone, dob,
    gender, department, role, employeeId, password, confirmPassword, acceptTerms
  } = req.body;

  if (!firstName || !lastName || !email || !phone || !dob || !gender || !department || !role || !password || !confirmPassword || !acceptTerms) {
    return res.status(400).json({ message: 'All required fields must be filled and terms accepted.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({ message: 'Email address already registered.' });
  }

  const db = await readDB();
  const newEmpId = employeeId || 'EMP' + String(db.employees.length + 1).padStart(3, '0');
  
  // Create 6-digit OTP
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = Date.now() + 2 * 60 * 1000; // 2 minutes

  await User.create({
    employeeId: newEmpId,
    firstName,
    middleName: middleName || '',
    lastName,
    email: email.toLowerCase(),
    phone,
    dob,
    gender,
    department,
    role,
    emailVerified: false,
    accountStatus: 'PENDING_VERIFICATION',
    status: 'PENDING_VERIFICATION',
    password: bcrypt.hashSync(password, 10),
    otpCode,
    otpExpiry
  });

  console.log(`[MAIL SIMULATION] Sent OTP to ${email}: ${otpCode}`);

  res.status(201).json({
    message: 'Registration successful. OTP sent to registered email address.',
    email: email.toLowerCase(),
    otpCode // Provided in response for easy development sandbox usage!
  });
});

// POST: Verify OTP
app.post('/api/auth/verify-otp', async (req, res) => {
  const { email, otpCode } = req.body;

  if (!email || !otpCode) {
    return res.status(400).json({ message: 'Email and OTP code are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  if (user.status !== 'PENDING_VERIFICATION') {
    return res.status(400).json({ message: 'Account is already verified.' });
  }

  if (user.otpCode !== otpCode) {
    return res.status(400).json({ message: 'Incorrect OTP code.' });
  }

  if (Date.now() > user.otpExpiry) {
    return res.status(400).json({ message: 'OTP has expired. Please request a new code.' });
  }

  // Activate User
  user.status = 'ACTIVE';
  user.accountStatus = 'ACTIVE';
  user.emailVerified = true;
  user.otpCode = null;
  user.otpExpiry = null;
  await user.save();

  // Fetch all databases/state
  const db = await readDB();

  // Create Employee profile
  const newEmployee = {
    employeeId: user.employeeId,
    personal: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      mobile: user.phone,
      address: 'Onboarding completed self-registration',
      gender: user.gender,
      bloodGroup: 'Not specified',
      dob: user.dob
    },
    professional: {
      department: user.department,
      designation: user.role.replace('_', ' '),
      joiningDate: new Date().toISOString().split('T')[0],
      managerId: 'EMP002', // default manager
      employmentType: 'FULL_TIME',
      salaryGrade: 'Grade SE'
    },
    status: 'ACTIVE',
    documents: []
  };
  
  db.employees.push(newEmployee);
  
  // Set default balances
  db.leaveBalances[user.employeeId] = { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
  
  // Ensure db.users is refreshed from MongoDB for notifications target resolution
  db.users = await User.find({}).lean();
  
  // Trigger system notifications
  triggerJoiningNotifications(db, user);
  
  // Log security audit entry
  logAuditServer(db, 'SYSTEM', 'Onboarding Engine', 'CREATE_EMPLOYEE', 'Employee', user.employeeId, `New Employee Profile created for ${user.firstName} ${user.lastName} after OTP verification.`, req);
  
  await writeDB(db);

  res.status(200).json({ message: 'Account successfully verified and activated. You can now login.' });
});

// POST: Resend OTP
app.post('/api/auth/resend-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  user.otpCode = otpCode;
  user.otpExpiry = Date.now() + 2 * 60 * 1000; // 2 minutes

  await user.save();

  console.log(`[MAIL SIMULATION] Resent OTP to ${email}: ${otpCode}`);

  res.status(200).json({
    message: 'New OTP code sent to your email.',
    otpCode
  });
});

// POST: Login (Includes Role validation)
app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Email, Password, and Role selection are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  if (user.status !== 'ACTIVE') {
    return res.status(403).json({ message: 'Account is pending verification. Please verify your OTP first.' });
  }

  if (user.role !== role) {
    return res.status(403).json({ message: 'Selected role does not match authorized user role.' });
  }

  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  // Generate tokens
  const payload = {
    employeeId: user.employeeId,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role,
    department: user.department
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });

  // Set refreshToken in cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: false, // In production should be true (HTTPS only)
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  const db = await readDB();
  logAuditServer(db, user.employeeId, `${user.firstName} ${user.lastName}`, 'USER_LOGIN', 'User', user.employeeId, `Logged in successfully as role: ${user.role}`, req);
  await writeDB(db);

  res.status(200).json({
    accessToken,
    user: {
      employeeId: user.employeeId,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role,
      department: user.department
    }
  });
});

// POST: Refresh Token
app.post('/api/auth/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ message: 'Session expired or refresh token missing.' });
  }

  jwt.verify(refreshToken, REFRESH_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired session. Please login again.' });
    }

    const user = await User.findOne({ employeeId: decoded.employeeId });
    if (!user || user.status !== 'ACTIVE') {
      return res.status(403).json({ message: 'User account inactive.' });
    }

    const payload = {
      employeeId: user.employeeId,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role,
      department: user.department,
      // If we are currently impersonating, carry over the impersonator state
      ...(decoded.impersonatedBy ? { impersonatedBy: decoded.impersonatedBy } : {})
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });

    res.status(200).json({
      accessToken,
      user: payload
    });
  });
});

// POST: Logout
app.post('/api/auth/logout', async (req, res) => {
  res.clearCookie('refreshToken');
  res.status(200).json({ message: 'Logged out successfully.' });
});

// POST: Forgot Password Request OTP
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Standard secure practice: don't reveal if email exists, but in dev sandbox we want validation
    return res.status(404).json({ message: 'No registered account found with this email.' });
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetOtpCode = otpCode;
  user.resetOtpExpiry = Date.now() + 5 * 60 * 1000; // 5 minutes

  await user.save();
  console.log(`[MAIL SIMULATION] Reset Password OTP to ${email}: ${otpCode}`);

  res.status(200).json({
    message: 'Reset verification code sent to your email.',
    otpCode // Dev sandbox helper
  });
});

// POST: Verify Reset OTP
app.post('/api/auth/verify-reset-otp', async (req, res) => {
  const { email, otpCode } = req.body;
  if (!email || !otpCode) {
    res.status(400).json({ message: 'Email and verification code are required.' });
    return;
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || user.resetOtpCode !== otpCode) {
    return res.status(400).json({ message: 'Invalid verification code.' });
  }

  if (Date.now() > user.resetOtpExpiry) {
    return res.status(400).json({ message: 'Verification code has expired.' });
  }

  res.status(200).json({ message: 'Verification code confirmed. Proceed to reset password.' });
});

// POST: Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
  const { email, otpCode, password, confirmPassword } = req.body;

  if (!email || !otpCode || !password || !confirmPassword) {
    return res.status(400).json({ message: 'All inputs are required.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || user.resetOtpCode !== otpCode || Date.now() > user.resetOtpExpiry) {
    return res.status(400).json({ message: 'Unauthorized password reset request.' });
  }

  user.password = bcrypt.hashSync(password, 10);
  user.resetOtpCode = null;
  user.resetOtpExpiry = null;
  await user.save();

  const db = await readDB();
  logAuditServer(db, user.employeeId, `${user.firstName} ${user.lastName}`, 'RESET_PASSWORD', 'User', user.employeeId, `Password reset completed.`, req);
  await writeDB(db);

  res.status(200).json({ message: 'Password has been successfully updated. You can now login.' });
});

// GET: Me (Get Current Decoded Session details)
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  res.status(200).json({ user: req.user });
});

// POST: Impersonate Employee (Super Admin Only)
app.post('/api/auth/impersonate', authenticateToken, authorizeRoles('SUPER_ADMIN'), async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) {
    return res.status(400).json({ message: 'Target Employee ID is required.' });
  }

  const targetUser = await User.findOne({ employeeId });
  if (!targetUser) {
    return res.status(404).json({ message: 'Target user not found.' });
  }

  if (targetUser.employeeId === req.user.employeeId) {
    return res.status(400).json({ message: 'Cannot impersonate yourself.' });
  }

  // Create impersonated token
  const payload = {
    employeeId: targetUser.employeeId,
    name: `${targetUser.firstName} ${targetUser.lastName}`,
    email: targetUser.email,
    role: targetUser.role,
    department: targetUser.department,
    impersonatedBy: {
      employeeId: req.user.employeeId,
      name: req.user.name,
      role: req.user.role
    }
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });

  // Set refreshToken in cookie to persist session across page reloads
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: false, // In production should be true (HTTPS only)
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  const db = await readDB();
  logAuditServer(db, req.user.employeeId, req.user.name, 'IMPERSONATION_START', 'User', targetUser.employeeId, `Super Admin started impersonating user ${targetUser.firstName} ${targetUser.lastName}`, req);
  await writeDB(db);

  res.status(200).json({
    accessToken,
    user: payload
  });
});

// POST: Stop Impersonation
app.post('/api/auth/stop-impersonation', authenticateToken, async (req, res) => {
  if (!req.user.impersonatedBy) {
    return res.status(400).json({ message: 'Active session is not an impersonation session.' });
  }

  const originalAdmin = await User.findOne({ employeeId: req.user.impersonatedBy.employeeId });
  if (!originalAdmin) {
    return res.status(404).json({ message: 'Original admin account not found.' });
  }

  const payload = {
    employeeId: originalAdmin.employeeId,
    name: `${originalAdmin.firstName} ${originalAdmin.lastName}`,
    email: originalAdmin.email,
    role: originalAdmin.role,
    department: originalAdmin.department
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });

  // Reset cookie back to the original Super Admin session
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  const db = await readDB();
  logAuditServer(db, originalAdmin.employeeId, `${originalAdmin.firstName} ${originalAdmin.lastName}`, 'IMPERSONATION_STOP', 'User', req.user.employeeId, `Stopped impersonation session.`, req);
  await writeDB(db);

  res.status(200).json({
    accessToken,
    user: payload
  });
});


// --- HRMS OPERATIONAL ENDPOINTS ---

// GET: Retrieve notifications for active user
app.get('/api/notifications', authenticateToken, async (req, res) => {
  const db = await readDB();
  const list = db.notifications.filter(n => n.recipientId === req.user.employeeId);
  res.status(200).json({ notifications: list });
});

// POST: Mark notification read
app.post('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const notif = db.notifications.find(n => n.id === id && n.recipientId === req.user.employeeId);
  if (notif) {
    notif.isRead = true;
    await writeDB(db);
  }
  res.status(200).json({ success: true });
});

// POST: Mark all notifications read
app.post('/api/notifications/read-all', authenticateToken, async (req, res) => {
  const db = await readDB();
  db.notifications.forEach(n => {
    if (n.recipientId === req.user.employeeId) {
      n.isRead = true;
    }
  });
  await writeDB(db);
  res.status(200).json({ success: true });
});

// GET: Retrieve audit logs (Auditors & Super Admins only)
app.get('/api/audit-logs', authenticateToken, authorizeRoles('SUPER_ADMIN', 'AUDITOR'), async (req, res) => {
  const db = await readDB();
  res.status(200).json({ auditLogs: db.auditLogs });
});

// GET: Retrieve employee list (Scoped access based on roles)
app.get('/api/employees', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.employees;

  // Managers only see employees in their department
  if (req.user.role === 'MANAGER' || req.user.role === 'TEAM_LEAD') {
    list = db.employees.filter(e => e.professional.department === req.user.department);
  }
  
  // Regular employees only see their own profile
  if (req.user.role === 'EMPLOYEE') {
    list = db.employees.filter(e => e.employeeId === req.user.employeeId);
  }

  res.status(200).json({ employees: list });
});

// POST: Create/Invite Employee (Super Admin / HR Manager only)
app.post('/api/employees', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER'), async (req, res) => {
  const db = await readDB();
  const employeeData = req.body;
  
  if (!employeeData.employeeId || !employeeData.personal?.email) {
    return res.status(400).json({ message: 'Employee ID and email address are required.' });
  }

  const existing = db.employees.find(e => e.employeeId === employeeData.employeeId);
  if (existing) {
    return res.status(400).json({ message: 'Employee ID already exists.' });
  }

  const existingUser = await User.findOne({
    $or: [
      { email: employeeData.personal.email.toLowerCase() },
      { employeeId: employeeData.employeeId }
    ]
  });
  if (existingUser) {
    return res.status(400).json({ message: 'User account with this email or Employee ID already exists.' });
  }

  db.employees.push(employeeData);
  
  // Generate corresponding active user account
  const defaultPasswordHash = bcrypt.hashSync('Secure@123', 10);
  await User.create({
    employeeId: employeeData.employeeId,
    firstName: employeeData.personal.firstName,
    middleName: '',
    lastName: employeeData.personal.lastName,
    email: employeeData.personal.email.toLowerCase(),
    phone: employeeData.personal.mobile || '1234567890',
    dob: employeeData.personal.dob || '1995-01-01',
    gender: employeeData.personal.gender || 'Male',
    department: employeeData.professional.department,
    role: employeeData.professional.role || 'EMPLOYEE',
    emailVerified: true,
    accountStatus: 'ACTIVE',
    status: 'ACTIVE',
    password: defaultPasswordHash
  });
  
  // Refresh db.users for notifications/operational triggers
  db.users = await User.find({}).lean();
  db.leaveBalances[employeeData.employeeId] = { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
  
  logAuditServer(db, req.user.employeeId, req.user.name, 'CREATE_EMPLOYEE', 'Employee', employeeData.employeeId, `Added employee ${employeeData.personal.firstName} ${employeeData.personal.lastName}`, req);
  await writeDB(db);

  res.status(201).json({ success: true, employee: employeeData });
});

// GET: Attendance
app.get('/api/attendance', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.attendance;

  if (req.user.role === 'EMPLOYEE') {
    list = db.attendance.filter(a => a.employeeId === req.user.employeeId);
  } else if (req.user.role === 'TEAM_LEAD' || req.user.role === 'MANAGER') {
    // Filter by department employees
    const deptEmps = db.employees.filter(e => e.professional.department === req.user.department).map(e => e.employeeId);
    list = db.attendance.filter(a => deptEmps.includes(a.employeeId));
  }

  res.status(200).json({ attendance: list });
});

// POST: Clock In
app.post('/api/attendance/clockin', authenticateToken, async (req, res) => {
  const db = await readDB();
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];

  const existing = db.attendance.find(a => a.employeeId === req.user.employeeId && a.date === dateStr);
  if (existing) {
    return res.status(400).json({ message: 'Already clocked in today.' });
  }

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;

  const record = {
    id: 'ATT' + Date.now(),
    employeeId: req.user.employeeId,
    date: dateStr,
    clockIn: timeStr,
    clockOut: null,
    workingHours: 0,
    overtime: 0,
    status: now.getHours() >= 9 && now.getMinutes() > 15 ? 'LATE' : 'PRESENT',
    location: req.body.location || null
  };

  db.attendance.push(record);
  logAuditServer(db, req.user.employeeId, req.user.name, 'ATTENDANCE_CLOCK_IN', 'Attendance', record.id, `Clocked in at ${timeStr}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, record });
});

// POST: Clock Out
app.post('/api/attendance/clockout', authenticateToken, async (req, res) => {
  const db = await readDB();
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];

  const record = db.attendance.find(a => a.employeeId === req.user.employeeId && a.date === dateStr && a.clockOut === null);
  if (!record) {
    return res.status(400).json({ message: 'No active clock-in session found for today.' });
  }

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;

  // calculate hours
  const [inH, inM] = record.clockIn.split(':').map(Number);
  const outH = now.getHours();
  const outM = now.getMinutes();
  
  let working = parseFloat(((outH * 60 + outM - (inH * 60 + inM)) / 60).toFixed(2));
  if (working < 0) working = 8.5; // fallback
  const overtime = working > 9.0 ? parseFloat((working - 9.0).toFixed(2)) : 0;

  record.clockOut = timeStr;
  record.workingHours = working;
  record.overtime = overtime;

  logAuditServer(db, req.user.employeeId, req.user.name, 'ATTENDANCE_CLOCK_OUT', 'Attendance', record.id, `Clocked out at ${timeStr}. Worked ${working} hours.`, req);
  await writeDB(db);

  res.status(200).json({ success: true, record });
});

// POST: Request Correction
app.post('/api/attendance/:id/correction', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const db = await readDB();

  const record = db.attendance.find(a => a.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Attendance record not found.' });
  }

  record.correctionRequest = {
    reason,
    requestedBy: req.user.employeeId,
    approvedBy: null,
    status: 'PENDING'
  };

  // Notify department manager
  const manager = db.users.find(u => u.role === 'MANAGER' && u.department === req.user.department);
  if (manager) {
    db.notifications.unshift({
      id: 'NTF' + Date.now(),
      recipientId: manager.employeeId,
      type: 'LEAVE',
      title: 'Attendance Correction',
      message: `${req.user.name} requested an attendance correction: "${reason}".`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  await writeDB(db);
  res.status(200).json({ success: true, record });
});

// POST: Approve Correction
app.post('/api/attendance/:id/approve-correction', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD'), async (req, res) => {
  const { id } = req.params;
  const { approvedTimeIn, approvedTimeOut } = req.body;
  const db = await readDB();

  const record = db.attendance.find(a => a.id === id);
  if (!record || !record.correctionRequest) {
    return res.status(404).json({ message: 'Correction request not found.' });
  }

  record.clockIn = approvedTimeIn;
  record.clockOut = approvedTimeOut;
  record.workingHours = 9.0;
  record.overtime = 0.5;
  record.correctionRequest.status = 'APPROVED';
  record.correctionRequest.approvedBy = req.user.employeeId;

  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: record.employeeId,
    type: 'INFO',
    title: 'Correction Approved',
    message: `Your attendance correction for ${record.date} was approved.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  logAuditServer(db, req.user.employeeId, req.user.name, 'CORRECTION_APPROVE', 'Attendance', record.id, `Approved attendance correction for ${record.employeeId}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, record });
});

// GET: Leaves
app.get('/api/leave', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.leaveRequests;

  if (req.user.role === 'EMPLOYEE') {
    list = db.leaveRequests.filter(l => l.employeeId === req.user.employeeId);
  } else if (req.user.role === 'MANAGER' || req.user.role === 'TEAM_LEAD') {
    const deptEmps = db.employees.filter(e => e.professional.department === req.user.department).map(e => e.employeeId);
    list = db.leaveRequests.filter(l => deptEmps.includes(l.employeeId));
  }

  res.status(200).json({
    leaveRequests: list,
    balances: db.leaveBalances[req.user.employeeId] || { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 }
  });
});

// POST: Apply Leave
app.post('/api/leave', authenticateToken, async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;
  const db = await readDB();
  
  const balance = db.leaveBalances[req.user.employeeId] || { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
  const d1 = new Date(startDate);
  const d2 = new Date(endDate);
  const days = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;

  let available = 0;
  if (leaveType === 'Casual Leave') available = balance.casualTotal - balance.casualUsed;
  else if (leaveType === 'Sick Leave') available = balance.sickTotal - balance.sickUsed;
  else if (leaveType === 'Earned Leave') available = balance.earnedTotal - balance.earnedUsed;
  else available = 5;

  if (days > available) {
    return res.status(400).json({ message: `Insufficient balance. Requested ${days} days, remaining: ${available}` });
  }

  const record = {
    id: 'LV' + Date.now(),
    employeeId: req.user.employeeId,
    leaveType,
    startDate,
    endDate,
    reason,
    status: 'PENDING',
    approverId: null
  };

  db.leaveRequests.unshift(record);

  // Notify manager
  const manager = db.users.find(u => u.role === 'MANAGER' && u.department === req.user.department);
  if (manager) {
    db.notifications.unshift({
      id: 'NTF' + Date.now(),
      recipientId: manager.employeeId,
      type: 'LEAVE',
      title: 'New Leave Request',
      message: `${req.user.name} applied for ${leaveType} (${startDate} to ${endDate}).`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  await writeDB(db);
  res.status(200).json({ success: true, record });
});

// POST: Approve/Reject Leave
app.post('/api/leave/:id/status', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // APPROVED | REJECTED
  const db = await readDB();

  const reqObj = db.leaveRequests.find(l => l.id === id);
  if (!reqObj) {
    return res.status(404).json({ message: 'Leave request not found.' });
  }

  reqObj.status = status;
  reqObj.approverId = req.user.employeeId;

  if (status === 'APPROVED') {
    const d1 = new Date(reqObj.startDate);
    const d2 = new Date(reqObj.endDate);
    const days = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    
    const balance = db.leaveBalances[reqObj.employeeId] || { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
    const key = reqObj.leaveType === 'Casual Leave' ? 'casualUsed' : reqObj.leaveType === 'Sick Leave' ? 'sickUsed' : 'earnedUsed';
    balance[key] += days;
    db.leaveBalances[reqObj.employeeId] = balance;

    // insert leave into attendance
    const d = new Date(reqObj.startDate);
    const end = new Date(reqObj.endDate);
    while (d <= end) {
      db.attendance.unshift({
        id: 'ATT' + Date.now() + Math.random(),
        employeeId: reqObj.employeeId,
        date: d.toISOString().split('T')[0],
        clockIn: null,
        clockOut: null,
        workingHours: 0,
        overtime: 0,
        status: 'LEAVE'
      });
      d.setDate(d.getDate() + 1);
    }
  }

  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: reqObj.employeeId,
    type: 'INFO',
    title: `Leave request ${status}`,
    message: `Your leave request from ${reqObj.startDate} has been ${status.toLowerCase()}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  logAuditServer(db, req.user.employeeId, req.user.name, `LEAVE_${status}`, 'Leave', reqObj.id, `${status} leave for employee ${reqObj.employeeId}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, record: reqObj });
});

// GET: Payroll
app.get('/api/payroll', authenticateToken, async (req, res) => {
  const db = await readDB();
  let runs = db.payrollRuns;
  let slips = db.payslips;

  if (req.user.role === 'EMPLOYEE') {
    slips = db.payslips.filter(s => s.employeeId === req.user.employeeId);
  }

  res.status(200).json({ runs, payslips: slips, structures: db.salaryStructures });
});

// POST: Run Payroll
app.post('/api/payroll/run', authenticateToken, authorizeRoles('SUPER_ADMIN', 'FINANCE', 'HR_MANAGER'), async (req, res) => {
  const { month } = req.body;
  const db = await readDB();

  const existing = db.payrollRuns.find(r => r.month === month);
  if (existing) {
    return res.status(400).json({ message: `Payroll already generated for ${month}` });
  }

  const runId = 'PAY' + Date.now();
  const run = {
    id: runId,
    month,
    status: 'DRAFT',
    generatedBy: req.user.employeeId,
    approvedBy: null,
    publishedAt: null
  };

  const newSlips = db.employees.map(emp => {
    const struct = db.salaryStructures[emp.employeeId] || { basicSalary: 50000, hra: 20000, otherAllowances: 5000, pf: 6000, professionalTax: 200, incomeTax: 3000 };
    const gross = struct.basicSalary + struct.hra + struct.otherAllowances;
    const deductions = struct.pf + struct.professionalTax + struct.incomeTax;
    const net = gross - deductions;

    return {
      id: 'PS' + Math.random().toString(36).substr(2, 9),
      employeeId: emp.employeeId,
      payrollRunId: runId,
      period: month,
      basicSalary: struct.basicSalary,
      hra: struct.hra,
      otherAllowances: struct.otherAllowances,
      bonus: 0,
      overtime: 0,
      pf: struct.pf,
      professionalTax: struct.professionalTax,
      incomeTax: struct.incomeTax,
      netSalary: net,
      status: 'DRAFT',
      payslipUrl: '#'
    };
  });

  db.payrollRuns.unshift(run);
  db.payslips.push(...newSlips);

  logAuditServer(db, req.user.employeeId, req.user.name, 'PAYROLL_GENERATE', 'Payroll', runId, `Generated payroll draft for ${month}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, run });
});

// POST: Approve/Release Payroll
app.post('/api/payroll/:id/approve', authenticateToken, authorizeRoles('SUPER_ADMIN', 'FINANCE', 'HR_MANAGER'), async (req, res) => {
  const { id } = req.params;
  const db = await readDB();

  const run = db.payrollRuns.find(r => r.id === id);
  if (!run) {
    return res.status(404).json({ message: 'Payroll run not found.' });
  }

  run.status = 'PAID';
  run.approvedBy = req.user.employeeId;
  run.publishedAt = new Date().toISOString().split('T')[0];

  db.payslips.forEach(slip => {
    if (slip.payrollRunId === id) {
      slip.status = 'PAID';
      
      // notify employee
      db.notifications.unshift({
        id: 'NTF' + Date.now() + Math.random(),
        recipientId: slip.employeeId,
        type: 'PAYROLL',
        title: 'Payslip Released',
        message: `Your payslip for ${slip.period} is now available. Net salary: ₹${slip.netSalary.toLocaleString()}`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  });

  logAuditServer(db, req.user.employeeId, req.user.name, 'PAYROLL_RELEASE', 'Payroll', run.id, `Released payroll for ${run.month}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, run });
});

// GET: IT Assets
app.get('/api/assets', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.assets;
  if (req.user.role === 'EMPLOYEE') {
    list = db.assets.filter(a => a.assignedTo === req.user.employeeId);
  }
  res.status(200).json({ assets: list });
});

// POST: Register Asset
app.post('/api/assets', authenticateToken, authorizeRoles('SUPER_ADMIN', 'IT_ADMIN'), async (req, res) => {
  const { assetTag, name, category, model, serialNumber, purchaseDate } = req.body;
  const db = await readDB();

  const record = {
    id: 'AST' + Date.now(),
    assetTag,
    name,
    category,
    model,
    serialNumber,
    purchaseDate,
    status: 'AVAILABLE',
    assignedTo: null
  };

  db.assets.push(record);
  logAuditServer(db, req.user.employeeId, req.user.name, 'ASSET_REGISTER', 'Asset', record.id, `Registered asset tag: ${assetTag}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, asset: record });
});

// POST: Assign Asset
app.post('/api/assets/:id/assign', authenticateToken, authorizeRoles('SUPER_ADMIN', 'IT_ADMIN'), async (req, res) => {
  const { id } = req.params;
  const { employeeId } = req.body;
  const db = await readDB();

  const record = db.assets.find(a => a.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Asset not found.' });
  }

  record.status = 'ASSIGNED';
  record.assignedTo = employeeId;

  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: employeeId,
    type: 'ASSET',
    title: 'Asset Allocated',
    message: `You have been allocated a company asset: ${record.name}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  logAuditServer(db, req.user.employeeId, req.user.name, 'ASSET_ASSIGN', 'Asset', record.id, `Assigned asset ${record.assetTag} to ${employeeId}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, asset: record });
});

// POST: Return Asset
app.post('/api/assets/:id/return', authenticateToken, authorizeRoles('SUPER_ADMIN', 'IT_ADMIN'), async (req, res) => {
  const { id } = req.params;
  const { condition } = req.body;
  const db = await readDB();

  const record = db.assets.find(a => a.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Asset not found.' });
  }

  const previousUser = record.assignedTo;
  record.status = condition === 'Damaged' ? 'IN_REPAIR' : 'AVAILABLE';
  record.assignedTo = null;

  if (previousUser) {
    db.notifications.unshift({
      id: 'NTF' + Date.now(),
      recipientId: previousUser,
      type: 'ASSET',
      title: 'Asset Returned',
      message: `Asset return of ${record.name} processed. Status: ${record.status}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  logAuditServer(db, req.user.employeeId, req.user.name, 'ASSET_RETURN', 'Asset', record.id, `Returned asset tag: ${record.assetTag}. Condition: ${condition}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, asset: record });
});

// GET: Tickets
app.get('/api/tickets', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.tickets;

  if (req.user.role === 'EMPLOYEE') {
    list = db.tickets.filter(t => t.raisedBy === req.user.employeeId);
  } else if (req.user.role === 'IT_ADMIN') {
    list = db.tickets.filter(t => t.category === 'IT');
  } else if (req.user.role === 'HR_MANAGER') {
    list = db.tickets.filter(t => t.category === 'HR');
  }

  res.status(200).json({ tickets: list });
});

// POST: Raise Ticket
app.post('/api/tickets', authenticateToken, async (req, res) => {
  const { category, subject, description, priority } = req.body;
  const db = await readDB();

  const record = {
    id: 'TCK' + Date.now(),
    raisedBy: req.user.employeeId,
    category,
    subject,
    description,
    priority,
    status: 'OPEN',
    assignedTo: null,
    comments: []
  };

  db.tickets.unshift(record);

  // Notify IT Admins / HR Managers
  const targetRole = category === 'IT' ? 'IT_ADMIN' : 'HR_MANAGER';
  const operators = db.users.filter(u => u.role === targetRole);
  operators.forEach(op => {
    db.notifications.unshift({
      id: 'NTF' + Date.now() + Math.random(),
      recipientId: op.employeeId,
      type: 'TICKET',
      title: 'New Support Ticket',
      message: `[${priority}] ${req.user.name} raised: "${subject}"`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });

  await writeDB(db);
  res.status(200).json({ success: true, ticket: record });
});

// POST: Assign Ticket
app.post('/api/tickets/:id/assign', authenticateToken, authorizeRoles('SUPER_ADMIN', 'IT_ADMIN', 'HR_MANAGER'), async (req, res) => {
  const { id } = req.params;
  const { agentId } = req.body;
  const db = await readDB();

  const record = db.tickets.find(t => t.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  record.assignedTo = agentId;
  record.status = 'IN_PROGRESS';

  await writeDB(db);
  res.status(200).json({ success: true, ticket: record });
});

// POST: Update Ticket Status
app.post('/api/tickets/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // RESOLVED | CLOSED
  const db = await readDB();

  const record = db.tickets.find(t => t.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  record.status = status;

  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: record.raisedBy,
    type: 'TICKET',
    title: 'Ticket Closed',
    message: `Your ticket "${record.subject}" has been marked as ${status.toLowerCase()}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  await writeDB(db);
  res.status(200).json({ success: true, ticket: record });
});

// POST: Add Ticket Comment
app.post('/api/tickets/:id/comment', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  const db = await readDB();

  const record = db.tickets.find(t => t.id === id);
  if (!record) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  const comment = {
    authorId: req.user.employeeId,
    authorName: req.user.name,
    text,
    date: new Date().toISOString()
  };

  record.comments.push(comment);

  await writeDB(db);
  res.status(200).json({ success: true, comment });
});

// GET: Projects & Tasks
app.get('/api/projects', authenticateToken, async (req, res) => {
  const db = await readDB();
  res.status(200).json({ projects: db.projects, tasks: db.tasks });
});

// POST: Add Task
app.post('/api/projects/:projectId/tasks', authenticateToken, async (req, res) => {
  const { projectId } = req.params;
  const { title, assignedTo, priority, deadline } = req.body;
  const db = await readDB();

  const record = {
    id: 'TSK' + Date.now(),
    projectId,
    title,
    assignedTo,
    priority,
    status: 'TODO',
    deadline,
    comments: []
  };

  db.tasks.push(record);

  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: assignedTo,
    type: 'TASK',
    title: 'Task Assigned',
    message: `You have been assigned task: "${title}".`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  await writeDB(db);
  res.status(200).json({ success: true, task: record });
});

// POST: Update Task Status
app.post('/api/projects/tasks/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const db = await readDB();

  const task = db.tasks.find(t => t.id === id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  task.status = status;

  if (status === 'COMPLETED') {
    const prj = db.projects.find(p => p.id === task.projectId);
    if (prj) {
      db.notifications.unshift({
        id: 'NTF' + Date.now(),
        recipientId: prj.ownerId,
        type: 'INFO',
        title: 'Task Finished',
        message: `${req.user.name} completed task: "${task.title}".`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  await writeDB(db);
  res.status(200).json({ success: true, task });
});

// POST: Add Task Comment
app.post('/api/projects/tasks/:id/comment', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  const db = await readDB();

  const task = db.tasks.find(t => t.id === id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  const comment = {
    authorId: req.user.employeeId,
    authorName: req.user.name,
    text,
    date: new Date().toISOString()
  };

  task.comments.push(comment);

  await writeDB(db);
  res.status(200).json({ success: true, comment });
});

// GET: Documents
app.get('/api/documents', authenticateToken, async (req, res) => {
  const db = await readDB();
  let list = db.documents;

  if (req.user.role === 'EMPLOYEE') {
    list = db.documents.filter(d => d.uploadedBy === req.user.employeeId || d.visibility === 'ORGANIZATION');
  }

  res.status(200).json({ documents: list });
});

// POST: Upload Document
app.post('/api/documents', authenticateToken, async (req, res) => {
  const { title, category, visibility } = req.body;
  const db = await readDB();

  const record = {
    id: 'DOC' + Date.now(),
    ownerId: req.user.employeeId,
    ownerType: 'EMPLOYEE',
    category,
    fileName: title.endsWith('.pdf') ? title : `${title.replace(/\s+/g, '_')}.pdf`,
    visibility,
    uploadedBy: req.user.employeeId,
    uploadedAt: new Date().toISOString().split('T')[0],
    size: `${(Math.random() * 5 + 1).toFixed(1)} MB`
  };

  db.documents.unshift(record);
  logAuditServer(db, req.user.employeeId, req.user.name, 'DOCUMENT_UPLOAD', 'Document', record.id, `Uploaded document ${record.fileName}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, document: record });
});

// DELETE: Delete Document
app.delete('/api/documents/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();

  const doc = db.documents.find(d => d.id === id);
  if (!doc) {
    return res.status(404).json({ message: 'Document not found.' });
  }

  db.documents = db.documents.filter(d => d.id !== id);
  logAuditServer(db, req.user.employeeId, req.user.name, 'DOCUMENT_DELETE', 'Document', id, `Deleted document ${doc.fileName}`, req);
  await writeDB(db);

  res.status(200).json({ success: true });
});

// POST: Advance Candidate recruitment stage
app.post('/api/candidates/:id/stage', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER', 'MANAGER'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // SCREENING | INTERVIEW | OFFER | HIRED | REJECTED
  const db = await readDB();

  const cand = db.candidates.find(c => c.id === id);
  if (!cand) {
    return res.status(404).json({ message: 'Candidate not found.' });
  }

  cand.status = status;
  logAuditServer(db, req.user.employeeId, req.user.name, 'RECRUITMENT_ADVANCE', 'Candidate', id, `Advanced candidate stage to ${status}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, candidate: cand });
});

// POST: Hire Candidate
app.post('/api/candidates/:id/hire', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER'), async (req, res) => {
  const { id } = req.params;
  const { salary, joiningDate, department, designation } = req.body;
  const db = await readDB();

  const cand = db.candidates.find(c => c.id === id);
  if (!cand) {
    return res.status(404).json({ message: 'Candidate not found.' });
  }

  const names = cand.name.split(' ');
  const firstName = names[0];
  const lastName = names.slice(1).join(' ') || 'Candidate';
  const newEmpId = 'EMP' + String(db.employees.length + 1).padStart(3, '0');

  // Add Employee Profile
  const newEmp = {
    employeeId: newEmpId,
    personal: {
      firstName,
      lastName,
      email: cand.email.toLowerCase(),
      mobile: cand.mobile,
      address: 'Onboarded from recruitment',
      gender: 'Not specified',
      bloodGroup: 'Not specified',
      dob: '1995-01-01'
    },
    professional: {
      department,
      designation,
      joiningDate,
      managerId: 'EMP002',
      employmentType: 'FULL_TIME',
      salaryGrade: 'Grade SE'
    },
    status: 'ACTIVE',
    documents: []
  };

  db.employees.push(newEmp);

  // Add salary structure
  db.salaryStructures[newEmpId] = {
    basicSalary: Math.round(salary * 0.5),
    hra: Math.round(salary * 0.2),
    otherAllowances: Math.round(salary * 0.15),
    pf: Math.round(salary * 0.06),
    professionalTax: 200,
    incomeTax: Math.round(salary * 0.09)
  };

  db.leaveBalances[newEmpId] = { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
  cand.status = 'HIRED';
  cand.convertedEmployeeId = newEmpId;

  // Add notification to HR
  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: 'EMP001',
    type: 'RECRUITMENT',
    title: 'Candidate Hired',
    message: `${cand.name} hired as employee ${newEmpId} in ${department}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  logAuditServer(db, req.user.employeeId, req.user.name, 'RECRUITMENT_CONVERT', 'Employee', newEmpId, `Hired candidate ${cand.name} as employee ${newEmpId}`, req);
  await writeDB(db);

  res.status(200).json({ success: true, candidate: cand, employeeId: newEmpId });
});

// POST: Add candidate interview
app.post('/api/candidates/:id/interviews', authenticateToken, authorizeRoles('SUPER_ADMIN', 'HR_MANAGER', 'MANAGER'), async (req, res) => {
  const { id } = req.params;
  const { round, interviewerId, scheduledAt } = req.body;
  const db = await readDB();

  const cand = db.candidates.find(c => c.id === id);
  if (!cand) {
    return res.status(404).json({ message: 'Candidate not found.' });
  }

  const interview = {
    round,
    interviewerId,
    scheduledAt,
    feedback: '',
    rating: 0
  };

  cand.interviews = cand.interviews || [];
  cand.interviews.push(interview);

  // Notify interviewer
  db.notifications.unshift({
    id: 'NTF' + Date.now(),
    recipientId: interviewerId,
    type: 'TASK',
    title: 'Recruitment Interview Scheduled',
    message: `You are scheduled to interview candidate ${cand.name} for ${round}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  await writeDB(db);
  res.status(200).json({ success: true, candidate: cand });
});


// Start server
const startServer = async () => {
  await connectDB();
  try {
    await seedDatabase();
  } catch (seedErr) {
    console.error('Auto-seeding during startServer failed:', seedErr);
  }
  app.listen(PORT, () => {
    console.log(`EWM Backend Server running on port ${PORT}`);
  });
};

startServer();
