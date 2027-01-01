import heroSystemsImg from '../assets/hero-systems.jpg'
import projectAiimsImg from '../assets/project-aiims.jpg'
import projectWeighbridgeImg from '../assets/project-weighbridge.jpg'
import projectHealthcareImg from '../assets/project-healthcare.jpg'
import projectEcommerceImg from '../assets/project-ecommerce.jpg'
import projectHospitalImg from '../assets/project-hospital.jpg'

export const PROFILE = {
  name: 'Anurag Mohanty',
  shortName: 'anurag',
  title: 'Senior Product Engineer',
  location: 'Bhubaneswar, India',
  email: 'anuragmohanty029@gmail.com',
  phone: '+91 8917374895',
  phoneHref: 'tel:+918917374895',
  linkedinUrl: 'https://www.linkedin.com/in/anurag-mohanty-028b97224',
  linkedinDisplay: 'linkedin.com/in/anurag-mohanty-028b97224',
  githubUrl: 'https://github.com/anuragmohantybyteiq-dev',
  githubDisplay: 'github.com/anuragmohantybyteiq-dev',
  resumeUrl: `${import.meta.env.BASE_URL}Anurag_Mohanty_Resume.pdf`,
  heroImage: heroSystemsImg,
  heroImageAlt:
    'Minimalist modular sculpture of frosted glass, ceramic, and anodized aluminum representing distributed backend architecture',
  heroEyebrow: 'SENIOR PRODUCT ENGINEER · BHUBANESWAR, INDIA',
  heroHeadlinePrefix: "Hi, I'm",
  heroHeadlineName: 'Anurag Mohanty',
  heroLead:
    'I architect scalable Java & Spring Boot backends, event-driven microservices, and AI-assisted workflows engineered for high availability and real-world load.',
  heroBadge: '4+ yrs · Backend & AI',
  summaryParagraphs: [
    'Software Engineer with 4 years of experience designing high-availability backend applications using Java, Spring Boot, and microservices. My focus is building resilient APIs, clean service boundaries, and databases that stay fast under production load.',
    'Beyond core distributed systems and Apache Kafka event-driven architectures, I integrate LLM APIs and Spring AI into production services. I actively adopt modern AI tools and ecosystems—including MCP (Model Context Protocol), Cursor, and GitHub Copilot—to keep pace with a fast-moving industry and deliver faster without compromising code quality.',
  ],
} as const

export interface StatItem {
  value: string
  label: string
}

export const HERO_STATS: StatItem[] = [
  { value: '4+ yrs', label: 'Backend experience' },
  { value: '60%', label: 'Less downtime (SOA)' },
  { value: '30%', label: 'Lower API latency' },
]

export interface ExpertiseItem {
  id: string
  title: string
  description: string
  highlights: string[]
  featured?: boolean
  iconName: 'layers' | 'gauge' | 'shield'
}

export const EXPERTISE: ExpertiseItem[] = [
  {
    id: 'backend-architecture',
    title: 'Distributed Backend Systems',
    description:
      'Microservices, Service-Oriented Architecture (SOA) migrations, and well-defined API contracts built for fault tolerance and horizontal scale.',
    highlights: ['Java 8+ & Spring Boot', 'HLD / LLD System Design', 'RESTful API Contracts'],
    iconName: 'layers',
  },
  {
    id: 'performance-data',
    title: 'Performance & Data Engineering',
    description:
      'High-throughput backends powered by Redis caching, Hibernate/JPA query tuning, relational indexing, and Apache Kafka event streaming.',
    highlights: ['Redis & SQL Tuning', 'Apache Kafka Streams', 'N+1 Query Elimination'],
    featured: true,
    iconName: 'gauge',
  },
  {
    id: 'ai-security',
    title: 'Applied AI & Security',
    description:
      'Production LLM integrations via OpenAI, Gemini, and Spring AI, alongside modern AI tools and MCP workflows—paired with JWT authentication, RBAC, and PCI/HIPAA-aligned pipelines.',
    highlights: ['Spring AI & MCP', 'AI Tooling & LLMs', 'JWT & RBAC Security'],
    iconName: 'shield',
  },
]

