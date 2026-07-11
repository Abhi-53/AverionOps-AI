import React, { useState } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { 
  Plus, MessageSquare, Calendar, ChevronRight, 
  ArrowRight, FolderOpen, User, Sparkles, ShieldAlert 
} from 'lucide-react';

export default function ProjectsKanban() {
  const { 
    projects, tasks, setTasks, addTask, 
    updateTaskStatus, addTaskComment, currentUser, employees 
  } = useMockDatabase();

  const [selectedProjectId, setSelectedProjectId] = useState('PRJ001');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskData, setTaskData] = useState({ title: '', assignedTo: 'EMP004', priority: 'MEDIUM', deadline: '' });
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [warningMsg, setWarningMsg] = useState('');
  const [hoveredColumn, setHoveredColumn] = useState(null);

  const activeProject = projects.find(p => p.id === selectedProjectId);
  const projectTasks = tasks.filter(t => t.projectId === selectedProjectId);
  
  const isManager = ['MANAGER', 'TEAM_LEAD', 'SUPER_ADMIN'].includes(currentUser?.role);

  const columns = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'];

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskData.title || !taskData.deadline) return;

    addTask(
      selectedProjectId,
      taskData.title,
      taskData.assignedTo,
      taskData.priority,
      taskData.deadline
    );

    setShowTaskForm(false);
    setTaskData({ title: '', assignedTo: 'EMP004', priority: 'MEDIUM', deadline: '' });
  };

  const handleStatusChange = (taskId, targetStatus) => {
    setWarningMsg('');
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Enforce business rule TSK-03 / BR-32: 
    // "A task cannot move to COMPLETED without passing through REVIEW."
    if (targetStatus === 'COMPLETED' && task.status !== 'REVIEW') {
      setWarningMsg(`Security Lock: Task "${task.title}" cannot be marked Completed without passing through REVIEW stage first. [Enforced BR-32]`);
      return;
    }

    updateTaskStatus(taskId, targetStatus);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedTask) return;

    addTaskComment(selectedTask.id, commentText);
    setCommentText('');

    // sync drawer
    setSelectedTask(prev => ({
      ...prev,
      comments: [...prev.comments, {
        authorId: currentUser.employeeId,
        authorName: currentUser.name,
        text: commentText,
        date: new Date().toISOString()
      }]
    }));
  };

  return (
    <div className="space-y-6 relative">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Projects & Task Board
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track milestones, manage project members, and updates tasks via Kanban.
          </p>
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-lg text-xs text-slate-300">
          <FolderOpen size={14} className="text-indigo-400" />
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-transparent focus:outline-none cursor-pointer font-semibold text-xs text-slate-200"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Warning/Clearance info box */}
      {warningMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-455 text-rose-400 leading-normal text-xs animate-pulse">
          <ShieldAlert className="flex-shrink-0 mt-0.5" size={16} />
          <span>{warningMsg}</span>
        </div>
      )}

      {/* Project Meta Cards */}
      {activeProject && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-850 text-xs flex flex-col md:flex-row justify-between gap-4">
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-200 text-sm">{activeProject.name}</h4>
            <p className="text-slate-450 text-slate-400 leading-relaxed">{activeProject.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-slate-400">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-semibold">Start Date</span>
              <span className="font-mono text-slate-300 font-semibold">{activeProject.startDate}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-semibold">Deadline</span>
              <span className="font-mono text-slate-300 font-semibold">{activeProject.endDate}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-semibold">Project Owner</span>
              <span className="text-indigo-400 font-semibold">Amit Verma</span>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      {isManager && (
        <div className="flex gap-4">
          <button
            onClick={() => setShowTaskForm(!showTaskForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold rounded-lg text-xs transition-colors"
          >
            <Plus size={14} /> Create Task
          </button>
        </div>
      )}

      {/* Task Creation Form */}
      {showTaskForm && isManager && (
        <form onSubmit={handleCreateTask} className="glass-panel p-6 rounded-2xl border border-slate-850 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="space-y-1 col-span-2">
            <label className="text-slate-400">Task Title</label>
            <input
              type="text"
              placeholder="e.g. Audit login module"
              value={taskData.title}
              onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-250 text-slate-200 rounded"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Assign To</label>
            <select
              value={taskData.assignedTo}
              onChange={(e) => setTaskData({ ...taskData, assignedTo: e.target.value })}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer"
            >
              {employees.map(e => (
                <option key={e.employeeId} value={e.employeeId}>{e.personal.firstName} {e.personal.lastName} ({e.employeeId})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Priority</label>
            <select
              value={taskData.priority}
              onChange={(e) => setTaskData({ ...taskData, priority: e.target.value })}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Deadline</label>
            <input
              type="date"
              value={taskData.deadline}
              onChange={(e) => setTaskData({ ...taskData, deadline: e.target.value })}
              className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded"
            />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Kanban Board columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start pt-4">
        {columns.map((col) => {
          const list = projectTasks.filter(t => t.status === col);
          return (
            <div 
              key={col} 
              onDragOver={(e) => {
                e.preventDefault();
                if (hoveredColumn !== col) setHoveredColumn(col);
              }}
              onDragLeave={() => {
                if (hoveredColumn === col) setHoveredColumn(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setHoveredColumn(null);
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  handleStatusChange(taskId, col);
                }
              }}
              className={`bg-slate-900/30 border rounded-2xl p-4 space-y-4 transition-all duration-200 ${
                hoveredColumn === col 
                  ? 'border-indigo-500/60 bg-slate-900/60 shadow-[0_0_15px_rgba(99,102,241,0.15)] scale-[1.01]' 
                  : 'border-slate-900'
              }`}
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{col.replace('_', ' ')}</span>
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded font-mono font-bold border border-slate-850 text-indigo-400">
                  {list.length}
                </span>
              </div>

              <div className="space-y-3 min-h-[350px]">
                {list.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', task.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    className="p-4 bg-slate-950/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-700/60 rounded-xl cursor-pointer transition-all space-y-3 group active:opacity-50"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                        {task.title}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="flex items-center gap-1"><User size={10} /> {task.assignedTo}</span>
                      <span className="font-mono">{task.deadline}</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-900/60 pt-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                        task.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}>
                        {task.priority}
                      </span>
                      
                      {/* Comments count */}
                      <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                        <MessageSquare size={10} /> {task.comments.length}
                      </span>
                    </div>

                    {/* Column switch buttons */}
                    <div className="flex justify-end gap-1.5 pt-2">
                      {col !== 'TODO' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const prevMap = { IN_PROGRESS: 'TODO', REVIEW: 'IN_PROGRESS', COMPLETED: 'REVIEW' };
                            handleStatusChange(task.id, prevMap[col]);
                          }}
                          className="px-1.5 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[8px] font-semibold text-slate-400 rounded"
                        >
                          &lt; Prev
                        </button>
                      )}
                      {col !== 'COMPLETED' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextMap = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'REVIEW', REVIEW: 'COMPLETED' };
                            handleStatusChange(task.id, nextMap[col]);
                          }}
                          className="px-1.5 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[8px] font-semibold text-slate-400 rounded"
                        >
                          Next &gt;
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task detail & comments modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-shrink-0">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
                <MessageSquare size={16} className="text-indigo-400" /> Task comments thread
              </h3>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 pr-1 text-xs">
              <div className="p-3.5 bg-slate-955 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
                <h4 className="font-bold text-slate-200">{selectedTask.title}</h4>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                  <span>Assigned: {selectedTask.assignedTo}</span>
                  <span>Deadline: {selectedTask.deadline}</span>
                </div>
              </div>

              {/* Comments list */}
              <div className="space-y-3">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-sans">Comments</span>
                {selectedTask.comments.map((c, idx) => (
                  <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-indigo-400">{c.authorName}</span>
                      <span className="text-[9px] text-slate-500">{c.date.substr(0, 10)}</span>
                    </div>
                    <p className="text-slate-300 font-medium">"{c.text}"</p>
                  </div>
                ))}
                {selectedTask.comments.length === 0 && (
                  <p className="text-slate-500 text-center py-4">No comments posted yet.</p>
                )}
              </div>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2 pt-3 border-t border-slate-800 flex-shrink-0">
              <input
                type="text"
                value={commentText}
                placeholder="Add task update comment..."
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
