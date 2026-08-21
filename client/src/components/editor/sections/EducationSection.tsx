import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { Education } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

interface Props {
  education: Education[];
  onChange: (edu: Education[]) => void;
}

function emptyEdu(): Education {
  return { id: uuid(), institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', current: false, gpa: '', honors: '' };
}

export function EducationSection({ education, onChange }: Props) {
  const [expanded, setExpanded] = useState<string | null>(education[0]?.id || null);

  const add = () => {
    const e = emptyEdu();
    onChange([e, ...education]);
    setExpanded(e.id);
  };
  const remove = (id: string) => onChange(education.filter(e => e.id !== id));
  const update = (id: string, field: keyof Education, value: any) => {
    onChange(education.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Education</h3>
        <Button size="sm" variant="outline" onClick={add} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </div>

      <div className="space-y-3">
        {education.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No education added yet</p>
            <Button size="sm" variant="ghost" onClick={add} className="mt-2 gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add Education
            </Button>
          </div>
        )}

        {education.map((edu) => (
          <div key={edu.id} className="border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2.5 cursor-pointer bg-gray-50/50 hover:bg-gray-100/50"
              onClick={() => setExpanded(expanded === edu.id ? null : edu.id)}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{edu.degree || 'New Education'}</p>
                <p className="text-xs text-muted-foreground truncate">{edu.institution}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); remove(edu.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {expanded === edu.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>

            {expanded === edu.id && (
              <div className="p-3 space-y-3">
                <Input label="Institution" placeholder="University of California" value={edu.institution} onChange={(e) => update(edu.id, 'institution', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Degree" placeholder="Bachelor of Science" value={edu.degree} onChange={(e) => update(edu.id, 'degree', e.target.value)} />
                  <Input label="Field of Study" placeholder="Computer Science" value={edu.field || ''} onChange={(e) => update(edu.id, 'field', e.target.value)} />
                </div>
                <Input label="Location" placeholder="Berkeley, CA" value={edu.location || ''} onChange={(e) => update(edu.id, 'location', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Start Date" placeholder="Aug 2019" value={edu.startDate || ''} onChange={(e) => update(edu.id, 'startDate', e.target.value)} />
                  {!edu.current && <Input label="End Date" placeholder="May 2023" value={edu.endDate || ''} onChange={(e) => update(edu.id, 'endDate', e.target.value)} />}
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={edu.current} onCheckedChange={(v) => update(edu.id, 'current', v)} id={`edu-current-${edu.id}`} />
                  <label htmlFor={`edu-current-${edu.id}`} className="text-sm">Currently enrolled</label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="GPA (optional)" placeholder="3.8" value={edu.gpa || ''} onChange={(e) => update(edu.id, 'gpa', e.target.value)} />
                  <Input label="Honors (optional)" placeholder="Magna Cum Laude" value={edu.honors || ''} onChange={(e) => update(edu.id, 'honors', e.target.value)} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
