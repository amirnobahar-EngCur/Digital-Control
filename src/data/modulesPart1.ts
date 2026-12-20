import { CourseModule } from '../types/course';

export const MODULES_PART_1: CourseModule[] = [
  {
    id: 1,
    slug: 'discrete-time-signals-systems',
    title: 'Discrete-Time Signals and Dynamical Systems',
    shortTitle: 'DT Signals & Systems',
    part: 'Foundations & Transforms',
    summary:
      'Foundational representation of sequences, elementary discrete-time signals, system properties (linearity, shift-invariance, causality, stability), and difference-equation evolution.',
    learningObjectives: [
      'Express arbitrary discrete-time sequences as weighted sums of shifted unit impulses.',
      'Classify discrete-time dynamical systems by linearity, time-invariance, causality, and BIBO stability.',
      'Simulate first-order and second-order recursive difference equations from initial conditions.',
    ],
    simulatorId: 'signals-systems',
    simulatorTitle: 'Sequence & First-Order Recursive System Explorer',
    simulatorCaption:
      'Drive a causal discrete-time dynamical system y[k] = a·y[k−1] + b·x[k] with impulse, step, exponential, or sinusoidal inputs and inspect stability vs divergence.',
    diagramType: 'sampling-loop',
    theory: [
      {
        heading: 'Elementary Discrete-Time Sequences',
        body: 'A discrete-time signal $x[k]$ is defined only at integer sample indices $k \\in \\mathbb{Z}$, typically representing samples $x(kT)$ spaced by sampling period $T$. Every sequence can be decomposed using the Kronecker unit impulse $\\delta[k]$:',
        equations: [
          {
            label: 'Unit Impulse & Step',
            tex: '\\delta[k] = \\begin{cases} 1, & k = 0 \\\\ 0, & k \\neq 0 \\end{cases}, \\qquad u[k] = \\sum_{m=0}^{\\infty} \\delta[k-m]',
          },
          {
            label: 'Sifting Decomposition',
            tex: 'x[k] = \\sum_{m=-\\infty}^{\\infty} x[m]\\,\\delta[k - m]',
          },
        ],
        keyTakeaway:
          'Discrete-time sinusoids $x[k] = \\cos(\\Omega k)$ are periodic only when $\\Omega / (2\\pi)$ is rational, and distinct frequencies separated by $2\\pi$ produce identical sample sequences.',
      },
      {
        heading: 'System Properties & Convolution Sum',
        body: 'A system $\\mathcal{S}$ mapping $x[k] \\mapsto y[k]$ is Linear and Time-Invariant (LTI) if superposition holds and shifting the input shifts the output identically. Any causal LTI system is uniquely characterized by its impulse response $h[k] = \\mathcal{S}\\{\\delta[k]\\}$ via the convolution sum:',
        equations: [
          {
            label: 'LTI Convolution Sum',
            tex: 'y[k] = \\sum_{m=0}^{\\infty} h[m]\\,x[k - m] = h[k] * x[k]',
          },
          {
            label: 'BIBO Stability Condition',
            tex: '\\sum_{k=-\\infty}^{\\infty} |h[k]| < \\infty',
          },
        ],
        keyTakeaway:
          'An LTI system is causal iff $h[k] = 0$ for $k < 0$, and Bounded-Input Bounded-Output (BIBO) stable iff its impulse response is absolutely summable.',
      },
      {
        heading: 'Linear Constant-Coefficient Difference Equations',
        body: 'Physical controllers and digital filters are implemented recursively using finite memory delays:',
        equations: [
          {
            label: 'Nth-Order Difference Equation',
            tex: 'y[k] + \\sum_{i=1}^{N} a_i\\,y[k-i] = \\sum_{j=0}^{M} b_j\\,x[k-j]',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'm1-q1',
        difficulty: 'Foundational',
        prompt:
          'For the causal first-order system y[k] = a·y[k−1] + x[k] with y[−1] = 0, for which range of real parameter a is the system BIBO stable?',
        options: ['|a| < 1', 'a < 1', '|a| ≤ 1', 'a > 0'],
        correctIndex: 0,
        explanation:
          'The impulse response is h[k] = a^k u[k]. Its absolute sum ∑_{k=0}^∞ |a|^k converges to 1/(1−|a|) if and only if |a| < 1.',
      },
      {
        id: 'm1-q2',
        difficulty: 'Intermediate',
        prompt:
          'Suppose y[k] = x[k]·cos(0.2πk) + 2·x[k−1]. Which property does this system violate?',
        options: ['Time-invariance', 'Linearity', 'Causality', 'BIBO stability'],
        correctIndex: 0,
        explanation:
          'Superposition holds (linear), it uses only current and past inputs (causal), and bounded inputs give bounded outputs (BIBO stable). However, the explicit time-varying gain cos(0.2πk) breaks time-invariance.',
      },
      {
        id: 'm1-q3',
        difficulty: 'Intermediate',
        prompt:
          'Given h[k] = (0.5)^k u[k], what is the step response value y[2] when x[k] = u[k]?',
        options: ['1.75', '1.50', '1.25', '2.00'],
        correctIndex: 0,
        explanation:
          'y[2] = h[0] + h[1] + h[2] = 1 + 0.5 + 0.25 = 1.75.',
      },
    ],
  },
  {
    id: 2,
    slug: 'sampling-z-transform-difference-equations',
    title: 'Sampling, Z-Transform & Difference Equations',
    shortTitle: 'Sampling & Z-Transform',
    part: 'Foundations & Transforms',
    summary:
      'Ideal impulse sampling, Nyquist-Shannon anti-aliasing bounds, bilateral and unilateral Z-transforms, Region of Convergence, and analytical solution of difference equations.',
    learningObjectives: [
      'Predict aliased frequencies when sampling a continuous signal below the Nyquist rate.',
      'Compute Z-transforms of causal sequences and determine their Regions of Convergence (ROC).',
      'Solve linear difference equations with nonzero initial conditions using the unilateral Z-transform.',
    ],
    simulatorId: 'sampling-ztransform',
    simulatorTitle: 'Nyquist Sampling, Aliasing & Z-Plane ROC Visualizer',
    simulatorCaption:
      'Vary analog signal frequency f₀ and sampling rate fₛ to observe aliasing in real time, and inspect causal pole locations in the z-plane.',
    diagramType: 'sampling-loop',
    theory: [
      {
        heading: 'Impulse Sampling & Aliasing',
        body: 'Ideal sampling multiplies a continuous-time signal $x_c(t)$ by a Dirac comb with period $T = 1/f_s$. In the frequency domain, the spectrum replicates every $\\omega_s = 2\\pi / T$:',
        equations: [
          {
            label: 'Sampled Spectrum & Nyquist Criterion',
            tex: 'X^*(j\\omega) = \\frac{1}{T} \\sum_{n=-\\infty}^{\\infty} X_c\\big(j(\\omega - n\\omega_s)\\big), \\qquad f_s > 2 f_{\\max}',
          },
        ],
        keyTakeaway:
          'If $f_0 > f_s / 2$, the sampled points fold back to an apparent alias frequency $f_{\\text{alias}} = |f_0 - \\operatorname{round}(f_0/f_s) f_s|$.',
      },
      {
        heading: 'The Unilateral Z-Transform & Shift Properties',
        body: 'For causal control analysis starting at $k = 0$, the unilateral Z-transform maps time-domain sequences into complex rational functions of $z \\in \\mathbb{C}$:',
        equations: [
          {
            label: 'Unilateral Z-Transform',
            tex: 'X(z) = \\mathcal{Z}\\{x[k]\\} = \\sum_{k=0}^{\\infty} x[k]\\,z^{-k}, \\qquad \\mathcal{Z}\\{a^k u[k]\\} = \\frac{z}{z - a} \\; (|z| > |a|)',
          },
          {
            label: 'Time-Delay & Time-Advance Theorems',
            tex: '\\mathcal{Z}\\{x[k-1]\\} = z^{-1}X(z) + x[-1], \\qquad \\mathcal{Z}\\{x[k+1]\\} = z X(z) - z x[0]',
          },
        ],
      },
      {
        heading: 'Solving Difference Equations via Partial Fractions',
        body: 'Taking the unilateral Z-transform converts a linear difference equation into an algebraic equation in $z$. Expanding $Y(z)/z$ into partial fractions yields both the zero-input response (from $y[-1], y[-2]$) and zero-state response (from $u[k]$).',
        equations: [
          {
            label: 'Initial & Final Value Theorems',
            tex: 'x[0] = \\lim_{z \\to \\infty} X(z), \\qquad \\lim_{k \\to \\infty} x[k] = \\lim_{z \\to 1} (z - 1)X(z) \\; (\\text{poles inside } |z|<1)',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'm2-q1',
        difficulty: 'Foundational',
        prompt:
          'A 70 Hz sinusoid is sampled at fₛ = 100 Hz. What is the apparent aliased frequency reconstructed inside the principal Nyquist band [0, 50] Hz?',
        options: ['30 Hz', '70 Hz', '20 Hz', '40 Hz'],
        correctIndex: 0,
        explanation:
          'f_alias = |70 − 100| = 30 Hz. Since 70 Hz exceeds fₛ/2 = 50 Hz, it folds symmetrically across 50 Hz to 30 Hz.',
      },
      {
        id: 'm2-q2',
        difficulty: 'Intermediate',
        prompt:
          'What is the Z-transform of x[k] = k · (0.4)^k u[k]?',
        options: [
          '0.4 z / (z − 0.4)²',
          'z / (z − 0.4)²',
          '0.4 z² / (z − 0.4)²',
          'z / (z − 0.4)',
        ],
        correctIndex: 0,
        explanation:
          'Using the differentiation property Z{k x[k]} = −z dX(z)/dz applied to X(z) = z/(z−a), we obtain a·z / (z − a)² = 0.4z/(z−0.4)².',
      },
      {
        id: 'm2-q3',
        difficulty: 'Intermediate',
        prompt:
          'Using the Initial Value Theorem, if X(z) = (3z² − z) / (z² − 0.5z + 0.1), what is x[0]?',
        options: ['3', '−1', '0', '2.5'],
        correctIndex: 0,
        explanation:
          'x[0] = lim_{z→∞} X(z) = 3z² / z² = 3.',
      },
    ],
  },
  {
    id: 3,
    slug: 'realization-data-hold-zoh',
    title: 'Realization of DT Systems, Filters & Zero-Order Hold',
    shortTitle: 'Realization & Zero-Order Hold',
    part: 'Foundations & Transforms',
    summary:
      'Direct Form I, Canonical Direct Form II, Cascade and Parallel controller realizations, plus D/A signal reconstruction via the Zero-Order Hold (ZOH).',
    learningObjectives: [
      'Implement an arbitrary rational controller D(z) using minimum-memory Direct Form II.',
      'Compare Cascade and Parallel filter decompositions for numerical quantization robustness.',
      'Quantify the amplitude sinc roll-off and half-sample phase lag introduced by a Zero-Order Hold.',
    ],
    simulatorId: 'realization-zoh',
    simulatorTitle: 'Zero-Order Hold Reconstruction & Direct-II State Lab',
    simulatorCaption:
      'Compare analog reconstruction error and phase delay of a Zero-Order Hold across sampling periods T, alongside internal Direct-Form II state w[k].',
    diagramType: 'zoh-hold',
    theory: [
      {
        heading: 'Digital Controller Realization Structures',
        body: 'Given a proper rational controller $D(z) = \\frac{Y(z)}{U(z)} = \\frac{\\sum_{i=0}^M b_i z^{-i}}{1 + \\sum_{i=1}^N a_i z^{-i}}$, Direct Form I uses $M + N$ delay elements. Merging the pole and zero delay chains yields Canonical Direct Form II, requiring only $\\max(M, N)$ delay registers:',
        equations: [
          {
            label: 'Direct Form II Equations',
            tex: 'w[k] = u[k] - \\sum_{i=1}^{N} a_i w[k-i], \\qquad y[k] = \\sum_{j=0}^{M} b_j w[k-j]',
          },
        ],
        keyTakeaway:
          'High-order controllers ($N \\ge 4$) are sensitive to finite-wordlength coefficient quantization in Direct Form; factoring into second-order biquad Cascade or Parallel sections dramatically reduces pole drift.',
      },
      {
        heading: 'Data Hold Operation & Zero-Order Hold (ZOH)',
        body: 'A digital-to-analog converter (DAC) holds each discrete command $u[k]$ constant over the interval $[kT, (k+1)T)$. Its continuous-time impulse response is a rectangular pulse $g_{h0}(t) = u(t) - u(t-T)$:',
        equations: [
          {
            label: 'ZOH Transfer Function & Frequency Response',
            tex: 'G_{h0}(s) = \\frac{1 - e^{-sT}}{s}, \\qquad G_{h0}(j\\omega) = T\\,\\operatorname{sinc}\\!\\left(\\frac{\\omega T}{2\\pi}\\right) e^{-j\\omega T / 2}',
          },
        ],
        keyTakeaway:
          'A Zero-Order Hold introduces an effective pure time delay of $T/2$ seconds ($-\\omega T/2$ radians of phase lag), directly reducing closed-loop phase margin if $T$ is too large.',
      },
    ],
    practice: [
      {
        id: 'm3-q1',
        difficulty: 'Foundational',
        prompt:
          'At ω = ωₛ/2 (the Nyquist frequency, ωT = π), what is the exact phase lag introduced by a Zero-Order Hold?',
        options: ['−90°', '−180°', '−45°', '0°'],
        correctIndex: 0,
        explanation:
          'Phase of G_h0(jω) is −ωT/2. At ωT = π, the phase lag is −π/2 rad = −90°.',
      },
      {
        id: 'm3-q2',
        difficulty: 'Foundational',
        prompt:
          'How many unit delay registers (z⁻¹) are required to realize a 3rd-order IIR controller D(z) in Canonical Direct Form II?',
        options: ['3', '6', '4', '2'],
        correctIndex: 0,
        explanation:
          'Canonical Direct Form II shares the delay chain between poles and zeros, needing only max(N, M) = 3 delay elements.',
      },
      {
        id: 'm3-q3',
        difficulty: 'Intermediate',
        prompt:
          'Why are 6th-order digital filters typically implemented as three cascaded 2nd-order sections rather than a single Direct Form II structure?',
        options: [
          'Lower sensitivity of pole locations to finite-precision coefficient rounding',
          'Fewer multiplications per sample',
          'Eliminates the need for a Zero-Order Hold',
          'Converts an IIR filter into an FIR filter',
        ],
        correctIndex: 0,
        explanation:
          'Root sensitivity to polynomial coefficient perturbation grows rapidly with polynomial degree; cascading biquads confines perturbation to isolated conjugate pairs.',
      },
    ],
  },
  {
    id: 4,
    slug: 'pulse-transfer-functions',
    title: 'Pulse Transfer Functions',
    shortTitle: 'Pulse Transfer Functions',
    part: 'Transfer Functions & Stability',
    summary:
      'Starred transforms, ZOH-equivalent plant pulse transfer functions G(z), cascaded block-diagram reduction with samplers, and closed-loop pulse transfer functions.',
    learningObjectives: [
      'Derive the ZOH pulse transfer function G(z) = (1 − z⁻¹) Z{Gₚ(s)/s} for continuous plants.',
      'Distinguish between cascaded blocks separated by a sampler G₁(z)G₂(z) vs directly coupled continuous blocks G₁G₂(z).',
      'Compute closed-loop discrete transfer functions Y(z)/R(z) for varied sampler placements.',
    ],
    simulatorId: 'pulse-transfer',
    simulatorTitle: 'ZOH Pulse Transfer Function & Sampler Topology Lab',
    simulatorCaption:
      'Select a continuous plant Gₚ(s) and sampling period T to compute its exact ZOH pulse transfer function G(z), pole-zero map, and open/closed-loop response.',
    diagramType: 'closed-loop-pulse',
    theory: [
      {
        heading: 'ZOH Equivalent of a Continuous Plant',
        body: 'Because the DAC Zero-Order Hold precedes the continuous plant $G_p(s)$, the combined discrete-time mapping from $u[k]$ to sampled output $y(kT)$ is called the ZOH pulse transfer function:',
        equations: [
          {
            label: 'ZOH Plant Discretization Formula',
            tex: 'G(z) = \\mathcal{Z}\\left\\{\\frac{1 - e^{-sT}}{s} G_p(s)\\right\\} = (1 - z^{-1})\\,\\mathcal{Z}\\left\\{\\frac{G_p(s)}{s}\\right\\}',
          },
          {
            label: 'First-Order Plant Example',
            tex: 'G_p(s) = \\frac{K}{\\tau s + 1} \\implies G(z) = \\frac{K(1 - e^{-T/\\tau})}{z - e^{-T/\\tau}}',
          },
        ],
      },
      {
        heading: 'Cascaded Blocks & Sampler Placement',
        body: 'In sampled-data block diagrams, the presence or absence of an intermediate sampler changes the pulse transfer function fundamentally:',
        equations: [
          {
            label: 'With vs Without Intermediate Sampler',
            tex: '\\text{Sampler between } G_1, G_2: \\; Y(z) = G_1(z) G_2(z) U(z) \\neq \\overline{G_1 G_2}(z)\\, U(z)',
          },
        ],
        keyTakeaway:
          'When a digital controller $D(z)$ drives a ZOH+plant $G(z)$ in unity feedback, the closed-loop pulse transfer function is $T(z) = \\frac{D(z)G(z)}{1 + D(z)G(z)}$.',
      },
    ],
    practice: [
      {
        id: 'm4-q1',
        difficulty: 'Intermediate',
        prompt:
          'Find the ZOH pulse transfer function G(z) for a pure integrator plant Gₚ(s) = 1/s with sampling period T.',
        options: ['T / (z − 1)', '1 / (z − 1)', 'T z / (z − 1)²', '(1 − z⁻¹) / T'],
        correctIndex: 0,
        explanation:
          'Gₚ(s)/s = 1/s², whose Z-transform is Tz/(z−1)². Multiplying by (1 − z⁻¹) = (z−1)/z gives T/(z−1).',
      },
      {
        id: 'm4-q2',
        difficulty: 'Intermediate',
        prompt:
          'For two continuous blocks G₁(s) and G₂(s) wired directly in series with NO sampler between them, what is the overall pulse transfer function?',
        options: [
          'Z{G₁(s)G₂(s)} = G₁G₂(z)',
          'G₁(z) · G₂(z)',
          'G₁(z) + G₂(z)',
          'G₁(z) / (1 + G₂(z))',
        ],
        correctIndex: 0,
        explanation:
          'Without a sampler between G₁(s) and G₂(s), continuous-time convolution occurs first, so you must compute Z{G₁(s)G₂(s)} rather than multiplying G₁(z)G₂(z).',
      },
      {
        id: 'm4-q3',
        difficulty: 'Foundational',
        prompt:
          'When Gₚ(s) = 1/(s+a) is discretized with ZOH at period T, where is the pole of G(z) located?',
        options: ['z = e^(−aT)', 'z = −a', 'z = 1 − aT', 'z = e^(aT)'],
        correctIndex: 0,
        explanation:
          'Continuous poles sᵢ always map under ZOH to zᵢ = e^(sᵢT). Thus s = −a maps to z = e^(−aT).',
      },
    ],
  },
  {
    id: 5,
    slug: 'transformations-stability-jury',
    title: 'CT-to-DT Transformations & Stability of DT Systems',
    shortTitle: 's-to-z Maps & Jury Stability',
    part: 'Transfer Functions & Stability',
    summary:
      'Conformal mapping z = e^{sT}, Euler & Tustin (Bilinear) approximations with frequency pre-warping, and the algebraic Jury Stability Criterion for arbitrary polynomials.',
    learningObjectives: [
      'Map continuous-time stability, damping ratio, and natural frequency curves from the s-plane into the z-plane.',
      'Convert analog controllers C(s) into digital controllers C(z) using Forward/Backward Euler and Tustin.',
      'Apply the Jury Stability Test to determine whether all roots of P(z) lie strictly inside |z| < 1.',
    ],
    simulatorId: 's-to-z-jury',
    simulatorTitle: 's-to-z Conformal Mapper & Interactive Jury Stability Table',
    simulatorCaption:
      'Tune characteristic polynomial coefficients (a₂, a₁, a₀) or a continuous damping pole s = −ζωₙ ± jωd to verify the Jury table rows and unit-disk containment.',
    diagramType: 's-z-mapping',
    theory: [
      {
        heading: 's-Plane to z-Plane Mapping & Discretization Rules',
        body: 'Under exact sampling $z = e^{sT}$, the open left-half $s$-plane ($\\operatorname{Re}(s) < 0$) maps into the interior of the unit circle $|z| < 1$. Common algebraic approximations replace $s$ with a rational function of $z$:',
        equations: [
          {
            label: 'Euler & Tustin (Bilinear) Approximations',
            tex: 's_{\\text{Fwd}} = \\frac{z - 1}{T}, \\qquad s_{\\text{Bwd}} = \\frac{z - 1}{T z}, \\qquad s_{\\text{Tustin}} = \\frac{2}{T}\\frac{z - 1}{z + 1}',
          },
        ],
        keyTakeaway:
          'Forward Euler can map a stable $s$-plane pole outside $|z|=1$ if $T$ is too large. Both Backward Euler and Tustin guarantee that any stable LHP pole maps inside $|z| < 1$.',
      },
      {
        heading: 'The Jury Stability Criterion',
        body: 'For a real characteristic polynomial $P(z) = a_n z^n + a_{n-1} z^{n-1} + \\dots + a_0$ with $a_n > 0$, all roots lie strictly inside the unit disk $|z| < 1$ if and only if:',
        equations: [
          {
            label: 'Necessary & Jury Table Conditions',
            tex: 'P(1) > 0, \\quad (-1)^n P(-1) > 0, \\quad |a_0| < a_n, \\quad |b_0| > |b_{n-1}|, \\; \\dots',
          },
        ],
        keyTakeaway:
          'For a 2nd-order polynomial $z^2 + a_1 z + a_0$, the exact stability triangle is simply $a_0 < 1$, $1 + a_1 + a_0 > 0$, and $1 - a_1 + a_0 > 0$.',
      },
    ],
    practice: [
      {
        id: 'm5-q1',
        difficulty: 'Intermediate',
        prompt:
          'Using the 2nd-order Jury stability triangle for P(z) = z² + a₁z + 0.6, what is the valid stability range for a₁?',
        options: ['−1.6 < a₁ < 1.6', '−0.6 < a₁ < 0.6', '−1 < a₁ < 1', '0 < a₁ < 1.6'],
        correctIndex: 0,
        explanation:
          'With a₀ = 0.6 < 1: P(1) = 1 + a₁ + 0.6 > 0 ⇒ a₁ > −1.6, and P(−1) = 1 − a₁ + 0.6 > 0 ⇒ a₁ < 1.6.',
      },
      {
        id: 'm5-q2',
        difficulty: 'Foundational',
        prompt:
          'Which s-to-z discretization method maps the entire imaginary axis jω in the s-plane onto the unit circle |z| = 1 without aliasing, at the cost of frequency warping?',
        options: ['Tustin (Bilinear) Transform', 'Forward Euler', 'Backward Euler', 'Impulse Invariance'],
        correctIndex: 0,
        explanation:
          'Tustin s = (2/T)(z−1)/(z+1) is a Möbius transform mapping the entire jω axis bijectively onto |z| = 1 via ω_d = (2/T) tan(ω_a T / 2).',
      },
      {
        id: 'm5-q3',
        difficulty: 'Design',
        prompt:
          'A continuous pole at s = −2 is discretized with Forward Euler using T = 1.2 s. Where does the discrete pole land, and is it stable?',
        options: [
          'z = −1.4 (Unstable)',
          'z = 0.29 (Stable)',
          'z = −0.4 (Stable)',
          'z = 1.4 (Unstable)',
        ],
        correctIndex: 0,
        explanation:
          'Forward Euler maps s → z = 1 + sT = 1 + (−2)(1.2) = −1.4, which lies outside the unit circle (|−1.4| > 1) and is unstable.',
      },
    ],
  },
  {
    id: 6,
    slug: 'steady-state-response-disturbances',
    title: 'Steady-State Response & Disturbance Rejection',
    shortTitle: 'Steady-State & Disturbances',
    part: 'Transfer Functions & Stability',
    summary:
      'Discrete Final Value Theorem, static position/velocity/acceleration error constants (Kp, Kv, Ka), System Type classification, and disturbance rejection via integral control.',
    learningObjectives: [
      'Compute steady-state tracking errors for discrete step, ramp, and parabolic commands.',
      'Relate the number of open-loop integrators at z = 1 (System Type) to steady-state error.',
      'Analyze how controller poles at z = 1 ahead of a load disturbance D(z) eliminate steady-state disturbance offset.',
    ],
    simulatorId: 'steady-state-disturbance',
    simulatorTitle: 'Tracking Error & Load Disturbance Rejection Lab',
    simulatorCaption:
      'Switch between Step and Ramp references, inject a step load disturbance at k = 25, and adjust proportional (Kp) and integral (Ki) digital gains.',
    diagramType: 'disturbance-loop',
    theory: [
      {
        heading: 'Static Error Constants & System Type',
        body: 'In a stable unity-feedback loop with open-loop transfer function $L(z) = D(z)G(z)$, the number of poles $N$ located exactly at $z = 1$ defines the **System Type**. Applying the Final Value Theorem to $E(z) = R(z) / (1 + L(z))$ yields:',
        equations: [
          {
            label: 'Discrete Error Constants',
            tex: 'K_p = \\lim_{z\\to 1} L(z), \\quad K_v = \\frac{1}{T}\\lim_{z\\to 1} (z-1)L(z), \\quad K_a = \\frac{1}{T^2}\\lim_{z\\to 1} (z-1)^2 L(z)',
          },
          {
            label: 'Steady-State Errors (Step, Ramp, Parabolic)',
            tex: 'e_{\\text{step}} = \\frac{1}{1 + K_p}, \\qquad e_{\\text{ramp}} = \\frac{T}{K_v T} = \\frac{1}{K_v}, \\qquad e_{\\text{parab}} = \\frac{1}{K_a}',
          },
        ],
        keyTakeaway:
          'A Type 1 system (one pole at $z=1$) tracks a step with zero steady-state error and tracks a unit ramp $r[k] = kT$ with finite error $1/K_v$.',
      },
      {
        heading: 'Response to Load Disturbances',
        body: 'When a step disturbance $D(z) = d_0 z / (z - 1)$ enters between the controller $C(z)$ and plant $G(z)$, the output sensitivity is:',
        equations: [
          {
            label: 'Disturbance-to-Output Transfer Function',
            tex: '\\frac{Y(z)}{D(z)} = \\frac{G(z)}{1 + C(z)G(z)} \\implies y_{ss,d} = \\lim_{z\\to 1} \\frac{d_0 G(z)}{1 + C(z)G(z)}',
          },
        ],
        keyTakeaway:
          'Even if the plant $G(z)$ has a pole at $z = 1$, a proportional controller $C(z) = K_p$ leaves nonzero steady-state disturbance error $d_0 / K_p$. Only an integrator inside $C(z)$ ahead of the disturbance forces $y_{ss,d} = 0$.',
      },
    ],
    practice: [
      {
        id: 'm6-q1',
        difficulty: 'Foundational',
        prompt:
          'An open-loop discrete system has L(z) = 0.5(z + 0.2) / [(z − 1)(z − 0.6)] with T = 0.1 s. What is the steady-state error to a unit step reference?',
        options: ['0', '0.5', '0.1', '0.67'],
        correctIndex: 0,
        explanation:
          'L(z) has one pole at z = 1 (Type 1), so Kp = lim_{z→1} L(z) = ∞, giving e_step = 1/(1 + Kp) = 0.',
      },
      {
        id: 'm6-q2',
        difficulty: 'Intermediate',
        prompt:
          'For the same Type 1 system L(z) = 0.5(z + 0.2) / [(z − 1)(z − 0.6)] with T = 0.1 s, what is the velocity error constant Kv?',
        options: ['15 s⁻¹', '1.5 s⁻¹', '0.6 s⁻¹', '3.0 s⁻¹'],
        correctIndex: 0,
        explanation:
          'Kv = (1/T) lim_{z→1} (z−1)L(z) = (1/0.1) · [0.5(1.2) / (1 − 0.6)] = 10 · (0.6 / 0.4) = 15 s⁻¹.',
      },
      {
        id: 'm6-q3',
        difficulty: 'Design',
        prompt:
          'A constant load torque disturbance enters at the motor plant input. Which digital controller eliminates the steady-state position offset?',
        options: [
          'PI controller C(z) = Kp + Ki·T·z/(z − 1)',
          'Pure proportional gain C(z) = Kp',
          'PD lead compensator C(z) = K(z − 0.2)/(z + 0.4)',
          'Increasing sampling frequency without integral action',
        ],
        correctIndex: 0,
        explanation:
          'An integrator (pole at z = 1) inside C(z) upstream of the disturbance drives the steady-state disturbance transfer function to zero.',
      },
    ],
  },
];
