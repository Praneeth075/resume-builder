import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Save, Download, Eye, Wand2, Upload, History,
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Settings,
  AlertCircle, CheckCircle2, Loader2, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeApi, aiApi, pdfApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { useAutosave } from '@/hooks/useAutosave';
import { Resume, ResumeContent } from '@/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ResumeEditorForm } from '@/components/editor/ResumeEditorForm';
import { ResumePreview } from '@/components/resume/ResumePreview';
import { JobDescriptionPanel } from '@/components/ats/JobDescriptionPanel';
import { AtsResultPanel } from '@/components/ats/AtsResultPanel';
import { VersionHistoryPanel } from '@/components/resume/VersionHistoryPanel';
import { TemplateSelector } from '@/components/resume/TemplateSelector';
import { AILoadingOverlay } from '@/components/ui/AILoadingOverlay';

const TEMPLATES = [
  { id: 'classic-ats', name: 'Classic ATS', atsScore: 98 },
  { id: 'modern-ats', name: 'Modern ATS', atsScore: 95 },
  { id: 'software-engineer', name: 'Software Engineer', atsScore: 97 },
  { id: 'graduate', name: 'Graduate/Fresher', atsScore: 96 },
  { id: 'professional', name: 'Professional', atsScore: 94 },
];

function SaveStatusIndicator({ status }: { status: string }) {
  const configs = {
    saved: { icon: <CheckCircle2 className="h-3.5 w-3.5" />, text: 'Saved', className: 'text-green-600' },
    saving: { icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, text: 'Saving...', className: 'text-amber-500' },
    unsaved: { icon: <AlertCircle className="h-3.5 w-3.5" />, text: 'Unsaved', className: 'text-amber-500' },
    error: { icon: <AlertCircle className="h-3.5 w-3.5" />, text: 'Save failed', className: 'text-destructive' },
  };
  const cfg = configs[status as keyof typeof configs] || configs.saved;
  return (
    <span className={`flex items-center gap-1 text-xs ${cfg.className}`}>
      {cfg.icon} {cfg.text}
    </span>
  );
}

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'editor';

  const {
    currentResume, currentContent, saveStatus, setSaveStatus,
    setCurrentResume, setCurrentContent, aiLoading, aiLoadingMessage,
    selectedTemplate, setSelectedTemplate, previewScale, setPreviewScale,
    editorFontSize, editorLineSpacing, editorMargins, setEditorOptions,
  } = useResumeStore();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showVersions, setShowVersions] = useState(false);

  useAutosave(id, 2500);

  useEffect(() => {
    if (!id) return;
    loadResume();
  }, [id]);

  const loadResume = async () => {
    if (!id) return;
    try {
      const res = await resumeApi.get(id);
      const resume: Resume = res.data;
      setCurrentResume(resume);
      if (resume.content) {
        setCurrentContent(resume.content as ResumeContent);
      } else {
        setCurrentContent({
          personalInfo: { firstName: '', lastName: '', email: '' },
          summary: '',
          skills: [],
          experience: [],
          education: [],
          projects: [],
          certifications: [],
          achievements: [],
          awards: [],
          publications: [],
          volunteer: [],
          languages: [],
          interests: [],
          sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements'],
          sectionEnabled: { summary: true, experience: true, education: true, skills: true, projects: true, certifications: true, achievements: true },
        });
      }
      setSaveStatus('saved');
    } catch (err: any) {
      toast.error('Failed to load resume');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = async (template: string) => {
    if (!id) return;
    setSelectedTemplate(template);
    try {
      await resumeApi.update(id, { template });
    } catch {
      toast.error('Failed to update template');
    }
  };

  const handleDownload = async () => {
    if (!id || !currentContent) return;
    const name = currentContent.personalInfo;
    const filename = `${name?.firstName || 'Resume'}_${name?.lastName || ''}_Resume.pdf`;
    toast('Preparing your resume for download...', { icon: '📄' });
    try {
      await pdfApi.download(id, filename, {
        fontSize: editorFontSize,
        lineSpacing: editorLineSpacing,
        margins: editorMargins,
      });
      toast.success('Resume downloaded! Open in browser and use File → Print → Save as PDF for best quality.');
    } catch (err: any) {
      toast.error(err.message || 'Download failed');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* AI Loading Overlay */}
      {aiLoading !== 'idle' && <AILoadingOverlay message={aiLoadingMessage} />}

      {/* Top toolbar */}
      <div className="border-b bg-white px-4 py-2.5 flex items-center gap-3 flex-shrink-0">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Separator orientation="vertical" className="h-6" />

        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-sm truncate">{currentResume?.title}</h1>
          {currentResume?.targetJob && (
            <p className="text-xs text-muted-foreground truncate">{currentResume.targetJob}</p>
          )}
        </div>

        <SaveStatusIndicator status={saveStatus} />

        <Separator orientation="vertical" className="h-6" />

        {/* Template selector */}
        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Template:</span>
          <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
            <SelectTrigger className="h-8 text-xs w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TEMPLATES.map(t => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name} ({t.atsScore}% ATS)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Preview controls */}
        <div className="hidden md:flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setPreviewScale(Math.max(0.4, previewScale - 0.1))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs w-10 text-center">{Math.round(previewScale * 100)}%</span>
          <Button variant="ghost" size="icon-sm" onClick={() => setPreviewScale(Math.min(1.2, previewScale + 0.1))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>

        <Button variant="ghost" size="icon-sm" onClick={() => setShowVersions(true)}>
          <History className="h-4 w-4" />
        </Button>

        <Button onClick={handleDownload} size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download PDF</span>
        </Button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel - tabs */}
        <div className="w-full md:w-[480px] lg:w-[520px] border-r bg-white flex flex-col overflow-hidden flex-shrink-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
            <div className="px-4 pt-3 flex-shrink-0">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="editor" className="text-xs">Editor</TabsTrigger>
                <TabsTrigger value="jd" className="text-xs">Job Match</TabsTrigger>
                <TabsTrigger value="ats" className="text-xs">ATS Score</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto">
              <TabsContent value="editor" className="mt-0 h-full">
                {currentContent && (
                  <ResumeEditorForm
                    content={currentContent}
                    resumeId={id!}
                    targetJob={currentResume?.targetJob}
                  />
                )}
              </TabsContent>

              <TabsContent value="jd" className="mt-0 h-full">
                <JobDescriptionPanel resumeId={id!} />
              </TabsContent>

              <TabsContent value="ats" className="mt-0 h-full">
                <AtsResultPanel resumeId={id!} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Right panel - preview */}
        <div className="hidden md:flex flex-1 bg-gray-100 overflow-auto items-start justify-center p-6">
          {currentContent && (
            <ResumePreview
              content={currentContent}
              template={selectedTemplate}
              scale={previewScale}
              fontSize={editorFontSize}
              lineSpacing={editorLineSpacing}
              margins={editorMargins}
            />
          )}
        </div>
      </div>

      {/* Version history panel */}
      {showVersions && (
        <VersionHistoryPanel
          resumeId={id!}
          onClose={() => setShowVersions(false)}
          onRestore={() => { setShowVersions(false); loadResume(); }}
        />
      )}
    </div>
  );
}
