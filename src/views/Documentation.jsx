import React, { useState } from 'react';
import { BookOpen, Database, Code, Cpu, ChevronRight, Play, CheckCircle } from 'lucide-react';

export default function Documentation() {
  const [activeSec, setActiveSec] = useState('arch');
  const [selectedSchema, setSelectedSchema] = useState('employees');
  const [selectedEndpoint, setSelectedEndpoint] = useState('post-login');

  const schemas = {
    employees: {
      collection: 'employees',
      indexes: ['employeeId (unique)', 'email (unique)', 'organizationId + departmentId'],
      fields: [
        { name: 'employeeId', type: 'String (required, unique)', desc: 'EMP#### formatted business key' },
        { name: 'personal', type: 'Object (firstName, lastName, email, mobile, address, gender, bloodGroup, dob)', desc: 'PII details' },
        { name: 'professional', type: 'Object (departmentId, designationId, joiningDate, managerId, employmentType, salaryGrade)', desc: 'Professional scoping' },
        { name: 'status', type: 'Enum [ACTIVE, PROBATION, ON_LEAVE, SUSPENDED, ARCHIVED]', desc: 'Lifecycle state' },
        { name: 'documents', type: 'Array [ { type, fileUrl, uploadedAt } ]', desc: 'Device receipts, contract copies' }
      ]
    },
    attendances: {
      collection: 'attendances',
      indexes: ['employeeId + date (unique compound)'],
      fields: [
        { name: 'employeeId', type: 'ObjectId', desc: 'Reference to employee record' },
        { name: 'date', type: 'Date', desc: 'Attendance calendar date' },
        { name: 'clockIn / clockOut', type: 'String (HH:mm)', desc: 'punch times' },
        { name: 'workingHours / overtime', type: 'Number', desc: 'Calculated durations' },
        { name: 'location', type: 'GeoJSON Point', desc: 'GPS coordinates if validated' },
        { name: 'status', type: 'Enum [PRESENT, ABSENT, LATE, HALF_DAY, LEAVE, HOLIDAY, WFH]', desc: 'Derived status' }
      ]
    },
    payrollRuns: {
      collection: 'payrollRuns',
      indexes: ['organizationId + month + year (unique compound)'],
      fields: [
        { name: 'organizationId', type: 'ObjectId', desc: 'Tenant root context' },
        { name: 'month', type: 'String (YYYY-MM)', desc: 'Billing pay period' },
        { name: 'status', type: 'Enum [DRAFT, PAID]', desc: 'Batch state' },
        { name: 'generatedBy / approvedBy', type: 'ObjectId', desc: 'Operator trace logs' }
      ]
    }
  };

  const endpoints = {
    'post-login': {
      method: 'POST',
      path: '/api/v1/auth/login',
      desc: 'Authenticate user and issue JWT access and refresh tokens.',
      request: { email: 'john.doe@company.com', password: 'Secure@123' },
      response: {
        success: true,
        data: {
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: 'd26aa569-32a9-40ac-aa4c-318c45a173c4...',
          role: 'HR_MANAGER',
          userId: 'EMP001'
        },
        message: 'Login successful'
      }
    },
    'put-leave-approve': {
      method: 'PUT',
      path: '/api/v1/leaves/:id/approve',
      desc: 'Approve leave application and deduct balance quota.',
      request: { comment: 'Approved, backup developer assigned.' },
      response: {
        success: true,
        data: {
          id: '64f1a2...',
          employeeId: 'EMP004',
          leaveType: 'Casual Leave',
          status: 'APPROVED',
          approvedBy: 'EMP002',
          balanceRemaining: 5
        }
      }
    },
    'post-ai-chat': {
      method: 'POST',
      path: '/api/v1/ai/query',
      desc: 'Submit conversational query to the grounded RAG assistant.',
      request: { message: 'How many casual leaves do I have remaining?' },
      response: {
        success: true,
        data: {
          reply: 'You have 5 casual leaves available. You have used 7 out of your allocated 12 casual leaves this year.',
          sources: ['leaveBalances:EMP004:2026']
        }
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 pt-12 pb-20 px-6 lg:px-8">
      {/* Background Gradients */}
      <div className="absolute top-20 right-10 w-[400px] h-[200px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-[400px] h-[200px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-4">
          <span className="text-[11px] font-semibold tracking-wider text-indigo-400 uppercase">System Blueprint Documentation</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-100">Interactive Developer Hub</h1>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-400">
            Review data flow routing diagrams, explore Mongoose schemas, and trigger REST API endpoints dynamically.
          </p>
        </div>

        {/* Navigation Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Menu */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-850 space-y-2 lg:col-span-1 text-xs">
            <button
              onClick={() => setActiveSec('arch')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold text-left transition-colors ${
                activeSec === 'arch' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu size={14} /> System Architecture
            </button>
            <button
              onClick={() => setActiveSec('db')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold text-left transition-colors ${
                activeSec === 'db' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Database size={14} /> Database Schemas
            </button>
            <button
              onClick={() => setActiveSec('api')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold text-left transition-colors ${
                activeSec === 'api' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code size={14} /> API Playground Console
            </button>
          </div>

          {/* Section Render Frame */}
          <div className="lg:col-span-3">
            {/* ARCHITECTURE SECTION */}
            {activeSec === 'arch' && (
              <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-6">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                  <Cpu size={16} className="text-indigo-400" /> Layered MERN Architecture Flow
                </h3>
                
                {/* Visual Block Diagram */}
                <div className="border border-slate-850 bg-slate-950/60 rounded-xl p-6 font-mono text-[11px] text-slate-400 space-y-6 leading-relaxed">
                  <div className="text-center p-3 bg-indigo-950/20 border border-indigo-900/40 rounded text-slate-300">
                    <strong>Presentation Layer:</strong> React SPA (Vite, Tailwind, Client Routing)
                  </div>
                  <div className="text-center">&darr; REST API Actions (Bearer JWT Token) &darr;</div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded space-y-2">
                    <strong className="text-indigo-400">Cross-Cutting Middleware Check:</strong>
                    <p>&bull; JWT Authentication Verification (checks payload, expiration)</p>
                    <p>&bull; Role-Based Access Control (RBAC middleware maps endpoint against role clearance)</p>
                    <p>&bull; Joi / Zod Input Validation (filters inputs, rejects mass-assignments)</p>
                  </div>
                  <div className="text-center">&darr; Scoped Query &darr;</div>
                  <div className="text-center p-3 bg-violet-950/20 border border-violet-900/40 rounded text-slate-300">
                    <strong>Business Logic (Services):</strong> Scopes DB query to req.user.employeeId (Self-Scoping)
                  </div>
                  <div className="text-center">&darr; ODM Pipeline &darr;</div>
                  <div className="text-center p-3 bg-emerald-950/20 border border-emerald-900/40 rounded text-slate-300">
                    <strong>Database:</strong> MongoDB Atlas v6.0 (Normalized documents, Compound indexing)
                  </div>
                </div>
              </div>
            )}

            {/* DATABASE SCHEMAS SECTION */}
            {activeSec === 'db' && (
              <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                    <Database size={16} className="text-indigo-400" /> Collection Dictionary
                  </h3>
                  <select
                    value={selectedSchema}
                    onChange={(e) => setSelectedSchema(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-indigo-400 font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="employees">Collection: employees</option>
                    <option value="attendances">Collection: attendances</option>
                    <option value="payrollRuns">Collection: payrollRuns</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-xs space-y-1.5 font-mono">
                    <p><span className="text-slate-500">Mongoose Collection Name:</span> <span className="text-slate-300 font-bold">{schemas[selectedSchema].collection}</span></p>
                    <p><span className="text-slate-500">Configured Indexes:</span> <span className="text-indigo-400 font-semibold">{schemas[selectedSchema].indexes.join(' | ')}</span></p>
                  </div>

                  {/* Schema fields table */}
                  <div className="overflow-hidden border border-slate-850 rounded-xl text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-855 border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                          <th className="p-3">Field Name</th>
                          <th className="p-3">Data Type</th>
                          <th className="p-3">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850/40 text-slate-300 font-mono text-[11px]">
                        {schemas[selectedSchema].fields.map((f, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/10">
                            <td className="p-3 font-semibold text-slate-200">{f.name}</td>
                            <td className="p-3 text-indigo-455 text-indigo-400">{f.type}</td>
                            <td className="p-3 font-sans text-slate-400">"{f.desc}"</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* API PLAYGROUND SECTION */}
            {activeSec === 'api' && (
              <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                    <Code size={16} className="text-indigo-400" /> Endpoint API Testing Panel
                  </h3>
                  <select
                    value={selectedEndpoint}
                    onChange={(e) => setSelectedEndpoint(e.target.value)}
                    className="bg-slate-950 border border-slate-855 border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-indigo-455 text-indigo-400 font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="post-login">POST /auth/login</option>
                    <option value="put-leave-approve">PUT /leaves/:id/approve</option>
                    <option value="post-ai-chat">POST /ai/query</option>
                  </select>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      endpoints[selectedEndpoint].method === 'POST' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/10' : 'bg-amber-500/15 text-amber-400 border border-amber-500/10'
                    }`}>
                      {endpoints[selectedEndpoint].method}
                    </span>
                    <span className="font-mono text-slate-200 font-bold">{endpoints[selectedEndpoint].path}</span>
                  </div>
                  <p className="text-slate-400">Description: "{endpoints[selectedEndpoint].desc}"</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Request Payload */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Request Payload</span>
                      <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[10px] font-mono text-indigo-400 overflow-x-auto max-h-56">
                        {JSON.stringify(endpoints[selectedEndpoint].request, null, 2)}
                      </pre>
                    </div>
                    {/* Response Envelope */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">JSON Response Envelope</span>
                      <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto max-h-56">
                        {JSON.stringify(endpoints[selectedEndpoint].response, null, 2)}
                      </pre>
                    </div>
                  </div>

                  <button
                    onClick={() => alert('Sending request through mock Gateway client... [API Response: 200 OK]')}
                    className="w-full py-2 bg-indigo-650 hover:bg-indigo-600 text-white rounded font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Play size={12} /> Send Test Request
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
