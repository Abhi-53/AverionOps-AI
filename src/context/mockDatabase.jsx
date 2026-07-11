import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/authService';

const MockDatabaseContext = createContext(null);

export const useMockDatabase = () => {
  const context = useContext(MockDatabaseContext);
  if (!context) {
    throw new Error('useMockDatabase must be used within a MockDatabaseProvider');
  }
  return context;
};

export const MockDatabaseProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  // Scoped states synced with backend
  const [employees, setEmployees] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [clockState, setClockState] = useState({ clockedIn: false, clockInTime: null });
  const [leaveBalances, setLeaveBalances] = useState({});
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [salaryStructures, setSalaryStructures] = useState({});
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [assets, setAssets] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Sync state from server on login / change
  const syncWithServer = async () => {
    if (!isAuthenticated) return;
    try {
      // Employees
      const empData = await apiRequest('/api/employees');
      setEmployees(empData.employees || []);

      // Attendance
      const attData = await apiRequest('/api/attendance');
      setAttendance(attData.attendance || []);

      // Leaves
      const leaveData = await apiRequest('/api/leave');
      setLeaveRequests(leaveData.leaveRequests || []);
      if (user?.employeeId && leaveData.balances) {
        setLeaveBalances(prev => ({
          ...prev,
          [user.employeeId]: leaveData.balances
        }));
      }

      // Payroll
      const payData = await apiRequest('/api/payroll');
      setPayrollRuns(payData.runs || []);
      setPayslips(payData.payslips || []);
      setSalaryStructures(payData.structures || {});

      // Projects
      const projData = await apiRequest('/api/projects');
      setProjects(projData.projects || []);
      setTasks(projData.tasks || []);

      // Assets
      const assetData = await apiRequest('/api/assets');
      setAssets(assetData.assets || []);

      // Tickets
      const ticketData = await apiRequest('/api/tickets');
      setTickets(ticketData.tickets || []);

      // Documents
      const docData = await apiRequest('/api/documents');
      setDocuments(docData.documents || []);

      // Notifications
      const notifData = await apiRequest('/api/notifications');
      setNotifications(notifData.notifications || []);

      // Audit logs (Super Admin and Auditor only)
      if (user?.role === 'SUPER_ADMIN' || user?.role === 'AUDITOR') {
        const auditData = await apiRequest('/api/audit-logs');
        setAuditLogs(auditData.auditLogs || []);
      }
    } catch (err) {
      console.warn('API Sync issue (expected during transition or verification):', err.message);
    }
  };

  useEffect(() => {
    syncWithServer();
  }, [isAuthenticated, user]);

  // Sync clockState dynamically based on attendance and user
  useEffect(() => {
    if (user && attendance.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = attendance.find(a => a.employeeId === user.employeeId && a.date === todayStr);
      if (todayRec) {
        setClockState({
          clockedIn: !!todayRec.clockIn && !todayRec.clockOut,
          clockInTime: todayRec.clockIn || null
        });
      } else {
        setClockState({ clockedIn: false, clockInTime: null });
      }
    } else {
      setClockState({ clockedIn: false, clockInTime: null });
    }
  }, [attendance, user]);

  // Fallback candidate seeding
  useEffect(() => {
    setCandidates([
      { id: 'CAN001', name: 'Sameer Sen', email: 'sameer.sen@gmail.com', mobile: '9555123456', resumeUrl: '#', experience: 3.5, skills: ['React', 'Node.js', 'MongoDB'], status: 'SCREENING', aiAnalysis: { score: 85, matchedSkills: ['React', 'Node.js', 'MongoDB'], missingSkills: ['TypeScript', 'AWS'] }, interviews: [] },
      { id: 'CAN002', name: 'Aisha Roy', email: 'aisha.roy@yahoo.com', mobile: '9555123457', resumeUrl: '#', experience: 5.0, skills: ['Selenium', 'Cypress', 'Vitest'], status: 'INTERVIEW', aiAnalysis: { score: 92, matchedSkills: ['Cypress'], missingSkills: ['CI/CD'] }, interviews: [{ round: 'Technical Round 1', interviewerId: 'EMP002', scheduledAt: '2026-07-08T10:00:00Z', feedback: 'Very strong automation skills', rating: 4.5 }] },
      { id: 'CAN003', name: 'Kabir Khan', email: 'kabir.khan@gmail.com', mobile: '9555123458', resumeUrl: '#', experience: 2.0, skills: ['Python', 'SQL', 'Data Analytics'], status: 'OFFER', aiAnalysis: { score: 78, matchedSkills: ['Python', 'SQL'], missingSkills: ['Pandas'] }, interviews: [], offerDetails: { salary: 850000, joiningDate: '2026-08-01', position: 'Software Dev Intern' } }
    ]);
  }, []);

  // Mutator Bridges

  const clockIn = async () => {
    await apiRequest('/api/attendance/clockin', { method: 'POST', body: JSON.stringify({}) });
    syncWithServer();
  };

  const clockOut = async () => {
    await apiRequest('/api/attendance/clockout', { method: 'POST', body: JSON.stringify({}) });
    syncWithServer();
  };

  const requestCorrection = async (attendanceId, reason) => {
    await apiRequest(`/api/attendance/${attendanceId}/correction`, { method: 'POST', body: JSON.stringify({ reason }) });
    syncWithServer();
  };

  const approveCorrection = async (attendanceId, approvedTimeIn, approvedTimeOut) => {
    await apiRequest(`/api/attendance/${attendanceId}/approve-correction`, {
      method: 'POST',
      body: JSON.stringify({ approvedTimeIn, approvedTimeOut })
    });
    syncWithServer();
  };

  const applyLeave = async (leaveType, startDate, endDate, reason) => {
    await apiRequest('/api/leave', {
      method: 'POST',
      body: JSON.stringify({ leaveType, startDate, endDate, reason })
    });
    syncWithServer();
  };

  const approveLeave = async (leaveId) => {
    await apiRequest(`/api/leave/${leaveId}/status`, { method: 'POST', body: JSON.stringify({ status: 'APPROVED' }) });
    syncWithServer();
  };

  const rejectLeave = async (leaveId) => {
    await apiRequest(`/api/leave/${leaveId}/status`, { method: 'POST', body: JSON.stringify({ status: 'REJECTED' }) });
    syncWithServer();
  };

  const cancelLeave = async (leaveId) => {
    // Treat cancel as reject locally or endpoint equivalent
    await apiRequest(`/api/leave/${leaveId}/status`, { method: 'POST', body: JSON.stringify({ status: 'CANCELLED' }) });
    syncWithServer();
  };

  const generatePayrollRun = async (period) => {
    await apiRequest('/api/payroll/run', { method: 'POST', body: JSON.stringify({ month: period }) });
    syncWithServer();
  };

  const approvePayrollRun = async (runId) => {
    await apiRequest(`/api/payroll/${runId}/approve`, { method: 'POST' });
    syncWithServer();
  };

  const addTask = async (projectId, title, assignedTo, priority, deadline) => {
    await apiRequest(`/api/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title, assignedTo, priority, deadline })
    });
    syncWithServer();
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    await apiRequest(`/api/projects/tasks/${taskId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status: newStatus })
    });
    syncWithServer();
  };

  const addTaskComment = async (taskId, text) => {
    await apiRequest(`/api/projects/tasks/${taskId}/comment`, {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    syncWithServer();
  };

  const registerAsset = async (assetTag, name, category, model, serialNumber, purchaseDate) => {
    await apiRequest('/api/assets', {
      method: 'POST',
      body: JSON.stringify({ assetTag, name, category, model, serialNumber, purchaseDate })
    });
    syncWithServer();
  };

  const assignAsset = async (assetId, employeeId) => {
    await apiRequest(`/api/assets/${assetId}/assign`, { method: 'POST', body: JSON.stringify({ employeeId }) });
    syncWithServer();
  };

  const returnAsset = async (assetId, condition) => {
    await apiRequest(`/api/assets/${assetId}/return`, { method: 'POST', body: JSON.stringify({ condition }) });
    syncWithServer();
  };

  const raiseTicket = async (category, subject, description, priority) => {
    await apiRequest('/api/tickets', {
      method: 'POST',
      body: JSON.stringify({ category, subject, description, priority })
    });
    syncWithServer();
  };

  const assignTicket = async (ticketId, agentId) => {
    await apiRequest(`/api/tickets/${ticketId}/assign`, { method: 'POST', body: JSON.stringify({ agentId }) });
    syncWithServer();
  };

  const updateTicketStatus = async (ticketId, status) => {
    await apiRequest(`/api/tickets/${ticketId}/status`, { method: 'POST', body: JSON.stringify({ status }) });
    syncWithServer();
  };

  const addTicketComment = async (ticketId, text) => {
    await apiRequest(`/api/tickets/${ticketId}/comment`, { method: 'POST', body: JSON.stringify({ text }) });
    syncWithServer();
  };

  const advanceCandidate = async (candidateId, nextStatus) => {
    await apiRequest(`/api/candidates/${candidateId}/stage`, { method: 'POST', body: JSON.stringify({ status: nextStatus }) });
    syncWithServer();
  };

  const convertCandidateToEmployee = async (candidateId, salary, joiningDate, dept, designation) => {
    await apiRequest(`/api/candidates/${candidateId}/hire`, {
      method: 'POST',
      body: JSON.stringify({ salary, joiningDate, department: dept, designation })
    });
    syncWithServer();
  };

  const uploadDocument = async (title, category, visibility) => {
    await apiRequest('/api/documents', {
      method: 'POST',
      body: JSON.stringify({ title, category, visibility })
    });
    syncWithServer();
  };

  const deleteDocument = async (docId) => {
    await apiRequest(`/api/documents/${docId}`, { method: 'DELETE' });
    syncWithServer();
  };

  const markNotificationRead = async (notifId) => {
    await apiRequest(`/api/notifications/${notifId}/read`, { method: 'POST' });
    syncWithServer();
  };

  const markAllNotificationsRead = async () => {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
    syncWithServer();
  };

  // --- MULTI-AGENT AI SYSTEM ---
  const [activeAgent, setActiveAgent] = useState('general');
  const [agentHistories, setAgentHistories] = useState({
    general: [
      { role: 'assistant', content: 'Hello! I am your General Enterprise Assistant. I can answer general questions about the platform or route you to specialized assistants.', timestamp: new Date().toISOString() }
    ],
    hr: [
      { role: 'assistant', content: 'Hello! I am Elena, your HR Assistant. Ask me about employee details, leave policies, or team directory information.', timestamp: new Date().toISOString() }
    ],
    payroll: [
      { role: 'assistant', content: 'Hello! I am Preston, your Payroll Assistant. I can help with payslips, payroll runs, and salary structures.', timestamp: new Date().toISOString() }
    ],
    recruitment: [
      { role: 'assistant', content: 'Hello! I am Reece, your Recruitment Assistant. Ask me about candidate status, pipeline conversions, or interview schedules.', timestamp: new Date().toISOString() }
    ],
    attendance: [
      { role: 'assistant', content: 'Hello! I am Alana, your Attendance Assistant. I can help you check check-in/out logs, working hours, and corrections.', timestamp: new Date().toISOString() }
    ],
    it_support: [
      { role: 'assistant', content: 'Hello! I am Ian, your IT Support Assistant. I can check assigned assets, laptop stock, or open helpdesk tickets.', timestamp: new Date().toISOString() }
    ],
    finance: [
      { role: 'assistant', content: 'Hello! I am Fiona, your Finance Assistant. Ask me about department salary commitments, payout structures, or budgets.', timestamp: new Date().toISOString() }
    ],
    analytics: [
      { role: 'assistant', content: 'Hello! I am Arthur, your Analytics Assistant. I can provide statistics on headcount, salaries, ticket deflection rates, or SLAs.', timestamp: new Date().toISOString() }
    ],
    operations: [
      { role: 'assistant', content: 'Hello! I am Ollie, your Operations Assistant. I can check project statuses, tasks, and deliverables.', timestamp: new Date().toISOString() }
    ],
    compliance: [
      { role: 'assistant', content: 'Hello! I am Conrad, your Compliance and Audit Assistant. I can review compliance docs, security events, or audit logs.', timestamp: new Date().toISOString() }
    ]
  });

  const generateAgentResponse = (agentId, prompt) => {
    const query = prompt.toLowerCase();
    let responseText = '';
    let sources = [];

    const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

    switch (agentId) {
      case 'hr':
        if (query.includes('leave') || query.includes('vacation')) {
          const pending = leaveRequests.filter(r => r.status === 'PENDING').length;
          responseText = `Currently, there are ${pending} pending leave request(s) awaiting review. Let me know if you would like me to summarize them.`;
          sources = ['leaveRequests'];
          if (user?.employeeId && leaveBalances[user.employeeId]) {
            const bal = leaveBalances[user.employeeId];
            responseText += `\n\nYour personal remaining leave balance:
- Casual Leave: ${bal.casualTotal - bal.casualUsed} days remaining (out of ${bal.casualTotal})
- Sick Leave: ${bal.sickTotal - bal.sickUsed} days remaining (out of ${bal.sickTotal})
- Earned Leave: ${bal.earnedTotal - bal.earnedUsed} days remaining (out of ${bal.earnedTotal})`;
            sources.push('leaveBalances');
          }
        } else if (query.includes('policy') || query.includes('holiday') || query.includes('maternity')) {
          responseText = `Under our Standard Operating Policy (SOP-2026):\n1. Casual leaves accrue at 1 day per calendar month.\n2. Maternity Leave is configured at 26 weeks paid.\n3. Holiday calendar allocation lists 12 public holidays for the Engineering department.`;
          sources = ['documents'];
        } else if (query.includes('directory') || query.includes('employee') || query.includes('who is')) {
          const match = employees.find(e => 
            query.includes(e.personal?.firstName?.toLowerCase()) || 
            query.includes(e.personal?.lastName?.toLowerCase())
          );
          if (match) {
            responseText = `Profile found for ${match.personal.firstName} ${match.personal.lastName}:
- ID: ${match.employeeId}
- Department: ${match.professional.department}
- Designation: ${match.professional.designation}
- Email: ${match.personal.email}
- Employment: ${match.professional.employmentType}
- Status: ${match.status}`;
            sources = ['employees'];
          } else {
            responseText = `We have ${employees.length} active employees registered in the company directory. You can search by first name or last name (e.g. Priya or Rahul).`;
            sources = ['employees'];
          }
        } else {
          responseText = `I am Elena, your HR companion. I can retrieve employee profiles, policy documentation, or check leave requests. Try asking: "Who is Priya?" or "What is our leave policy?"`;
        }
        break;

      case 'payroll':
        if (query.includes('payslip') || query.includes('pay') || query.includes('slip')) {
          const myPayslips = payslips.filter(p => p.employeeId === user?.employeeId);
          if (myPayslips.length > 0) {
            const latest = myPayslips[0];
            responseText = `Your latest payslip details for ${latest.period} (${latest.status}):
- Basic Salary: ₹${latest.basicSalary.toLocaleString()}
- HRA: ₹${latest.hra.toLocaleString()}
- Allowances: ₹${latest.otherAllowances.toLocaleString()}
- Deductions (PF/Tax): ₹${(latest.pf + latest.professionalTax + latest.incomeTax).toLocaleString()}
- Net Salary Credited: ₹${latest.netSalary.toLocaleString()}`;
            sources = ['payslips'];
          } else {
            responseText = `I couldn't find any payslip records associated with your employee profile. Please contact the payroll desk.`;
          }
        } else if (query.includes('june') || query.includes('july') || query.includes('run')) {
          const runs = payrollRuns.map(r => `${r.month}: ${r.status}`).join('\n');
          responseText = `Payroll runs status:\n${runs}\n\nThe latest June payroll has been fully RELEASED, and payslips are published.`;
          sources = ['payrollRuns'];
        } else if (query.includes('salary') || query.includes('deduction') || query.includes('pf')) {
          if (user?.employeeId && salaryStructures[user.employeeId]) {
            const struct = salaryStructures[user.employeeId];
            responseText = `Your current monthly Salary Structure:
- Basic: ₹${struct.basicSalary.toLocaleString()}
- HRA: ₹${struct.hra.toLocaleString()}
- Other Allowances: ₹${struct.otherAllowances.toLocaleString()}
- Tax Deductions: PF ₹${struct.pf.toLocaleString()}, Income Tax ₹${struct.incomeTax.toLocaleString()}`;
            sources = ['salaryStructures'];
          } else {
            responseText = `I could not locate your salary structure details. Organization-wide salary structures are protected under role-based access.`;
          }
        } else {
          responseText = `I am Preston, your Payroll Agent. Ask me: "Explain my latest payslip" or "Show payroll runs."`;
        }
        break;

      case 'recruitment':
        if (query.includes('candidate') || query.includes('sameer') || query.includes('aisha') || query.includes('kabir')) {
          const match = candidates.find(c => 
            query.includes(c.name.toLowerCase()) || 
            query.includes(c.id.toLowerCase())
          );
          if (match) {
            responseText = `Candidate Profile: ${match.name} (${match.id})
- Status: ${match.status}
- Experience: ${match.experience} years
- Key Skills: ${match.skills.join(', ')}
- Match Score: ${match.aiAnalysis.score}%
- Missing Skills: ${match.aiAnalysis.missingSkills.join(', ')}
${match.interviews.length > 0 ? `- Scheduled Interview: ${match.interviews[0].round} with ID ${match.interviews[0].interviewerId}` : '- No interviews scheduled'}`;
            sources = ['candidates'];
          } else {
            responseText = `We have ${candidates.length} active candidates in our recruitment board.
- Sameer Sen (SCREENING)
- Aisha Roy (INTERVIEW)
- Kabir Khan (OFFER)`;
            sources = ['candidates'];
          }
        } else if (query.includes('pipeline') || query.includes('funnel') || query.includes('conversion')) {
          const screeningCount = candidates.filter(c => c.status === 'SCREENING').length;
          const interviewCount = candidates.filter(c => c.status === 'INTERVIEW').length;
          const offerCount = candidates.filter(c => c.status === 'OFFER').length;
          responseText = `Recruitment Pipeline Summary:
- Screening: ${screeningCount} candidate(s)
- Interview: ${interviewCount} candidate(s)
- Offer Stage: ${offerCount} candidate(s)
Conversion rate from Screening to Interview stands at approximately 66.7%.`;
          sources = ['candidates'];
        } else {
          responseText = `I am Reece, your Recruitment Assistant. Ask me: "Search candidate Sameer Sen" or "Show recruitment pipeline."`;
        }
        break;

      case 'attendance':
        if (query.includes('clock') || query.includes('punch') || query.includes('check-in')) {
          const todayStr = new Date().toISOString().split('T')[0];
          const record = attendance.find(a => a.employeeId === user?.employeeId && a.date === todayStr);
          if (record) {
            responseText = `Your attendance status for today (${todayStr}) is: ${record.status}.
- Punch In: ${record.clockIn || 'Pending'}
- Punch Out: ${record.clockOut || 'Pending'}
- Working Hours: ${record.workingHours} hrs.`;
            sources = ['attendance'];
          } else {
            responseText = `You have not clocked in yet today. Click "Clock In" in the Attendance Ledger to start your session.`;
          }
        } else if (query.includes('log') || query.includes('lateness') || query.includes('trend')) {
          const lates = attendance.filter(a => a.status === 'LATE').length;
          const presents = attendance.filter(a => a.status === 'PRESENT').length;
          responseText = `Lateness & Attendance Trends:
- Total Logged Check-ins: ${attendance.length}
- Clean Present Marks: ${presents}
- Lateness Flags: ${lates} (Grace period threshold configured at 15 mins).`;
          sources = ['attendance'];
        } else {
          responseText = `I am Alana, your Attendance Agent. Ask me: "Show my punch status today" or "Show lateness trends."`;
        }
        break;

      case 'it_support':
        if (query.includes('asset') || query.includes('laptop') || query.includes('stock') || query.includes('inventory')) {
          const match = assets.filter(a => a.assignedTo === user?.employeeId);
          responseText = `Hardware Asset Stock:\n- Available Laptops: ${assets.filter(a => a.status === 'AVAILABLE').length}\n- Assigned Laptops: ${assets.filter(a => a.status === 'ASSIGNED').length}\n- In Repair: ${assets.filter(a => a.status === 'IN_REPAIR').length}`;
          if (match.length > 0) {
            responseText += `\n\nYour assigned assets:\n` + match.map(m => `- ${m.name} (Serial: ${m.serialNumber}, Status: ${m.condition})`).join('\n');
          }
          sources = ['assets'];
        } else if (query.includes('ticket') || query.includes('help') || query.includes('support')) {
          const myTickets = tickets.filter(t => t.raisedBy === user?.employeeId);
          responseText = `IT Support Tickets:
- Total active IT tickets: ${tickets.length}
- Open: ${tickets.filter(t => t.status === 'OPEN').length}
- Closed: ${tickets.filter(t => t.status === 'RESOLVED').length}`;
          if (myTickets.length > 0) {
            responseText += `\n\nYour tickets:\n` + myTickets.map(t => `- [${t.priority}] #${t.id} "${t.subject}": ${t.status}`).join('\n');
          }
          sources = ['tickets'];
        } else {
          responseText = `I am Ian, your IT Support Assistant. Ask me: "Show active IT tickets" or "List laptops in stock."`;
        }
        break;

      case 'finance':
        if (query.includes('budget') || query.includes('allocation') || query.includes('commitment') || query.includes('cost')) {
          let total = 0;
          employees.forEach(e => {
            const sal = salaryStructures[e.employeeId];
            if (sal) total += sal.basicSalary + sal.hra + sal.otherAllowances;
          });
          responseText = `Organization Payout Summary:
- Active Contracts: ${employees.length}
- Total Monthly Gross Commitment: ${formatINR(total)}
- Average Employee Salary Cost: ${formatINR(total / (employees.length || 1))} per month.`;
          sources = ['employees', 'salaryStructures'];
        } else if (query.includes('payslip') || query.includes('run')) {
          const draftCount = payrollRuns.filter(r => r.status === 'DRAFT').length;
          const releasedCount = payrollRuns.filter(r => r.status === 'RELEASED').length;
          responseText = `Payroll Processing Stats:
- Released Payroll Cycles: ${releasedCount}
- Active Draft Cycles: ${draftCount} (July 2026 draft payroll run is pending approval).`;
          sources = ['payrollRuns'];
        } else {
          responseText = `I am Fiona, your Finance Assistant. Ask me: "Show total monthly commitment" or "What is our salary cost?"`;
        }
        break;

      case 'analytics':
        if (query.includes('count') || query.includes('headcount') || query.includes('stat') || query.includes('summary')) {
          const eng = employees.filter(e => e.professional?.department === 'Engineering').length;
          const hrCount = employees.filter(e => e.professional?.department === 'Human Resources').length;
          const financeCount = employees.filter(e => e.professional?.department === 'Finance').length;
          responseText = `Organization Analytics Summary:
- Total Headcount: ${employees.length}
- Engineering Allocation: ${eng} employees
- HR Allocation: ${hrCount} employees
- Finance Allocation: ${financeCount} employees
- Leave Deflection SLA Rate: 99.5%`;
          sources = ['employees', 'leaveRequests'];
        } else if (query.includes('task') || query.includes('project')) {
          const totalTasks = tasks.length;
          const doneTasks = tasks.filter(t => t.status === 'DONE').length;
          responseText = `Project Delivery Analytics:
- Active Projects: ${projects.length}
- Total Logged Deliverables: ${totalTasks}
- Completed Milestones: ${doneTasks} (${Math.round((doneTasks / (totalTasks || 1)) * 100)}% completion rate).`;
          sources = ['projects', 'tasks'];
        } else {
          responseText = `I am Arthur, your Analytics Assistant. Ask me: "Show headcount stats" or "Show project completion analytics."`;
        }
        break;

      case 'operations':
        if (query.includes('project') || query.includes('kanban') || query.includes('migration') || query.includes('audit')) {
          responseText = `Active Projects Board:\n` + projects.map(p => `- ${p.name} (Code: ${p.code}, Status: ${p.status})`).join('\n');
          sources = ['projects'];
        } else if (query.includes('task') || query.includes('my task') || query.includes('todo')) {
          const myTasks = tasks.filter(t => t.assigneeId === user?.employeeId);
          responseText = `Operational Deliverables Queue:
- Total logged tasks: ${tasks.length}
- In Progress: ${tasks.filter(t => t.status === 'IN_PROGRESS').length}
- Completed: ${tasks.filter(t => t.status === 'DONE').length}`;
          if (myTasks.length > 0) {
            responseText += `\n\nYour assigned tasks:\n` + myTasks.map(t => `- #${t.id} "${t.title}": ${t.status}`).join('\n');
          }
          sources = ['tasks'];
        } else {
          responseText = `I am Ollie, your Operations Agent. Ask me: "List active projects" or "Show tasks."`;
        }
        break;

      case 'compliance':
        if (query.includes('audit') || query.includes('log') || query.includes('security')) {
          const recent = auditLogs.slice(0, 4);
          responseText = `Recent Immutable Audit Logs:\n` + recent.map(l => `- [${l.timestamp.split('T')[1].substring(0, 5)}] ${l.actorName}: ${l.action} (${l.entityType} ID: ${l.entityId})`).join('\n');
          sources = ['auditLogs'];
        } else if (query.includes('document') || query.includes('compliance') || query.includes('policy')) {
          responseText = `Active Compliance Documents:\n` + documents.map(d => `- [${d.category}] "${d.title}" (Version: ${d.version || 'v1.0'}, Visibility: ${d.visibility})`).join('\n');
          sources = ['documents'];
        } else {
          responseText = `I am Conrad, your Compliance Auditor. Ask me: "Show recent audit logs" or "List compliance documents."`;
        }
        break;

      default:
        if (query.includes('hi') || query.includes('hello') || query.includes('hey')) {
          responseText = `Hello ${user?.firstName || 'User'}! I am Genesis, your General Enterprise Assistant. How can I help you today? You can ask me general questions or toggle specialized assistants at the top of this drawer for department-specific insights.`;
        } else if (query.includes('who') || query.includes('assistants') || query.includes('what agents')) {
          responseText = `I support 9 specialized agents:\n1. HR Agent (Elena)\n2. Payroll Agent (Preston)\n3. Recruitment Agent (Reece)\n4. Attendance Agent (Alana)\n5. IT Support Agent (Ian)\n6. Finance Agent (Fiona)\n7. Analytics Agent (Arthur)\n8. Operations Agent (Ollie)\n9. Compliance Agent (Conrad)`;
        } else {
          responseText = `I am your General Enterprise Assistant. Try asking me "What agents do you have?" or type a question about leaves, IT, payroll, or audit, and I will do my best to respond or direct you to the correct specialist.`;
        }
        sources = ['users'];
        break;
    }

    return {
      role: 'assistant',
      content: responseText,
      timestamp: new Date().toISOString(),
      sources: sources.length > 0 ? sources : undefined
    };
  };

  const sendAiMessage = async (messageText) => {
    const userMsg = { role: 'user', content: messageText, timestamp: new Date().toISOString() };
    
    setAgentHistories(prev => {
      const currentHistory = prev[activeAgent] || [];
      const updatedHistory = [...currentHistory, userMsg];
      
      const responseMsg = generateAgentResponse(activeAgent, messageText);
      
      return {
        ...prev,
        [activeAgent]: [...updatedHistory, responseMsg]
      };
    });
  };

  return (
    <MockDatabaseContext.Provider value={{
      activeRole: user?.role || 'EMPLOYEE',
      currentUser: user,
      employees,
      candidates,
      attendance,
      clockState,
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
      auditLogs,
      
      // Mutators
      clockIn,
      clockOut,
      requestCorrection,
      approveCorrection,
      applyLeave,
      approveLeave,
      rejectLeave,
      cancelLeave,
      generatePayrollRun,
      approvePayrollRun,
      addTask,
      updateTaskStatus,
      addTaskComment,
      registerAsset,
      assignAsset,
      returnAsset,
      raiseTicket,
      assignTicket,
      updateTicketStatus,
      addTicketComment,
      advanceCandidate,
      convertCandidateToEmployee,
      uploadDocument,
      deleteDocument,
      markNotificationRead,
      markAllNotificationsRead,
      
      // Multi-Agent Context
      activeAgent,
      setActiveAgent,
      agentHistories,
      aiChatHistory: agentHistories[activeAgent] || [],
      sendAiMessage
    }}>
      {children}
    </MockDatabaseContext.Provider>
  );
};
