import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';

const TEMPLATES = [
  { id: 'classic-ats', name: 'Classic ATS', description: 'Clean, traditional single-column', atsScore: 98, accent: '#1a1a1a' },
  { id: 'modern-ats', name: 'Modern ATS', description: 'Contemporary with blue accents', atsScore: 95, accent: '#2563eb' },
  { id: 'software-engineer', name: 'Software Engineer', description: 'Tech-focused layout', atsScore: 97, accent: '#1e40af' },
  { id: 'graduate', name: 'Graduate/Fresher', description: 'Education & projects first', atsScore: 96, accent: '#059669' },
  { id: 'professional', name: 'Professional', description: 'Executive and senior roles', atsScore: 94, accent: '#7c3aed' },
];

interface Props {
  selected: string;
  onChange: (template: string) => void;
}

export function TemplateSelector({ selected, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4">
      {TEMPLATES.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'flex items-center gap-3 p-3 rounded-lg border-2 text-left transition-all',
            selected === t.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
          )}
        >
          {/* Preview swatch */}
          <div className="h-14 w-10 rounded border bg-white flex flex-col gap-0.5 p-1 flex-shrink-0 overflow-hidden">
            <div className="h-2 rounded-sm" style={{ backgroundColor: t.accent }} />
            <div className="h-0.5 bg-gray-200 rounded" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-0.5 bg-gray-100 rounded" />
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{t.name}</span>
              <span className="flex items-center gap-0.5 text-xs text-green-600">
                <ShieldCheck className="h-3 w-3" />
                {t.atsScore}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{t.description}</p>
          </div>
          {selected === t.id && (
            <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </button>
      ))}
      <p className="text-xs text-muted-foreground text-center px-2 mt-1">
        All templates are ATS-safe: no images, text boxes, or complex formatting.
      </p>
    </div>
  );
}
