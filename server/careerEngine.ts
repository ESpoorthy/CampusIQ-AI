export interface CareerAssessmentInput {
  academicStream: string;
  degree: string;
  yearOfStudy: number;
  cgpaRange: string;
  technicalSkills: string[];
  programmingLanguages: string[];
  softSkills: string[];
  interests: string[];
  workEnvironment: string;
  problemSolvingStyle: string;
  careerGoals: string;
  preferredIndustries: string[];
  learningPreference: string;
  improvementAreas: string[];
  weeklyStudyHours: number;
  questionnaireScores: {
    logicalSolving: number;
    buildingSoftware: number;
    analyzingData: number;
    artificialIntelligence: number;
    creativeDesign: number;
    peopleLeadership: number;
    academicResearch: number;
  };
}

export interface RoadmapStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  estimatedWeeks: number;
  items: RoadmapStep[];
}

export interface CareerMatchOutput {
  careerTitle: string;
  overview: string;
  estimatedCompatibility: number;
  matchingSkills: string[];
  missingSkills: string[];
  qualifications: string[];
  technologies: string[];
  certifications: string[];
  learningResources: { title: string; provider: string; type: string }[];
  entryRoles: string[];
  industries: string[];
  growthOutlook: string;
  rationale: string;
  roadmapPhases: RoadmapPhase[];
}

interface CareerTemplate {
  careerTitle: string;
  overview: string;
  requiredSkills: string[];
  preferredLanguages: string[];
  streams: string[];
  interests: string[];
  workEnvironments: string[];
  problemStyles: string[];
  affinities: (keyof CareerAssessmentInput['questionnaireScores'])[];
  qualifications: string[];
  technologies: string[];
  certifications: string[];
  learningResources: { title: string; provider: string; type: string }[];
  entryRoles: string[];
  industries: string[];
  growthOutlook: string;
  phases: { title: string; baseWeeks: number; topics: string[] }[];
}

