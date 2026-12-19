export type Skill = {
  id: string
  name: string
  project: string
  stack: string
  impact: string
  repoUrl: string
  liveUrl?: string
}

export const profile = {
  name: 'Utkarsh Awasthi',
  initials: 'UA',
  role: 'Full-Stack Software Developer',
  location: 'Bhopal, India',
  status: 'Available for Software Engineering Roles',
  bio: 'I build scalable web applications, thoughtful UI systems, and AI-powered tools that make complex work feel simple.',
  email: 'utkarsha070@gmail.com',
  github: 'https://github.com/Utkarsh-Awasthi08',
  linkedin: 'https://www.linkedin.com/in/utkarsh-awasthi-79a349291',
  portfolio: 'https://utkarshawasthi.vercel.app',
  leetcode: 'https://leetcode.com/u/utkarsha070/',
  experience: {
    role: 'Founding Engineer · Software Development Intern',
    company: 'Boomlex Technologies',
    period: 'Jun – Oct 2026',
    summary: 'As a founding engineer for RebbenClipp, I built its multi-tenant commerce platform, from a fast Next.js storefront and Typesense search to Node.js services for orders, inventory, pricing, and enterprise approvals.',
    liveUrl: 'https://rebbenclipp.com',
  },
  skills: [
    {
      id: 'react',
      name: 'React & Next.js',
      project: 'Real-Time Data Visualization Dashboard',
      stack: 'HTML5 Canvas · Web Workers',
      impact: 'Keeps dense, live data visualizations responsive by moving intensive work off the main thread.',
      repoUrl: 'https://github.com/Utkarsh-Awasthi08/Performance-Critical-Visualization-Dashboard',
    },
    {
      id: 'java',
      name: 'Java & Spring Boot',
      project: 'DevPilot',
      stack: 'RAG · Embeddings · PgVector',
      impact: 'Makes repository knowledge easier to find through retrieval-backed, context-aware answers.',
      repoUrl: 'https://github.com/Utkarsh-Awasthi08/DevPilot',
      liveUrl: 'https://dev-pilot-mu.vercel.app/',
    },
    {
      id: 'node',
      name: 'Node.js & Express.js',
      project: 'GraphRAG Mentor',
      stack: 'Node.js · Express.js · Neo4j · Redis',
      impact: 'Surfaces recurring coding mistakes through graph and vector search, with a cached AI gateway to keep responses fast.',
      repoUrl: 'https://github.com/Utkarsh-Awasthi08/GraphRAG_Mentor',
    },
  ] satisfies Skill[],
  moreProjects: [
    {
      name: 'SpendWise',
      description: 'Expense tracking with Spring Boot microservices.',
      repoUrl: 'https://github.com/Utkarsh-Awasthi08/Expense_Tracker_App',
    },
    {
      name: 'PeerLink',
      description: 'Direct, device-to-device file transfer.',
      repoUrl: 'https://github.com/Utkarsh-Awasthi08/PeerLink',
      liveUrl: 'https://p2p-peer-link.vercel.app',
    },
  ],
}
