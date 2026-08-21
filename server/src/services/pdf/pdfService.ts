import { ResumeData } from '../../types';
import { AppError } from '../../utils/errors';

// Build the complete HTML for the resume
export function buildResumeHTML(data: ResumeData, template: string, options: {
  fontSize?: number;
  lineSpacing?: number;
  margins?: number;
} = {}): string {
  const { fontSize = 11, lineSpacing = 1.4, margins = 18 } = options;
  const { personalInfo, summary, skills, experience, education, projects, certifications, achievements, sectionOrder, sectionEnabled } = data;

  const name = `${personalInfo.firstName || ''} ${personalInfo.lastName || ''}`.trim();
  
  const templateStyles = getTemplateStyles(template, fontSize, lineSpacing, margins);

  const contactParts: string[] = [];
  if (personalInfo.email) contactParts.push(`<a href="mailto:${escapeHtml(personalInfo.email)}">${escapeHtml(personalInfo.email)}</a>`);
  if (personalInfo.phone) contactParts.push(escapeHtml(personalInfo.phone));
  if (personalInfo.location) contactParts.push(escapeHtml(personalInfo.location));
  if (personalInfo.linkedin) contactParts.push(`<a href="${escapeHtml(personalInfo.linkedin)}">${escapeHtml(personalInfo.linkedin.replace('https://linkedin.com/in/', 'linkedin.com/in/'))}</a>`);
  if (personalInfo.github) contactParts.push(`<a href="${escapeHtml(personalInfo.github)}">${escapeHtml(personalInfo.github.replace('https://github.com/', 'github.com/'))}</a>`);
  if (personalInfo.website) contactParts.push(`<a href="${escapeHtml(personalInfo.website)}">${escapeHtml(personalInfo.website)}</a>`);

  const defaultOrder = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements', 'awards', 'publications', 'volunteer', 'languages', 'interests'];
  const order = (sectionOrder && sectionOrder.length > 0) ? sectionOrder : defaultOrder;
  const enabled = sectionEnabled || {};

  const sections = order.map(section => {
    if (enabled[section] === false) return '';
    return renderSection(section, data, template);
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(name)} - Resume</title>
${templateStyles}
</head>
<body>
<div class="resume">
  <header class="resume-header">
    <h1 class="candidate-name">${escapeHtml(name)}</h1>
    ${contactParts.length > 0 ? `<div class="contact-info">${contactParts.join('<span class="separator"> | </span>')}</div>` : ''}
  </header>
  <main class="resume-body">
    ${sections}
  </main>
</div>
</body>
</html>`;
}

function renderSection(section: string, data: ResumeData, template: string): string {
  switch (section) {
    case 'summary': return renderSummary(data.summary);
    case 'experience': return renderExperience(data.experience);
    case 'education': return renderEducation(data.education);
    case 'skills': return renderSkills(data.skills);
    case 'projects': return renderProjects(data.projects);
    case 'certifications': return renderCertifications(data.certifications);
    case 'achievements': return renderAchievements(data.achievements);
    case 'awards': return renderAwards(data.awards || []);
    case 'publications': return renderPublications(data.publications || []);
    case 'volunteer': return renderVolunteer(data.volunteer || []);
    case 'languages': return renderLanguages(data.languages || []);
    case 'interests': return renderInterests(data.interests || []);
    default: return '';
  }
}

function renderSummary(summary?: string): string {
  if (!summary) return '';
  return `<section class="resume-section">
    <h2 class="section-title">Professional Summary</h2>
    <div class="section-divider"></div>
    <p class="summary-text">${escapeHtml(summary)}</p>
  </section>`;
}

function renderExperience(experience: ResumeData['experience']): string {
  if (!experience || experience.length === 0) return '';
  const items = experience.map(exp => `
    <div class="experience-item">
      <div class="item-header">
        <div class="item-left">
          <span class="item-title">${escapeHtml(exp.title)}</span>
          <span class="item-subtitle">${escapeHtml(exp.company)}${exp.location ? `, ${escapeHtml(exp.location)}` : ''}</span>
        </div>
        <div class="item-right">
          <span class="item-date">${escapeHtml(exp.startDate)} – ${exp.current ? 'Present' : escapeHtml(exp.endDate || '')}</span>
        </div>
      </div>
      ${exp.bullets && exp.bullets.length > 0 ? `<ul class="bullets">${exp.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Work Experience</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderEducation(education: ResumeData['education']): string {
  if (!education || education.length === 0) return '';
  const items = education.map(edu => `
    <div class="education-item">
      <div class="item-header">
        <div class="item-left">
          <span class="item-title">${escapeHtml(edu.degree)}${edu.field ? ` in ${escapeHtml(edu.field)}` : ''}</span>
          <span class="item-subtitle">${escapeHtml(edu.institution)}${edu.location ? `, ${escapeHtml(edu.location)}` : ''}</span>
        </div>
        <div class="item-right">
          ${edu.startDate || edu.endDate ? `<span class="item-date">${edu.startDate ? escapeHtml(edu.startDate) + ' – ' : ''}${edu.current ? 'Present' : escapeHtml(edu.endDate || '')}</span>` : ''}
        </div>
      </div>
      ${edu.gpa ? `<p class="edu-detail">GPA: ${escapeHtml(edu.gpa)}</p>` : ''}
      ${edu.honors ? `<p class="edu-detail">${escapeHtml(edu.honors)}</p>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Education</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderSkills(skills: ResumeData['skills']): string {
  if (!skills || skills.length === 0) return '';
  const items = skills.map(cat => {
    if (!cat.skills || cat.skills.length === 0) return '';
    return `<div class="skill-row">
      <span class="skill-category">${escapeHtml(cat.category)}:</span>
      <span class="skill-list">${cat.skills.map(s => escapeHtml(s)).join(' • ')}</span>
    </div>`;
  }).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Skills</h2>
    <div class="section-divider"></div>
    <div class="skills-container">${items}</div>
  </section>`;
}

function renderProjects(projects: ResumeData['projects']): string {
  if (!projects || projects.length === 0) return '';
  const items = projects.map(proj => `
    <div class="project-item">
      <div class="item-header">
        <div class="item-left">
          <span class="item-title">${escapeHtml(proj.name)}</span>
          ${proj.technologies && proj.technologies.length > 0 ? `<span class="item-tech">${proj.technologies.map(t => escapeHtml(t)).join(', ')}</span>` : ''}
        </div>
        <div class="item-right">
          ${proj.link ? `<a href="${escapeHtml(proj.link)}" class="item-link">Live</a>` : ''}
          ${proj.github ? `<a href="${escapeHtml(proj.github)}" class="item-link">GitHub</a>` : ''}
        </div>
      </div>
      ${proj.description ? `<p class="proj-description">${escapeHtml(proj.description)}</p>` : ''}
      ${proj.bullets && proj.bullets.length > 0 ? `<ul class="bullets">${proj.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Projects</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderCertifications(certs: ResumeData['certifications']): string {
  if (!certs || certs.length === 0) return '';
  const items = certs.map(cert => `
    <div class="cert-item">
      <span class="item-title">${escapeHtml(cert.name)}</span>
      <span class="cert-issuer">${escapeHtml(cert.issuer)}</span>
      ${cert.date ? `<span class="cert-date">${escapeHtml(cert.date)}</span>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Certifications</h2>
    <div class="section-divider"></div>
    <div class="certs-container">${items}</div>
  </section>`;
}

function renderAchievements(achievements: ResumeData['achievements']): string {
  if (!achievements || achievements.length === 0) return '';
  const items = achievements.map(a => `
    <div class="achievement-item">
      <span class="item-title">${escapeHtml(a.title)}</span>
      ${a.date ? `<span class="ach-date"> – ${escapeHtml(a.date)}</span>` : ''}
      <p class="ach-desc">${escapeHtml(a.description)}</p>
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Achievements</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderAwards(awards: ResumeData['awards']): string {
  if (!awards || awards.length === 0) return '';
  const items = awards.map(a => `
    <div class="award-item">
      <span class="item-title">${escapeHtml(a.title)}</span>
      <span class="award-issuer"> – ${escapeHtml(a.issuer)}</span>
      ${a.date ? `<span class="award-date"> (${escapeHtml(a.date)})</span>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Awards</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderPublications(pubs: ResumeData['publications']): string {
  if (!pubs || pubs.length === 0) return '';
  const items = pubs.map(p => `
    <div class="pub-item">
      <span class="item-title">${escapeHtml(p.title)}</span>
      <span class="pub-publisher"> – ${escapeHtml(p.publisher)}</span>
      ${p.date ? `<span class="pub-date"> (${escapeHtml(p.date)})</span>` : ''}
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Publications</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderVolunteer(volunteer: ResumeData['volunteer']): string {
  if (!volunteer || volunteer.length === 0) return '';
  const items = volunteer.map(v => `
    <div class="volunteer-item">
      <div class="item-header">
        <div class="item-left">
          <span class="item-title">${escapeHtml(v.role)}</span>
          <span class="item-subtitle">${escapeHtml(v.organization)}</span>
        </div>
        <div class="item-right">
          ${v.startDate ? `<span class="item-date">${escapeHtml(v.startDate)} – ${v.current ? 'Present' : escapeHtml(v.endDate || '')}</span>` : ''}
        </div>
      </div>
      <p class="vol-desc">${escapeHtml(v.description)}</p>
    </div>
  `).join('');
  return `<section class="resume-section">
    <h2 class="section-title">Volunteer Experience</h2>
    <div class="section-divider"></div>
    ${items}
  </section>`;
}

function renderLanguages(languages: ResumeData['languages']): string {
  if (!languages || languages.length === 0) return '';
  const items = languages.map(l => `<span class="lang-item">${escapeHtml(l.language)} (${escapeHtml(l.proficiency)})</span>`).join(' • ');
  return `<section class="resume-section">
    <h2 class="section-title">Languages</h2>
    <div class="section-divider"></div>
    <div class="langs-container">${items}</div>
  </section>`;
}

function renderInterests(interests: ResumeData['interests']): string {
  if (!interests || interests.length === 0) return '';
  const items = interests.map(i => escapeHtml(i.name)).join(' • ');
  return `<section class="resume-section">
    <h2 class="section-title">Interests</h2>
    <div class="section-divider"></div>
    <p class="interests-text">${items}</p>
  </section>`;
}

function getTemplateStyles(template: string, fontSize: number, lineSpacing: number, margins: number): string {
  const baseStyles = `
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: ${fontSize}pt; line-height: ${lineSpacing}; color: #1a1a1a; background: white; }
  .resume { width: 210mm; min-height: 297mm; margin: 0 auto; padding: ${margins}mm; }
  .resume-header { margin-bottom: 12pt; }
  .candidate-name { font-size: ${fontSize + 8}pt; font-weight: bold; color: ${getAccentColor(template)}; margin-bottom: 4pt; text-align: ${template === 'modern-ats' ? 'center' : 'left'}; }
  .contact-info { font-size: ${fontSize - 1}pt; color: #444; margin-bottom: 4pt; text-align: ${template === 'modern-ats' ? 'center' : 'left'}; }
  .contact-info a { color: #444; text-decoration: none; }
  .separator { color: #999; }
  .resume-section { margin-bottom: 12pt; page-break-inside: avoid; }
  .section-title { font-size: ${fontSize + 1}pt; font-weight: bold; color: ${getAccentColor(template)}; text-transform: uppercase; letter-spacing: 0.5pt; margin-bottom: 2pt; }
  .section-divider { border-bottom: ${getDividerStyle(template)}; margin-bottom: 6pt; }
  .item-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2pt; flex-wrap: wrap; gap: 2pt; }
  .item-left { display: flex; flex-direction: column; flex: 1; }
  .item-right { text-align: right; white-space: nowrap; }
  .item-title { font-weight: bold; font-size: ${fontSize}pt; }
  .item-subtitle { font-style: italic; color: #555; font-size: ${fontSize - 0.5}pt; }
  .item-date { font-size: ${fontSize - 1}pt; color: #666; }
  .item-tech { font-size: ${fontSize - 1}pt; color: #555; }
  .item-link { font-size: ${fontSize - 1}pt; color: ${getAccentColor(template)}; text-decoration: none; margin-left: 4pt; }
  .experience-item, .education-item, .project-item, .volunteer-item { margin-bottom: 8pt; }
  .bullets { padding-left: 14pt; margin-top: 2pt; }
  .bullets li { margin-bottom: 1pt; font-size: ${fontSize}pt; }
  .summary-text { text-align: justify; }
  .skills-container { display: flex; flex-direction: column; gap: 2pt; }
  .skill-row { display: flex; align-items: flex-start; gap: 4pt; flex-wrap: wrap; }
  .skill-category { font-weight: bold; min-width: 80pt; }
  .skill-list { flex: 1; }
  .certs-container { display: flex; flex-direction: column; gap: 3pt; }
  .cert-item { display: flex; gap: 6pt; align-items: baseline; flex-wrap: wrap; }
  .cert-issuer { color: #555; font-style: italic; }
  .cert-date { color: #666; font-size: ${fontSize - 1}pt; }
  .achievement-item, .award-item, .pub-item { margin-bottom: 5pt; }
  .ach-desc, .vol-desc, .proj-description { font-size: ${fontSize - 0.5}pt; color: #333; margin-top: 1pt; }
  .edu-detail { font-size: ${fontSize - 0.5}pt; color: #555; }
  .langs-container { display: flex; flex-wrap: wrap; gap: 8pt; }
  .interests-text { color: #333; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .resume { width: 210mm; padding: ${margins}mm; }
    .resume-section { page-break-inside: avoid; }
    .experience-item, .education-item { page-break-inside: avoid; }
  }
  @page { size: A4; margin: 0; }
</style>`;
  return baseStyles;
}

function getAccentColor(template: string): string {
  switch (template) {
    case 'modern-ats': return '#2563eb';
    case 'software-engineer': return '#1e40af';
    case 'graduate': return '#059669';
    case 'professional': return '#7c3aed';
    case 'classic-ats':
    default: return '#1a1a1a';
  }
}

function getDividerStyle(template: string): string {
  switch (template) {
    case 'modern-ats': return '2px solid #2563eb';
    case 'software-engineer': return '1px solid #1e40af';
    case 'graduate': return '1px solid #059669';
    case 'professional': return '1px solid #7c3aed';
    case 'classic-ats':
    default: return '1px solid #1a1a1a';
  }
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generatePdfFilename(firstName: string, lastName: string): string {
  const clean = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '_');
  return `${clean(firstName)}_${clean(lastName)}_Resume.pdf`;
}
