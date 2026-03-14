import { SUBJECT_ORDER } from './seed';

const MATHONGO_PYQ_URL = 'https://www.mathongo.com/jee-main-priority-wise-chapter-wise-pyqs';

const buildYouTubeSearchUrl = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const createResource = ({
  topic,
  subject,
  tutor,
  searchQuery,
  duration,
  book,
  tip,
}) => [
  topic,
  {
    subject,
    video: {
      title: `${topic} concept class`,
      tutor,
      platform: 'YouTube',
      url: buildYouTubeSearchUrl(searchQuery),
      duration,
    },
    book,
    pyq: {
      source: 'MathonGo / MARKS chapter-wise PYQs',
      url: MATHONGO_PYQ_URL,
    },
    tip,
  },
];

const physicsResources = [
  createResource({
    topic: 'Laws of motion',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy laws of motion JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 5 - Laws of Motion',
      exercise: 'Examples + back exercises',
    },
    tip: 'Start with free-body diagrams. If the forces are clean, the algebra usually becomes clean too.',
  }),
  createResource({
    topic: 'Work energy power',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy work energy power JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 6 - Work, Energy and Power',
      exercise: 'Illustrations + numerical set',
    },
    tip: 'Track energy changes first, then use force equations only if the energy path feels messy.',
  }),
  createResource({
    topic: 'Rotational motion',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy rotational motion JEE',
    duration: '~90-120 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 7 - System of Particles and Rotational Motion',
      exercise: 'Moment of inertia examples first',
    },
    tip: 'Write the axis clearly on paper before starting. Most rotational mistakes begin with the wrong axis.',
  }),
  createResource({
    topic: 'Gravitation',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy gravitation JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 8 - Gravitation',
      exercise: 'Orbit and potential problems',
    },
    tip: 'Keep field, potential, and energy in separate boxes while revising so they do not blend together.',
  }),
  createResource({
    topic: 'Thermodynamics',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy thermodynamics JEE',
    duration: '~75-105 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 12 - Thermodynamics',
      exercise: 'Process graphs + first law problems',
    },
    tip: 'Label every process as isothermal, isobaric, isochoric, or adiabatic before touching the formula.',
  }),
  createResource({
    topic: 'Kinetic theory',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy kinetic theory JEE',
    duration: '~45-60 min',
    book: {
      name: 'NCERT Physics XI',
      chapter: 'Chapter 13 - Kinetic Theory',
      exercise: 'RMS and ideal-gas relations',
    },
    tip: 'Keep one short sheet for RMS speed, pressure relation, and degree-of-freedom formulas.',
  }),
  createResource({
    topic: 'Electrostatics',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy electrostatics JEE',
    duration: '~75-105 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 1 - Electric Charges and Fields',
      exercise: 'Field-line and symmetry questions',
    },
    tip: 'Pause and ask whether symmetry can solve it before starting a longer Coulomb-law calculation.',
  }),
  createResource({
    topic: 'Capacitors',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy capacitance JEE',
    duration: '~45-60 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 2 - Electrostatic Potential and Capacitance',
      exercise: 'Series-parallel combinations',
    },
    tip: 'Write the conserved quantity first: charge for isolated systems, potential for fixed-battery systems.',
  }),
  createResource({
    topic: 'Current electricity',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy current electricity JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 3 - Current Electricity',
      exercise: 'Kirchhoff loops + meter bridge',
    },
    tip: 'Mark current directions yourself before solving. A wrong guess is fine; an unmarked circuit is not.',
  }),
  createResource({
    topic: 'Magnetic effects',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy magnetic effects of current JEE',
    duration: '~75-105 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 4 - Moving Charges and Magnetism',
      exercise: 'Force direction and field of wire/loop',
    },
    tip: 'Use the right-hand rule every single time. Even familiar questions are easier when the direction is visual.',
  }),
  createResource({
    topic: 'EMI',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy electromagnetic induction JEE',
    duration: '~45-60 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 6 - Electromagnetic Induction',
      exercise: 'Flux-change cases + Lenz law',
    },
    tip: 'Say out loud what is changing: area, field, or angle. That one line usually unlocks the question.',
  }),
  createResource({
    topic: 'AC circuits',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy alternating current JEE',
    duration: '~45-60 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 7 - Alternating Current',
      exercise: 'Phasor basics + resonance',
    },
    tip: 'Keep a one-line memory hook for phase relations of R, L, and C. It saves a surprising amount of time.',
  }),
  createResource({
    topic: 'Ray optics',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy ray optics JEE',
    duration: '~75-105 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 9 - Ray Optics and Optical Instruments',
      exercise: 'Mirror/lens sign convention set',
    },
    tip: 'Draw the rough ray diagram first. Even a messy sketch prevents half the sign-convention slips.',
  }),
  createResource({
    topic: 'Wave optics',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy wave optics JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapter 10 - Wave Optics',
      exercise: 'YDSE and diffraction basics',
    },
    tip: 'Separate interference, diffraction, and polarization into three mini-cards before solving PYQs.',
  }),
  createResource({
    topic: 'Modern physics',
    subject: 'Physics',
    tutor: 'Physics Galaxy',
    searchQuery: 'Physics Galaxy modern physics JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Physics XII',
      chapter: 'Chapters 11-14 - Modern Physics cluster',
      exercise: 'Atoms, nuclei, and semiconductor PYQs',
    },
    tip: 'Treat each sub-topic as its own pocket chapter. Modern physics feels smaller when split into modules.',
  }),
];