export type ProjectCategory =
  | 'All'
  | 'Enterprise & Microservices'
  | 'AI & Event-Driven'
  | 'Healthcare & Security'

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  category: Exclude<ProjectCategory, 'All'>
  tags: [string, ...string[]]
  image: string
  imageAlt: string
  summary: string
  details: string[]
  stack: string[]
  context?: string
  metric?: string
  featured?: boolean
  architectureFlow: [string, string, string]
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Enterprise & Microservices',
  'AI & Event-Driven',
  'Healthcare & Security',
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aiims-recruitment',
    title: 'AIIMS Recruitment Platform',
    subtitle: 'Enterprise recruitment backend & dynamic form builder engine',
    category: 'Enterprise & Microservices',
    tags: ['Enterprise Backend', 'Spring Boot', 'RBAC'],
    image: projectAiimsImg,
    imageAlt:
      'Structured matte cotton index cards, frosted acrylic dividers, and dark aluminum tray representing multi-tier recruitment workflows',
    summary:
      'Architected the end-to-end recruitment backend using Java & Spring Boot, enabling administrators to configure custom multi-tier candidate application forms and manage secure multi-role evaluation pipelines.',
    context: 'ByteIQ Analytics · 2026',
    architectureFlow: [
      'Dynamic Form Engine',
      'Spring Boot APIs & RBAC',
      'Search & Document Handling',
    ],
    details: [
      'Designed and delivered a dynamic form builder engine supporting configurable multi-tier candidate application workflows.',
      'Engineered flexible, high-throughput applicant search and filtering APIs for large candidate datasets.',
      'Implemented multi-role evaluation workflows backed by Role-Based Access Control (RBAC).',
      'Built secure document handling pipelines integrated cleanly across backend modules.',
    ],
    stack: ['Java', 'Spring Boot', 'RBAC', 'Search APIs', 'Dynamic Form Engine', 'RESTful APIs'],
    featured: true,
  },
  {
    id: 'ai-weighbridge',
    title: 'AI Weighbridge System',
    subtitle: 'Real-time vehicle weight capture & computer vision pipeline',
    category: 'AI & Event-Driven',
    tags: ['Event-Driven', 'Apache Kafka'],
    image: projectWeighbridgeImg,
    imageAlt:
      'Minimalist automated logistics weighbridge gantry with dark charcoal steel frame and subtle orange optical sensor',
    summary:
      'Automated vehicle weight capture backend processing real-time telemetry with Java microservices, Kafka event streaming, and AI APIs for license plate recognition.',
    architectureFlow: [
      'Vehicle Weight Capture',
      'Apache Kafka Stream',
      'CV / AI Classification',
    ],
    details: [
      'Built real-time data processing pipelines using Java microservices and Apache Kafka event streaming.',
      'Integrated computer vision and AI APIs for automated license plate recognition and vehicle classification.',
      'Decoupled weight telemetry ingestion from downstream classification workloads for resilient throughput.',
    ],
    stack: ['Java', 'Microservices', 'Apache Kafka', 'Computer Vision / AI APIs', 'Event-Driven Architecture'],
  },
  {
    id: 'healthcare-platforms',
    title: 'Healthcare Platforms (NDKS, MAMATVA)',
    subtitle: 'HIPAA-aligned clinical APIs with LLM-generated intake summaries',
    category: 'Healthcare & Security',
    tags: ['Healthcare', 'LLM APIs'],
    image: projectHealthcareImg,
    imageAlt:
      'Frosted glass layers, minimal dark zinc frame, and sculptural white wave symbolizing calm clinical telemetry',
    summary:
      'HIPAA-aligned RESTful APIs for patient management, scheduling, and health records, integrated with LLM APIs for automated patient intake summaries.',
    architectureFlow: [
      'HIPAA-Aligned REST APIs',
      'Records & Scheduling',
      'LLM Intake Summaries',
    ],
    details: [
      'Developed secure, HIPAA-aligned RESTful APIs using Java and Spring Boot for patient data management.',
      'Implemented appointment scheduling and structured health record workflows across clinical modules.',
      'Integrated LLM APIs to automatically generate concise patient intake summaries from submitted records.',
    ],
    stack: ['Java', 'Spring Boot', 'RESTful APIs', 'LLM APIs', 'HIPAA-Aligned Workflows'],
  },
  {
    id: 'lync-organic',
    title: 'E-Commerce Platform (Lync Organic)',
    subtitle: 'Microservices commerce backend with Redis session caching',
    category: 'Enterprise & Microservices',
    tags: ['Microservices', 'Redis'],
    image: projectEcommerceImg,
    imageAlt:
      'Minimal matte neutral packaging boxes and dark ceramic vessel with an orange woven ribbon tag',
    summary:
      'Engineered product catalog, cart, and order management microservices backed by Redis caching for resilient session state and high availability.',
    architectureFlow: [
      'Catalog, Cart & Orders',
      'Spring Boot Services',
      'Redis Session Cache',
    ],
    details: [
      'Designed modular product catalog, shopping cart, and order management microservices.',
      'Implemented Redis caching for fast session management, state consistency, and high availability.',
      'Structured clear service boundaries to support independent updates across commerce domains.',
    ],
    stack: ['Java', 'Spring Boot', 'Microservices', 'Redis', 'RESTful APIs'],
  },
  {
    id: 'jyotsna-hms',
    title: 'Hospital Management System (Jyotsna)',
    subtitle: 'JWT & RBAC security architecture for hospital departments',
    category: 'Healthcare & Security',
    tags: ['Security', 'Spring Security'],
    image: projectHospitalImg,
    imageAlt:
      'Sunlit contemporary hospital corridor with matte dark steel frames and a single orange wayfinding strip',
    summary:
      'Designed role-based access control using Spring Security and JWT, reliably supporting 500+ concurrent users across hospital departments.',
    metric: '500+ concurrent users',
    architectureFlow: [
      '500+ Concurrent Users',
      'Spring Security & JWT',
      'Department RBAC',
    ],
    details: [
      'Architected granular Role-Based Access Control (RBAC) across hospital departments using Spring Security.',
      'Implemented stateless JWT authentication securing department-level operational endpoints.',
      'Built to reliably support 500+ concurrent users with strict access boundary enforcement.',
    ],
    stack: ['Java', 'Spring Boot', 'Spring Security', 'JWT Authentication', 'RBAC'],
  },
]

