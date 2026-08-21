import React, { useState } from 'react';
import { Plus, Upload, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import { ResumeContent } from '@/types';
import { aiApi } from '@/services/api';
import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { PersonalInfoSection } from './sections/PersonalInfoSection';
import { SummarySection } from './sections/SummarySection';
import { ExperienceSection } from './sections/ExperienceSection';
import { EducationSection } from './sections/EducationSection';
import { SkillsSection } from './sections/SkillsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { CertificationsSection } from './sections/CertificationsSection';
import { AchievementsSection } from './sections/AchievementsSection';
import { SectionManager } from './SectionManager';

const SECTION_TABS = [
  { id: 'info', label: 'Info', sections: ['personal'] },
  { id: 'content', label: 'Content', sections: ['summary', 'experience', 'education'] },
  { id: 'extras', label: 'More', sections: ['skills', 'projects', 'certifications', 'achievements'] },
  { id: 'manage', label: 'Manage', sections: [] },
];

interface Props {
  content: ResumeContent;
  resumeId: string;
  targetJob?: string;
}

export function ResumeEditorForm({ content, resumeId, targetJob }: Props) {
  const { updateContent, setAiLoading } = useResumeStore();
  const [editorTab, setEditorTab] = useState('info');
  const [parsing, setParsing] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    onDrop: async (files) => {
      if (!files[0]) return;
      setParsing(true);
      setAiLoading('parsing-resume', 'Parsing your resume...');
      try {
        const res = await aiApi.parseResume(files[0]);
        updateContent(res.data);
        toast.success('Resume parsed! Review and edit the extracted information.');
      } catch (err: any) {
        toast.error(err.message || 'Failed to parse resume. Please check the file and try again.');
      } finally {
        setParsing(false);
        setAiLoading('idle');
      }
    },
    onDropRejected: (rejections) => {
      const err = rejections[0]?.errors[0];
      if (err?.code === 'file-too-large') toast.error('File too large. Maximum size is 10MB.');
      else if (err?.code === 'file-invalid-type') toast.error('Invalid file type. Please upload PDF or DOCX only.');
      else toast.error('File upload failed. Please try again.');
    },
  });

  return (
    <div className="h-full flex flex-col">
      {/* Upload existing resume */}
      <div className="p-4 border-b bg-blue-50/50">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-primary bg-primary/5' : 'border-blue-200 hover:border-primary/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex items-center justify-center gap-2">
            <Upload className="h-4 w-4 text-blue-500" />
            <span className="text-xs text-blue-700 font-medium">
              {parsing ? 'Parsing resume...' : isDragActive ? 'Drop your resume here' : 'Upload & auto-fill from existing resume (PDF/DOCX)'}
            </span>
          </div>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex-1 overflow-y-auto">
        <Tabs value={editorTab} onValueChange={setEditorTab} className="h-full">
          <div className="sticky top-0 bg-white border-b px-4 pt-3 z-10">
            <TabsList className="w-full grid grid-cols-4">
              <TabsTrigger value="info" className="text-xs">Personal</TabsTrigger>
              <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
              <TabsTrigger value="extras" className="text-xs">More</TabsTrigger>
              <TabsTrigger value="manage" className="text-xs">Sections</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="info" className="mt-0 p-4 space-y-6">
            <PersonalInfoSection info={content.personalInfo} onChange={(pi) => updateContent({ personalInfo: pi })} />
          </TabsContent>

          <TabsContent value="content" className="mt-0 p-4 space-y-6">
            <SummarySection
              summary={content.summary || ''}
              resumeId={resumeId}
              targetJob={targetJob}
              onChange={(s) => updateContent({ summary: s })}
            />
            <ExperienceSection
              experience={content.experience}
              targetJob={targetJob}
              onChange={(e) => updateContent({ experience: e })}
            />
            <EducationSection
              education={content.education}
              onChange={(e) => updateContent({ education: e })}
            />
          </TabsContent>

          <TabsContent value="extras" className="mt-0 p-4 space-y-6">
            <SkillsSection
              skills={content.skills}
              onChange={(s) => updateContent({ skills: s })}
            />
            <ProjectsSection
              projects={content.projects}
              targetJob={targetJob}
              onChange={(p) => updateContent({ projects: p })}
            />
            <CertificationsSection
              certifications={content.certifications}
              onChange={(c) => updateContent({ certifications: c })}
            />
            <AchievementsSection
              achievements={content.achievements}
              onChange={(a) => updateContent({ achievements: a })}
            />
          </TabsContent>

          <TabsContent value="manage" className="mt-0">
            <SectionManager
              sectionOrder={content.sectionOrder}
              sectionEnabled={content.sectionEnabled}
              onChange={(order, enabled) => updateContent({ sectionOrder: order, sectionEnabled: enabled })}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