const CAREER_CATALOG: CareerTemplate[] = [
  {
    careerTitle: 'Machine Learning Engineer',
    overview: 'Designs, trains, evaluates, and deploys production machine learning pipelines and predictive models at scale.',
    requiredSkills: ['Machine Learning', 'Statistics', 'Data Structures', 'Linear Algebra', 'Model Deployment', 'Deep Learning'],
    preferredLanguages: ['Python', 'SQL', 'C++'],
    streams: ['Computer Science', 'AI & Data Science', 'Mathematics', 'Electronics'],
    interests: ['Artificial Intelligence', 'Data Science', 'Research', 'Automation'],
    workEnvironments: ['Research & Engineering Lab', 'Product Tech Team', 'Hybrid Collaborative'],
    problemStyles: ['Analytical & Mathematical', 'Experimental & Iterative'],
    affinities: ['artificialIntelligence', 'logicalSolving', 'analyzingData'],
    qualifications: ['B.Tech / B.E. in CS, AI/DS, or related STEM discipline', 'Strong linear algebra, probability, and programming foundations'],
    technologies: ['Python', 'PyTorch', 'Scikit-learn', 'TensorFlow', 'Docker', 'MLflow'],
    certifications: ['Google Cloud Professional Machine Learning Engineer', 'DeepLearning.AI Machine Learning Specialization'],
    learningResources: [
      { title: 'Machine Learning Specialization', provider: 'Coursera / DeepLearning.AI', type: 'Course' },
      { title: 'Hands-On Machine Learning with Scikit-Learn & PyTorch', provider: 'O’Reilly', type: 'Book' },
    ],
    entryRoles: ['Junior ML Engineer', 'AI/ML Intern', 'Applied Scientist Trainee'],
    industries: ['Artificial Intelligence', 'FinTech', 'HealthTech', 'Autonomous Systems'],
    growthOutlook: 'High demand across enterprise AI integration, applied modeling, and MLOps infrastructure.',
    phases: [
      { title: 'Programming Foundations', baseWeeks: 3, topics: ['Python proficiency & OOP', 'Data structures & algorithmic complexity', 'Git & reproducible environments'] },
      { title: 'Mathematics for ML', baseWeeks: 3, topics: ['Linear algebra & matrix calculus', 'Probability distributions & Bayes theorem', 'Hypothesis testing & statistical inference'] },
      { title: 'Data Science Core', baseWeeks: 3, topics: ['NumPy vectorized computing', 'Pandas data wrangling', 'Exploratory visualization'] },
      { title: 'Classical Machine Learning', baseWeeks: 4, topics: ['Scikit-learn pipelines', 'Supervised learning & tree ensembles', 'Unsupervised clustering & feature engineering'] },
      { title: 'Deep Learning', baseWeeks: 4, topics: ['Neural network architectures', 'PyTorch training loops', 'Transformers & fine-tuning'] },
      { title: 'Applied Projects', baseWeeks: 4, topics: ['Build 2 end-to-end ML portfolio projects', 'FastAPI/Docker model serving', 'Participate in Kaggle or campus hackathons'] },
      { title: 'Career Preparation', baseWeeks: 2, topics: ['ML system design & coding practice', 'Technical resume & project writeups', 'Apply for AI/ML internships'] },
    ],
  },
  {
    careerTitle: 'AI Engineer',
    overview: 'Builds intelligent applications integrating large language models, retrieval-augmented generation (RAG), agents, and vector search.',
    requiredSkills: ['Prompt Engineering', 'RAG Architectures', 'APIs & Backend', 'Vector Databases', 'Python', 'TypeScript'],
    preferredLanguages: ['Python', 'TypeScript', 'JavaScript'],
    streams: ['Computer Science', 'AI & Data Science', 'Information Technology'],
    interests: ['Artificial Intelligence', 'Software Development', 'Product Building'],
    workEnvironments: ['Fast-Paced Startup', 'Product Tech Team', 'Hybrid Collaborative'],
    problemStyles: ['System Building & Prototyping', 'Analytical & Mathematical'],
    affinities: ['artificialIntelligence', 'buildingSoftware', 'logicalSolving'],
    qualifications: ['Undergraduate degree in CS/IT or equivalent applied portfolio', 'Familiarity with REST APIs, embeddings, and evaluation'],
    technologies: ['Gemini API', 'TypeScript', 'Python', 'FastAPI', 'pgvector', 'React'],
    certifications: ['Google Cloud Generative AI Leader', 'DeepLearning.AI LLM Engineering'],
    learningResources: [
      { title: 'Building Systems with Gemini & RAG', provider: 'Google AI Developers', type: 'Documentation' },
      { title: 'Full Stack LLM Bootcamps', provider: 'OpenCourse', type: 'Workshop' },
    ],
    entryRoles: ['Associate AI Engineer', 'GenAI Application Developer', 'AI Product Intern'],
    industries: ['Enterprise SaaS', 'EdTech', 'Developer Tools', 'FinTech'],
    growthOutlook: 'Rapidly expanding role bridging backend software engineering and applied foundation models.',
    phases: [
      { title: 'Software & API Foundations', baseWeeks: 3, topics: ['TypeScript & Python fluency', 'REST APIs & async programming', 'Structured JSON validation'] },
      { title: 'LLM Fundamentals', baseWeeks: 3, topics: ['Context windows & prompting patterns', 'Structured output schemas', 'Function calling & tool use'] },
      { title: 'Retrieval-Augmented Generation', baseWeeks: 3, topics: ['Document chunking strategies', 'Embeddings & cosine similarity', 'Citation grounding & prompt safety'] },
      { title: 'Full-Stack AI Apps', baseWeeks: 4, topics: ['Streaming UX in React', 'Backend rate limiting & auth', 'Latency & cost optimization'] },
      { title: 'Evaluation & Guardrails', baseWeeks: 3, topics: ['Automated eval suites', 'Hallucination detection', 'Prompt injection defense'] },
      { title: 'Portfolio Deployment', baseWeeks: 3, topics: ['Ship a live RAG assistant', 'Document architecture & benchmarks', 'Demo in campus showcases'] },
      { title: 'Interview Readiness', baseWeeks: 2, topics: ['System design for AI apps', 'Resume impact quantification', 'Targeted internship applications'] },
    ],
  },
  {
    careerTitle: 'Full Stack Developer',
    overview: 'Architects end-to-end web applications spanning responsive user interfaces, API services, and relational/cloud databases.',
    requiredSkills: ['React', 'REST APIs', 'Databases', 'Git', 'TypeScript', 'Authentication'],
    preferredLanguages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
    streams: ['Computer Science', 'Information Technology', 'Software Engineering'],
    interests: ['Software Development', 'Web & Mobile Apps', 'Product Building', 'UI/UX Design'],
    workEnvironments: ['Product Tech Team', 'Fast-Paced Startup', 'Hybrid Collaborative'],
    problemStyles: ['System Building & Prototyping', 'Visual & Creative'],
    affinities: ['buildingSoftware', 'logicalSolving', 'creativeDesign'],
    qualifications: ['Bachelor’s in CS/IT or demonstrated full-stack projects', 'Solid understanding of HTTP, SQL, and state management'],
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Docker'],
    certifications: ['Meta Full-Stack Developer Certificate', 'AWS Certified Cloud Practitioner'],
    learningResources: [
      { title: 'Full Stack Open', provider: 'University of Helsinki', type: 'Course' },
      { title: 'MDN Web Docs & React Official Docs', provider: 'MDN / React', type: 'Documentation' },
    ],
    entryRoles: ['Junior Full Stack Developer', 'Software Engineer I', 'Web Engineering Intern'],
    industries: ['SaaS', 'E-Commerce', 'FinTech', 'EdTech'],
    growthOutlook: 'Consistently strong entry-level hiring across startups, product companies, and enterprise IT.',
    phases: [
      { title: 'Web & Language Core', baseWeeks: 3, topics: ['Semantic HTML, CSS & Tailwind', 'Modern JavaScript & TypeScript', 'Git branching workflows'] },
      { title: 'Frontend Engineering', baseWeeks: 4, topics: ['React hooks & component patterns', 'Routing & accessible forms', 'Client state & data fetching'] },
      { title: 'Backend & Databases', baseWeeks: 4, topics: ['Express / FastAPI service design', 'SQL schema design & indexing', 'Input validation & error handling'] },
      { title: 'Auth & Security', baseWeeks: 3, topics: ['Session & token verification', 'Role-based access control', 'CORS & OWASP basics'] },
      { title: 'Testing & CI/CD', baseWeeks: 2, topics: ['Unit & API integration tests', 'Automated linting & builds', 'Containerized deployment'] },
      { title: 'Capstone Build', baseWeeks: 4, topics: ['Build a multi-role SaaS product', 'Write technical README & API docs', 'Deploy live preview'] },
      { title: 'Placement Prep', baseWeeks: 2, topics: ['DSA coding rounds', 'Frontend/backend architecture interviews', 'Mock technical interviews'] },
    ],
  },
  {
    careerTitle: 'Software Engineer',
    overview: 'Solves complex computational and systems problems by writing reliable, maintainable, and scalable software.',
    requiredSkills: ['Data Structures', 'Algorithms', 'Object-Oriented Design', 'Databases', 'Git', 'Testing'],
    preferredLanguages: ['Java', 'C++', 'Python', 'TypeScript', 'Go'],
    streams: ['Computer Science', 'Information Technology', 'Electronics'],
    interests: ['Software Development', 'Systems Architecture', 'Problem Solving'],
    workEnvironments: ['Product Tech Team', 'Enterprise Engineering', 'Hybrid Collaborative'],
    problemStyles: ['Analytical & Mathematical', 'System Building & Prototyping'],
    affinities: ['logicalSolving', 'buildingSoftware'],
    qualifications: ['B.Tech / B.E. / B.S. in Computer Science or related field', 'Strong grasp of DSA, OS, DBMS, and networking'],
    technologies: ['Git', 'Docker', 'PostgreSQL', 'Linux', 'REST/gRPC', 'JUnit / Vitest'],
    certifications: ['Oracle Certified Java Programmer', 'AWS Certified Developer'],
    learningResources: [
      { title: 'Algorithms & Data Structures', provider: 'NeetCode / MIT OCW', type: 'Course' },
      { title: 'Designing Data-Intensive Applications', provider: 'O’Reilly', type: 'Book' },
    ],
    entryRoles: ['Software Development Engineer (SDE-1)', 'Graduate Engineer Trainee', 'SWE Intern'],
    industries: ['Technology', 'Banking & FinTech', 'Cloud Infrastructure', 'Enterprise Software'],
    growthOutlook: 'Core foundational engineering track with broad campus placement opportunities.',
    phases: [
      { title: 'Language Mastery', baseWeeks: 3, topics: ['Master one primary language (Java/C++/Python)', 'Clean code & debugging', 'Memory & complexity fundamentals'] },
      { title: 'Data Structures', baseWeeks: 4, topics: ['Arrays, linked lists, stacks & queues', 'Trees, heaps & hash maps', 'Graphs & tries'] },
      { title: 'Algorithms & Problem Solving', baseWeeks: 4, topics: ['Recursion & backtracking', 'Dynamic programming & greedy', 'Timed coding practice'] },
      { title: 'CS Core Subjects', baseWeeks: 3, topics: ['OS concurrency & processes', 'DBMS normalization & transactions', 'Computer networks & HTTP'] },
      { title: 'System Design Basics', baseWeeks: 3, topics: ['OOP design patterns', 'Caching, queues & load balancing', 'API contract design'] },
      { title: 'Engineering Projects', baseWeeks: 3, topics: ['Build 2 tested backend/full-stack services', 'Write unit & integration tests', 'Publish clean GitHub repos'] },
      { title: 'Campus Placements', baseWeeks: 2, topics: ['Resume tailoring & STAR behavioral prep', 'Mock OA & technical rounds', 'Placement drive applications'] },
    ],
  },
  {
    careerTitle: 'Data Scientist',
    overview: 'Extracts actionable insights from noisy datasets using statistical modeling, experimentation, and machine learning.',
    requiredSkills: ['Statistics', 'Python', 'SQL', 'Data Visualization', 'Machine Learning', 'Experimentation'],
    preferredLanguages: ['Python', 'R', 'SQL'],
    streams: ['AI & Data Science', 'Computer Science', 'Mathematics', 'Statistics'],
    interests: ['Data Science', 'Artificial Intelligence', 'Research', 'Business Strategy'],
    workEnvironments: ['Research & Engineering Lab', 'Corporate Analytics Team', 'Hybrid Collaborative'],
    problemStyles: ['Analytical & Mathematical', 'Experimental & Iterative'],
    affinities: ['analyzingData', 'artificialIntelligence', 'academicResearch'],
    qualifications: ['Degree in Data Science, CS, Statistics, or Mathematics', 'Proficiency in SQL, statistical inference, and storytelling with data'],
    technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'SQL', 'Tableau / Recharts'],
    certifications: ['IBM Data Science Professional Certificate', 'Google Advanced Data Analytics'],
    learningResources: [
      { title: 'Practical Statistics for Data Scientists', provider: 'O’Reilly', type: 'Book' },
      { title: 'Kaggle Learn Micro-Courses', provider: 'Kaggle', type: 'Interactive' },
    ],
    entryRoles: ['Junior Data Scientist', 'Decision Scientist', 'Data Science Intern'],
    industries: ['E-Commerce', 'FinTech', 'Healthcare', 'Consulting'],
    growthOutlook: 'Steady demand for graduates who pair statistical rigor with clear business communication.',
    phases: [
      { title: 'Python & SQL Core', baseWeeks: 3, topics: ['SQL joins, CTEs & window functions', 'Python data structures', 'Jupyter & reproducible notebooks'] },
      { title: 'Probability & Statistics', baseWeeks: 3, topics: ['Distributions & sampling', 'A/B testing & p-values', 'Confidence intervals & regression'] },
      { title: 'Data Wrangling & EDA', baseWeeks: 3, topics: ['Pandas transformations & missing data', 'Feature scaling & encoding', 'Visual storytelling'] },
      { title: 'Predictive Modeling', baseWeeks: 4, topics: ['Classification & regression models', 'Cross-validation & tuning', 'Time-series forecasting'] },
      { title: 'Domain Case Studies', baseWeeks: 3, topics: ['Churn prediction project', 'Recommendation or pricing analysis', 'Executive summary decks'] },
      { title: 'Portfolio & Competitions', baseWeeks: 3, topics: ['Publish annotated notebooks', 'Collaborate on open datasets', 'Quantify model impact'] },
      { title: 'Interview Prep', baseWeeks: 2, topics: ['SQL & stats case interviews', 'ML theory defense', 'Apply to analytics/DS roles'] },
    ],
  },
  {
    careerTitle: 'Data Analyst',
    overview: 'Transforms operational and product metrics into clear dashboards, KPIs, and strategic recommendations.',
    requiredSkills: ['SQL', 'Data Visualization', 'Excel / Spreadsheets', 'Statistics', 'Python'],
    preferredLanguages: ['SQL', 'Python', 'R'],
    streams: ['AI & Data Science', 'Computer Science', 'Business & Management', 'Mathematics'],
    interests: ['Data Science', 'Business Strategy', 'Operations'],
    workEnvironments: ['Corporate Analytics Team', 'Hybrid Collaborative', 'Product Tech Team'],
    problemStyles: ['Analytical & Mathematical', 'Structured & Process-Driven'],
    affinities: ['analyzingData', 'peopleLeadership'],
    qualifications: ['Bachelor’s degree in any quantitative or business field', 'Strong SQL querying and BI dashboarding'],
    technologies: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel', 'Pandas'],
    certifications: ['Google Data Analytics Professional Certificate', 'Microsoft Power BI Data Analyst'],
    learningResources: [
      { title: 'Mode SQL Tutorial', provider: 'Mode Analytics', type: 'Interactive' },
      { title: 'Storytelling with Data', provider: 'Cole Nussbaumer Knaflic', type: 'Book' },
    ],
    entryRoles: ['Data Analyst', 'Product Analyst', 'Operations Analyst'],
    industries: ['Consulting', 'Retail & E-Commerce', 'SaaS', 'Banking'],
    growthOutlook: 'Accessible high-volume entry path across nearly every modern industry.',
    phases: [
      { title: 'Spreadsheet Mastery', baseWeeks: 2, topics: ['Pivot tables & lookup formulas', 'Data cleaning hygiene', 'KPI metric trees'] },
      { title: 'SQL Querying', baseWeeks: 3, topics: ['Aggregations & joins', 'Window functions & cohorts', 'Query optimization'] },
      { title: 'BI & Visualization', baseWeeks: 3, topics: ['Dashboard layout principles', 'Power BI / Tableau modeling', 'Automated reporting'] },
      { title: 'Python for Analysis', baseWeeks: 3, topics: ['Pandas automation', 'Exploratory charts', 'Basic statistical tests'] },
      { title: 'Business Case Projects', baseWeeks: 3, topics: ['E-commerce funnel analysis', 'Retention & cohort report', 'Stakeholder presentation'] },
      { title: 'Portfolio Publishing', baseWeeks: 2, topics: ['Host interactive dashboards', 'Write concise insight briefs', 'Peer review'] },
      { title: 'Career Launch', baseWeeks: 2, topics: ['SQL live coding drills', 'Guesstimates & product metrics', 'Internship applications'] },
    ],
  },
  {
    careerTitle: 'Cybersecurity Analyst',
    overview: 'Protects institutional networks, cloud workloads, and applications through threat detection, auditing, and incident response.',
    requiredSkills: ['Network Security', 'Linux', 'Vulnerability Assessment', 'Security Monitoring', 'OWASP Top 10'],
    preferredLanguages: ['Python', 'Bash', 'SQL'],
    streams: ['Computer Science', 'Cybersecurity', 'Information Technology', 'Electronics'],
    interests: ['Cybersecurity', 'Networking', 'Systems Architecture'],
    workEnvironments: ['Security Operations Center', 'Enterprise Engineering', 'Hybrid Collaborative'],
    problemStyles: ['Analytical & Mathematical', 'Investigative & Defensive'],
    affinities: ['logicalSolving', 'buildingSoftware'],
    qualifications: ['Degree in CS, Cybersecurity, or IT', 'Hands-on familiarity with networking protocols, Linux, and web security'],
    technologies: ['Linux', 'Wireshark', 'Nmap', 'Burp Suite', 'SIEM', 'Python'],
    certifications: ['CompTIA Security+', 'Google Cybersecurity Certificate', 'ISC2 Certified in Cybersecurity'],
    learningResources: [
      { title: 'TryHackMe & Hack The Box Academy', provider: 'TryHackMe', type: 'Hands-on Labs' },
      { title: 'PortSwigger Web Security Academy', provider: 'PortSwigger', type: 'Interactive Labs' },
    ],
    entryRoles: ['SOC Analyst Tier 1', 'Junior Security Analyst', 'AppSec Intern'],
    industries: ['Banking & FinTech', 'Cybersecurity Firms', 'Cloud Providers', 'Government & Defense'],
    growthOutlook: 'Persistent talent shortage with strong demand for blue-team and application security skills.',
    phases: [
      { title: 'Networking & OS Core', baseWeeks: 3, topics: ['TCP/IP, DNS, TLS & HTTP', 'Linux CLI & permissions', 'Windows & Active Directory basics'] },
      { title: 'Security Foundations', baseWeeks: 3, topics: ['CIA triad & cryptography basics', 'IAM & zero-trust concepts', 'Threat modeling'] },
      { title: 'Web & App Security', baseWeeks: 3, topics: ['OWASP Top 10 vulnerabilities', 'Authentication & session security', 'Code review basics'] },
      { title: 'Defensive Operations', baseWeeks: 4, topics: ['Log analysis & SIEM rules', 'Packet inspection with Wireshark', 'Incident response playbooks'] },
      { title: 'Security Scripting', baseWeeks: 2, topics: ['Python automation for log parsing', 'Bash scripting', 'API security checks'] },
      { title: 'Lab Portfolio', baseWeeks: 3, topics: ['Complete SOC & AppSec labs', 'Document CTF writeups', 'Audit a sample web app'] },
      { title: 'Certification & Roles', baseWeeks: 2, topics: ['Security+ exam prep', 'Scenario-based interviews', 'Apply to SOC/AppSec internships'] },
    ],
  },
  {
    careerTitle: 'Cloud Engineer',
    overview: 'Designs and operates scalable cloud infrastructure, serverless workloads, networking, and IAM governance.',
    requiredSkills: ['Cloud Platforms', 'Linux', 'Networking', 'Infrastructure as Code', 'Containers'],
    preferredLanguages: ['Python', 'Bash', 'TypeScript', 'Go'],
    streams: ['Computer Science', 'Information Technology', 'Electronics'],
    interests: ['Cloud Computing', 'Systems Architecture', 'Automation'],
    workEnvironments: ['Enterprise Engineering', 'Platform Engineering Team', 'Hybrid Collaborative'],
    problemStyles: ['System Building & Prototyping', 'Structured & Process-Driven'],
    affinities: ['buildingSoftware', 'logicalSolving'],
    qualifications: ['B.Tech / B.E. in CS/IT or equivalent cloud labs', 'Understanding of VPCs, IAM, containers, and observability'],
    technologies: ['Google Cloud / AWS', 'Docker', 'Terraform', 'Kubernetes', 'Linux', 'GitHub Actions'],
    certifications: ['Google Cloud Associate Cloud Engineer', 'AWS Certified Solutions Architect – Associate'],
    learningResources: [
      { title: 'Google Cloud Skills Boost', provider: 'Google Cloud', type: 'Hands-on Labs' },
      { title: 'Terraform Up & Running', provider: 'O’Reilly', type: 'Book' },
    ],
    entryRoles: ['Junior Cloud Engineer', 'Cloud Support Associate', 'Platform Intern'],
    industries: ['Cloud & SaaS', 'Enterprise IT', 'FinTech', 'E-Commerce'],
    growthOutlook: 'High enterprise adoption keeps cloud architecture and FinOps roles in steady demand.',
    phases: [
      { title: 'Linux & Networking', baseWeeks: 3, topics: ['Linux admin & shell scripting', 'Subnets, DNS, load balancers & firewalls', 'SSH & TLS certificates'] },
      { title: 'Core Cloud Services', baseWeeks: 3, topics: ['Compute, managed databases & object storage', 'IAM least privilege', 'Billing & quota guardrails'] },
      { title: 'Containers', baseWeeks: 3, topics: ['Dockerfiles & multi-stage builds', 'Container registries', 'Cloud Run / ECS deployment'] },
      { title: 'Infrastructure as Code', baseWeeks: 3, topics: ['Terraform state & modules', 'Automated provisioning', 'Environment parity'] },
      { title: 'Orchestration & Reliability', baseWeeks: 3, topics: ['Kubernetes pods, services & ingress', 'Logging & metrics dashboards', 'Backup & failover drills'] },
      { title: 'Cloud Capstone', baseWeeks: 3, topics: ['Deploy a multi-tier app via Terraform', 'Document architecture diagrams', 'Cost & latency review'] },
      { title: 'Certification & Prep', baseWeeks: 2, topics: ['Associate Cloud cert practice', 'Troubleshooting interviews', 'Cloud internship applications'] },
    ],
  },
  {
    careerTitle: 'DevOps Engineer',
    overview: 'Accelerates software delivery through CI/CD automation, observability, infrastructure reliability, and release engineering.',
    requiredSkills: ['CI/CD', 'Docker', 'Linux', 'Git', 'Cloud Platforms', 'Monitoring'],
    preferredLanguages: ['Bash', 'Python', 'Go', 'YAML'],
    streams: ['Computer Science', 'Information Technology'],
    interests: ['Automation', 'Cloud Computing', 'Systems Architecture'],
    workEnvironments: ['Platform Engineering Team', 'Product Tech Team', 'Hybrid Collaborative'],
    problemStyles: ['System Building & Prototyping', 'Structured & Process-Driven'],
    affinities: ['buildingSoftware', 'logicalSolving'],
    qualifications: ['CS/IT background with strong Git, Linux, and automation projects', 'Understanding of release pipelines and SRE metrics'],
    technologies: ['GitHub Actions', 'Docker', 'Kubernetes', 'Terraform', 'Prometheus', 'Grafana'],
    certifications: ['Certified Kubernetes Administrator (CKA)', 'AWS Certified DevOps Engineer'],
    learningResources: [
      { title: 'DevOps Roadmap & Labs', provider: 'KodeKloud', type: 'Interactive Labs' },
      { title: 'The Phoenix Project', provider: 'IT Revolution', type: 'Book' },
    ],
    entryRoles: ['Junior DevOps Engineer', 'Build & Release Intern', 'Site Reliability Associate'],
    industries: ['SaaS', 'FinTech', 'Cloud Infrastructure', 'Gaming'],
    growthOutlook: 'Critical multiplier role in modern engineering organizations.',
    phases: [
      { title: 'Git & Linux Mastery', baseWeeks: 3, topics: ['Advanced Git workflows', 'Linux processes & systemd', 'Bash scripting'] },
      { title: 'CI/CD Pipelines', baseWeeks: 3, topics: ['Automated test & lint gates', 'GitHub Actions workflows', 'Artifact versioning'] },
      { title: 'Containerization', baseWeeks: 3, topics: ['Docker networking & volumes', 'Security scanning in CI', 'Compose local stacks'] },
      { title: 'IaC & Configuration', baseWeeks: 3, topics: ['Terraform modules', 'Secrets management', 'Blue/green & canary deploys'] },
      { title: 'Observability & SRE', baseWeeks: 3, topics: ['Metrics, logs & tracing', 'Alerting thresholds & SLAs', 'Postmortem culture'] },
      { title: 'Pipeline Capstone', baseWeeks: 3, topics: ['Zero-downtime deploy pipeline', 'Automated rollback demo', 'Architecture docs'] },
      { title: 'Interview Prep', baseWeeks: 2, topics: ['Linux debugging scenarios', 'CI/CD design questions', 'Apply to DevOps/SRE internships'] },
    ],
  },
  {
    careerTitle: 'UI/UX Designer',
    overview: 'Crafts intuitive, accessible, and visually cohesive digital interfaces backed by user research and design systems.',
    requiredSkills: ['Figma', 'User Research', 'Wireframing', 'Design Systems', 'Accessibility', 'Prototyping'],
    preferredLanguages: ['HTML/CSS', 'TypeScript'],
    streams: ['Computer Science', 'Design', 'Human-Computer Interaction', 'Information Technology'],
    interests: ['UI/UX Design', 'Product Building', 'Visual Storytelling'],
    workEnvironments: ['Design Studio', 'Product Tech Team', 'Hybrid Collaborative'],
    problemStyles: ['Visual & Creative', 'Human-Centered & Empathetic'],
    affinities: ['creativeDesign', 'peopleLeadership'],
    qualifications: ['Portfolio of 3+ end-to-end UX case studies', 'Fluency in Figma auto-layout, components, and WCAG contrast'],
    technologies: ['Figma', 'FigJam', 'Tailwind CSS', 'Framer', 'Maze / UsabilityHub'],
    certifications: ['Google UX Design Professional Certificate', 'IDF Accessibility Specialist'],
    learningResources: [
      { title: 'Refactoring UI', provider: 'Tailwind Labs', type: 'Guide' },
      { title: 'Laws of UX & Nielsen Norman Group', provider: 'NN/g', type: 'Articles' },
    ],
    entryRoles: ['Junior Product Designer', 'UI/UX Design Intern', 'Design Systems Associate'],
    industries: ['SaaS', 'Consumer Apps', 'EdTech', 'FinTech'],
    growthOutlook: 'Strong demand for designers who understand component systems and frontend constraints.',
    phases: [
      { title: 'Visual Foundations', baseWeeks: 3, topics: ['Typography, spacing & grids', 'Color contrast & WCAG AA', 'Visual hierarchy drills'] },
      { title: 'Figma & Systems', baseWeeks: 3, topics: ['Auto-layout & constraints', 'Reusable design tokens', 'Interactive prototypes'] },
      { title: 'UX Research', baseWeeks: 3, topics: ['User interviews & synthesis', 'Journey mapping & flows', 'Information architecture'] },
      { title: 'Usability Testing', baseWeeks: 3, topics: ['Moderated test scripts', 'Heuristic evaluation', 'Iterating from feedback'] },
      { title: 'Frontend Handoff', baseWeeks: 2, topics: ['CSS/Tailwind layout literacy', 'Responsive breakpoints', 'Component specs'] },
      { title: 'Case Study Portfolio', baseWeeks: 4, topics: ['Publish 3 detailed case studies', 'Show before/after iterations', 'Personal portfolio site'] },
      { title: 'Design Critiques & Roles', baseWeeks: 2, topics: ['Portfolio walkthrough practice', 'App critique exercises', 'Apply to product design roles'] },
    ],
  },
  {
    careerTitle: 'Product Manager',
    overview: 'Defines product strategy, aligns engineering and design teams, and ships features grounded in user needs and metrics.',
    requiredSkills: ['Product Strategy', 'User Research', 'Data Analysis', 'Roadmapping', 'Communication'],
    preferredLanguages: ['SQL', 'Python'],
    streams: ['Computer Science', 'Business & Management', 'Engineering', 'Information Technology'],
    interests: ['Product Building', 'Business Strategy', 'Entrepreneurship', 'UI/UX Design'],
    workEnvironments: ['Product Tech Team', 'Fast-Paced Startup', 'Hybrid Collaborative'],
    problemStyles: ['Human-Centered & Empathetic', 'Structured & Process-Driven'],
    affinities: ['peopleLeadership', 'analyzingData', 'creativeDesign'],
    qualifications: ['Technical or business degree with demonstrated product leadership', 'Ability to write PRDs, query metrics, and prioritize tradeoffs'],
    technologies: ['SQL', 'Figma', 'Linear / Jira', 'Amplitude / Mixpanel', 'Notion'],
    certifications: ['Pragmatic Institute Foundations', 'Product School PMC'],
    learningResources: [
      { title: 'Inspired: How to Create Tech Products Customers Love', provider: 'Marty Cagan', type: 'Book' },
      { title: 'Lenny’s Podcast & Newsletter', provider: 'Lenny Rachitsky', type: 'Case Studies' },
    ],
    entryRoles: ['Associate Product Manager (APM)', 'Product Analyst', 'PM Intern'],
    industries: ['Consumer Tech', 'B2B SaaS', 'FinTech', 'EdTech'],
    growthOutlook: 'Competitive but rewarding path for technically fluent communicators.',
    phases: [
      { title: 'Product Thinking', baseWeeks: 3, topics: ['Problem discovery vs solutioning', 'Jobs-to-be-done framework', 'Product teardowns'] },
      { title: 'Metrics & SQL', baseWeeks: 3, topics: ['North Star metrics & funnels', 'SQL cohort queries', 'A/B testing fundamentals'] },
      { title: 'UX & Technical Literacy', baseWeeks: 3, topics: ['Wireframing flows in Figma', 'API & database trade-offs', 'Writing crisp PRDs'] },
      { title: 'Prioritization & Execution', baseWeeks: 3, topics: ['RICE / impact-effort scoring', 'Cross-functional sprint rituals', 'Launch checklists'] },
      { title: 'Go-To-Market', baseWeeks: 2, topics: ['Positioning & pricing basics', 'Customer feedback loops', 'Post-launch telemetry'] },
      { title: 'Product Portfolio', baseWeeks: 4, topics: ['Lead a campus hackathon product', 'Publish 2 product spec case studies', 'Measure adoption'] },
      { title: 'APM Interview Prep', baseWeeks: 2, topics: ['Product sense & estimation cases', 'Execution & metric drops', 'Apply to APM programs'] },
    ],
  },
  {
    careerTitle: 'Business Analyst',
    overview: 'Bridges business stakeholders and technical teams by translating operational processes into requirements and data insights.',
    requiredSkills: ['Requirements Gathering', 'SQL', 'Process Modeling', 'Excel', 'Stakeholder Communication'],
    preferredLanguages: ['SQL', 'Python'],
    streams: ['Business & Management', 'Information Technology', 'Computer Science', 'Mathematics'],
    interests: ['Business Strategy', 'Data Science', 'Operations'],
    workEnvironments: ['Corporate Analytics Team', 'Enterprise Engineering', 'Hybrid Collaborative'],
    problemStyles: ['Structured & Process-Driven', 'Human-Centered & Empathetic'],
    affinities: ['analyzingData', 'peopleLeadership'],
    qualifications: ['Degree in Business, IT, CS, or Economics', 'Strong documentation, SQL, and stakeholder alignment skills'],
    technologies: ['SQL', 'Excel', 'Power BI', 'Jira', 'BPMN / Miro'],
    certifications: ['IIBA Entry Certificate in Business Analysis (ECBA)', 'PMI Professional in Business Analysis'],
    learningResources: [
      { title: 'BABOK Guide Essentials', provider: 'IIBA', type: 'Guide' },
      { title: 'SQL & BI Case Studies', provider: 'Coursera', type: 'Course' },
    ],
    entryRoles: ['Junior Business Analyst', 'Systems Analyst', 'Strategy Operations Intern'],
    industries: ['Management Consulting', 'Banking', 'Enterprise Software', 'Healthcare'],
    growthOutlook: 'Reliable campus hiring channel across consulting and enterprise delivery teams.',
    phases: [
      { title: 'Business Foundations', baseWeeks: 2, topics: ['Process mapping & BPMN', 'Stakeholder interviews', 'Requirement elicitation'] },
      { title: 'Documentation & Agile', baseWeeks: 3, topics: ['User stories & acceptance criteria', 'BRD / FRD authoring', 'Backlog grooming'] },
      { title: 'Data & SQL Fluency', baseWeeks: 3, topics: ['Relational querying', 'Excel pivot modeling', 'Variance & ROI analysis'] },
      { title: 'BI Reporting', baseWeeks: 3, topics: ['Executive KPI dashboards', 'Data validation', 'Trend synthesis'] },
      { title: 'Domain Simulations', baseWeeks: 3, topics: ['FinTech workflow optimization', 'Campus ops improvement spec', 'Cost-benefit deck'] },
      { title: 'Case Portfolio', baseWeeks: 2, topics: ['Publish 2 BA case briefs', 'Practice clear slide writing', 'Peer review'] },
      { title: 'Placement Readiness', baseWeeks: 2, topics: ['Case interviews & guesstimates', 'Behavioral STAR stories', 'Apply to BA roles'] },
    ],
  },
  {
    careerTitle: 'Research Scientist',
    overview: 'Advances foundational methods in AI, computing, or scientific domains through rigorous experimentation and publication.',
    requiredSkills: ['Research Methodology', 'Mathematics', 'Python', 'Deep Learning', 'Technical Writing'],
    preferredLanguages: ['Python', 'C++', 'Julia'],
    streams: ['AI & Data Science', 'Computer Science', 'Mathematics', 'Physics / Electronics'],
    interests: ['Research', 'Artificial Intelligence', 'Mathematics'],
    workEnvironments: ['Research & Engineering Lab', 'University / R&D Center'],
    problemStyles: ['Experimental & Iterative', 'Analytical & Mathematical'],
    affinities: ['academicResearch', 'artificialIntelligence', 'logicalSolving'],
    qualifications: ['Strong academic record & research publications/preprints', 'Deep mastery of mathematical proofs and experimental baselines'],
    technologies: ['PyTorch', 'JAX', 'LaTeX', 'Weights & Biases', 'Git'],
    certifications: ['Graduate Research Fellowships / Honors Thesis'],
    learningResources: [
      { title: 'Reading & Implementing ArXiv Papers', provider: 'Papers With Code', type: 'Repository' },
      { title: 'CS224N / CS231N Lecture Series', provider: 'Stanford Online', type: 'Course' },
    ],
    entryRoles: ['Undergraduate Research Assistant', 'Research Engineer', 'R&D Intern'],
    industries: ['AI Research Labs', 'Universities', 'Biotech', 'Semiconductors'],
    growthOutlook: 'Ideal for students targeting MS/PhD programs or corporate R&D labs.',
    phases: [
      { title: 'Mathematical Depth', baseWeeks: 4, topics: ['Optimization & convex analysis', 'Probability & information theory', 'Linear algebra proofs'] },
      { title: 'Literature & Reading', baseWeeks: 3, topics: ['Paper reading workflow', 'Literature survey synthesis', 'Identifying open gaps'] },
      { title: 'Experimental Rigor', baseWeeks: 4, topics: ['Reproducing seminal papers', 'Ablation study design', 'Statistical significance checks'] },
      { title: 'Specialized Domain', baseWeeks: 4, topics: ['Choose focus (NLP, Vision, Systems, Theory)', 'Build clean PyTorch/JAX baselines', 'Scale experiments'] },
      { title: 'Scientific Writing', baseWeeks: 3, topics: ['LaTeX typesetting', 'Clear figures & tables', 'Draft workshop paper'] },
      { title: 'Faculty Collaboration', baseWeeks: 3, topics: ['Work with campus lab advisor', 'Submit to student symposium/workshop', 'Open-source code'] },
      { title: 'Next Step Prep', baseWeeks: 2, topics: ['SOP & research CV', 'Graduate/R&D lab outreach', 'Technical seminar talk'] },
    ],
  },
  {
    careerTitle: 'Blockchain Developer',
    overview: 'Builds decentralized applications, smart contracts, and cryptographic verification protocols with strict security guarantees.',
    requiredSkills: ['Smart Contracts', 'Cryptography', 'Distributed Systems', 'TypeScript', 'Security Auditing'],
    preferredLanguages: ['Solidity', 'Rust', 'TypeScript'],
    streams: ['Computer Science', 'Information Technology', 'Mathematics'],
    interests: ['Web3 & Cryptography', 'Software Development', 'Cybersecurity'],
    workEnvironments: ['Fast-Paced Startup', 'Remote Protocol Team', 'Product Tech Team'],
    problemStyles: ['System Building & Prototyping', 'Analytical & Mathematical'],
    affinities: ['buildingSoftware', 'logicalSolving'],
    qualifications: ['CS/IT background with strong security mindset', 'Experience writing tested smart contracts and Web3 frontends'],
    technologies: ['Solidity', 'Foundry / Hardhat', 'TypeScript', 'Ethers / Viem', 'Rust'],
    certifications: ['Cyfrin Updraft Smart Contract Security'],
    learningResources: [
      { title: 'Cyfrin Updraft', provider: 'Cyfrin', type: 'Course' },
      { title: 'Ethereum Developer Docs', provider: 'Ethereum.org', type: 'Documentation' },
    ],
    entryRoles: ['Junior Smart Contract Developer', 'Web3 Full Stack Intern', 'Protocol Analyst'],
    industries: ['Web3 Infrastructure', 'FinTech', 'Digital Identity', 'Supply Chain'],
    growthOutlook: 'Niche, specialized engineering domain emphasizing cryptographic security and distributed consensus.',
    phases: [
      { title: 'Cryptography & Distributed Basics', baseWeeks: 3, topics: ['Hash functions, signatures & Merkle trees', 'Consensus mechanisms', 'EVM architecture'] },
      { title: 'Smart Contract Languages', baseWeeks: 4, topics: ['Solidity syntax & storage layout', 'Gas optimization', 'Token & governance standards'] },
      { title: 'Testing & Security', baseWeeks: 4, topics: ['Foundry unit & fuzz testing', 'Reentrancy & access control flaws', 'Invariant testing'] },
      { title: 'DApp Integration', baseWeeks: 3, topics: ['TypeScript + Viem clients', 'Wallet signing UX', 'Event indexing'] },
      { title: 'Protocol Project', baseWeeks: 4, topics: ['Build & audit a testnet protocol', 'Write threat model doc', 'Deploy verifiable contracts'] },
      { title: 'Audit Challenges', baseWeeks: 2, topics: ['Participate in security CTFs', 'Read public audit reports', 'Refine testing rigor'] },
      { title: 'Career Outreach', baseWeeks: 2, topics: ['Open-source PRs', 'Hackathon submissions', 'Apply to protocol teams'] },
    ],
  },
  {
    careerTitle: 'Technical Founder / Entrepreneur',
    overview: 'Identifies high-value market problems, builds minimum viable products rapidly, and leads early customer and team growth.',
    requiredSkills: ['Product Building', 'Full Stack Development', 'User Discovery', 'Leadership', 'Storytelling'],
    preferredLanguages: ['TypeScript', 'Python', 'SQL'],
    streams: ['Computer Science', 'Business & Management', 'Engineering', 'Design'],
    interests: ['Entrepreneurship', 'Product Building', 'Business Strategy', 'Artificial Intelligence'],
    workEnvironments: ['Fast-Paced Startup', 'Campus Incubator'],
    problemStyles: ['System Building & Prototyping', 'Human-Centered & Empathetic'],
    affinities: ['peopleLeadership', 'buildingSoftware', 'creativeDesign'],
    qualifications: ['Ability to ship MVPs independently and validate directly with real users', 'Resilience, financial literacy, and clear pitching'],
    technologies: ['React', 'TypeScript', 'Firebase / Postgres', 'Gemini API', 'Stripe', 'Figma'],
    certifications: ['Campus E-Cell / Startup Incubator Cohort'],
    learningResources: [
      { title: 'Y Combinator Startup School', provider: 'Y Combinator', type: 'Course' },
      { title: 'The Mom Test', provider: 'Rob Fitzpatrick', type: 'Book' },
    ],
    entryRoles: ['Founder / Co-Founder', 'Founding Engineer', 'Venture Fellow'],
    industries: ['SaaS', 'EdTech', 'AI Applications', 'Consumer Tech'],
    growthOutlook: 'High-autonomy path suited to builders who combine technical execution with customer obsession.',
    phases: [
      { title: 'Problem Discovery', baseWeeks: 2, topics: ['Conduct 20 unbiased user interviews', 'Identify painful workflows', 'Validate willingness to adopt'] },
      { title: 'Rapid MVP Engineering', baseWeeks: 4, topics: ['Scope smallest useful v1', 'Ship functional web app', 'Instrument real usage analytics'] },
      { title: 'First 10 Users', baseWeeks: 3, topics: ['Onboard early campus/beta users', 'Collect qualitative friction logs', 'Iterate weekly'] },
      { title: 'Distribution & Narrative', baseWeeks: 3, topics: ['Clear landing page positioning', 'Demo video & pitch deck', 'Content & community launch'] },
      { title: 'Unit Economics & Legal', baseWeeks: 2, topics: ['Pricing experiments', 'Basic cap table & compliance', 'Pitching campus incubators'] },
      { title: 'Growth Iteration', baseWeeks: 4, topics: ['Improve retention loops', 'Automate onboarding', 'Recruit complementary co-builder'] },
      { title: 'Demo Day Readiness', baseWeeks: 2, topics: ['Traction metrics narrative', 'Investor/grant Q&A drills', 'Apply to accelerators'] },
    ],
  },
];