export interface ExperienceItem {
  id: string
  role: string
  company: string
  period: string
  location: string
  isCurrent?: boolean
  highlights: string[]
  metrics: { value: string; label: string }[]
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'byteiq',
    role: 'Senior Product Engineer',
    company: 'ByteIQ Analytics',
    period: 'Feb 2026 – Present',
    location: 'Bhubaneswar, India',
    isCurrent: true,
    metrics: [{ value: '25%', label: 'Less boilerplate time' }],
    highlights: [
      'Architecting scalable, cloud-ready backend systems for high-throughput data analytics workloads, incorporating AI-driven workflows for automated query enrichment.',
      'Architected and delivered the backend for the AIIMS Recruitment Platform, designing flexible search APIs and a dynamic form builder engine for custom multi-tier candidate application forms.',
      'Leading system design (HLD/LLD) discussions for core product modules, ensuring fault tolerance, horizontal scalability, and high maintainability.',
      'Defining API contracts and inter-service communication patterns to standardize microservices integration across multiple engineering and data science teams.',
      'Driving engineering velocity and code quality through peer reviews, detailed system documentation, and strategic adoption of AI coding assistants (Cursor, GitHub Copilot), reducing boilerplate creation time by 25%.',
    ],
  },
  {
    id: 'mohs10-se',
    role: 'Software Engineer',
    company: 'MOHS10 Technologies',
    period: 'Apr 2024 – Feb 2026',
    location: 'Bhubaneswar, India',
    metrics: [
      { value: '20+', label: 'Production APIs' },
      { value: '30%', label: 'Latency reduction' },
      { value: '5,000+', label: 'Daily sessions' },
      { value: '0', label: 'Prod incidents' },
    ],
    highlights: [
      'Designed and delivered 20+ production-grade REST APIs using Spring Boot and Hibernate, powering core business workflows and data flows.',
      'Reduced API response latency by 30% by implementing Redis caching strategies, directly improving end-user experience for 5,000+ daily active sessions.',
      'Integrated secure payment gateways with JWT-based authentication, ensuring robust, PCI-compliant transaction pipelines.',
      'Optimized Hibernate query execution, session management, and MySQL database indexing to achieve measurable reductions in query response time.',
      'Collaborated with frontend and DevOps teams in Agile sprints to deliver critical features on schedule with zero production incidents.',
    ],
  },
  {
    id: 'mohs10-ses',
    role: 'Software Engineering Specialist',
    company: 'MOHS10 Technologies',
    period: 'Sept 2022 – Mar 2024',
    location: 'Bhubaneswar, India',
    metrics: [
      { value: '60%', label: 'Downtime reduced' },
      { value: '35%', label: 'Performance gain' },
      { value: '3', label: 'Parallel projects' },
    ],
    highlights: [
      'Led migration of legacy monolithic application to Service-Oriented Architecture (SOA), reducing system downtime by 60% and enabling independent service deployment.',
      'Improved overall application performance by 35% through extensive Java code refactoring, connection pool tuning, and eliminating Hibernate N+1 query problems.',
      'Developed reusable Spring Boot service components and shared libraries, accelerating development velocity across 3 parallel projects.',
    ],
  },
]

export interface SkillGroup {
  category: string
  skills: string[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Core Languages & Frameworks',
    skills: ['Java 8+', 'Spring Boot', 'Spring MVC', 'Spring Security', 'JPA / Hibernate', 'Spring AI'],
  },
  {
    category: 'Architecture & Design',
    skills: ['Microservices', 'Service-Oriented Architecture (SOA)', 'RESTful APIs', 'System Design (HLD/LLD)'],
  },
  {
    category: 'Security & Messaging',
    skills: ['JWT Authentication', 'RBAC', 'Apache Kafka', 'Event-Driven Architecture'],
  },
  {
    category: 'Databases & Caching',
    skills: ['MySQL', 'PostgreSQL', 'Redis'],
  },
  {
    category: 'AI Tools & Integration',
    skills: [
      'MCP (Model Context Protocol)',
      'OpenAI API',
      'Gemini API',
      'Prompt Engineering',
      'GitHub Copilot',
      'Cursor IDE',
      'ChatGPT / Claude',
    ],
  },
  {
    category: 'Tools & Practices',
    skills: ['Git', 'Maven', 'Postman', 'Docker', 'Trino', 'Grafana', 'Zoho', 'Agile / Scrum', 'Code Review', 'Performance Optimization'],
  },
]

export interface EducationItem {
  degree: string
  institution: string
  year: string
}

export const EDUCATION: EducationItem[] = [
  {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Utkal University',
    year: '2022',
  },
  {
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Utkal University',
    year: '2020',
  },
]

export const NAV_LINKS = [
  { id: 'expertise', label: 'Expertise' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const
