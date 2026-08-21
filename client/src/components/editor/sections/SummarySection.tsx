import React, { useState } from 'react';
import { Wand2, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface Props {
  summary: string;
  resumeId: string;
  targetJob?: string;
  onChange: (summary: string) => void;
}

const AI_ACTIONS = [
  { value: 'generate', label: 'Generate Summary' },
  { value: 'improve', label: 'Improve Summary' },
  { value: 'concise', label: 'Make More Concise' },
  { value: 'ats-friendly', label: 'Make ATS-Friendly' },
];

export function SummarySection({ summary, resumeId, targetJob, onChange }: Props) {
  const { setAiLoading } = useResumeStore();
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const runAiAction = async (action: string) => {
    setAiMenuOpen(false);
    setLoading(true);
    setAiLoading('optimizing-resume', 'Generating summary...');
    try {
      const res = await aiApi.generateSummary(resumeId, action, targetJob);
      onChange(res.data.summary);
      toast.success('Summary updated!');
    } catch (err: any) {
      toast.error(err.message || 'AI action failed. Please try again.');
    } finally {
      setLoading(false);
      setAiLoading('idle');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Professional Summary</h3>
        <div className="relative">
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setAiMenuOpen(!aiMenuOpen)} loading={loading}>
            <Wand2 className="h-3.5 w-3.5" />
            AI
            <ChevronDown className="h-3 w-3" />
          </Button>
          {aiMenuOpen && (
            <div className="absolute right-0 mt-1 w-48 bg-white border rounded-lg shadow-lg py-1 z-20">
              {AI_ACTIONS.map(a => (
                <button key={a.value} onClick={() => runAiAction(a.value)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted">
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Textarea
        placeholder="Write a professional summary highlighting your experience, skills, and career goals... or use AI to generate one."
        rows={5}
        value={summary}
        onChange={(e) => onChange(e.target.value)}
      />
      <p className="mt-1 text-xs text-muted-foreground">{summary.split(/\s+/).filter(Boolean).length} words (aim for 50–100)</p>
    </div>
  );
}
