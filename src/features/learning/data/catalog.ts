import sourceFlashcards from './engineeringFlashcards.json';
export type Level = 'Foundational' | 'Intermediate' | 'Advanced';
export interface EngineeringSubject { id: string; name: string; level: Level; branches: string[]; description: string; }
export const branches = ['Aerospace', 'Chemical', 'Civil', 'Computer Science', 'Electrical and Electronics', 'Mechanical', 'Nuclear'];
export const subjects: EngineeringSubject[] = [
  {id:'engineering-graphics',name:'Engineering Graphics / CAD',level:'Foundational',branches:['Aerospace','Civil','Mechanical'],description:'Technical drawing, projections, and computer-aided design.'},
  {id:'basic-mechanical',name:'Basic Mechanical Engineering',level:'Foundational',branches:['Mechanical','Aerospace'],description:'Core machines, materials, energy, and manufacturing concepts.'},
  {id:'programming',name:'Computer Programming',level:'Foundational',branches:['Computer Science','Electrical and Electronics'],description:'Programming fundamentals and computational problem solving.'},
  {id:'environmental-science',name:'Environmental Science',level:'Foundational',branches:['Civil','Chemical','Nuclear'],description:'Environmental systems, resources, and engineering impacts.'},
  {id:'industrial-management',name:'Industrial Management',level:'Foundational',branches:['Mechanical','Chemical','Civil'],description:'Operations, quality, and management principles for engineering.'},
  {id:'surveying',name:'Surveying',level:'Foundational',branches:['Civil'],description:'Measurement and mapping methods used in civil projects.'},
  {id:'strength-materials',name:'Strength of Materials',level:'Intermediate',branches:['Civil','Mechanical','Aerospace'],description:'Stress, strain, deformation, and failure of materials.'},
  {id:'engineering-mathematics',name:'Engineering Mathematics',level:'Intermediate',branches:branches,description:'Calculus, linear algebra, transforms, probability, and numerical methods.'},
  {id:'thermodynamics',name:'Thermodynamics',level:'Intermediate',branches:['Mechanical','Chemical','Aerospace','Nuclear'],description:'Energy, heat, work, and thermodynamic cycles.'},
  {id:'digital-electronics',name:'Digital Electronics',level:'Intermediate',branches:['Electrical and Electronics','Computer Science'],description:'Logic design, Boolean algebra, and digital circuits.'},
  {id:'fluid-mechanics',name:'Fluid Mechanics',level:'Intermediate',branches:['Civil','Mechanical','Chemical','Aerospace'],description:'Fluid statics, flow, and conservation laws.'},
  {id:'data-structures',name:'Data Structures and Algorithms',level:'Intermediate',branches:['Computer Science'],description:'Core data structures, algorithms, and complexity.'},
  {id:'emft',name:'Electromagnetic Field Theory',level:'Advanced',branches:['Electrical and Electronics'],description:'Electromagnetic fields, waves, and Maxwell equations.'},
  {id:'control-systems',name:'Control Systems',level:'Advanced',branches:['Electrical and Electronics','Mechanical','Aerospace'],description:'Feedback, stability, and controller design.'},
  {id:'signals-systems',name:'Signals and Systems',level:'Advanced',branches:['Electrical and Electronics','Computer Science'],description:'Continuous and discrete signals, transforms, and system analysis.'},
  {id:'nuclear-reactor',name:'Nuclear Reactor Physics',level:'Advanced',branches:['Nuclear'],description:'Neutron behavior, reactor kinetics, and core physics.'},
  {id:'aerodynamics',name:'Aerodynamics and Propulsion',level:'Advanced',branches:['Aerospace'],description:'Aerodynamic flows and propulsion systems.'},
  {id:'reaction-engineering',name:'Reaction Engineering',level:'Advanced',branches:['Chemical'],description:'Reactor design, kinetics, and chemical conversion.'},
  {id:'ai-ml',name:'Artificial Intelligence and Machine Learning',level:'Advanced',branches:['Computer Science','Electrical and Electronics'],description:'Learning algorithms, model evaluation, and intelligent systems.'},
];
export const mathCurriculum = [
  {module:'M1',topics:['Differential and Integral Calculus','Matrix Theory','Sequences and Series']},
  {module:'M2',topics:['Vector Calculus','Ordinary Differential Equations','Complex Numbers','Laplace Transforms']},
  {module:'M3',topics:['Fourier Analysis','Partial Differential Equations','Probability and Statistics','Z-Transforms']},
  {module:'M4',topics:['Numerical Methods','Optimization','Discrete Mathematics']},
];
export interface Flashcard { topic: string; front: string; back: string; }
export const flashcards = sourceFlashcards as Flashcard[];
