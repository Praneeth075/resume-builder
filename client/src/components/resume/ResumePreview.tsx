import React, { useEffect, useState, useRef } from 'react';
import { ResumeContent } from '@/types';

interface Props {
  content: ResumeContent;
  template: string;
  scale: number;
  fontSize?: number;
  lineSpacing?: number;
  margins?: number;
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getAccentColor(template: string): string {
  const colors: Record<string, string> = {
    'modern-ats': '#2563eb',
    'software-engineer': '#1e40af',
    'graduate': '#059669',
    'professional': '#7c3aed',
    'classic-ats': '#1a1a1a',
  };
  return colors[template] || '#1a1a1a';
}

function buildResumeHtml(content: ResumeContent, template: string, fontSize: number, lineSpacing: number, margins: number): string {
  const { personalInfo, summary, skills, experience, education, projects, certifications, achievements, sectionOrder, sectionEnabled } = content;
  const name = `${personalInfo?.firstName || ''} ${personalInfo?.lastName || ''}`.trim();
  const accent = getAccentColor(template);
  const isCentered = template === 'modern-ats';

  const contactParts: string[] = [];
  if (personalInfo?.email) contactParts.push(escapeHtml(personalInfo.email));
  if (personalInfo?.phone) contactParts.push(escapeHtml(personalInfo.phone));
  if (personalInfo?.location) contactParts.push(escapeHtml(personalInfo.location));
  if (personalInfo?.linkedin) contactParts.push(escapeHtml(personalInfo.linkedin.replace('https://linkedin.com/in/', 'linkedin.com/in/')));
  if (personalInfo?.github) contactParts.push(escapeHtml(personalInfo.github.replace('https://github.com/', 'github.com/')));

  const defaultOrder = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements'];
  const order = sectionOrder?.length ? sectionOrder : defaultOrder;
  const enabled = sectionEnabled || {};

  const sectionHtml: Record<string, string> = {
    summary: summary ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Professional Summary</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        <p style="text-align:justify;font-size:${fontSize}pt">${escapeHtml(summary)}</p>
      </section>` : '',
    experience: (experience?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Work Experience</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${experience.map(exp => `
          <div style="margin-bottom:7pt">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
              <div>
                <strong style="font-size:${fontSize}pt">${escapeHtml(exp.title)}</strong><br/>
                <span style="font-style:italic;color:#555;font-size:${fontSize - 0.5}pt">${escapeHtml(exp.company)}${exp.location ? `, ${escapeHtml(exp.location)}` : ''}</span>
              </div>
              <span style="font-size:${fontSize - 1}pt;color:#666;white-space:nowrap">${escapeHtml(exp.startDate)} – ${exp.current ? 'Present' : escapeHtml(exp.endDate || '')}</span>
            </div>
            ${exp.bullets?.length ? `<ul style="padding-left:14pt;margin-top:2pt">${exp.bullets.map(b => `<li style="font-size:${fontSize}pt;margin-bottom:1pt">${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
          </div>`).join('')}
      </section>` : '',
    education: (education?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Education</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${education.map(edu => `
          <div style="margin-bottom:7pt">
            <div style="display:flex;justify-content:space-between">
              <div>
                <strong style="font-size:${fontSize}pt">${escapeHtml(edu.degree)}${edu.field ? ` in ${escapeHtml(edu.field)}` : ''}</strong><br/>
                <span style="font-style:italic;color:#555;font-size:${fontSize - 0.5}pt">${escapeHtml(edu.institution)}${edu.location ? `, ${escapeHtml(edu.location)}` : ''}</span>
              </div>
              ${edu.endDate || edu.startDate ? `<span style="font-size:${fontSize - 1}pt;color:#666;white-space:nowrap">${edu.startDate ? escapeHtml(edu.startDate) + ' – ' : ''}${edu.current ? 'Present' : escapeHtml(edu.endDate || '')}</span>` : ''}
            </div>
            ${edu.gpa ? `<p style="font-size:${fontSize - 0.5}pt;color:#555;margin-top:1pt">GPA: ${escapeHtml(edu.gpa)}</p>` : ''}
          </div>`).join('')}
      </section>` : '',
    skills: (skills?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Skills</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${skills.filter(s => s.skills?.length > 0).map(cat => `
          <div style="display:flex;gap:4pt;flex-wrap:wrap;margin-bottom:2pt">
            <strong style="font-size:${fontSize}pt;min-width:75pt">${escapeHtml(cat.category)}:</strong>
            <span style="font-size:${fontSize}pt;flex:1">${cat.skills.map(s => escapeHtml(s)).join(' • ')}</span>
          </div>`).join('')}
      </section>` : '',
    projects: (projects?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Projects</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${projects.map(proj => `
          <div style="margin-bottom:7pt">
            <div style="display:flex;justify-content:space-between">
              <div>
                <strong style="font-size:${fontSize}pt">${escapeHtml(proj.name)}</strong>
                ${proj.technologies?.length ? `<span style="font-size:${fontSize - 1}pt;color:#555"> | ${proj.technologies.map(t => escapeHtml(t)).join(', ')}</span>` : ''}
              </div>
            </div>
            ${proj.description ? `<p style="font-size:${fontSize - 0.5}pt;color:#333;margin-top:1pt">${escapeHtml(proj.description)}</p>` : ''}
            ${proj.bullets?.length ? `<ul style="padding-left:14pt;margin-top:2pt">${proj.bullets.map(b => `<li style="font-size:${fontSize}pt">${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
          </div>`).join('')}
      </section>` : '',
    certifications: (certifications?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Certifications</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${certifications.map(cert => `
          <div style="display:flex;gap:6pt;align-items:baseline;margin-bottom:2pt">
            <strong style="font-size:${fontSize}pt">${escapeHtml(cert.name)}</strong>
            <span style="color:#555;font-style:italic;font-size:${fontSize - 0.5}pt">${escapeHtml(cert.issuer)}</span>
            ${cert.date ? `<span style="color:#666;font-size:${fontSize - 1}pt">${escapeHtml(cert.date)}</span>` : ''}
          </div>`).join('')}
      </section>` : '',
    achievements: (achievements?.length > 0) ? `
      <section style="margin-bottom:10pt">
        <h2 style="font-size:${fontSize + 1}pt;font-weight:bold;color:${accent};text-transform:uppercase;letter-spacing:0.5pt;margin-bottom:2pt">Achievements</h2>
        <hr style="border:none;border-top:1px solid ${accent};margin-bottom:5pt"/>
        ${achievements.map(a => `
          <div style="margin-bottom:4pt">
            <strong style="font-size:${fontSize}pt">${escapeHtml(a.title)}</strong>${a.date ? `<span style="color:#666;font-size:${fontSize - 1}pt"> – ${escapeHtml(a.date)}</span>` : ''}
            <p style="font-size:${fontSize - 0.5}pt;color:#333">${escapeHtml(a.description)}</p>
          </div>`).join('')}
      </section>` : '',
  };

  const sections = order.map(s => enabled[s] !== false ? (sectionHtml[s] || '') : '').join('');

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:Arial,Helvetica,sans-serif; font-size:${fontSize}pt; line-height:${lineSpacing}; color:#1a1a1a; background:white; }
</style></head><body>
<div style="width:100%;padding:${margins}mm;min-height:297mm">
  <header style="margin-bottom:10pt">
    <h1 style="font-size:${fontSize + 8}pt;font-weight:bold;color:${accent};${isCentered ? 'text-align:center;' : ''}">${escapeHtml(name)}</h1>
    ${contactParts.length ? `<div style="font-size:${fontSize - 1}pt;color:#444;${isCentered ? 'text-align:center;' : ''}margin-top:3pt">${contactParts.join(' | ')}</div>` : ''}
  </header>
  ${sections}
</div>
</body></html>`;
}

export function ResumePreview({ content, template, scale, fontSize = 11, lineSpacing = 1.4, margins = 18 }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!iframeRef.current) return;
    const html = buildResumeHtml(content, template, fontSize, lineSpacing, margins);
    const doc = iframeRef.current.contentDocument;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
    }
  }, [content, template, fontSize, lineSpacing, margins]);

  const A4_WIDTH_PX = 794;
  const A4_HEIGHT_PX = 1123;

  return (
    <div className="resume-preview-container" style={{
      width: A4_WIDTH_PX * scale,
      height: A4_HEIGHT_PX * scale,
      overflow: 'hidden',
      borderRadius: 4,
      flexShrink: 0,
    }}>
      <iframe
        ref={iframeRef}
        title="Resume Preview"
        style={{
          width: A4_WIDTH_PX,
          height: A4_HEIGHT_PX,
          border: 'none',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        sandbox="allow-same-origin"
      />
    </div>
  );
}
