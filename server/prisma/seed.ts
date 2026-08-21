import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function toJson(val: any): string {
  return JSON.stringify(val);
}

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('Demo@12345', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@atsbuilder.com' },
    update: {},
    create: {
      email: 'demo@atsbuilder.com',
      password: hashedPassword,
      firstName: 'Alex',
      lastName: 'Johnson',
    },
  });

  console.log('Created demo user:', user.email);

  const resume = await prisma.resume.create({
    data: {
      userId: user.id,
      title: 'Software Engineer Resume',
      targetJob: 'Senior Software Engineer',
      targetCompany: 'TechCorp',
      template: 'software-engineer',
      lastAtsScore: 72,
      content: {
        create: {
          personalInfo: toJson({
            firstName: 'Alex', lastName: 'Johnson',
            email: 'alex.johnson@email.com', phone: '+1-555-0123',
            location: 'San Francisco, CA',
            linkedin: 'https://linkedin.com/in/alexjohnson',
            github: 'https://github.com/alexjohnson',
          }),
          summary: 'Full-stack software engineer with 3 years of experience building scalable web applications using React, Node.js, and PostgreSQL.',
          skills: toJson([
            { id: '1', category: 'Programming Languages', skills: ['JavaScript', 'TypeScript', 'Python', 'Java'] },
            { id: '2', category: 'Frontend', skills: ['React', 'Next.js', 'Tailwind CSS', 'Redux'] },
            { id: '3', category: 'Backend', skills: ['Node.js', 'Express.js', 'REST APIs', 'GraphQL'] },
            { id: '4', category: 'Databases', skills: ['PostgreSQL', 'MongoDB', 'Redis'] },
            { id: '5', category: 'DevOps & Tools', skills: ['Docker', 'Git', 'AWS', 'CI/CD', 'Jest'] },
          ]),
          experience: toJson([
            {
              id: 'exp1', company: 'StartupXYZ', title: 'Software Engineer',
              location: 'San Francisco, CA', startDate: 'Jan 2022', endDate: null, current: true,
              bullets: [
                'Developed and maintained React-based front-end for SaaS platform serving 10,000+ users',
                'Built RESTful APIs with Node.js and Express reducing API response time by 40%',
                'Implemented PostgreSQL database optimizations cutting query execution time by 60%',
              ],
              technologies: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
            },
          ]),
          education: toJson([
            {
              id: 'edu1', institution: 'University of California', degree: 'Bachelor of Science',
              field: 'Computer Science', location: 'Berkeley, CA',
              startDate: 'Aug 2017', endDate: 'May 2021', current: false, gpa: '3.7',
            },
          ]),
          projects: toJson([
            {
              id: 'proj1', name: 'E-Commerce Platform',
              description: 'Full-stack e-commerce platform with real-time inventory management',
              technologies: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
              github: 'https://github.com/alexjohnson/ecommerce',
              bullets: ['Implemented Stripe payment processing', 'Built real-time inventory tracking with WebSockets'],
            },
          ]),
          certifications: toJson([
            { id: 'cert1', name: 'AWS Certified Developer', issuer: 'Amazon Web Services', date: 'Mar 2023' },
          ]),
          achievements: toJson([
            { id: 'ach1', title: 'Hackathon Winner', description: 'Won 1st place at SF Hackathon 2023', date: '2023' },
          ]),
          awards: toJson([]),
          publications: toJson([]),
          volunteer: toJson([]),
          languages: toJson([]),
          interests: toJson([]),
          sectionOrder: toJson(['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements']),
          sectionEnabled: toJson({
            summary: true, experience: true, education: true, skills: true,
            projects: true, certifications: true, achievements: true,
            awards: false, publications: false, volunteer: false, languages: false, interests: false,
          }),
        },
      },
    },
  });

  console.log('Created sample resume:', resume.title);

  const jdRawText = `Senior Software Engineer - Java Developer
Company: TechCorp Industries
Requirements: 5+ years Java, Spring Boot, Microservices, REST API, PostgreSQL, Docker, Kubernetes, AWS
Preferred: Apache Kafka, React, AWS certifications
Education: Bachelor's in Computer Science`;

  await prisma.jobDescription.create({
    data: {
      userId: user.id,
      title: 'Senior Software Engineer - Java Developer',
      rawText: jdRawText,
      analysis: toJson({
        jobTitle: 'Senior Software Engineer - Java Developer',
        seniority: 'senior',
        companyName: 'TechCorp Industries',
        requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'REST API', 'PostgreSQL', 'Docker', 'Kubernetes'],
        preferredSkills: ['Apache Kafka', 'React', 'Angular', 'AWS Certifications'],
        technicalSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Git'],
        softSkills: ['Communication', 'Collaboration', 'Mentoring'],
        responsibilities: ['Design Java microservices', 'Write clean code', 'Code reviews'],
        qualifications: ['5+ years Java experience'],
        educationRequirements: ["Bachelor's in Computer Science"],
        experienceRequirements: '5+ years',
        certifications: ['AWS Certifications'],
        tools: ['Jenkins', 'GitHub Actions', 'Docker', 'Kubernetes'],
        technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'MySQL', 'Apache Kafka', 'AWS', 'GCP'],
        atsKeywords: ['Java', 'Spring Boot', 'Microservices', 'REST API', 'PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Git', 'Agile', 'Scrum'],
      }),
    },
  });

  console.log('Database seeded successfully!');
  console.log('Demo login: demo@atsbuilder.com / Demo@12345');
}

main().catch(console.error).finally(() => prisma.$disconnect());
