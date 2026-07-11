import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/authService';
import { useTheme } from '../context/ThemeContext';
import { 
  Users, CheckSquare, Plus, ArrowUpRight, FolderGit2,
  Calendar, Clock, CheckCircle2, ChevronRight, Sparkles, ShieldAlert, RefreshCw
} from 'lucide-react';

export default function TeamLead() {
  const { user } = useAuth();
  const { isDark, tokens } = useTheme();
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  
  const [taskForm, setTaskForm] = useState({
    title: '',
    assignedTo: '',
    priority: 'HIGH',
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTeamData = async () => {
    try {
      const empRes = await apiRequest('/api/employees');
      const allEmps = empRes.employees || [];
      // Scope roster to same department
      const teamEmps = allEmps.filter(e => e.professional?.department === user.department);
      setEmployees(teamEmps);
      
      const prjRes = await apiRequest('/api/projects');
      setProjects(prjRes.projects || []);
      
      // Filter tasks assigned to team members
      const teamEmpIds = new Set(teamEmps.map(e => e.employeeId));
      const teamTasks = (prjRes.tasks || []).filter(t => teamEmpIds.has(t.assignedTo));
      setTasks(teamTasks);

      if (teamEmps.length > 0 && !taskForm.assignedTo) {
        setTaskForm(prev => ({ ...prev, assignedTo: teamEmps[0].employeeId }));
      }
    } catch (err) {
      console.error('Failed to load team lead metrics:', err);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [user.department]);

  const handleTaskCreate = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !taskForm.assignedTo) {
      setErrorMsg('Please complete all task form fields.');
      return;
    }
    
    setErrorMsg('');
    setSuccessMsg('');

    const targetProject = projects[0]?.id || 'PRJ001';

    try {
      const res = await apiRequest(`/api/projects/${targetProject}/tasks`, {
        method: 'POST',
        body: JSON.stringify({
          title: taskForm.title,
          assignedTo: taskForm.assignedTo,
          priority: taskForm.priority,
          deadline: taskForm.deadline
        })
      });
      setTasks(prev => [...prev, res.task]);
      setSuccessMsg(`Task "${taskForm.title}" has been successfully assigned.`);
      setTaskForm(prev => ({ ...prev, title: '' }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to assign task.');
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await apiRequest(`/api/projects/tasks/${taskId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: nextStatus })
      });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: nextStatus } : t));
      setSuccessMsg('Task status updated successfully.');
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Team Operations
            <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase">
              TEAM LEAD CLEARANCE
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Assign team deliverables, track active sprints, and review sprint velocities.
          </p>
        </div>
        <button 
          onClick={fetchTeamData}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Sync Team
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <Sparkles size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Grid: Task Form & Deliverables Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Task Form */}
        <div className={`${tokens.card} space-y-4 lg:col-span-1`}>
          <div className={`flex items-center gap-2 border-b pb-2 ${tokens.border}`}>
            <Plus size={16} className="text-indigo-400" />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Assign New Task</h3>
          </div>

          <form onSubmit={handleTaskCreate} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className={tokens.label}>Task Title</label>
              <input
                type="text"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                className={tokens.input}
                placeholder="Audit RAG endpoint vectors"
              />
            </div>

            <div className="space-y-1">
              <label className={tokens.label}>Assignee</label>
              <select
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                className={tokens.input}
              >
                {employees.map(emp => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.personal?.firstName} {emp.personal?.lastName} ({emp.employeeId})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  className={tokens.input}
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Deadline</label>
                <input
                  type="date"
                  value={taskForm.deadline}
                  onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                  className={tokens.input}
                />
              </div>
            </div>

            <button
              type="submit"
              className={tokens.buttonPrimary}
            >
              Assign Milestone
            </button>
          </form>
        </div>

        {/* Task Board */}
        <div className={`${tokens.card} lg:col-span-2 overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Team Sprint Board</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-[350px] overflow-y-auto space-y-3`}>
            {tasks.map((task) => (
              <div key={task.id} className="py-3 flex justify-between items-center text-xs first:pt-0">
                <div className="space-y-1">
                  <span className={`font-semibold block ${tokens.textPrimary}`}>{task.title}</span>
                  <span className={`block ${tokens.textSecondary}`}>Assigned: {task.assignedTo} | Deadline: {task.deadline}</span>
                  <span className={`inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border ${
                    task.priority === 'HIGH' ? tokens.badgeError : tokens.badgeInfo
                  }`}>
                    {task.priority} Priority
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    className={`px-2 py-1 border rounded text-[11px] font-semibold focus:outline-none cursor-pointer ${tokens.input} !w-auto`}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="REVIEW">In Review</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No active sprint tasks found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
