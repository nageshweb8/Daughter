import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputDir = path.resolve(__dirname, '../src/data/mocks');

const subjectOrder = ['Physics', 'Maths', 'Chemistry'];

const bankKeys = [
  'jee_mock_1',
  'jee_mock_2',
  'jee_mock_3',
  'jee_mock_4',
  'jee_mock_5',
  'jee_mock_6',
  'bitsat_mock_1',
  'eapcet_mock_1',
];

const seededIndex = (seed, length, jump = 1) => Math.abs(seed * jump) % length;

const shuffleWithSeed = (items, seed) => {
  const copy = [...items];
  let value = seed * 7919 + 104729;

  for (let index = copy.length - 1; index > 0; index -= 1) {
    value = (value * 48271) % 2147483647;
    const swapIndex = value % (index + 1);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
};

const makeQuestion = ({
  id,
  subject,
  topic,
  question,
  correctOption,
  distractors,
  explanation,
  seed,
}) => {
  const options = shuffleWithSeed([correctOption, ...distractors], seed);

  return {
    id,
    subject,
    topic,
    question,
    options,
    correctAnswer: options.indexOf(correctOption),
    explanation,
  };
};

const formatNumber = (value) =>
  Number.isInteger(value) ? `${value}` : `${Number(value.toFixed(2))}`;

const numericQuestion = ({
  id,
  subject,
  topic,
  question,
  correctValue,
  distractorValues,
  unit = '',
  explanation,
  seed,
}) =>
  makeQuestion({
    id,
    subject,
    topic,
    question,
    correctOption: `${formatNumber(correctValue)}${unit}`,
    distractors: distractorValues.map((value) => `${formatNumber(value)}${unit}`),
    explanation,
    seed,
  });

const physicsFactories = [
  (variant, localIndex) => {
    const mass = 2 + variant;
    const force = 3 * mass;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Laws of motion',
      question: `A ${mass} kg block is pulled by a constant horizontal force of ${force} N on a frictionless surface. What is its acceleration?`,
      correctValue: force / mass,
      distractorValues: [force / (mass + 1), force / (mass - 1), force / mass + 2],
      unit: ' m/s²',
      explanation: 'Use Newton’s second law: a = F/m.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Laws of motion',
      question: 'If the net external force on a moving body becomes zero, what happens next?',
      correctOption: 'It keeps moving with constant velocity.',
      distractors: [
        'It immediately comes to rest.',
        'Its speed keeps increasing uniformly.',
        'It must move in a circle.',
      ],
      explanation: 'Zero net force means zero acceleration, so velocity stays constant.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const force = 10 + 2 * variant;
    const distance = 4 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Work energy power',
      question: `A force of ${force} N acts along the direction of motion and moves a block through ${distance} m. The work done is`,
      correctValue: force * distance,
      distractorValues: [force + distance, force * distance / 2, force * (distance + 1)],
      unit: ' J',
      explanation: 'For force along displacement, work = F × s.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const force = 12 + variant;
    const speed = 2 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Work energy power',
      question: `A body moves with speed ${speed} m/s under a constant driving force of ${force} N along its motion. Power delivered by the force is`,
      correctValue: force * speed,
      distractorValues: [force + speed, force / speed, (force * speed) / 2],
      unit: ' W',
      explanation: 'Power for force along velocity is P = Fv.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const inertia = 2 + variant;
    const alpha = 3 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Rotational motion',
      question: `A rigid body has moment of inertia ${inertia} kg·m² and angular acceleration ${alpha} rad/s². The applied torque is`,
      correctValue: inertia * alpha,
      distractorValues: [inertia + alpha, inertia * alpha / 2, alpha / inertia],
      unit: ' N·m',
      explanation: 'Rotational analogue of Newton’s law: τ = Iα.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const alpha = 2 + variant;
    const time = 3 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Rotational motion',
      question: `A wheel starts from rest with constant angular acceleration ${alpha} rad/s² for ${time} s. Its angular speed after that interval is`,
      correctValue: alpha * time,
      distractorValues: [alpha + time, (alpha * time) / 2, alpha * time + 2],
      unit: ' rad/s',
      explanation: 'For motion from rest, ω = αt.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Gravitation',
      question: 'If the distance between two masses is doubled, the gravitational force between them becomes',
      correctOption: 'one-fourth of the original value.',
      distractors: [
        'one-half of the original value.',
        'twice the original value.',
        'four times the original value.',
      ],
      explanation: 'F is inversely proportional to r².',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const radius = 2 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Gravitation',
      question: `At a distance ${radius}R from Earth’s centre, the gravitational field magnitude is how many times the value at the surface?`,
      correctValue: 1 / (radius * radius),
      distractorValues: [1 / radius, 1 / (radius + 1), 1 / (radius * radius) + 0.1],
      explanation: 'Field g varies as 1/r² from the centre.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const q = 30 + 5 * variant;
    const w = 10 + 2 * variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Thermodynamics',
      question: `A gas absorbs ${q} J of heat and does ${w} J of work. Change in internal energy is`,
      correctValue: q - w,
      distractorValues: [q + w, w - q, q / w],
      unit: ' J',
      explanation: 'Apply the first law: ΔU = Q - W.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Thermodynamics',
      question: 'In an isochoric process for an ideal gas, which quantity is definitely zero?',
      correctOption: 'Work done by the gas',
      distractors: ['Heat supplied', 'Change in internal energy', 'Temperature change'],
      explanation: 'At constant volume, W = PΔV = 0.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Kinetic theory',
      question: 'If the absolute temperature of an ideal gas becomes four times, the rms speed becomes',
      correctOption: 'twice the original value.',
      distractors: [
        'four times the original value.',
        'half the original value.',
        'one-fourth of the original value.',
      ],
      explanation: 'vrms is proportional to √T.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const temp = 300 + 50 * variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Kinetic theory',
      question: `The average translational kinetic energy per molecule of an ideal gas at temperature ${temp} K is`,
      correctValue: 1.5,
      distractorValues: [1, 2, 3],
      unit: ' kT',
      explanation: 'Average translational kinetic energy per molecule is 3kT/2.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const q1 = 2 + variant;
    const q2 = 3 + variant;
    const r = 2;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Electrostatics',
      question: `Ignoring the Coulomb constant, the force factor between charges ${q1} C and ${q2} C placed ${r} m apart is`,
      correctValue: (q1 * q2) / (r * r),
      distractorValues: [q1 + q2, (q1 * q2) / r, q1 * q2],
      explanation: 'Coulomb force is proportional to q1q2/r².',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Electrostatics',
      question: 'Which strategy is usually best first in a symmetric electrostatics problem?',
      correctOption: 'Look for symmetry before writing a long Coulomb-sum.',
      distractors: [
        'Expand everything directly into components.',
        'Treat potential and field as the same quantity.',
        'Ignore charge signs in the first step.',
      ],
      explanation: 'Symmetry often simplifies field and potential questions immediately.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const c1 = 6 + variant;
    const c2 = 3 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Capacitors',
      question: `Capacitors of ${c1} µF and ${c2} µF are connected in series. Their equivalent capacitance is`,
      correctValue: (c1 * c2) / (c1 + c2),
      distractorValues: [c1 + c2, c1 - c2, (c1 + c2) / 2],
      unit: ' µF',
      explanation: 'For series combination, 1/Ceq = 1/C1 + 1/C2.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Capacitors',
      question: 'For an isolated capacitor, which quantity stays fixed when a dielectric slab is inserted?',
      correctOption: 'Charge on the capacitor',
      distractors: ['Potential difference', 'Stored energy', 'Capacitance'],
      explanation: 'If the capacitor is isolated, charge cannot flow away.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const r1 = 2 + variant;
    const r2 = 4 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Current electricity',
      question: `Resistors ${r1} Ω and ${r2} Ω are connected in series. The equivalent resistance is`,
      correctValue: r1 + r2,
      distractorValues: [(r1 * r2) / (r1 + r2), r2 - r1, r1 * r2],
      unit: ' Ω',
      explanation: 'Series resistances add directly.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const voltage = 12 + 2 * variant;
    const resistance = 3 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Current electricity',
      question: `A ${resistance} Ω resistor is connected across a ${voltage} V source. Current through it is`,
      correctValue: voltage / resistance,
      distractorValues: [voltage * resistance, voltage - resistance, resistance / voltage],
      unit: ' A',
      explanation: 'Use Ohm’s law: I = V/R.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const q = 2 + variant;
    const v = 3 + variant;
    const b = 2;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Magnetic effects',
      question: `A charge ${q} C moves with speed ${v} m/s perpendicular to a ${b} T magnetic field. Magnetic force magnitude is`,
      correctValue: q * v * b,
      distractorValues: [q + v + b, q * v, v * b],
      unit: ' N',
      explanation: 'For perpendicular motion, F = qvB.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const current = 2 + variant;
    const radius = 1 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Magnetic effects',
      question: `Ignoring constants, the magnetic field factor at distance ${radius} m from a long straight wire carrying ${current} A is`,
      correctValue: current / radius,
      distractorValues: [current * radius, current / (radius + 1), radius / current],
      explanation: 'Field near a long straight current-carrying wire varies as I/r.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const area = 2 + variant;
    const rate = 3 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'EMI',
      question: `A loop of area ${area} m² experiences a magnetic field change at ${rate} T/s perpendicular to it. Induced emf magnitude is`,
      correctValue: area * rate,
      distractorValues: [area + rate, area / rate, rate / area],
      unit: ' V',
      explanation: 'For perpendicular field change, emf = A × dB/dt.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'EMI',
      question: 'Lenz’s law tells us that the induced current always flows in a direction that',
      correctOption: 'opposes the change in magnetic flux producing it.',
      distractors: [
        'supports the change in magnetic flux.',
        'makes the flux permanently zero.',
        'always reduces resistance in the loop.',
      ],
      explanation: 'Lenz’s law encodes opposition to the cause producing the induced emf.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const vmax = 100 + 20 * variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'AC circuits',
      question: `If the peak voltage of an AC source is ${vmax} V, its rms voltage is`,
      correctValue: vmax / Math.sqrt(2),
      distractorValues: [vmax / 2, vmax, vmax * Math.sqrt(2)],
      unit: ' V',
      explanation: 'Vrms = Vmax / √2 for a sinusoidal source.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const omega = 50 + 10 * variant;
    const capacitance = 2 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'AC circuits',
      question: `Ignoring SI prefixes and using C = ${capacitance} F, the capacitive reactance factor for angular frequency ${omega} rad/s is`,
      correctValue: 1 / (omega * capacitance),
      distractorValues: [omega * capacitance, omega / capacitance, capacitance / omega],
      explanation: 'Capacitive reactance is Xc = 1/(ωC).',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const focal = 10 + variant;
    const imageDistance = 15 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Ray optics',
      question: `For a thin lens with focal length ${focal} cm forming an image at ${imageDistance} cm, the object distance magnitude is`,
      correctValue: (focal * imageDistance) / (imageDistance - focal),
      distractorValues: [focal + imageDistance, (focal * imageDistance) / (imageDistance + focal), imageDistance - focal],
      unit: ' cm',
      explanation: 'Use 1/f = 1/v - 1/u and solve for |u|.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Ray optics',
      question: 'Which habit prevents many sign-convention mistakes in ray optics?',
      correctOption: 'Draw the rough ray diagram before starting algebra.',
      distractors: [
        'Memorize only the final formula and skip the sketch.',
        'Take all distances as positive by default.',
        'Use mirror and lens signs interchangeably.',
      ],
      explanation: 'The sketch fixes orientation and sign choices early.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const wavelength = 5e-7;
    const screen = 1 + variant;
    const slit = (2 + variant) * 1e-4;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Wave optics',
      question: `In YDSE, λ = 5×10⁻⁷ m, D = ${screen} m and d = ${(2 + variant)}×10⁻⁴ m. Fringe width is`,
      correctValue: (wavelength * screen) / slit,
      distractorValues: [
        wavelength / screen,
        (wavelength * slit) / screen,
        (screen * slit) / wavelength,
      ],
      unit: ' m',
      explanation: 'Fringe width β = λD/d.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Wave optics',
      question: 'For a bright fringe in YDSE, the path difference between the two waves must be',
      correctOption: 'an integer multiple of the wavelength.',
      distractors: [
        'an odd multiple of λ/2.',
        'exactly λ/4.',
        'always zero only.',
      ],
      explanation: 'Constructive interference occurs at Δx = nλ.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const frequency = 6 + variant;
    const threshold = 2 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Modern physics',
      question: `In a photoelectric setup, light of energy ${frequency} eV falls on a metal with work function ${threshold} eV. Maximum kinetic energy of emitted electrons is`,
      correctValue: frequency - threshold,
      distractorValues: [frequency + threshold, threshold - frequency, frequency / threshold],
      unit: ' eV',
      explanation: 'Photoelectric equation: Kmax = hν - φ.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const halfLives = 2 + variant;
    return numericQuestion({
      id: `physics-${localIndex}`,
      subject: 'Physics',
      topic: 'Modern physics',
      question: `A radioactive sample passes through ${halfLives} half-lives. Fraction remaining is`,
      correctValue: 1 / (2 ** halfLives),
      distractorValues: [1 / halfLives, 1 / (2 * halfLives), 1 - 1 / (2 ** halfLives)],
      explanation: 'After n half-lives, remaining fraction is (1/2)^n.',
      seed: variant * 100 + localIndex,
    });
  },
];

const mathsFactories = [
  (variant, localIndex) => {
    const a = 2 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Limits',
      question: `Evaluate lim(x→${a}) [(x² - ${a * a}) / (x - ${a})].`,
      correctValue: 2 * a,
      distractorValues: [a, a * a, 2 * a + 2],
      explanation: 'Factor the numerator: (x-a)(x+a).',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Limits',
      question: 'The standard limit lim(x→0) [sin(kx)/x] equals',
      correctOption: `${2 + variant}`,
      distractors: [`${1 + variant}`, `${3 + variant}`, `${(2 + variant) * (2 + variant)}`],
      explanation: 'Use lim(t→0) sin t / t = 1 after substitution t = kx.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const value = 9 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Limits',
      question: `Evaluate lim(h→0) [√(${value} + h) - √${value}] / h.`,
      correctValue: 1 / (2 * Math.sqrt(value)),
      distractorValues: [1 / Math.sqrt(value), 1 / value, Math.sqrt(value) / 2],
      explanation: 'Rationalize the numerator or recognize the derivative of √x.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const coefficient = 2 + variant;
    const x = 1 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Derivatives',
      question: `If f(x) = x³ + ${coefficient}x, then f'(${x}) is`,
      correctValue: 3 * x * x + coefficient,
      distractorValues: [x * x + coefficient, 3 * x + coefficient, x ** 3 + coefficient],
      explanation: 'Differentiate term by term: d/dx(x³) = 3x² and d/dx(cx) = c.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const coefficient = 3 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Derivatives',
      question: `The derivative of sin(${coefficient}x) at x = 0 is`,
      correctValue: coefficient,
      distractorValues: [1, 0, coefficient * coefficient],
      explanation: 'd/dx[sin(ax)] = a cos(ax), and cos 0 = 1.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Derivatives',
      question: 'The slope of the tangent to y = x² at x = 3 is',
      correctOption: '6',
      distractors: ['3', '9', '12'],
      explanation: 'For y = x², dy/dx = 2x.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const power = 2 + variant;
    return makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Integration',
      question: `∫ x^${power} dx equals`,
      correctOption: `x^${power + 1}/${power + 1} + C`,
      distractors: [
        `x^${power}/${power} + C`,
        `${power + 1}x^${power} + C`,
        `x^${power - 1}/${power} + C`,
      ],
      explanation: 'Use the power rule for integration.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const upper = 2 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Integration',
      question: `Evaluate ∫₀^${upper} 2x dx.`,
      correctValue: upper * upper,
      distractorValues: [2 * upper, upper, upper * upper / 2],
      explanation: 'Integral of 2x is x², then apply limits.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) => {
    const shift = 1 + variant;
    return makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Integration',
      question: `∫ [1/(x + ${shift})] dx equals`,
      correctOption: `ln|x + ${shift}| + C`,
      distractors: [
        `1/(x + ${shift})² + C`,
        `(x + ${shift})²/2 + C`,
        `e^(x + ${shift}) + C`,
      ],
      explanation: 'Integral of 1/u is ln|u| + C.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - circles',
      question: 'The circle x² + y² - 4x + 6y - 12 = 0 has centre at',
      correctOption: '(2, -3)',
      distractors: ['(-2, 3)', '(4, -6)', '(2, 3)'],
      explanation: 'Compare with x² + y² - 2gx - 2fy + c = 0.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - circles',
      question: 'Radius of the circle (x - 3)² + (y + 2)² = 25 is',
      correctOption: '5',
      distractors: ['25', '10', '√25/2'],
      explanation: 'Read the radius directly from r² = 25.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const radius = 4 + variant;
    return makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - circles',
      question: `Equation of the circle centered at origin and passing through (${radius}, 0) is`,
      correctOption: `x² + y² = ${radius * radius}`,
      distractors: [
        `x² + y² = ${radius}`,
        `x² - y² = ${radius * radius}`,
        `x + y = ${radius}`,
      ],
      explanation: 'A circle centered at the origin has equation x² + y² = r².',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - conics',
      question: 'The eccentricity of a parabola is',
      correctOption: '1',
      distractors: ['0', '2', 'depends on the axis length'],
      explanation: 'Every parabola has eccentricity 1.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - conics',
      question: 'For the parabola y² = 4ax, the focus is at',
      correctOption: '(a, 0)',
      distractors: ['(0, a)', '(2a, 0)', '(0, 2a)'],
      explanation: 'Standard form of a parabola opening right is y² = 4ax.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Coordinate geometry - conics',
      question: 'Which conic has the standard equation x²/a² + y²/b² = 1?',
      correctOption: 'Ellipse',
      distractors: ['Hyperbola', 'Parabola', 'Pair of lines'],
      explanation: 'That is the standard form of an ellipse centred at the origin.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'P&C',
      question: 'Number of ways to arrange 5 distinct books on a shelf is',
      correctOption: '120',
      distractors: ['25', '60', '24'],
      explanation: 'Arrange 5 distinct objects in 5! ways.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'P&C',
      question: 'Number of committees of 2 people chosen from 5 is',
      correctOption: '10',
      distractors: ['20', '25', '5'],
      explanation: 'Use combinations: 5C2 = 10.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'P&C',
      question: 'How many 3-letter arrangements can be made from A, B, C, D without repetition?',
      correctOption: '24',
      distractors: ['12', '64', '6'],
      explanation: 'Use 4P3 = 4 × 3 × 2.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Probability',
      question: 'Probability of getting exactly one head in two fair coin tosses is',
      correctOption: '1/2',
      distractors: ['1/4', '3/4', '1'],
      explanation: 'Favourable outcomes are HT and TH out of 4 equally likely outcomes.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Probability',
      question: 'A card is drawn from a standard deck. Probability that it is a king is',
      correctOption: '1/13',
      distractors: ['1/4', '4/13', '1/52'],
      explanation: 'There are 4 kings in 52 cards.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Probability',
      question: 'If P(A) = 0.6 and P(B) = 0.5 for independent events, then P(A ∩ B) is',
      correctOption: '0.3',
      distractors: ['1.1', '0.1', '0.55'],
      explanation: 'For independent events, P(A ∩ B) = P(A)P(B).',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const real = 2 + variant;
    const imag = 3 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Complex numbers',
      question: `Modulus of the complex number ${real} + ${imag}i is`,
      correctValue: Math.sqrt(real * real + imag * imag),
      distractorValues: [real + imag, real * imag, Math.sqrt(real + imag)],
      explanation: 'For z = a + ib, |z| = √(a² + b²).',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Complex numbers',
      question: 'The roots of z² + 1 = 0 are',
      correctOption: 'i and -i',
      distractors: ['1 and -1', 'i and 1', '0 and i'],
      explanation: 'z² = -1 gives the two square roots of -1.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Complex numbers',
      question: 'The locus |z - 2| = 1 represents a',
      correctOption: 'circle with centre (2, 0) and radius 1.',
      distractors: [
        'line parallel to the imaginary axis.',
        'circle with centre (0, 2) and radius 1.',
        'circle with centre (2, 0) and radius 2.',
      ],
      explanation: '|z - a| = r is a circle centered at a with radius r in the Argand plane.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const x = 2 + variant;
    return numericQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Vectors & 3D',
      question: `If a = (1, 2, 3) and b = (${x}, 1, 0), then a·b is`,
      correctValue: x + 2,
      distractorValues: [x + 3, x + 1, 2 * x + 3],
      explanation: 'Compute the dot product component-wise.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Vectors & 3D',
      question: 'Equation of the plane with normal vector (1, 0, 0) passing through (3, 2, 1) is',
      correctOption: 'x = 3',
      distractors: ['y = 2', 'z = 1', 'x + y + z = 6'],
      explanation: 'A plane normal to the x-axis keeps x constant.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Matrices & determinants',
      question: 'The determinant of [[2, 3], [1, 4]] is',
      correctOption: '5',
      distractors: ['11', '8', '-5'],
      explanation: 'For a 2×2 matrix, det = ad - bc.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Matrices & determinants',
      question: 'A square matrix has an inverse only when',
      correctOption: 'its determinant is non-zero.',
      distractors: [
        'all its entries are positive.',
        'its trace is zero.',
        'the determinant is exactly 1.',
      ],
      explanation: 'Invertibility requires det(A) ≠ 0.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Sequences & series',
      question: 'If the first term of an AP is 3 and common difference is 2, the 5th term is',
      correctOption: '11',
      distractors: ['9', '13', '15'],
      explanation: 'Use an = a + (n-1)d.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `maths-${localIndex}`,
      subject: 'Maths',
      topic: 'Sequences & series',
      question: 'Sum of the first 4 terms of the GP 2, 4, 8, ... is',
      correctOption: '30',
      distractors: ['16', '28', '32'],
      explanation: '2 + 4 + 8 + 16 = 30.',
      seed: variant * 100 + localIndex,
    }),
];

