import React, { useState, useEffect } from 'react';
import { X, RotateCcw, Clock, Sparkles, User } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { resumeApi } from '@/services/api';
import { ResumeVersion } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Props {
  resumeId: string;
  onClose: () => void;
  onRestore: () => void;
}

export function VersionHistoryPanel({ resumeId, onClose, onRestore }: Props) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);

  useEffect(() => {
    loadVersions();
  }, [resumeId]);

  const loadVersions = async () => {
    try {
      const res = await resumeApi.getVersions(resumeId);
      setVersions(res.data);
    } catch {
      toast.error('Failed to load version history');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId: string) => {
    setRestoring(versionId);
    try {
      await resumeApi.restoreVersion(resumeId, versionId);
      toast.success('Version restored successfully');
      onRestore();
    } catch (err: any) {
      toast.error(err.message || 'Failed to restore version');
    } finally {
      setRestoring(null);
    }
  };

  const handleSaveVersion = async () => {
    try {
      await resumeApi.createVersion(resumeId, `Manual save – ${new Date().toLocaleString()}`);
      toast.success('Version saved');
      loadVersions();
    } catch {
      toast.error('Failed to save version');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-end" onClick={onClose}>
      <div className="h-full w-full max-w-md bg-white shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="font-semibold">Version History</h2>
            <p className="text-xs text-muted-foreground">Compare and restore previous versions</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleSaveVersion}>
              Save Version
            </Button>
            <Button size="icon-sm" variant="ghost" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-10">
              <Clock className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No versions saved yet</p>
              <p className="text-xs text-muted-foreground mt-1">Versions are auto-saved when you use AI features</p>
            </div>
          ) : (
            <div className="space-y-3">
              {versions.map((version, i) => (
                <div key={version.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        {i === 0 && <Badge variant="success" className="text-xs">Latest</Badge>}
                        <span className="font-medium text-sm">v{version.versionNum}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{version.label}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      loading={restoring === version.id}
                      onClick={() => handleRestore(version.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </Button>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {version.createdBy === 'system' ? (
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-blue-500" /> AI Action
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" /> Manual Save
                      </span>
                    )}
                    <span>{format(new Date(version.createdAt), 'MMM d, yyyy h:mm a')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
