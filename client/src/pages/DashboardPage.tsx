import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, FileText, Briefcase, TrendingUp, Award, MoreVertical,
  Copy, Trash2, Edit, Download, Clock, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeApi } from '@/services/api';
import { Resume } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';

interface DashboardStats {
  count: number;
  avgAtsScore: number | null;
  highestAtsScore: number | null;
}

function AtsScoreBadge({ score }: { score?: number | null }) {
  if (score == null) return <Badge variant="secondary">No score</Badge>;
  if (score >= 80) return <Badge variant="success">{score}% ATS</Badge>;
  if (score >= 60) return <Badge variant="info">{score}% ATS</Badge>;
  if (score >= 40) return <Badge variant="warning">{score}% ATS</Badge>;
  return <Badge variant="destructive">{score}% ATS</Badge>;
}

function ResumeCard({ resume, onEdit, onDuplicate, onDelete, onDownload }: {
  resume: Resume;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onDownload: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="group bg-white rounded-xl border hover:border-primary/40 hover:shadow-md transition-all duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground truncate max-w-[160px]">{resume.title}</h3>
              {resume.targetJob && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Briefcase className="h-3 w-3" />
                  {resume.targetJob}
                </p>
              )}
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1 w-44 bg-white rounded-lg border shadow-lg py-1 z-10" onClick={() => setMenuOpen(false)}>
                <button onClick={() => onEdit(resume.id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted">
                  <Edit className="h-4 w-4" /> Edit Resume
                </button>
                <button onClick={() => onDuplicate(resume.id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted">
                  <Copy className="h-4 w-4" /> Duplicate
                </button>
                <button onClick={() => onDownload(resume.id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted">
                  <Download className="h-4 w-4" /> Download PDF
                </button>
                <div className="border-t my-1" />
                <button onClick={() => onDelete(resume.id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/5">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <AtsScoreBadge score={resume.lastAtsScore} />
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(new Date(resume.updatedAt), 'MMM d')}
          </span>
        </div>
      </div>

      <div className="px-5 pb-4">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onEdit(resume.id)}
        >
          Edit & Optimize
        </Button>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ count: 0, avgAtsScore: null, highestAtsScore: null });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTargetJob, setNewTargetJob] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchResumes = useCallback(async () => {
    try {
      const res = await resumeApi.list({ search });
      setResumes(res.data);
      setStats(res.stats);
    } catch (err: any) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      toast.error('Resume title is required');
      return;
    }
    setCreating(true);
    try {
      const res = await resumeApi.create({ title: newTitle, targetJob: newTargetJob });
      toast.success('Resume created!');
      setCreateDialogOpen(false);
      setNewTitle('');
      setNewTargetJob('');
      navigate(`/editor/${res.data.id}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create resume');
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await resumeApi.duplicate(id);
      toast.success('Resume duplicated!');
      fetchResumes();
    } catch (err: any) {
      toast.error('Failed to duplicate resume');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await resumeApi.delete(deleteId);
      toast.success('Resume deleted');
      setDeleteId(null);
      fetchResumes();
    } catch (err: any) {
      toast.error('Failed to delete resume');
    }
  };

  const handleDownload = (id: string) => {
    navigate(`/editor/${id}?tab=download`);
  };

  const STAT_CARDS = [
    {
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      bg: 'bg-blue-50',
      label: 'Total Resumes',
      value: stats.count,
    },
    {
      icon: <TrendingUp className="h-5 w-5 text-green-600" />,
      bg: 'bg-green-50',
      label: 'Avg ATS Score',
      value: stats.avgAtsScore != null ? `${stats.avgAtsScore}%` : '—',
    },
    {
      icon: <Award className="h-5 w-5 text-amber-600" />,
      bg: 'bg-amber-50',
      label: 'Best ATS Score',
      value: stats.highestAtsScore != null ? `${stats.highestAtsScore}%` : '—',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome back, {user?.firstName} 👋</h1>
        <p className="text-muted-foreground mt-1">Manage your resumes and optimize them for your target jobs.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map((s, i) => (
          <Card key={i}>
            <CardContent className="pt-6 pb-4">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search resumes by name, job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 h-10 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New Resume
        </Button>
      </div>

      {/* Resume grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed">
          <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">
            {search ? 'No resumes match your search' : 'No resumes yet'}
          </h3>
          <p className="text-muted-foreground mb-6">
            {search ? 'Try a different search term.' : 'Create your first ATS-optimized resume in minutes.'}
          </p>
          {!search && (
            <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Create Your First Resume
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              onEdit={(id) => navigate(`/editor/${id}`)}
              onDuplicate={handleDuplicate}
              onDelete={(id) => setDeleteId(id)}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Resume</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Input
              label="Resume Title *"
              placeholder="e.g. Software Engineer Resume"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <Input
              label="Target Job Title (optional)"
              placeholder="e.g. Senior React Developer"
              value={newTargetJob}
              onChange={(e) => setNewTargetJob(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={creating}>Create Resume</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Resume?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">This action cannot be undone. The resume will be permanently deleted.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