const mathsResources = [
  createResource({
    topic: 'Limits',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi limits JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Calculus',
      chapter: 'Limits and Continuity',
      exercise: 'Standard forms + problem set',
    },
    tip: 'First classify the indeterminate form. That saves you from trying three methods at once.',
  }),
  createResource({
    topic: 'Derivatives',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi derivatives JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Calculus',
      chapter: 'Differentiation',
      exercise: 'Rules + application drills',
    },
    tip: 'Keep a derivative formula strip beside you so practice time goes into thinking, not recalling.',
  }),
  createResource({
    topic: 'Integration',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi integration JEE',
    duration: '~90-120 min',
    book: {
      name: 'Cengage Calculus',
      chapter: 'Indefinite and Definite Integration',
      exercise: 'Method-wise examples',
    },
    tip: 'Before solving, ask which family it belongs to: substitution, parts, partial fractions, or property.',
  }),
  createResource({
    topic: 'Coordinate geometry - circles',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi circle JEE coordinate geometry',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Coordinate Geometry',
      chapter: 'Circle',
      exercise: 'Tangent and chord problems',
    },
    tip: 'Write center-radius form early. Circle questions become calmer once the geometry is visible.',
  }),
  createResource({
    topic: 'Coordinate geometry - conics',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi conic sections JEE',
    duration: '~90-120 min',
    book: {
      name: 'Cengage Coordinate Geometry',
      chapter: 'Conic Sections',
      exercise: 'Parabola, ellipse, hyperbola mixed set',
    },
    tip: 'Keep one summary page with standard forms and focal properties. It makes conics feel much less random.',
  }),
  createResource({
    topic: 'P&C',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi permutations and combinations JEE',
    duration: '~75-105 min',
    book: {
      name: 'Cengage Algebra',
      chapter: 'Permutations and Combinations',
      exercise: 'Selection vs arrangement sets',
    },
    tip: 'Ask yourself one question first: am I selecting, arranging, or distributing?',
  }),
  createResource({
    topic: 'Probability',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi probability JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Algebra',
      chapter: 'Probability',
      exercise: 'Conditional probability and Bayes set',
    },
    tip: 'Write the sample space or event definition in words first. Probability gets easier when the story is clear.',
  }),
  createResource({
    topic: 'Complex numbers',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi complex numbers JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Algebra',
      chapter: 'Complex Numbers',
      exercise: 'Argand plane + locus practice',
    },
    tip: 'Move between algebraic and geometric form on purpose. Many questions open up after that switch.',
  }),
  createResource({
    topic: 'Vectors & 3D',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi vectors and 3d geometry JEE',
    duration: '~75-105 min',
    book: {
      name: 'Cengage Vector Algebra and 3D Geometry',
      chapter: 'Vector Algebra + 3D Geometry',
      exercise: 'Line, plane, and shortest-distance set',
    },
    tip: 'Keep direction ratios and vector forms on one cheat card. The repetition helps a lot here.',
  }),
  createResource({
    topic: 'Matrices & determinants',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi matrices determinants JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Algebra',
      chapter: 'Matrices and Determinants',
      exercise: 'Properties + equation solving',
    },
    tip: 'Use determinant properties before expanding. Clean simplification is the whole game in this chapter.',
  }),
  createResource({
    topic: 'Sequences & series',
    subject: 'Maths',
    tutor: 'Mohit Tyagi',
    searchQuery: 'Mohit Tyagi sequences and series JEE',
    duration: '~60-90 min',
    book: {
      name: 'Cengage Algebra',
      chapter: 'Sequences and Series',
      exercise: 'AP, GP, and sigma notation drills',
    },
    tip: 'Check whether it is AP, GP, HP, telescoping, or a recurrence before trying formulas blindly.',
  }),
];