const chemistryFactories = [
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Organic reactions & mechanisms',
      question: 'The species most likely to act as an electrophile in an organic mechanism is',
      correctOption: 'a positively charged or electron-deficient species.',
      distractors: [
        'a species rich in lone pairs that donates electrons.',
        'a neutral molecule with a complete octet only.',
        'a radical that always donates a pair of electrons.',
      ],
      explanation: 'Electrophiles accept electron pairs.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Organic reactions & mechanisms',
      question: 'A tertiary carbocation is usually more stable than a primary carbocation because of',
      correctOption: 'greater hyperconjugation and inductive donation.',
      distractors: [
        'higher s-character at the charged carbon.',
        'stronger -I effect from alkyl groups.',
        'automatic resonance with every sigma bond.',
      ],
      explanation: 'Alkyl groups stabilize carbocations through +I effect and hyperconjugation.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Organic reactions & mechanisms',
      question: 'In an SN2 reaction, the nucleophile attacks',
      correctOption: 'from the backside in a single concerted step.',
      distractors: [
        'after carbocation formation from either side.',
        'only after a radical intermediate appears.',
        'only on aromatic carbon atoms.',
      ],
      explanation: 'SN2 is a backside attack with inversion.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Organic reactions & mechanisms',
      question: 'Which effect usually makes halogens deactivating yet ortho/para-directing in electrophilic substitution?',
      correctOption: 'Their -I effect dominates overall, but lone-pair resonance still directs ortho/para.',
      distractors: [
        'Their +I effect dominates and increases the rate strongly.',
        'They never participate in resonance.',
        'They behave exactly like alkyl groups on benzene.',
      ],
      explanation: 'Halogens donate by resonance but withdraw strongly by induction.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Named reactions',
      question: 'Cannizzaro reaction is shown by aldehydes that',
      correctOption: 'do not have an alpha-hydrogen.',
      distractors: [
        'always have at least two alpha-hydrogens.',
        'are aromatic only.',
        'are ketones with bulky groups.',
      ],
      explanation: 'Cannizzaro requires non-enolizable aldehydes.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Named reactions',
      question: 'Hoffmann bromamide reaction converts an amide into',
      correctOption: 'a primary amine with one carbon less.',
      distractors: [
        'a secondary amine with the same number of carbons.',
        'an alcohol with one carbon less.',
        'an alkene by elimination.',
      ],
      explanation: 'Hoffmann bromamide rearrangement shortens the carbon chain by one.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Named reactions',
      question: 'Aldol condensation requires a carbonyl compound with',
      correctOption: 'at least one alpha-hydrogen.',
      distractors: [
        'a phenyl group only.',
        'no alpha-hydrogen at all.',
        'a halogen on the carbonyl carbon.',
      ],
      explanation: 'Enolate formation needs an alpha-hydrogen.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - p block',
      question: 'Among the hydrides of group 15, basic strength generally',
      correctOption: 'decreases down the group.',
      distractors: [
        'increases down the group.',
        'remains exactly constant.',
        'first increases and then becomes zero.',
      ],
      explanation: 'Lone-pair availability decreases down the group.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - p block',
      question: 'The shape of NH₃ is',
      correctOption: 'trigonal pyramidal.',
      distractors: ['trigonal planar.', 'tetrahedral.', 'linear.'],
      explanation: 'Three bond pairs and one lone pair give trigonal pyramidal geometry.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - p block',
      question: 'Which allotrope of carbon is known for a layered structure and good electrical conduction along the layers?',
      correctOption: 'Graphite',
      distractors: ['Diamond', 'Fullerene only', 'Charcoal only'],
      explanation: 'Graphite has delocalized electrons across layers.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - d block',
      question: 'Transition elements often show variable oxidation states because',
      correctOption: 'the ns and (n-1)d electrons are close in energy.',
      distractors: [
        'only the p orbitals participate in bonding.',
        'their d orbitals are completely filled.',
        'they never lose s electrons.',
      ],
      explanation: 'Small energy gaps allow multiple oxidation states.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - d block',
      question: 'A common reason for the colour of transition-metal ions is',
      correctOption: 'd-d electronic transitions.',
      distractors: [
        's-s electronic transitions only.',
        'lack of unpaired electrons.',
        'their inability to absorb visible light.',
      ],
      explanation: 'Partially filled d orbitals enable d-d transitions.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Inorganic - d block',
      question: 'The highest oxidation state of manganese commonly discussed in JEE chemistry is found in',
      correctOption: 'permanganate ion.',
      distractors: ['manganese metal.', 'MnCl₂ only.', 'MnO only.'],
      explanation: 'In MnO₄⁻, manganese is in the +7 oxidation state.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Coordination compounds',
      question: 'Oxidation state of cobalt in [Co(NH₃)₆]Cl₃ is',
      correctOption: '+3',
      distractors: ['+6', '+2', '0'],
      explanation: 'NH₃ is neutral and three chloride ions balance Co³⁺.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Coordination compounds',
      question: 'A ligand that binds through two donor atoms is called',
      correctOption: 'bidentate.',
      distractors: ['monodentate.', 'ambidentate.', 'hexadentate only.'],
      explanation: 'Bi means two donor sites.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Coordination compounds',
      question: 'The IUPAC name of [Cu(NH₃)₄]SO₄ begins with',
      correctOption: 'tetraamminecopper',
      distractors: ['amminecopper sulfate tetra', 'copper tetraammine sulfate', 'tetraamminecuprate'],
      explanation: 'Name ligands first, then the metal with oxidation state if needed.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Coordination compounds',
      question: 'A square-planar complex is most commonly associated with which d-electron count in JEE-level coordination chemistry?',
      correctOption: 'd8',
      distractors: ['d0', 'd5 high spin', 'd10'],
      explanation: 'Many d8 complexes, especially of Ni, Pd, Pt, favor square-planar geometry.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) => {
    const cathode = 1.1 + variant * 0.1;
    const anode = 0.4 + variant * 0.1;
    return numericQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Electrochemistry',
      question: `If E°(cathode) = ${cathode.toFixed(1)} V and E°(anode) = ${anode.toFixed(1)} V, E°cell is`,
      correctValue: cathode - anode,
      distractorValues: [cathode + anode, anode - cathode, cathode / anode],
      unit: ' V',
      explanation: 'E°cell = E°cathode - E°anode.',
      seed: variant * 100 + localIndex,
    });
  },
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Electrochemistry',
      question: 'Oxidation always takes place at the',
      correctOption: 'anode.',
      distractors: ['cathode.', 'salt bridge only.', 'electrolyte surface only.'],
      explanation: 'Remember: AnOx, RedCat.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Electrochemistry',
      question: 'In a galvanic cell, electrons flow through the external circuit from',
      correctOption: 'anode to cathode.',
      distractors: ['cathode to anode.', 'salt bridge to cathode.', 'electrolyte to anode only.'],
      explanation: 'Electrons are released at the anode and consumed at the cathode.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Thermodynamics (Chem)',
      question: 'For an exothermic reaction, the enthalpy change ΔH is',
      correctOption: 'negative.',
      distractors: ['positive.', 'always zero.', 'equal to entropy only.'],
      explanation: 'Exothermic reactions release heat, so ΔH < 0.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Thermodynamics (Chem)',
      question: 'Hess’s law is based on the fact that enthalpy is a',
      correctOption: 'state function.',
      distractors: ['path function.', 'rate law.', 'colligative property.'],
      explanation: 'State functions depend only on initial and final states.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Thermodynamics (Chem)',
      question: 'A process is spontaneous at constant temperature and pressure when',
      correctOption: 'ΔG is negative.',
      distractors: ['ΔG is positive.', 'ΔH must be zero.', 'ΔS must be zero.'],
      explanation: 'Spontaneity criterion at constant T and P is ΔG < 0.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Chemical equilibrium',
      question: 'If more reactant is added to an equilibrium mixture, the system responds by',
      correctOption: 'shifting in the direction that consumes some of the added reactant.',
      distractors: [
        'stopping all forward and backward reactions.',
        'always shifting to the left regardless of reaction.',
        'changing Kc instantly because concentration changed.',
      ],
      explanation: 'This is Le Chatelier’s principle.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Chemical equilibrium',
      question: 'For the reaction aA + bB ⇌ cC + dD, Kc is',
      correctOption: '[C]^c [D]^d / ([A]^a [B]^b)',
      distractors: [
        '[A]^a [B]^b / ([C]^c [D]^d)',
        '[A] + [B] / [C] + [D]',
        'independent of stoichiometric coefficients.',
      ],
      explanation: 'Products appear in the numerator and reactants in the denominator.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Chemical equilibrium',
      question: 'For a weak acid HA in water, Ka measures the extent of',
      correctOption: 'ionization of the acid.',
      distractors: [
        'precipitation of the acid.',
        'neutralization by any base automatically.',
        'boiling of the solution.',
      ],
      explanation: 'Acid dissociation constant measures ionization strength.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Chemical equilibrium',
      question: 'Which setup is most helpful before solving a numerical equilibrium problem?',
      correctOption: 'An ICE table',
      distractors: ['A dot structure only', 'A periodic table trend line', 'A galvanic cell diagram'],
      explanation: 'Initial-Change-Equilibrium tables organize the algebra cleanly.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Solutions & kinetics',
      question: 'For a first-order reaction, the unit of the rate constant is',
      correctOption: 's⁻¹',
      distractors: ['mol L⁻¹ s⁻¹', 'L mol⁻¹ s⁻¹', 'dimensionless'],
      explanation: 'First-order rate constants always carry time⁻¹ units.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Solutions & kinetics',
      question: 'Adding a non-volatile solute to a solvent causes the boiling point to',
      correctOption: 'increase.',
      distractors: ['decrease.', 'remain unchanged.', 'become exactly twice.'],
      explanation: 'Boiling point elevation is a colligative property.',
      seed: variant * 100 + localIndex,
    }),
  (variant, localIndex) =>
    makeQuestion({
      id: `chemistry-${localIndex}`,
      subject: 'Chemistry',
      topic: 'Solutions & kinetics',
      question: 'For a zero-order reaction, concentration versus time gives a',
      correctOption: 'straight line with negative slope.',
      distractors: [
        'straight line with positive slope.',
        'parabola opening upward.',
        'horizontal line in every case.',
      ],
      explanation: '[A] = [A]₀ - kt for zero-order kinetics.',
      seed: variant * 100 + localIndex,
    }),
];

const subjectFactories = {
  Physics: physicsFactories,
  Maths: mathsFactories,
  Chemistry: chemistryFactories,
};

const buildMockBank = (bankKey, bankIndex) => {
  const questions = [];

  subjectOrder.forEach((subject) => {
    subjectFactories[subject].forEach((factory, localIndex) => {
      questions.push(factory(bankIndex + 1, localIndex + 1));
    });
  });

  return questions.map((question, index) => ({
    ...question,
    id: `${bankKey}-${index + 1}`,
  }));
};

const run = async () => {
  await mkdir(outputDir, { recursive: true });

  await Promise.all(
    bankKeys.map(async (bankKey, index) => {
      const outputPath = path.join(outputDir, `${bankKey}.json`);
      const bank = buildMockBank(bankKey, index);
      await writeFile(outputPath, `${JSON.stringify(bank, null, 2)}\n`);
    }),
  );
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
