import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { Certification } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  certifications: Certification[];
  onChange: (certs: Certification[]) => void;
}

function emptyCert(): Certification {
  return { id: uuid(), name: '', issuer: '', date: '', credentialId: '', url: '' };
}

export function CertificationsSection({ certifications, onChange }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const add = () => { const c = emptyCert(); onChange([...certifications, c]); setExpanded(c.id); };
  const remove = (id: string) => onChange(certifications.filter(c => c.id !== id));
  const update = (id: string, field: keyof Certification, value: any) => {
    onChange(certifications.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Certifications</h3>
        <Button size="sm" variant="outline" onClick={add} className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Add</Button>
      </div>
      <div className="space-y-3">
        {certifications.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No certifications added yet</p>
          </div>
        )}
        {certifications.map((cert) => (
          <div key={cert.id} className="border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2.5 cursor-pointer bg-gray-50/50 hover:bg-gray-100/50"
              onClick={() => setExpanded(expanded === cert.id ? null : cert.id)}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{cert.name || 'New Certification'}</p>
                <p className="text-xs text-muted-foreground">{cert.issuer}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); remove(cert.id); }}
                  className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {expanded === cert.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>
            {expanded === cert.id && (
              <div className="p-3 space-y-3">
                <Input label="Certification Name" placeholder="AWS Certified Developer" value={cert.name} onChange={(e) => update(cert.id, 'name', e.target.value)} />
                <Input label="Issuing Organization" placeholder="Amazon Web Services" value={cert.issuer} onChange={(e) => update(cert.id, 'issuer', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Issue Date" placeholder="Mar 2023" value={cert.date || ''} onChange={(e) => update(cert.id, 'date', e.target.value)} />
                  <Input label="Expiry Date" placeholder="Mar 2026" value={cert.expiryDate || ''} onChange={(e) => update(cert.id, 'expiryDate', e.target.value)} />
                </div>
                <Input label="Credential ID" placeholder="ABC-12345" value={cert.credentialId || ''} onChange={(e) => update(cert.id, 'credentialId', e.target.value)} />
                <Input label="Credential URL" placeholder="https://..." value={cert.url || ''} onChange={(e) => update(cert.id, 'url', e.target.value)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
