import React, { useState } from 'react';
import { BarChart3, CheckCircle2, XCircle, AlertCircle, Lightbulb, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface Props {
  resumeId: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#16a34a';
  if (score >= 60) return '#2563eb';
  if (score >= 40) return '#d97706';
  return '#dc2626';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs Work';
}

const BREAKDOWN_LABELS: Record<string, string> = {
  keywordMatch: 'Keyword Match',
  skillsMatch: 'Skills Match',
  titleRelevance: 'Title Relevance',
  experienceRelevance: 'Experience Relevance',
  structure: 'Resume Structure',
  contentQuality: 'Content Quality',
};

const BREAKDOWN_MAX: Record<string, number> = {
  keywordMatch: 25,
  skillsMatch: 25,
  titleRelevance: 15,
  experienceRelevance: 15,
  structure: 10,
  contentQuality: 10,
};

export function AtsResultPanel({ resumeId }: Props) {
  const { jobDescriptionId, atsResult, setAtsResult, setAiLoading } = useResumeStore();
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!jobDescriptionId) { toast.error('Please analyze a job description first in the "Job Match" tab'); return; }
    setLoading(true);
    setAiLoading('matching-skills', 'Analyzing ATS Compatibility...');
    try {
      const res = await aiApi.analyzeAts(resumeId, jobDescriptionId);
      setAtsResult(res.data);
      toast.success(`ATS Score: ${res.data.score}%`);
    } catch (err: any) {
      toast.error(err.message || 'ATS analysis failed. Please try again.');
    } finally {
      setLoading(false);
      setAiLoading('idle');
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold mb-1">ATS Compatibility Score</h3>
        <p className="text-xs text-muted-foreground">
          ⚠️ This is an <strong>estimated</strong> compatibility score for guidance purposes. Actual ATS results may vary depending on the specific system used.
        </p>
      </div>

      {!jobDescriptionId && (
        <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-sm text-amber-800 font-medium">No Job Description Found</p>
          <p className="text-xs text-amber-600 mt-1">Go to the "Job Match" tab to add a job description first, then come back to analyze your ATS score.</p>
        </div>
      )}

      {jobDescriptionId && !atsResult && (
        <Button onClick={runAnalysis} loading={loading} className="w-full gap-2">
          <BarChart3 className="h-4 w-4" />
          {loading ? 'Analyzing...' : 'Analyze ATS Score'}
        </Button>
      )}

      {atsResult && (
        <div className="space-y-4">
          {/* Score gauge */}
          <div className="text-center p-4 bg-gray-50 rounded-xl">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 mb-2" style={{ borderColor: getScoreColor(atsResult.score) }}>
              <span className="text-2xl font-bold" style={{ color: getScoreColor(atsResult.score) }}>
                {atsResult.score}
              </span>
            </div>
            <p className="font-semibold" style={{ color: getScoreColor(atsResult.score) }}>{getScoreLabel(atsResult.score)}</p>
            {atsResult.isEntryLevel && <Badge variant="info" className="mt-1 text-xs">Entry Level Assessment</Badge>}
          </div>

          {/* Score breakdown */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-3">SCORE BREAKDOWN</p>
            <div className="space-y-2">
              {Object.entries(atsResult.breakdown).map(([key, val]) => (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{BREAKDOWN_LABELS[key] || key}</span>
                    <span className="font-medium">{val}/{BREAKDOWN_MAX[key]}</span>
                  </div>
                  <Progress value={(val / BREAKDOWN_MAX[key]) * 100} color={getScoreColor((val / BREAKDOWN_MAX[key]) * 100)} />
                </div>
              ))}
            </div>
          </div>

          {/* Keywords */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <p className="text-xs font-semibold text-green-700 mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> MATCHED ({atsResult.matchedKeywords.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {atsResult.matchedKeywords.map(kw => (
                  <Badge key={kw} variant="success" className="text-xs">{kw}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-700 mb-1.5 flex items-center gap-1">
                <XCircle className="h-3.5 w-3.5" /> MISSING ({atsResult.missingKeywords.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {atsResult.missingKeywords.map(kw => (
                  <Badge key={kw} variant="destructive" className="text-xs">{kw}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
                <Lightbulb className="h-3.5 w-3.5" /> RECOMMENDED
              </p>
              <div className="flex flex-wrap gap-1">
                {atsResult.recommendedKeywords.map(kw => (
                  <Badge key={kw} variant="info" className="text-xs">{kw}</Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="space-y-2">
            {atsResult.strengths.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-green-700 mb-1.5">STRENGTHS</p>
                <ul className="space-y-1">
                  {atsResult.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {atsResult.weaknesses.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-700 mb-1.5">AREAS TO IMPROVE</p>
                <ul className="space-y-1">
                  {atsResult.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {atsResult.suggestions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" /> IMPROVEMENT SUGGESTIONS
              </p>
              <ul className="space-y-1.5">
                {atsResult.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs p-2 bg-blue-50 rounded">
                    <span className="text-blue-500 font-bold flex-shrink-0">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button onClick={runAnalysis} loading={loading} variant="outline" className="w-full gap-2" size="sm">
            <BarChart3 className="h-4 w-4" /> Re-analyze
          </Button>
        </div>
      )}
    </div>
  );
}
