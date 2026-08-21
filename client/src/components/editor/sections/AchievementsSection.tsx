import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { Achievement } from '@/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface Props {
  achievements: Achievement[];
  onChange: (ach: Achievement[]) => void;
}

function emptyAch(): Achievement {
  return { id: uuid(), title: '', description: '', date: '' };
}

export function AchievementsSection({ achievements, onChange }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const add = () => { const a = emptyAch(); onChange([...achievements, a]); setExpanded(a.id); };
  const remove = (id: string) => onChange(achievements.filter(a => a.id !== id));
  const update = (id: string, field: keyof Achievement, value: any) => {
    onChange(achievements.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Achievements</h3>
        <Button size="sm" variant="outline" onClick={add} className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Add</Button>
      </div>
      <div className="space-y-3">
        {achievements.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No achievements added yet</p>
          </div>
        )}
        {achievements.map((ach) => (
          <div key={ach.id} className="border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2.5 cursor-pointer bg-gray-50/50 hover:bg-gray-100/50"
              onClick={() => setExpanded(expanded === ach.id ? null : ach.id)}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{ach.title || 'New Achievement'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); remove(ach.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {expanded === ach.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>
            {expanded === ach.id && (
              <div className="p-3 space-y-3">
                <Input label="Achievement Title" placeholder="Hackathon Winner" value={ach.title} onChange={(e) => update(ach.id, 'title', e.target.value)} />
                <Textarea label="Description" rows={2} placeholder="Brief description of the achievement..." value={ach.description} onChange={(e) => update(ach.id, 'description', e.target.value)} />
                <Input label="Date (optional)" placeholder="2023" value={ach.date || ''} onChange={(e) => update(ach.id, 'date', e.target.value)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
