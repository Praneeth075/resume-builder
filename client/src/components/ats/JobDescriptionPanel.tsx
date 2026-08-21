import React, { useState } from 'react';
import { FileText, Upload, Wand2, CheckCircle2, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

interface Props {
  resumeId: string;
}

export function JobDescriptionPanel({ resumeId }: Props) {
  const { jobDescriptionAnalysis, jobDescriptionId, setJobDescription, setAiLoading } = useResumeStore();
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [inputMode, setInputMode] = useState<'text' | 'file'>('text');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDrop: async (files) => {
      if (!files[0]) return;
      setLoading(true);
      setAiLoading('analyzing-jd', 'Analyzing Job Description...');
      try {
        const res = await aiApi.analyzeJD({ file: files[0] });
        setJobDescription(res.data.jobDescriptionId, res.data.analysis);
        toast.success('Job description analyzed!');
      } catch (err: any) {
        toast.error(err.message || 'Failed to analyze job description');
      } finally {
        setLoading(false);
        setAiLoading('idle');
      }
    },
  });

  const analyzeText = async () => {
    if (!jdText.trim()) { toast.error('Please paste a job description first'); return; }
    setLoading(true);
    setAiLoading('analyzing-jd', 'Analyzing Job Description...');
    try {
      const res = await aiApi.analyzeJD({ text: jdText });
      setJobDescription(res.data.jobDescriptionId, res.data.analysis);
      toast.success('Job description analyzed!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to analyze job description');
    } finally {
      setLoading(false);
      setAiLoading('idle');
    }
  };

  const handleTailorResume = async () => {
    if (!jobDescriptionId) { toast.error('Please analyze a job description first'); return; }
    setTailoring(true);
    setAiLoading('generating-resume', 'Tailoring your resume to this job...');
    try {
      await aiApi.tailorResume(resumeId, jobDescriptionId);
      toast.success('Resume tailored! Check the editor to review changes. A version was saved for you.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to tailor resume');
    } finally {
      setTailoring(false);
      setAiLoading('idle');
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold mb-1">Job Description</h3>
        <p className="text-xs text-muted-foreground">Paste the job description or upload it to get AI analysis and resume tailoring.</p>
      </div>

      {/* Input mode toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setInputMode('text')}
          className={`flex-1 py-2 text-xs rounded-md border transition-colors ${inputMode === 'text' ? 'bg-primary text-white border-primary' : 'border-border hover:bg-muted'}`}
        >
          Paste Text
        </button>
        <button
          onClick={() => setInputMode('file')}
          className={`flex-1 py-2 text-xs rounded-md border transition-colors ${inputMode === 'file' ? 'bg-primary text-white border-primary' : 'border-border hover:bg-muted'}`}
        >
          Upload File
        </button>
      </div>

      {inputMode === 'text' ? (
        <div className="space-y-2">
          <Textarea
            placeholder="Paste the full job description here..."
            rows={8}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
          />
          <Button onClick={analyzeText} loading={loading} className="w-full gap-2">
            <Wand2 className="h-4 w-4" />
            Analyze Job Description
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
        >
          <input {...getInputProps()} />
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm font-medium">{isDragActive ? 'Drop it here' : 'Upload Job Description'}</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, or TXT (max 5MB)</p>
          {loading && <p className="text-xs text-primary mt-2">Analyzing...</p>}
        </div>
      )}

      {/* Analysis results */}
      {jobDescriptionAnalysis && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
            <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-800">{jobDescriptionAnalysis.jobTitle}</p>
              <p className="text-xs text-green-600">{jobDescriptionAnalysis.seniority} • {jobDescriptionAnalysis.companyName || 'Company not specified'}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">REQUIRED SKILLS</p>
            <div className="flex flex-wrap gap-1.5">
              {jobDescriptionAnalysis.requiredSkills.slice(0, 12).map((skill) => (
                <Badge key={skill} variant="info" className="text-xs">{skill}</Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">KEY ATS KEYWORDS ({jobDescriptionAnalysis.atsKeywords.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {jobDescriptionAnalysis.atsKeywords.slice(0, 15).map((kw) => (
                <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
              ))}
              {jobDescriptionAnalysis.atsKeywords.length > 15 && (
                <Badge variant="outline" className="text-xs">+{jobDescriptionAnalysis.atsKeywords.length - 15} more</Badge>
              )}
            </div>
          </div>

          <Button
            onClick={handleTailorResume}
            loading={tailoring}
            className="w-full gap-2"
            variant="success"
          >
            <Wand2 className="h-4 w-4" />
            {tailoring ? 'Tailoring Resume...' : 'Tailor Resume to This Job'}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            AI will only use information you've provided. A version backup is created automatically.
          </p>
        </div>
      )}
    </div>
  );
}
