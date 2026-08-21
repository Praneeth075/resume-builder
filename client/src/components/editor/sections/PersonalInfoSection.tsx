import React from 'react';
import { PersonalInfo } from '@/types';
import { Input } from '@/components/ui/input';
import { User, Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

interface Props {
  info: PersonalInfo;
  onChange: (info: PersonalInfo) => void;
}

export function PersonalInfoSection({ info, onChange }: Props) {
  const update = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...info, [field]: value });
  };

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <User className="h-4 w-4 text-primary" />
        Personal Information
      </h3>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First Name *" placeholder="Alex" value={info.firstName || ''} onChange={(e) => update('firstName', e.target.value)} />
          <Input label="Last Name *" placeholder="Johnson" value={info.lastName || ''} onChange={(e) => update('lastName', e.target.value)} />
        </div>
        <Input label="Email *" type="email" placeholder="alex@example.com" value={info.email || ''} onChange={(e) => update('email', e.target.value)} />
        <Input label="Phone" placeholder="+1 (555) 000-0000" value={info.phone || ''} onChange={(e) => update('phone', e.target.value)} />
        <Input label="Location" placeholder="City, State" value={info.location || ''} onChange={(e) => update('location', e.target.value)} />
        <Input label="LinkedIn URL" placeholder="linkedin.com/in/username" value={info.linkedin || ''} onChange={(e) => update('linkedin', e.target.value)} />
        <Input label="GitHub URL" placeholder="github.com/username" value={info.github || ''} onChange={(e) => update('github', e.target.value)} />
        <Input label="Website / Portfolio" placeholder="https://yoursite.com" value={info.website || ''} onChange={(e) => update('website', e.target.value)} />
      </div>
    </div>
  );
}
