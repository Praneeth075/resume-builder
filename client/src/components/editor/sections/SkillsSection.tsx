import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { SkillCategory } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Props {
  skills: SkillCategory[];
  onChange: (skills: SkillCategory[]) => void;
}

export function SkillsSection({ skills, onChange }: Props) {
  const [newSkillInput, setNewSkillInput] = useState<Record<string, string>>({});

  const addCategory = () => {
    const cat: SkillCategory = { id: uuid(), category: 'New Category', skills: [] };
    onChange([...skills, cat]);
  };

  const updateCategory = (id: string, category: string) => {
    onChange(skills.map(s => s.id === id ? { ...s, category } : s));
  };

  const removeCategory = (id: string) => onChange(skills.filter(s => s.id !== id));

  const addSkill = (catId: string) => {
    const val = (newSkillInput[catId] || '').trim();
    if (!val) return;
    onChange(skills.map(s => s.id === catId ? { ...s, skills: [...s.skills, val] } : s));
    setNewSkillInput({ ...newSkillInput, [catId]: '' });
  };

  const removeSkill = (catId: string, skill: string) => {
    onChange(skills.map(s => s.id === catId ? { ...s, skills: s.skills.filter(sk => sk !== skill) } : s));
  };

  const handleKeyDown = (e: React.KeyboardEvent, catId: string) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(catId);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Skills</h3>
        <Button size="sm" variant="outline" onClick={addCategory} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Add Category
        </Button>
      </div>

      <div className="space-y-4">
        {skills.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No skills added yet</p>
            <Button size="sm" variant="ghost" onClick={addCategory} className="mt-2 gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add Skill Category
            </Button>
          </div>
        )}

        {skills.map((cat) => (
          <div key={cat.id} className="border rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={cat.category}
                onChange={(e) => updateCategory(cat.id, e.target.value)}
                className="flex-1 font-medium text-sm bg-transparent border-none outline-none focus:outline-none"
                placeholder="Category name"
              />
              <button onClick={() => removeCategory(cat.id)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2">
              {cat.skills.map((skill) => (
                <span key={skill} className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs">
                  {skill}
                  <button onClick={() => removeSkill(cat.id, skill)}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add skill, press Enter"
                value={newSkillInput[cat.id] || ''}
                onChange={(e) => setNewSkillInput({ ...newSkillInput, [cat.id]: e.target.value })}
                onKeyDown={(e) => handleKeyDown(e, cat.id)}
                className="flex-1 h-8 text-sm px-2 rounded border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <Button size="sm" variant="outline" onClick={() => addSkill(cat.id)} className="h-8 px-3">
                Add
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
