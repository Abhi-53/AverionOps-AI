import React, { useState } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { Search, User, Filter, ArrowLeft, Mail, Phone, Calendar, ShieldCheck, FileText } from 'lucide-react';

// Org Node Component for hierarchical visualization
const OrgNode = ({ name, title, role, dept, children, onClick }) => (
  <div className="flex flex-col items-center">
    {/* Card */}
    <div 
      onClick={onClick}
      className="p-4 bg-slate-950 border border-slate-850 hover:border-indigo-500 rounded-2xl w-48 text-center cursor-pointer transition-all duration-200 shadow-lg hover:shadow-indigo-500/10 group relative z-10"
    >
      <div className="w-10 h-10 bg-indigo-650/10 text-indigo-400 border border-indigo-600/20 rounded-full flex items-center justify-center font-bold text-sm mx-auto mb-2 group-hover:scale-105 transition-transform">
        {name.split(' ').map(n => n[0]).join('')}
      </div>
      <h4 className="text-[11px] font-bold text-slate-100 group-hover:text-indigo-400 transition-colors truncate">{name}</h4>
      <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{title}</p>
      <div className="flex flex-wrap justify-center gap-1 mt-2.5">
        <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-450 text-slate-400 font-mono px-1 py-0.5 rounded tracking-wide uppercase">
          {role.replace('_', ' ')}
        </span>
        <span className="text-[8px] bg-indigo-950/40 text-indigo-400 border border-indigo-900/40 font-semibold px-1 py-0.5 rounded truncate max-w-[80px]">
          {dept}
        </span>
      </div>
    </div>
    
    {/* Children lines & container */}
    {children && children.length > 0 && (
      <div className="flex flex-col items-center mt-6 w-full relative">
        {/* Vertical line from parent to split point */}
        <div className="w-px h-6 bg-slate-800 absolute -top-6" />
        
        {/* Horizontal connector line */}
        {children.length > 1 && (
          <div className="h-px bg-slate-800 absolute top-0" style={{ left: `${100 / (children.length * 2)}%`, right: `${100 / (children.length * 2)}%` }} />
        )}
        
        {/* Children grid */}
        <div className="flex gap-6 justify-center pt-6">
          {children.map((child, index) => (
            <div key={index} className="relative flex flex-col items-center">
              {/* Vertical line to child node */}
              <div className="w-px h-6 bg-slate-800 absolute -top-6" />
              {child}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

export default function EmployeeDirectory() {
  const { employees, currentUser } = useMockDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // list | org

  const departments = ['ALL', 'Human Resources', 'Engineering', 'Finance', 'Information Technology'];

  // Mock administrative profiles so we can show them in the tree and open their drawers
  const mockAdminProfile = {
    employeeId: 'EMP000',
    personal: { firstName: 'Albus', lastName: 'Dumbledore', email: 'admin@ewm.com', mobile: '9999999999', address: 'Administration Suite, EWM HQ', gender: 'Male', bloodGroup: 'AB+', dob: '1881-08-18' },
    professional: { department: 'Administration', designation: 'CEO & Founder', joiningDate: '2020-01-01', managerId: 'None', employmentType: 'FULL_TIME', salaryGrade: 'Executive' },
    status: 'ACTIVE',
    documents: []
  };

  const mockAuditorProfile = {
    employeeId: 'EMP007',
    personal: { firstName: 'Rajesh', lastName: 'Shah', email: 'rajesh.shah@ewm.com', mobile: '9876543216', address: 'Compliance Dept, Delhi', gender: 'Male', bloodGroup: 'B-', dob: '1979-10-12' },
    professional: { department: 'Compliance', designation: 'Compliance Auditor', joiningDate: '2023-05-10', managerId: 'EMP000', employmentType: 'FULL_TIME', salaryGrade: 'Grade C1' },
    status: 'ACTIVE',
    documents: []
  };

  const getEmpByCardId = (id) => {
    if (id === 'EMP000') return mockAdminProfile;
    if (id === 'EMP007') return mockAuditorProfile;
    return employees.find(e => e.employeeId === id);
  };

  const renderOrgTree = () => {
    const e = (id) => getEmpByCardId(id);
    return (
      <OrgNode 
        name="Albus Dumbledore" 
        title="CEO & Founder" 
        role="SUPER_ADMIN" 
        dept="Administration" 
        onClick={() => setSelectedEmp(mockAdminProfile)}
      >
        {[
          <OrgNode 
            key="EMP001"
            name="Priya Sharma" 
            title="HR Manager" 
            role="HR_MANAGER" 
            dept="Human Resources" 
            onClick={() => setSelectedEmp(e('EMP001'))}
          >
            {[
              <OrgNode 
                key="EMP002"
                name="Amit Verma" 
                title="Engineering Manager" 
                role="MANAGER" 
                dept="Engineering" 
                onClick={() => setSelectedEmp(e('EMP002'))}
              >
                {[
                  <OrgNode 
                    key="EMP003"
                    name="Siddharth Roy" 
                    title="Team Lead" 
                    role="TEAM_LEAD" 
                    dept="Engineering" 
                    onClick={() => setSelectedEmp(e('EMP003'))}
                  >
                    {[
                      <OrgNode 
                        key="EMP004"
                        name="Rahul Mehta" 
                        title="Software Engineer" 
                        role="EMPLOYEE" 
                        dept="Engineering" 
                        onClick={() => setSelectedEmp(e('EMP004'))}
                      />
                    ]}
                  </OrgNode>
                ]}
              </OrgNode>,
              <OrgNode 
                key="EMP005"
                name="Neha Gupta" 
                title="Finance Lead" 
                role="FINANCE" 
                dept="Finance" 
                onClick={() => setSelectedEmp(e('EMP005'))}
              />,
              <OrgNode 
                key="EMP006"
                name="Vikram Singh" 
                title="IT Administrator" 
                role="IT_ADMIN" 
                dept="IT Services" 
                onClick={() => setSelectedEmp(e('EMP006'))}
              />
            ]}
          </OrgNode>,
          <OrgNode 
            key="EMP007"
            name="Rajesh Shah" 
            title="Compliance Auditor" 
            role="AUDITOR" 
            dept="Compliance" 
            onClick={() => setSelectedEmp(mockAuditorProfile)}
          />
        ]}
      </OrgNode>
    );
  };

  // Filter employees
  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.personal.firstName} ${emp.personal.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'ALL' || emp.professional.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  // Check role permissions: Finance and HR can see salary. Others see hidden.
  const canSeeSalary = ['HR_MANAGER', 'FINANCE', 'SUPER_ADMIN'].includes(currentUser?.role);

  return (
    <div className="space-y-6 relative">
      {/* Title & View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Employee Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Search and view employee profiles and administrative records.
          </p>
        </div>
        
        {/* View Switcher */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-lg w-fit text-xs self-start sm:self-auto">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              viewMode === 'list' ? 'bg-indigo-650 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Directory List
          </button>
          <button
            onClick={() => setViewMode('org')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              viewMode === 'org' ? 'bg-indigo-650 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Org Tree Chart
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <>
          {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-500" />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel rounded-2xl border border-slate-850 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 bg-slate-900/30 text-[10px] text-slate-450 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="p-4">Employee ID</th>
                <th className="p-4">Full Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Joining Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/40 text-xs text-slate-300">
              {filteredEmployees.map((emp) => (
                <tr key={emp.employeeId} className="hover:bg-slate-900/20">
                  <td className="p-4 font-mono font-semibold text-slate-400">{emp.employeeId}</td>
                  <td className="p-4 font-medium text-slate-200">
                    {emp.personal.firstName} {emp.personal.lastName}
                  </td>
                  <td className="p-4">{emp.professional.department}</td>
                  <td className="p-4 text-slate-400">{emp.professional.designation}</td>
                  <td className="p-4 font-mono">{emp.professional.joiningDate}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      emp.status === 'ACTIVE' 
                        ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => setSelectedEmp(emp)}
                      className="px-2.5 py-1 bg-indigo-650 hover:bg-indigo-600 text-white rounded text-[10px] font-semibold transition-colors"
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500">No employees found matching criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
        </>
      ) : (
        <div className="glass-panel p-8 rounded-2xl border border-slate-850 overflow-x-auto min-w-full flex justify-start lg:justify-center py-12 scrollbar-thin">
          <div className="w-fit">
            {renderOrgTree()}
          </div>
        </div>
      )}

      {/* Employee Profile Drawer Overlay */}
      {selectedEmp && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] z-50 flex flex-col bg-slate-900 border-l border-slate-800 shadow-2xl transition-all">
          {/* Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <button 
              onClick={() => setSelectedEmp(null)}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <ArrowLeft size={14} /> Back to Directory
            </button>
            <span className="text-xs bg-slate-950 px-2 py-0.5 border border-slate-850 text-slate-400 rounded font-mono">
              {selectedEmp.employeeId}
            </span>
          </div>

          {/* Profile Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Avatar & Header Info */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center font-bold text-white text-xl">
                {selectedEmp.personal.firstName.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-200">
                  {selectedEmp.personal.firstName} {selectedEmp.personal.lastName}
                </h3>
                <p className="text-xs text-indigo-400 font-semibold">{selectedEmp.professional.designation} &bull; {selectedEmp.professional.department}</p>
              </div>
            </div>

            {/* Personal Details */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">Personal Details</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Email</span>
                  <p className="text-slate-300 font-medium mt-0.5 flex items-center gap-1"><Mail size={12} /> {selectedEmp.personal.email}</p>
                </div>
                <div>
                  <span className="text-slate-500">Mobile</span>
                  <p className="text-slate-300 font-medium mt-0.5 flex items-center gap-1"><Phone size={12} /> {selectedEmp.personal.mobile}</p>
                </div>
                <div>
                  <span className="text-slate-500">Gender</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.personal.gender}</p>
                </div>
                <div>
                  <span className="text-slate-500">Blood Group</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.personal.bloodGroup}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">Residential Address</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.personal.address}</p>
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">Employment Details</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Reporting Manager</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.professional.managerId === 'EMP000' ? 'System Administrator' : 'Amit Verma (EMP002)'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Employment Type</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.professional.employmentType.replace('_', ' ')}</p>
                </div>
                <div>
                  <span className="text-slate-500">Date of Joining</span>
                  <p className="text-slate-300 font-medium mt-0.5 flex items-center gap-1"><Calendar size={12} /> {selectedEmp.professional.joiningDate}</p>
                </div>
                <div>
                  <span className="text-slate-500">Compensation Grade</span>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedEmp.professional.salaryGrade}</p>
                </div>
              </div>
            </div>

            {/* Restricted Financial Data */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">Financial Clearance</h4>
              {canSeeSalary ? (
                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Basic Annual Structure:</span>
                    <span className="font-semibold text-slate-200">₹{selectedEmp.employeeId === 'EMP004' ? '9,00,000' : '18,00,000'} CTC</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>HRA Allowance:</span>
                    <span>30% of Basic</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center gap-2 text-[10px] text-slate-500">
                  <ShieldCheck size={14} className="text-slate-600" />
                  <span>Salary Grade Restricted. You do not have Finance/HR clearance to view CTC records.</span>
                </div>
              )}
            </div>

            {/* Uploaded Documents */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">Documents Repository</h4>
              {selectedEmp.documents.length > 0 ? (
                selectedEmp.documents.map((doc, dIdx) => (
                  <div key={dIdx} className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-indigo-400" />
                      <span className="font-medium text-slate-300">{doc.type}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">Uploaded {doc.uploadedAt}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No onboarding documents attached.</p>
              )}
            </div>

            {/* Lifecycle Timeline */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">Lifecycle Audit Trail</h4>
              <div className="space-y-4 pl-3 border-l border-slate-800 relative">
                <div className="relative">
                  <div className="absolute -left-[17px] top-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
                  <span className="text-[10px] font-semibold text-slate-500 font-mono">{selectedEmp.professional.joiningDate}</span>
                  <p className="text-xs text-slate-300 font-semibold mt-0.5">Joined Organization</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Profile initialized with status ACTIVE under manager.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
