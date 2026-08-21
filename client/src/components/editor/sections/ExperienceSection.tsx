import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Wand2, GripVertical } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import toast from 'react-hot-toast';
import { WorkExperience } from '@/types';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

interface Props {
  experience: WorkExperience[];
  targetJob?: string;
  onChange: (exp: WorkExperience[]) => void;
}

const BULLET_ACTIONS = [
  { value: 'improve', label: 'Improve Bullet' },
  { value: 'action-verbs', label: 'Add Action Verbs' },
  { value: 'achievement', label: 'Make Achievement-Focused' },
  { value: 'ats-friendly', label: 'Make ATS-Friendly' },
];

function emptyExp(): WorkExperience {
  return { id: uuid(), company: '', title: '', location: '', startDate: '', endDate: '', current: false, bullets: [''], technologies: [] };
}

export function ExperienceSection({ experience, targetJob, onChange }: Props) {
  const { setAiLoading } = useResumeStore();
  const [expanded, setExpanded] = useState<string | null>(experience[0]?.id || null);
  const [bulletLoading, setBulletLoading] = useState<string | null>(null);
  const [bulletMenuOpen, setBulletMenuOpen] = useState<string | null>(null);

  const add = () => {
    const newExp = emptyExp();
    onChange([newExp, ...experience]);
    setExpanded(newExp.id);
  };

  const remove = (id: string) => onChange(experience.filter(e => e.id !== id));

  const update = (id: string, field: keyof WorkExperience, value: any) => {
    onChange(experience.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const addBullet = (expId: string) => {
    const exp = experience.find(e => e.id === expId);
    if (exp) update(expId, 'bullets', [...exp.bullets, '']);
  };

  const updateBullet = (expId: string, idx: number, value: string) => {
    const exp = experience.find(e => e.id === expId);
    if (exp) {
      const newBullets = [...exp.bullets];
      newBullets[idx] = value;
      update(expId, 'bullets', newBullets);
    }
  };

  const removeBullet = (expId: string, idx: number) => {
    const exp = experience.find(e => e.id === expId);
    if (exp && exp.bullets.length > 1) {
      update(expId, 'bullets', exp.bullets.filter((_, i) => i !== idx));
    }
  };

  const improveBullet = async (expId: string, bulletIdx: number, action: string) => {
    const exp = experience.find(e => e.id === expId);
    if (!exp) return;
    const bullet = exp.bullets[bulletIdx];
    if (!bullet) return;

    const key = `${expId}-${bulletIdx}`;
    setBulletLoading(key);
    setBulletMenuOpen(null);
    setAiLoading('optimizing-resume', 'Improving bullet point...');
    try {
      const res = await aiApi.improveBullet(bullet, action, { role: exp.title, company: exp.company, targetJob });
      updateBullet(expId, bulletIdx, res.data.improved);
      toast.success('Bullet improved!');
    } catch (err: any) {
      toast.error(err.message || 'AI action failed');
    } finally {
      setBulletLoading(null);
      setAiLoading('idle');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Work Experience</h3>
        <Button size="sm" variant="outline" onClick={add} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </div>

      <div className="space-y-3">
        {experience.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No experience added yet</p>
            <Button size="sm" variant="ghost" onClick={add} className="mt-2 gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </Button>
          </div>
        )}

        {experience.map((exp) => (
          <div key={exp.id} className="border rounded-lg overflow-hidden">
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 py-2.5 cursor-pointer bg-gray-50/50 hover:bg-gray-100/50"
              onClick={() => setExpanded(expanded === exp.id ? null : exp.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{exp.title || 'New Position'}</p>
                <p className="text-xs text-muted-foreground truncate">{exp.company}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); remove(exp.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {expanded === exp.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>

            {expanded === exp.id && (
              <div className="p-3 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Job Title" placeholder="Software Engineer" value={exp.title} onChange={(e) => update(exp.id, 'title', e.target.value)} />
                  <Input label="Company" placeholder="Acme Corp" value={exp.company} onChange={(e) => update(exp.id, 'company', e.target.value)} />
                </div>
                <Input label="Location" placeholder="City, State" value={exp.location || ''} onChange={(e) => update(exp.id, 'location', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Start Date" placeholder="Jan 2022" value={exp.startDate} onChange={(e) => update(exp.id, 'startDate', e.target.value)} />
                  {!exp.current && (
                    <Input label="End Date" placeholder="Dec 2023" value={exp.endDate || ''} onChange={(e) => update(exp.id, 'endDate', e.target.value)} />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={exp.current} onCheckedChange={(v) => update(exp.id, 'current', v)} id={`current-${exp.id}`} />
                  <label htmlFor={`current-${exp.id}`} className="text-sm">Currently working here</label>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">Bullet Points</label>
                    <Button size="sm" variant="ghost" onClick={() => addBullet(exp.id)} className="h-7 gap-1 text-xs">
                      <Plus className="h-3 w-3" /> Add
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {exp.bullets.map((bullet, idx) => {
                      const key = `${exp.id}-${idx}`;
                      return (
                        <div key={idx} className="flex gap-2 items-start">
                          <div className="flex-1 relative">
                            <Textarea
                              placeholder="Developed X resulting in Y improvement..."
                              rows={2}
                              value={bullet}
                              onChange={(e) => updateBullet(exp.id, idx, e.target.value)}
                              className="text-sm pr-16"
                            />
                            <div className="absolute top-1.5 right-1.5 flex gap-1">
                              <div className="relative">
                                <button
                                  onClick={() => setBulletMenuOpen(bulletMenuOpen === key ? null : key)}
                                  className="h-6 w-6 rounded bg-primary/10 hover:bg-primary/20 flex items-center justify-center"
                                  title="AI improve"
                                >
                                  {bulletLoading === key
                                    ? <div className="h-3 w-3 border border-primary border-t-transparent rounded-full animate-spin" />
                                    : <Wand2 className="h-3 w-3 text-primary" />}
                                </button>
                                {bulletMenuOpen === key && (
                                  <div className="absolute right-0 mt-1 w-44 bg-white border rounded-lg shadow-lg py-1 z-20">
                                    {BULLET_ACTIONS.map(a => (
                                      <button key={a.value} onClick={() => improveBullet(exp.id, idx, a.value)}
                                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-muted">
                                        {a.label}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <button
                                onClick={() => removeBullet(exp.id, idx)}
                                className="h-6 w-6 rounded hover:bg-red-50 hover:text-red-500 flex items-center justify-center"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Input
                  label="Technologies Used (comma-separated)"
                  placeholder="React, Node.js, PostgreSQL"
                  value={(exp.technologies || []).join(', ')}
                  onChange={(e) => update(exp.id, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
