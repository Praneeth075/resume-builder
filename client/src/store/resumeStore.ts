import { create } from 'zustand';
import { Resume, ResumeContent, ResumeVersion, JobDescriptionAnalysis, AtsAnalysisResult, SaveStatus, AILoadingState } from '../types';

interface ResumeStore {
  // Current resume being edited
  currentResume: Resume | null;
  currentContent: ResumeContent | null;
  saveStatus: SaveStatus;
  
  // JD & ATS
  jobDescriptionId: string | null;
  jobDescriptionAnalysis: JobDescriptionAnalysis | null;
  atsResult: AtsAnalysisResult | null;
  
  // UI state
  aiLoading: AILoadingState;
  aiLoadingMessage: string;
  selectedTemplate: string;
  previewScale: number;
  editorFontSize: number;
  editorLineSpacing: number;
  editorMargins: number;
  
  // Versions
  versions: ResumeVersion[];
  
  // Actions
  setCurrentResume: (resume: Resume) => void;
  setCurrentContent: (content: ResumeContent) => void;
  updateContent: (updates: Partial<ResumeContent>) => void;
  setSaveStatus: (status: SaveStatus) => void;
  setJobDescription: (id: string, analysis: JobDescriptionAnalysis) => void;
  setAtsResult: (result: AtsAnalysisResult) => void;
  setAiLoading: (state: AILoadingState, message?: string) => void;
  setSelectedTemplate: (template: string) => void;
  setPreviewScale: (scale: number) => void;
  setEditorOptions: (opts: { fontSize?: number; lineSpacing?: number; margins?: number }) => void;
  setVersions: (versions: ResumeVersion[]) => void;
  reset: () => void;
}

const AI_MESSAGES: Record<AILoadingState, string> = {
  idle: '',
  'analyzing-jd': 'Analyzing Job Description...',
  'matching-skills': 'Matching Your Skills...',
  'optimizing-resume': 'Optimizing Resume...',
  'improving-ats': 'Improving ATS Compatibility...',
  'generating-resume': 'Generating Final Resume...',
  'generating-pdf': 'Generating PDF...',
  'parsing-resume': 'Parsing Resume...',
};

export const useResumeStore = create<ResumeStore>((set, get) => ({
  currentResume: null,
  currentContent: null,
  saveStatus: 'saved',
  jobDescriptionId: null,
  jobDescriptionAnalysis: null,
  atsResult: null,
  aiLoading: 'idle',
  aiLoadingMessage: '',
  selectedTemplate: 'classic-ats',
  previewScale: 0.75,
  editorFontSize: 11,
  editorLineSpacing: 1.4,
  editorMargins: 18,
  versions: [],

  setCurrentResume: (resume) => set({ currentResume: resume, selectedTemplate: resume.template }),
  setCurrentContent: (content) => set({ currentContent: content }),
  updateContent: (updates) => {
    const current = get().currentContent;
    if (current) {
      set({ currentContent: { ...current, ...updates }, saveStatus: 'unsaved' });
    }
  },
  setSaveStatus: (status) => set({ saveStatus: status }),
  setJobDescription: (id, analysis) => set({ jobDescriptionId: id, jobDescriptionAnalysis: analysis }),
  setAtsResult: (result) => set({ atsResult: result }),
  setAiLoading: (state, message) => set({
    aiLoading: state,
    aiLoadingMessage: message || AI_MESSAGES[state],
  }),
  setSelectedTemplate: (template) => set({ selectedTemplate: template }),
  setPreviewScale: (scale) => set({ previewScale: scale }),
  setEditorOptions: (opts) => set((s) => ({
    editorFontSize: opts.fontSize ?? s.editorFontSize,
    editorLineSpacing: opts.lineSpacing ?? s.editorLineSpacing,
    editorMargins: opts.margins ?? s.editorMargins,
  })),
  setVersions: (versions) => set({ versions }),
  reset: () => set({
    currentResume: null, currentContent: null, saveStatus: 'saved',
    jobDescriptionId: null, jobDescriptionAnalysis: null, atsResult: null,
    aiLoading: 'idle', aiLoadingMessage: '',
  }),
}));
