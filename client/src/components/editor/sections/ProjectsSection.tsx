import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Wand2 } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import toast from 'react-hot-toast';
import { Project } from '@/types';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface Props {
  projects: Project[];
  targetJob?: string;
  onChange: (projects: Project[]) => void;
}

function emptyProject(): Project {
  return { id: uuid(), name: '', description: '', technologies: [], link: '', github: '', bullets: [''] };
}

export function ProjectsSection({ projects, targetJob, onChange }: Props) {
  const { setAiLoading } = useResumeStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [improving, setImproving] = useState<string | null>(null);

  const add = () => {
    const p = emptyProject();
    onChange([...projects, p]);
    setExpanded(p.id);
  };
  const remove = (id: string) => onChange(projects.filter(p => p.id !== id));
  const update = (id: string, field: keyof Project, value: any) => {
    onChange(projects.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const improveProject = async (projId: string) => {
    const proj = projects.find(p => p.id === projId);
    if (!proj) return;
    setImproving(projId);
    setAiLoading('optimizing-resume', 'Improving project description...');
    try {
      const res = await aiApi.improveProject(proj, targetJob);
      update(projId, 'description', res.data.description);
      if (res.data.bullets?.length > 0) update(projId, 'bullets', res.data.bullets);
      toast.success('Project improved!');
    } catch (err: any) {
      toast.error(err.message || 'AI action failed');
    } finally {
      setImproving(null);
      setAiLoading('idle');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Projects</h3>
        <Button size="sm" variant="outline" onClick={add} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </div>

      <div className="space-y-3">
        {projects.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No projects added yet</p>
            <p className="text-xs text-muted-foreground">Projects are especially important for students and fresh graduates!</p>
            <Button size="sm" variant="ghost" onClick={add} className="mt-2 gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add Project
            </Button>
          </div>
        )}

        {projects.map((proj) => (
          <div key={proj.id} className="border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2.5 cursor-pointer bg-gray-50/50 hover:bg-gray-100/50"
              onClick={() => setExpanded(expanded === proj.id ? null : proj.id)}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{proj.name || 'New Project'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); improveProject(proj.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-primary/10" title="AI improve">
                  {improving === proj.id
                    ? <div className="h-3.5 w-3.5 border border-primary border-t-transparent rounded-full animate-spin" />
                    : <Wand2 className="h-3.5 w-3.5 text-primary" />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); remove(proj.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {expanded === proj.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>

            {expanded === proj.id && (
              <div className="p-3 space-y-3">
                <Input label="Project Name" placeholder="E-Commerce Platform" value={proj.name} onChange={(e) => update(proj.id, 'name', e.target.value)} />
                <Textarea label="Description" placeholder="Brief project description..." rows={2} value={proj.description} onChange={(e) => update(proj.id, 'description', e.target.value)} />
                <Input
                  label="Technologies (comma-separated)"
                  placeholder="React, Node.js, PostgreSQL"
                  value={(proj.technologies || []).join(', ')}
                  onChange={(e) => update(proj.id, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Live URL" placeholder="https://..." value={proj.link || ''} onChange={(e) => update(proj.id, 'link', e.target.value)} />
                  <Input label="GitHub URL" placeholder="https://github.com/..." value={proj.github || ''} onChange={(e) => update(proj.id, 'github', e.target.value)} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
