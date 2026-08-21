import React from 'react';
import { GripVertical, Eye, EyeOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const SECTION_LABELS: Record<string, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  achievements: 'Achievements',
  awards: 'Awards',
  publications: 'Publications',
  volunteer: 'Volunteer Experience',
  languages: 'Languages',
  interests: 'Interests',
};

const ALL_SECTIONS = Object.keys(SECTION_LABELS);

interface Props {
  sectionOrder: string[];
  sectionEnabled: Record<string, boolean>;
  onChange: (order: string[], enabled: Record<string, boolean>) => void;
}

export function SectionManager({ sectionOrder, sectionEnabled, onChange }: Props) {
  const order = sectionOrder?.length ? sectionOrder : ALL_SECTIONS;
  const enabled = sectionEnabled || {};

  const toggleSection = (section: string) => {
    onChange(order, { ...enabled, [section]: !enabled[section] });
  };

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    const newOrder = [...order];
    [newOrder[idx - 1], newOrder[idx]] = [newOrder[idx], newOrder[idx - 1]];
    onChange(newOrder, enabled);
  };

  const moveDown = (idx: number) => {
    if (idx === order.length - 1) return;
    const newOrder = [...order];
    [newOrder[idx], newOrder[idx + 1]] = [newOrder[idx + 1], newOrder[idx]];
    onChange(newOrder, enabled);
  };

  return (
    <div className="p-4">
      <div className="mb-4">
        <h3 className="font-semibold">Manage Sections</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Toggle sections on/off and reorder them in your resume</p>
      </div>

      <div className="space-y-2">
        {order.map((section, idx) => (
          <div
            key={section}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
              enabled[section] !== false ? 'bg-white border-border' : 'bg-gray-50 border-dashed opacity-60'
            }`}
          >
            <div className="flex flex-col gap-0.5">
              <button
                onClick={() => moveUp(idx)}
                className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                disabled={idx === 0}
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>
              <button
                onClick={() => moveDown(idx)}
                className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                disabled={idx === order.length - 1}
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>

            <GripVertical className="h-4 w-4 text-muted-foreground/50 cursor-grab" />

            <span className={`flex-1 text-sm font-medium ${enabled[section] === false ? 'text-muted-foreground line-through' : ''}`}>
              {SECTION_LABELS[section] || section}
            </span>

            <Switch
              checked={enabled[section] !== false}
              onCheckedChange={() => toggleSection(section)}
            />
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted-foreground text-center">
        Disabled sections won't appear in your resume or PDF
      </p>
    </div>
  );
}
