import React, { useState, useRef, useEffect } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { 
  X, Send, Sparkles, AlertCircle, FileText, ChevronRight,
  Users, Banknote, UserPlus, Clock, HelpCircle, Landmark,
  BarChart3, FolderGit2, Shield
} from 'lucide-react';

export default function AIAssistantDrawer({ isOpen, onClose }) {
  const { 
    aiChatHistory, sendAiMessage, currentUser,
    activeAgent, setActiveAgent
  } = useMockDatabase();
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // 10 Specialized AI Assistants definition
  const agents = [
    { id: 'general', name: 'General Agent', title: 'Genesis', desc: 'Core System Assistant', icon: Sparkles, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border border-indigo-500/20' },
    { id: 'hr', name: 'HR Agent', title: 'Elena', desc: 'People & Policy Specialist', icon: Users, color: 'text-rose-400', bg: 'bg-rose-500/10 border border-rose-500/20' },
    { id: 'payroll', name: 'Payroll Agent', title: 'Preston', desc: 'Salary & Payslip Expert', icon: Banknote, color: 'text-amber-400', bg: 'bg-amber-500/10 border border-amber-500/20' },
    { id: 'recruitment', name: 'Recruitment Agent', title: 'Reece', desc: 'Hiring & Candidate Scout', icon: UserPlus, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border border-emerald-500/20' },
    { id: 'attendance', name: 'Attendance Agent', title: 'Alana', desc: 'Punctuality & Shift Auditor', icon: Clock, color: 'text-violet-400', bg: 'bg-violet-500/10 border border-violet-500/20' },
    { id: 'it_support', name: 'IT Support Agent', title: 'Ian', desc: 'Tech Desk & Asset Support', icon: HelpCircle, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border border-cyan-500/20' },
    { id: 'finance', name: 'Finance Agent', title: 'Fiona', desc: 'Financial Commitments Advisor', icon: Landmark, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border border-emerald-500/20' },
    { id: 'analytics', name: 'Analytics Agent', title: 'Arthur', desc: 'Metrics & Data Explainer', icon: BarChart3, color: 'text-orange-400', bg: 'bg-orange-500/10 border border-orange-500/20' },
    { id: 'operations', name: 'Operations Agent', title: 'Ollie', desc: 'Task & Delivery Coordinator', icon: FolderGit2, color: 'text-teal-400', bg: 'bg-teal-500/10 border border-teal-500/20' },
    { id: 'compliance', name: 'Compliance Agent', title: 'Conrad', desc: 'Risk & Audit Log Reviewer', icon: Shield, color: 'text-rose-500', bg: 'bg-rose-500/10 border border-rose-500/20' }
  ];

  const agentSuggestions = {
    general: [
      "What assistants do you have?",
      "Hi! Who are you?",
      "What is EWMPlatform?"
    ],
    hr: [
      "How many casual leaves do I have remaining?",
      "What is the maternity leave policy?",
      "Who is Priya?"
    ],
    payroll: [
      "Explain my latest payslip",
      "Show payroll runs",
      "Explain my salary structure deductions"
    ],
    recruitment: [
      "Show recruitment pipeline",
      "Search candidate Sameer Sen",
      "What is the recruitment funnel conversion rate?"
    ],
    attendance: [
      "Show my punch status today",
      "Show lateness trends",
      "Explain daily grace periods"
    ],
    it_support: [
      "List laptops in stock",
      "Show active IT tickets",
      "What hardware is Rahul Mehta assigned?"
    ],
    finance: [
      "Show total monthly commitment",
      "What is our salary cost?",
      "Has June payroll been processed?"
    ],
    analytics: [
      "Show headcount stats",
      "Show project completion analytics",
      "What is our ticket deflection SLA rate?"
    ],
    operations: [
      "List active projects",
      "Show tasks",
      "What is the status of the SaaS Platform Migration?"
    ],
    compliance: [
      "Show recent audit logs",
      "List compliance documents",
      "Are we SOC2 Type II compliant?"
    ]
  };

  const activeAgentDetails = agents.find(a => a.id === activeAgent) || agents[0];
  const currentSuggestions = agentSuggestions[activeAgent] || agentSuggestions.general;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiChatHistory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendAiMessage(inputText);
    setInputText('');
    setIsTyping(true);
    
    setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const handleSuggestionClick = (prompt) => {
    sendAiMessage(prompt);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  if (!isOpen) return null;

  const ActiveAgentIcon = activeAgentDetails.icon;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] z-50 flex flex-col bg-slate-950 border-l border-slate-700 shadow-2xl transition-all duration-300 transform translate-x-0">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 bg-slate-900/35 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`p-2.5 rounded-xl ${activeAgentDetails.color} ${activeAgentDetails.bg}`}>
            <ActiveAgentIcon size={20} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5 text-sm">
              {activeAgentDetails.name} <span className="text-[10px] font-medium text-slate-400 font-mono">({activeAgentDetails.title})</span>
            </h3>
            <p className="text-[10px] text-slate-400">
              {activeAgentDetails.desc}
            </p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Agents Selection Ribbon */}
      <div className="px-4 py-2.5 border-b border-slate-700 bg-slate-900/10 flex gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-800">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const isSelected = agent.id === activeAgent;
          return (
            <button
              key={agent.id}
              onClick={() => setActiveAgent(agent.id)}
              title={agent.name}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                isSelected 
                  ? `${agent.color} ${agent.bg} border-indigo-500/40 shadow-glow-indigo`
                  : 'bg-slate-900/40 text-slate-400 border-slate-850 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon size={12} />
              <span>{agent.title}</span>
            </button>
          );
        })}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
        {aiChatHistory.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed border ${
                msg.role === 'user' 
                  ? 'bg-indigo-650 border-indigo-500 text-white rounded-tr-none shadow-glow-indigo' 
                  : 'bg-slate-900 border-slate-800 text-slate-200 rounded-tl-none'
              }`}
            >
              {/* Message Content */}
              <div className="whitespace-pre-line font-medium">{msg.content}</div>

              {/* Citations/Sources */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex flex-wrap items-center gap-1.5">
                  <span className="flex items-center gap-0.5 text-emerald-400"><FileText size={10} /> Sources:</span>
                  {msg.sources.map((src, sIdx) => (
                    <span 
                      key={sIdx} 
                      className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded text-[9px] hover:text-slate-200 cursor-help font-mono"
                      title="Verified database reference"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none p-3.5 text-xs flex items-center gap-1.5">
              <Sparkles size={12} className="animate-spin text-emerald-400" />
              <span>Analyzing workforce context...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Footer / Input */}
      <div className="p-4 border-t border-slate-700 bg-slate-900/25 space-y-3">
        {/* Suggestion Chips */}
        {aiChatHistory.length <= 1 && (
          <div className="space-y-1.5 animate-fade-in">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">Suggested for you:</p>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {currentSuggestions.map((prompt, pIdx) => (
                <button
                  key={pIdx}
                  onClick={() => handleSuggestionClick(prompt)}
                  className="text-[11px] text-left px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-slate-100 rounded-full border border-slate-800 hover:border-slate-700 transition-all flex items-center gap-0.5 font-medium"
                >
                  {prompt}
                  <ChevronRight size={10} className="opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Query as ${currentUser?.role.toLowerCase().replace('_', ' ')}...`}
            className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            className="p-2.5 bg-indigo-650 hover:bg-indigo-600 border border-indigo-500 text-white rounded-xl transition-colors flex items-center justify-center shadow-glow-indigo"
          >
            <Send size={15} />
          </button>
        </form>
        
        <div className="flex items-start gap-1 px-1">
          <AlertCircle size={10} className="text-slate-500 mt-0.5 flex-shrink-0" />
          <p className="text-[9px] text-slate-500 leading-normal">
            Responses are grounded in active MongoDB collections. Security boundaries are strictly enforced per role.
          </p>
        </div>
      </div>
    </div>
  );
}