function normalize(str: string): string {
  return str.trim().toLowerCase();
}

export function evaluateCareerMatches(input: CareerAssessmentInput): CareerMatchOutput[] {
  const userSkills = new Set(
    [...input.technicalSkills, ...input.programmingLanguages, ...input.softSkills].map(normalize),
  );
  const userLangs = new Set(input.programmingLanguages.map(normalize));
  const userInterests = new Set(input.interests.map(normalize));
  const userIndustries = new Set(input.preferredIndustries.map(normalize));
  const streamNorm = normalize(input.academicStream);
  const degreeNorm = normalize(input.degree);
  const envNorm = normalize(input.workEnvironment);
  const styleNorm = normalize(input.problemSolvingStyle);

  // Study pace multiplier adjusts roadmap weeks cleanly
  const paceFactor = input.weeklyStudyHours >= 20 ? 0.8 : input.weeklyStudyHours <= 8 ? 1.35 : 1.0;

  const scored = CAREER_CATALOG.map((career) => {
    const matchingSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const reqSkill of career.requiredSkills) {
      const reqLower = normalize(reqSkill);
      const matched = Array.from(userSkills).some(
        (s) => s === reqLower || s.includes(reqLower) || reqLower.includes(s),
      );
      if (matched) {
        matchingSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    }

    // 1. Skill & Language Score (max 38 pts)
    const skillRatio = matchingSkills.length / Math.max(1, career.requiredSkills.length);
    const langMatches = career.preferredLanguages.filter((l) => userLangs.has(normalize(l))).length;
    const langRatio = langMatches / Math.max(1, Math.min(2, career.preferredLanguages.length));
    const skillScore = skillRatio * 28 + langRatio * 10;

    // 2. Questionnaire Affinity Score (max 34 pts)
    const affinitySum = career.affinities.reduce(
      (acc, key) => acc + (input.questionnaireScores[key] ?? 3),
      0,
    );
    const affinityNorm = affinitySum / (career.affinities.length * 5);
    const affinityScore = affinityNorm * 34;

    // 3. Interests & Industries Alignment (max 16 pts)
    const interestMatches = career.interests.filter((i) =>
      Array.from(userInterests).some((ui) => ui.includes(normalize(i)) || normalize(i).includes(ui)),
    ).length;
    const industryMatches = career.industries.filter((ind) =>
      Array.from(userIndustries).some((ui) => ui.includes(normalize(ind)) || normalize(ind).includes(ui)),
    ).length;
    const interestScore =
      Math.min(1, interestMatches / 2) * 11 + Math.min(1, industryMatches / 1) * 5;

    // 4. Academic Stream, Environment & Problem Style (max 12 pts)
    const streamMatch = career.streams.some(
      (st) => streamNorm.includes(normalize(st)) || degreeNorm.includes(normalize(st)),
    )
      ? 6
      : 2;
    const envMatch = career.workEnvironments.some((e) => normalize(e) === envNorm) ? 3 : 1;
    const styleMatch = career.problemStyles.some((p) => normalize(p) === styleNorm) ? 3 : 1;

    const rawTotal = Math.round(
      Math.min(96, Math.max(32, skillScore + affinityScore + interestScore + streamMatch + envMatch + styleMatch)),
    );

    const roadmapPhases: RoadmapPhase[] = career.phases.map((phase, pIdx) => ({
      phase: `Phase ${pIdx + 1}`,
      title: phase.title,
      estimatedWeeks: Math.max(1, Math.round(phase.baseWeeks * paceFactor)),
      items: phase.topics.map((topic, tIdx) => ({
        id: `p${pIdx + 1}_i${tIdx + 1}`,
        label: topic,
        completed: false,
      })),
    }));

    const defaultRationale = `Estimated ${rawTotal}% compatibility driven by ${
      matchingSkills.length
        ? `existing strengths in ${matchingSkills.slice(0, 3).join(', ')}`
        : 'your stated learning interests and academic track'
    }. ${
      missingSkills.length
        ? `Focusing next on ${missingSkills.slice(0, 2).join(' and ')} will close key readiness gaps.`
        : 'You already cover the core baseline skills and can prioritize applied portfolio projects.'
    }`;

    return {
      careerTitle: career.careerTitle,
      overview: career.overview,
      estimatedCompatibility: rawTotal,
      matchingSkills,
      missingSkills,
      qualifications: career.qualifications,
      technologies: career.technologies,
      certifications: career.certifications,
      learningResources: career.learningResources,
      entryRoles: career.entryRoles,
      industries: career.industries,
      growthOutlook: career.growthOutlook,
      rationale: defaultRationale,
      roadmapPhases,
    };
  });

  scored.sort((a, b) => b.estimatedCompatibility - a.estimatedCompatibility);
  return scored.slice(0, 5);
}