const chemistryResources = [
  createResource({
    topic: 'Organic reactions & mechanisms',
    subject: 'Chemistry',
    tutor: 'Competishun - NS Sir',
    searchQuery: 'NS Sir organic reaction mechanism JEE',
    duration: '~90-120 min',
    book: {
      name: 'MS Chauhan',
      chapter: 'GOC and Reaction Mechanism',
      exercise: 'Mechanism-based starter problems',
    },
    tip: 'Trace electrons, not product names. Curved arrows are the story of the whole chapter.',
  }),
  createResource({
    topic: 'Named reactions',
    subject: 'Chemistry',
    tutor: 'Competishun - NS Sir',
    searchQuery: 'NS Sir named reactions JEE',
    duration: '~60-90 min',
    book: {
      name: 'MS Chauhan',
      chapter: 'Named Reactions',
      exercise: 'Reaction-conversion drill set',
    },
    tip: 'Group named reactions by reagent pattern. That makes recall much faster than memorizing isolated names.',
  }),
  createResource({
    topic: 'Inorganic - p block',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir p block JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Chemistry XII Part I',
      chapter: 'Chapter 7 - The p-Block Elements',
      exercise: 'NCERT line-by-line revision',
    },
    tip: 'Read NCERT reactions in clusters by group. p-block sticks better when trends stay together.',
  }),
  createResource({
    topic: 'Inorganic - d block',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir d block JEE',
    duration: '~45-60 min',
    book: {
      name: 'NCERT Chemistry XII Part I',
      chapter: 'Chapter 8 - The d- and f-Block Elements',
      exercise: 'Electronic configuration + color trend revision',
    },
    tip: 'Make a one-page trend table for oxidation states, colors, and exceptions. It pays off quickly.',
  }),
  createResource({
    topic: 'Coordination compounds',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir coordination compounds JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Chemistry XII Part I',
      chapter: 'Chapter 9 - Coordination Compounds',
      exercise: 'IUPAC + isomerism set',
    },
    tip: 'Split revision into naming, hybridization, CFT, and isomerism. Four small buckets work better than one giant one.',
  }),
  createResource({
    topic: 'Electrochemistry',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir electrochemistry JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Chemistry XII Part I',
      chapter: 'Chapter 3 - Electrochemistry',
      exercise: 'Nernst equation + cell questions',
    },
    tip: 'Keep sign conventions for anode, cathode, and E-cell in one visible place while solving.',
  }),
  createResource({
    topic: 'Thermodynamics (Chem)',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir thermodynamics chemistry JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Chemistry XI',
      chapter: 'Chapter 6 - Thermodynamics',
      exercise: 'Enthalpy law and calorimetry problems',
    },
    tip: 'Write the system and sign convention at the top. That one habit prevents many chemistry thermo slips.',
  }),
  createResource({
    topic: 'Chemical equilibrium',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir chemical equilibrium JEE',
    duration: '~60-90 min',
    book: {
      name: 'NCERT Chemistry XI',
      chapter: 'Chapter 7 - Equilibrium',
      exercise: 'Kp/Kc and ionic equilibrium sets',
    },
    tip: 'Set up the ICE table before solving. It turns a fuzzy question into a very mechanical one.',
  }),
  createResource({
    topic: 'Solutions & kinetics',
    subject: 'Chemistry',
    tutor: 'Competishun - ALK Sir',
    searchQuery: 'ALK Sir solutions chemical kinetics JEE',
    duration: '~75-105 min',
    book: {
      name: 'NCERT Chemistry XII',
      chapter: 'Part I Chapter 2 + Part II Chapter 4',
      exercise: 'Colligative properties + rate law drill',
    },
    tip: 'Keep solution formulas and kinetics formulas on separate mini-sheets so the chapter pair stays tidy.',
  }),
];

export const topicResources = Object.fromEntries([
  ...physicsResources,
  ...mathsResources,
  ...chemistryResources,
]);

const normalizedResources = Object.entries(topicResources).map(([topicName, resource]) => ({
  topicName,
  resource,
  normalized: normalizeTopicName(topicName),
}));

export function normalizeTopicName(topicName = '') {
  return topicName
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export const getTopicResource = (topicName, subject) => {
  if (!topicName) {
    return null;
  }

  const normalizedTopic = normalizeTopicName(topicName);
  const subjectEntries = normalizedResources.filter(
    (entry) => !subject || entry.resource.subject === subject,
  );

  const exact = subjectEntries.find((entry) => entry.normalized === normalizedTopic);
  if (exact) {
    return {
      topicName: exact.topicName,
      ...exact.resource,
    };
  }

  const containedMatches = subjectEntries
    .filter((entry) => normalizedTopic.includes(entry.normalized))
    .sort((left, right) => right.normalized.length - left.normalized.length);

  if (containedMatches.length === 1) {
    return {
      topicName: containedMatches[0].topicName,
      ...containedMatches[0].resource,
    };
  }

  if (containedMatches.length > 1) {
    const longest = containedMatches[0];
    const secondLongest = containedMatches[1];

    if (longest.normalized.length > secondLongest.normalized.length) {
      return {
        topicName: longest.topicName,
        ...longest.resource,
      };
    }
  }

  return null;
};

export const hasTopicResource = (topicName, subject) => Boolean(getTopicResource(topicName, subject));

export const getSupportedResourceSubjects = () => SUBJECT_ORDER.filter((subject) =>
  Object.values(topicResources).some((resource) => resource.subject === subject),
);
