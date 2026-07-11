import React, { useState } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { 
  Sparkles, Plus, Search, Calendar, ChevronRight, 
  CheckCircle2, ArrowRight, UserPlus, Info, Star, ArrowLeft
} from 'lucide-react';

export default function RecruitmentPipeline() {
  const { 
    candidates, setCandidates, advanceCandidate, 
    convertCandidateToEmployee, employees, currentUser 
  } = useMockDatabase();
  const [selectedCand, setSelectedCand] = useState(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleData, setScheduleData] = useState({ round: 'Technical Review 2', interviewerId: 'EMP002', date: '2026-07-10T14:00' });

  // Guard: HR_MANAGER, ORG_ADMIN, SUPER_ADMIN only
  const isHR = ['HR_MANAGER', 'SUPER_ADMIN', 'ORG_ADMIN'].includes(currentUser?.role);

  const stages = ['SCREENING', 'INTERVIEW', 'OFFER', 'HIRED'];

  const getCandidatesInStage = (stage) => {
    return candidates.filter(c => c.status === stage);
  };

  const handleAdvance = (candId, currentStage) => {
    const nextStageMap = {
      SCREENING: 'INTERVIEW',
      INTERVIEW: 'OFFER',
      OFFER: 'HIRED'
    };
    const next = nextStageMap[currentStage];
    if (next) {
      if (next === 'HIRED') {
        // Must convert to employee
        handleHireClick(candidates.find(c => c.id === candId));
      } else {
        advanceCandidate(candId, next);
        // Sync selected candidate drawer if open
        if (selectedCand && selectedCand.id === candId) {
          setSelectedCand(prev => ({ ...prev, status: next }));
        }
      }
    }
  };

  const handleHireClick = (cand) => {
    convertCandidateToEmployee(
      cand.id, 
      cand.offerDetails?.salary || 900000, 
      cand.offerDetails?.joiningDate || '2026-08-01',
      'Engineering',
      'Software Engineer'
    );
    setSelectedCand(null);
  };

  const handleScheduleInterview = (e) => {
    e.preventDefault();
    if (!selectedCand) return;

    const newInterview = {
      round: scheduleData.round,
      interviewerId: scheduleData.interviewerId,
      scheduledAt: scheduleData.date,
      feedback: 'Scheduled',
      rating: 0
    };

    setCandidates(prev => prev.map(cand => {
      if (cand.id === selectedCand.id) {
        return { ...cand, interviews: [...cand.interviews, newInterview] };
      }
      return cand;
    }));

    setShowScheduleForm(false);
    // sync detail view
    setSelectedCand(prev => ({ ...prev, interviews: [...prev.interviews, newInterview] }));
  };

  if (!isHR) {
    return (
      <div className="p-8 text-center bg-slate-900/20 border border-slate-900 rounded-2xl max-w-lg mx-auto">
        <Info className="text-slate-500 mx-auto mb-3" size={32} />
        <h3 className="text-sm font-bold text-slate-300">Access Restricted</h3>
        <p className="text-xs text-slate-500 mt-1 leading-normal">
          The recruitment funnel contains sensitive candidate PII and AI screening feedback. Under the system's RBAC matrix, access is restricted to HR Managers and Administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          Recruitment Pipeline
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review candidates, trigger AI Resume Analysis, schedule interviews, and convert hires.
        </p>
      </div>

      {/* Kanban Board columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 items-start">
        {stages.map((stage) => {
          const list = getCandidatesInStage(stage);
          return (
            <div key={stage} className="bg-slate-900/30 border border-slate-900 rounded-2xl p-4 space-y-4">
              {/* Header */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stage}</span>
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded font-mono font-bold border border-slate-850 text-indigo-400">
                  {list.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 min-h-[300px]">
                {list.map((cand) => (
                  <div 
                    key={cand.id} 
                    onClick={() => setSelectedCand(cand)}
                    className="p-4 bg-slate-950/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-700/60 rounded-xl cursor-pointer transition-all space-y-3 group"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                        {cand.name}
                      </h4>
                      {cand.aiAnalysis && (
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                          <Sparkles size={8} /> {cand.aiAnalysis.score}%
                        </span>
                      )}
                    </div>
                    
                    <p className="text-[10px] text-slate-500 font-mono">Exp: {cand.experience} yrs</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {cand.skills.slice(0, 3).map((sk, sIdx) => (
                        <span key={sIdx} className="text-[8px] bg-slate-900 border border-slate-850 text-slate-400 px-1.5 py-0.5 rounded">
                          {sk}
                        </span>
                      ))}
                    </div>

                    {stage !== 'HIRED' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdvance(cand.id, stage);
                        }}
                        className="w-full py-1.5 bg-slate-900 border border-slate-850 hover:bg-indigo-650 hover:text-white transition-colors text-[9px] font-semibold text-slate-400 rounded flex items-center justify-center gap-1"
                      >
                        Advance State <ChevronRight size={10} />
                      </button>
                    )}
                  </div>
                ))}
                {list.length === 0 && (
                  <div className="py-12 text-center text-[10px] text-slate-600 border border-dashed border-slate-900 rounded-xl">
                    No candidates.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Candidate Profile / AI Drawer */}
      {selectedCand && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] z-50 flex flex-col bg-slate-900 border-l border-slate-800 shadow-2xl transition-all">
          {/* Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <button 
              onClick={() => setSelectedCand(null)}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <ArrowLeft size={14} /> Back to Board
            </button>
            <span className="text-xs bg-slate-950 px-2 py-0.5 border border-slate-850 text-slate-400 rounded font-mono">
              {selectedCand.id}
            </span>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-200">{selectedCand.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{selectedCand.email} &bull; {selectedCand.mobile}</p>
            </div>

            {/* AI Resume Analyzer Block */}
            {selectedCand.aiAnalysis && (
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles size={12} className="animate-pulse" /> AI Resume Analyzer
                  </span>
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-400">{selectedCand.aiAnalysis.score}%</span>
                    <span className="text-[9px] text-slate-500 block">Match Score</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[11px]">
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold uppercase text-[9px] tracking-wider block">Matched Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedCand.aiAnalysis.matchedSkills.map((sk, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-450 border border-emerald-500/10 rounded">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold uppercase text-[9px] tracking-wider block">Missing Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedCand.aiAnalysis.missingSkills.map((sk, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-rose-500/10 text-rose-455 text-rose-400 border border-rose-500/10 rounded">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Interview Rounds */}
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Interview Rounds</h4>
                {selectedCand.status === 'INTERVIEW' && (
                  <button 
                    onClick={() => setShowScheduleForm(!showScheduleForm)}
                    className="text-[10px] text-indigo-400 font-bold hover:underline"
                  >
                    + Schedule Round
                  </button>
                )}
              </div>

              {/* Schedule form */}
              {showScheduleForm && (
                <form onSubmit={handleScheduleInterview} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-slate-500 block mb-1">Round Name</label>
                      <input
                        type="text"
                        value={scheduleData.round}
                        onChange={(e) => setScheduleData({ ...scheduleData, round: e.target.value })}
                        className="w-full p-1.5 bg-slate-900 border border-slate-800 text-slate-200 rounded"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1">Scheduled Date/Time</label>
                      <input
                        type="datetime-local"
                        value={scheduleData.date}
                        onChange={(e) => setScheduleData({ ...scheduleData, date: e.target.value })}
                        className="w-full p-1.5 bg-slate-900 border border-slate-800 text-slate-200 rounded"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-1 bg-indigo-650 hover:bg-indigo-600 text-white rounded text-[10px] font-semibold"
                  >
                    Save Interview
                  </button>
                </form>
              )}

              {selectedCand.interviews.length > 0 ? (
                <div className="space-y-3">
                  {selectedCand.interviews.map((int, idx) => (
                    <div key={idx} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-2 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-200">{int.round}</span>
                        {int.rating > 0 && (
                          <span className="text-amber-400 flex items-center gap-0.5">
                            <Star size={10} fill="currentColor" /> {int.rating}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">"{int.feedback}"</p>
                      <p className="text-[10px] text-slate-500">Interviewer ID: {int.interviewerId} &bull; Date: {int.scheduledAt.replace('T', ' ').substr(0, 16)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No interviews scheduled yet.</p>
              )}
            </div>

            {/* Action Bar */}
            <div className="pt-6 border-t border-slate-800 flex gap-4">
              {selectedCand.status === 'OFFER' && (
                <button
                  onClick={() => handleHireClick(selectedCand)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white rounded-lg transition-colors"
                >
                  <UserPlus size={14} /> Hire & Convert to Employee
                </button>
              )}
              {selectedCand.status !== 'HIRED' && selectedCand.status !== 'OFFER' && (
                <button
                  onClick={() => handleAdvance(selectedCand.id, selectedCand.status)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg transition-colors"
                >
                  Advance candidate stage <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
