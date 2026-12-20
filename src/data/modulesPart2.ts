import { CourseModule } from '../types/course';

export const MODULES_PART_2: CourseModule[] = [
  {
    id: 7,
    slug: 'discrete-root-locus',
    title: 'Root Locus in Discrete-Time Systems',
    shortTitle: 'Root Locus',
    part: 'Frequency & Root Locus Design',
    summary:
      'Geometric locus of closed-loop poles as loop gain K varies from 0 to infinity, z-plane stability boundary crossing K_max, and lead/lag compensation.',
    learningObjectives: [
      'Apply the magnitude and angle conditions of 1 + K·G(z)H(z) = 0.',
      'Construct real-axis segments, asymptotes, and breakaway points in the z-plane.',
      'Determine the critical gain K_max where root locus branches exit the unit circle |z| = 1.',
    ],
    simulatorId: 'root-locus',
    simulatorTitle: 'Interactive z-Plane Root Locus & Gain Tuner',
    simulatorCaption:
      'Sweep loop gain K and optional lead zero z₀ to trace closed-loop poles along the locus inside the unit disk and inspect the resulting step response.',
    diagramType: 'root-locus-loop',
    theory: [
      {
        heading: 'Magnitude & Angle Conditions',
        body: 'The closed-loop poles of a unity-feedback system satisfy the characteristic equation $1 + K L(z) = 0$. Exactly the same geometric construction rules from continuous-time control apply in the $z$-plane:',
        equations: [
          {
            label: 'Angle & Magnitude Conditions (K > 0)',
            tex: '\\angle L(z) = (2q + 1)\\,180^\\circ, \\qquad K = \\frac{1}{|L(z)|}',
          },
        ],
        keyTakeaway:
          'While construction rules in $z$ match those in $s$, performance interpretation changes completely: stability requires $|z| < 1$ rather than $\\operatorname{Re}(s) < 0$.',
      },
      {
        heading: 'Constant Damping & Natural Frequency Contours',
        body: 'In the $z$-plane, constant damping ratio $\\zeta$ maps to logarithmic spirals $z = e^{-\\zeta \\omega_n T} e^{\\pm j \\omega_n T \\sqrt{1-\\zeta^2}}$, while constant settling time maps to concentric circles $|z| = r$. Placing a lead zero inside the unit circle bends branches inward toward faster, better-damped poles.',
        equations: [
          {
            label: 'Critical Gain at Unit Circle Crossing',
            tex: '1 + K_{\\max} L(e^{j\\omega T}) = 0 \\implies |z_{\\text{cl}}| = 1',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'm7-q1',
        difficulty: 'Foundational',
        prompt:
          'For L(z) = 1 / [(z − 1)(z − 0.5)], which intervals on the real axis belong to the Root Locus for K > 0?',
        options: ['[0.5, 1.0]', '(−∞, 0.5] and [1.0, ∞)', '[−1.0, 0.5]', '(1.0, ∞)'],
        correctIndex: 0,
        explanation:
          'By the odd-count rule to the right on the real axis, only the segment between z = 0.5 and z = 1 has an odd number (1) of open-loop poles/zeros to its right.',
      },
      {
        id: 'm7-q2',
        difficulty: 'Intermediate',
        prompt:
          'What is the breakaway point on the real axis for L(z) = 1 / [(z − 1)(z − 0.5)]?',
        options: ['z = 0.75', 'z = 0.50', 'z = 0.67', 'z = 0.85'],
        correctIndex: 0,
        explanation:
          'K(z) = −(z−1)(z−0.5) = −(z² − 1.5z + 0.5). Setting dK/dz = −(2z − 1.5) = 0 gives z = 0.75.',
      },
      {
        id: 'm7-q3',
        difficulty: 'Design',
        prompt:
          'What is the maximum stabilizing gain K_max for L(z) = 1 / [(z − 1)(z − 0.5)] before the closed-loop poles exit the unit circle?',
        options: ['K_max = 0.5', 'K_max = 1.5', 'K_max = 2.0', 'K_max = 0.25'],
        correctIndex: 0,
        explanation:
          'Characteristic polynomial is z² − 1.5z + (0.5 + K) = 0. By Jury stability, a₀ = 0.5 + K < 1 ⇒ K < 0.5 (and P(−1) = 3 + K > 0, P(1) = K > 0). Thus K_max = 0.5.',
      },
    ],
  },
  {
    id: 8,
    slug: 'frequency-response-margins',
    title: 'Frequency Response, Phase & Gain Margins',
    shortTitle: 'Frequency & Margins',
    part: 'Frequency & Root Locus Design',
    summary:
      'Evaluating G(e^{jωT}) along the unit circle up to the Nyquist frequency ω_s/2, Bode and Nyquist stability margins (GM, PM), and w-plane lead/lag design.',
    learningObjectives: [
      'Compute magnitude |G(e^{jωT})| and phase ∠G(e^{jωT}) across 0 ≤ ω ≤ π/T.',
      'Measure Gain Margin (GM) and Phase Margin (PM) from discrete Bode diagrams.',
      'Predict closed-loop step overshoot and stability robustness directly from Phase Margin.',
    ],
    simulatorId: 'frequency-margins',
    simulatorTitle: 'Discrete Bode Analyzer & Stability Margin Lab',
    simulatorCaption:
      'Adjust loop gain K, sampling period T, and lead/lag phase compensation to observe live Gain Margin, Phase Margin, and closed-loop step damping.',
    diagramType: 'bode-margins',
    theory: [
      {
        heading: 'Discrete-Time Frequency Response',
        body: 'The steady-state sinusoidal response of a stable discrete-time system $G(z)$ to input $x[k] = \\cos(\\omega k T)$ is obtained by evaluating $G(z)$ on the upper half of the unit circle $z = e^{j\\omega T}$ from $\\omega = 0$ up to the Nyquist limit $\\omega_N = \\pi / T$:',
        equations: [
          {
            label: 'Frequency Response & Periodicity',
            tex: 'G(e^{j\\omega T}) = |G(e^{j\\omega T})|\\,e^{j\\phi(\\omega)}, \\qquad G\\big(e^{j(\\omega + \\omega_s)T}\\big) = G(e^{j\\omega T})',
          },
        ],
      },
      {
        heading: 'Gain Margin (GM) & Phase Margin (PM)',
        body: 'Relative stability is quantified by how far the open-loop Nyquist curve stays from the critical point $-1 + j0$:',
        equations: [
          {
            label: 'Gain & Phase Margin Definitions',
            tex: '\\text{PM} = 180^\\circ + \\angle L(e^{j\\omega_{gc} T}), \\qquad \\text{GM}_{\\text{dB}} = -20\\log_{10}|L(e^{j\\omega_{pc} T})|',
          },
        ],
        keyTakeaway:
          'A Phase Margin of $45^\\circ\\text{--}60^\\circ$ and Gain Margin $> 6\\text{ dB}$ typically deliver well-damped step responses, while increasing $T$ erodes Phase Margin by $\\approx \\omega_{gc} T / 2$ radians.',
      },
    ],
    practice: [
      {
        id: 'm8-q1',
        difficulty: 'Foundational',
        prompt:
          'Over what frequency interval must a discrete-time Bode plot be evaluated to capture all unique frequency behavior?',
        options: ['0 ≤ ω ≤ π/T (up to ωₛ/2)', '0 ≤ ω ≤ 2π/T', '0 ≤ ω ≤ ∞', '0 ≤ ω ≤ 1/T'],
        correctIndex: 0,
        explanation:
          'Because z = e^{jωT} is conjugate symmetric and periodic with period ωₛ = 2π/T, the unique frequency range is [0, π/T].',
      },
      {
        id: 'm8-q2',
        difficulty: 'Intermediate',
        prompt:
          'At the gain crossover frequency (|L(e^{jωT})| = 1, i.e., 0 dB), the open-loop phase is −132°. What is the Phase Margin?',
        options: ['48°', '−48°', '132°', '32°'],
        correctIndex: 0,
        explanation:
          'PM = 180° + (−132°) = 48°.',
      },
      {
        id: 'm8-q3',
        difficulty: 'Intermediate',
        prompt:
          'At the phase crossover frequency (∠L = −180°), the open-loop magnitude is |L| = 0.5. What is the Gain Margin in dB?',
        options: ['+6.02 dB', '−6.02 dB', '+3.01 dB', '+2.00 dB'],
        correctIndex: 0,
        explanation:
          'GM = 1/|L| = 2, and 20 log10(2) ≈ +6.02 dB.',
      },
    ],
  },
  {
    id: 9,
    slug: 'state-space-representation-dt',
    title: 'State-Space Representation of Discrete-Time Systems',
    shortTitle: 'DT State-Space',
    part: 'State-Space & Observers',
    summary:
      'State vectors, transition matrix A, input/output matrices (B, C, D), controllable/observable/diagonal canonical forms, similarity transformations, and resolvent (zI − A)⁻¹.',
    learningObjectives: [
      'Convert any proper pulse transfer function G(z) into Controllable and Observable canonical state-space realizations.',
      'Compute the state trajectory x[k] = A^k x[0] + ∑ A^{k−1−j} B u[j] and pulse transfer matrix C(zI−A)⁻¹B + D.',
      'Apply similarity transformations z[k] = P⁻¹ x[k] while preserving system eigenvalues and transfer function.',
    ],
    simulatorId: 'dt-state-space',
    simulatorTitle: 'Discrete State-Space Phase Portrait & Trajectory Lab',
    simulatorCaption:
      'Edit eigenvalues/coupling of the 2×2 transition matrix A and initial state x[0] to observe discrete state trajectories in both phase space (x₁ vs x₂) and sample time.',
    diagramType: 'dt-state-space',
    theory: [
      {
        heading: 'Discrete-Time State Equations & Solution',
        body: 'Internal system dynamics are modeled by a first-order vector recurrence over state $x[k] \\in \\mathbb{R}^n$:',
        equations: [
          {
            label: 'DT LTI State-Space Model',
            tex: 'x[k+1] = A x[k] + B u[k], \\qquad y[k] = C x[k] + D u[k]',
          },
          {
            label: 'Complete Discrete Solution & Transfer Function',
            tex: 'x[k] = A^k x[0] + \\sum_{j=0}^{k-1} A^{k-1-j} B u[j], \\qquad G(z) = C(zI - A)^{-1} B + D',
          },
        ],
      },
      {
        heading: 'Canonical Forms & Similarity Invariance',
        body: 'Every minimal SISO transfer function $G(z) = \\frac{b_1 z + b_0}{z^2 + a_1 z + a_0}$ admits a direct Controllable Canonical realization. Under any invertible change of basis $\\tilde{x} = P^{-1}x$, we obtain $\\tilde{A} = P^{-1}AP, \\tilde{B} = P^{-1}B, \\tilde{C} = CP$, leaving eigenvalues and $G(z)$ invariant.',
        equations: [
          {
            label: 'Controllable Canonical Form (2nd Order)',
            tex: 'A_c = \\begin{bmatrix} 0 & 1 \\\\ -a_0 & -a_1 \\end{bmatrix}, \\quad B_c = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}, \\quad C_c = \\begin{bmatrix} b_0 & b_1 \\end{bmatrix}',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'm9-q1',
        difficulty: 'Foundational',
        prompt:
          'What is the discrete state transition matrix Ψ(k) for x[k+1] = A x[k] with u[k] = 0?',
        options: ['A^k', 'e^(Ak)', '(zI − A)⁻¹', 'k · A'],
        correctIndex: 0,
        explanation:
          'By repeated substitution x[1] = Ax[0], x[2] = A²x[0], ..., x[k] = A^k x[0].',
      },
      {
        id: 'm9-q2',
        difficulty: 'Intermediate',
        prompt:
          'Which quantities remain strictly invariant under a state similarity transformation x̃ = P⁻¹x?',
        options: [
          'Eigenvalues of A and the transfer function G(z)',
          'All entries of matrices A, B, and C',
          'Initial state vector components x₁[0], x₂[0]',
          'Only the D feedthrough matrix',
        ],
        correctIndex: 0,
        explanation:
          'det(zI − P⁻¹AP) = det(zI − A) and C(zI−A)⁻¹B is unchanged, whereas individual entries of A, B, C change with basis.',
      },
      {
        id: 'm9-q3',
        difficulty: 'Intermediate',
        prompt:
          'Given A = [[0, 1], [−0.12, 0.7]], what are the system poles (eigenvalues of A)?',
        options: ['0.3 and 0.4', '−0.3 and −0.4', '0.12 and 0.7', '0.6 and 0.2'],
        correctIndex: 0,
        explanation:
          'In companion form, det(zI − A) = z² − 0.7z + 0.12 = (z − 0.3)(z − 0.4), giving eigenvalues 0.3 and 0.4.',
      },
    ],
  },
  {
    id: 10,
    slug: 'ct-discretization-asymptotic-bibo',
    title: 'CT Solution, Discretization, Asymptotic & BIBO Stability',
    shortTitle: 'Discretization & Stability',
    part: 'State-Space & Observers',
    summary:
      'Solution of continuous-time state equations via e^{At}, exact ZOH discretization (Φ, Γ), Lyapunov/eigenvalue asymptotic stability, and BIBO vs internal stability.',
    learningObjectives: [
      'Compute exact ZOH discrete matrices Φ = e^{AT} and Γ = (∫₀^T e^{Aτ} dτ)B from continuous (A, B).',
      'Distinguish internal asymptotic stability (all |λᵢ(Φ)| < 1) from external BIBO stability.',
      'Identify hidden unstable modes caused by pole-zero cancellations.',
    ],
    simulatorId: 'ct-discretization-stability',
    simulatorTitle: 'Continuous-to-Discrete ZOH State Matrix & Stability Lab',
    simulatorCaption:
      'Vary continuous plant damping ζ, natural frequency ωₙ, and sampling period T to compute exact Φ = e^{AT} and Γ, comparing exact ZOH against Euler approximation.',
    diagramType: 'discretization-bridge',
    theory: [
      {
        heading: 'Solution & Exact ZOH Discretization of CT State-Space',
        body: 'The continuous-time state trajectory $x(t) = e^{At}x(0) + \\int_0^t e^{A(t-\\tau)} B u(\\tau)\\,d\\tau$ evaluated at $t = (k+1)T$ with constant $u(\\tau) = u[k]$ on $[kT, (k+1)T)$ gives the exact discrete equivalent:',
        equations: [
          {
            label: 'Exact ZOH State Discretization',
            tex: '\\Phi = e^{AT} = \\sum_{m=0}^{\\infty} \\frac{(AT)^m}{m!}, \\qquad \\Gamma = \\left(\\int_0^T e^{A\\tau}\\,d\\tau\\right) B',
          },
        ],
        keyTakeaway:
          'When $A$ is invertible, $\\Gamma = A^{-1}(\\Phi - I)B$. When $A$ is singular (e.g., double integrator), the power series $\\Gamma = (IT + \\frac{1}{2!}AT^2 + \\dots)B$ always works.',
      },
      {
        heading: 'Asymptotic Stability vs BIBO Stability',
        body: 'Internal asymptotic stability requires every eigenvalue of $\\Phi$ to satisfy $|\\lambda_i(\\Phi)| < 1$ (equivalently $A^k \\to 0$ as $k\\to\\infty$). BIBO stability only inspects the input-output transfer function poles:',
        equations: [
          {
            label: 'Stability Hierarchy',
            tex: '\\text{Asymptotically Stable } (|\\lambda_i(\\Phi)| < 1) \\implies \\text{BIBO Stable } (\\text{poles of } G(z) \\text{ in } |z|<1)',
          },
        ],
        keyTakeaway:
          'The converse fails if an unstable mode is uncontrollable or unobservable: pole-zero cancellation hides it from $G(z)$, making the system BIBO stable yet internally unstable!',
      },
    ],
    practice: [
      {
        id: 'm10-q1',
        difficulty: 'Intermediate',
        prompt:
          'For the continuous double integrator dx₁/dt = x₂, dx₂/dt = u under ZOH with period T, what is the discrete state transition matrix Φ = e^{AT}?',
        options: [
          '[[1, T], [0, 1]]',
          '[[1, 0], [T, 1]]',
          '[[e^T, 0], [0, e^T]]',
          '[[1, T²/2], [0, 1]]',
        ],
        correctIndex: 0,
        explanation:
          'Since A = [[0, 1], [0, 0]] satisfies A² = 0, the matrix exponential truncates to I + AT = [[1, T], [0, 1]]. (Note Γ = [T²/2, T]^T).',
      },
      {
        id: 'm10-q2',
        difficulty: 'Intermediate',
        prompt:
          'A discrete system has eigenvalues λ₁ = 0.4 and λ₂ = 1.2, where the λ₂ = 1.2 mode is unobservable from output y[k]. Which statement is true?',
        options: [
          'It can be BIBO stable from u to y, yet it is internally unstable.',
          'It is both asymptotically stable and BIBO stable.',
          'It is neither BIBO stable nor internally stable.',
          'Unobservable modes never grow over time.',
        ],
        correctIndex: 0,
        explanation:
          'Because λ₂ = 1.2 cancels in C(zI−Φ)⁻¹Γ, G(z) has only pole 0.4 (BIBO stable), while x[k] diverges internally along the 1.2 eigenvector.',
      },
      {
        id: 'm10-q3',
        difficulty: 'Foundational',
        prompt:
          'Which condition guarantees asymptotic stability of x[k+1] = Φx[k]?',
        options: [
          'All eigenvalues of Φ satisfy |λᵢ| < 1',
          'All eigenvalues of Φ have Re(λᵢ) < 0',
          'det(Φ) < 1',
          'trace(Φ) < 1',
        ],
        correctIndex: 0,
        explanation:
          'In discrete time, Φ^k → 0 iff the spectral radius ρ(Φ) = max_i |λᵢ(Φ)| < 1.',
      },
    ],
  },
  {
    id: 11,
    slug: 'reachability-controllability-pole-placement',
    title: 'Reachability, Controllability, Observability & Pole Placement',
    shortTitle: 'Controllability & Pole Placement',
    part: 'State-Space & Observers',
    summary:
      'Kalman controllability/reachability and observability matrices, deadbeat control, and full state-feedback u[k] = −Kx[k] + Nᵣr[k] via Ackermann’s formula.',
    learningObjectives: [
      'Test full state reachability/controllability and observability using Kalman rank matrices.',
      'Compute feedback gain K to assign closed-loop eigenvalues of (Φ − ΓK) anywhere using Ackermann’s formula.',
      'Include reference feedforward scaling Nᵣ to achieve zero steady-state tracking error.',
    ],
    simulatorId: 'controllability-pole-placement',
    simulatorTitle: 'Ackermann State-Feedback Pole Placement Simulator',
    simulatorCaption:
      'Drag desired closed-loop pole radius r and angle θ (including r = 0 deadbeat) to compute K and Nᵣ live via Ackermann’s formula and inspect control effort u[k].',
    diagramType: 'state-feedback',
    theory: [
      {
        heading: 'Kalman Reachability & Observability Criteria',
        body: 'In discrete time, a system $(\\Phi, \\Gamma, C)$ of order $n$ is completely **reachable** (able to steer $x[0]=0$ to any $x_{\\text{target}}$ in $n$ steps) and completely **observable** (able to reconstruct $x[0]$ from $n$ outputs) iff the Kalman matrices have full rank $n$:',
        equations: [
          {
            label: 'Controllability & Observability Matrices',
            tex: '\\mathcal{C} = \\begin{bmatrix} \\Gamma & \\Phi\\Gamma & \\dots & \\Phi^{n-1}\\Gamma \\end{bmatrix}, \\qquad \\mathcal{O} = \\begin{bmatrix} C \\\\ C\\Phi \\\\ \\vdots \\\\ C\\Phi^{n-1} \\end{bmatrix}',
          },
        ],
        keyTakeaway:
          'If $\\Phi$ is invertible, reachability and controllability to the origin are equivalent; if $\\Phi$ is singular, a state can be controllable to $0$ without being reachable from $0$.',
      },
      {
        heading: 'State-Feedback & Ackermann’s Formula',
        body: 'Applying linear state feedback $u[k] = -Kx[k] + N_r r[k]$ shifts the closed-loop transition matrix to $\\Phi_{\\text{cl}} = \\Phi - \\Gamma K$. Whenever $\\operatorname{rank}(\\mathcal{C}) = n$, **Ackermann’s formula** computes the exact gain $K$ for any desired characteristic polynomial $\\alpha_c(z) = \\det(zI - (\\Phi - \\Gamma K))$:',
        equations: [
          {
            label: 'Ackermann’s Pole Placement & Reference Gain',
            tex: 'K = \\begin{bmatrix} 0 & \\dots & 0 & 1 \\end{bmatrix} \\mathcal{C}^{-1}\\,\\alpha_c(\\Phi), \\qquad N_r = \\frac{1}{C(I - \\Phi + \\Gamma K)^{-1}\\Gamma}',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'm11-q1',
        difficulty: 'Intermediate',
        prompt:
          'What special behavior occurs in discrete-time state feedback when all closed-loop poles are placed at z = 0 (αc(z) = zⁿ)?',
        options: [
          'Deadbeat response: the state reaches zero in at most n samples',
          'The system becomes marginally stable',
          'Steady-state error becomes infinite',
          'The observer gain becomes zero',
        ],
        correctIndex: 0,
        explanation:
          'When all eigenvalues of (Φ − ΓK) are zero, by Cayley-Hamilton (Φ − ΓK)^n = 0, driving any initial state error to exact zero in ≤ n steps (typically with large initial u[k]).',
      },
      {
        id: 'm11-q2',
        difficulty: 'Foundational',
        prompt:
          'For Φ = [[1, 0.1], [0, 1]] and Γ = [0.005, 0.1]ᵀ, is the system reachable?',
        options: [
          'Yes, det(C) = −0.01 ≠ 0 so rank(C) = 2',
          'No, rank(C) = 1 because Φ has repeated eigenvalues at 1',
          'No, because Φ is upper triangular',
          'Cannot be determined without C matrix',
        ],
        correctIndex: 0,
        explanation:
          'ΦΓ = [0.015, 0.1]ᵀ, so C = [[0.005, 0.015], [0.1, 0.1]], whose determinant is 0.0005 − 0.0015 = −0.001 ≠ 0 (full rank 2).',
      },
      {
        id: 'm11-q3',
        difficulty: 'Design',
        prompt:
          'Why is a feedforward gain Nᵣ used in u[k] = −Kx[k] + Nᵣ r[k] instead of simply u[k] = −Kx[k] + r[k]?',
        options: [
          'To scale the DC closed-loop gain to 1 for zero steady-state step tracking error',
          'To relocate closed-loop poles closer to the origin',
          'To make an unobservable system observable',
          'To eliminate the need for a Zero-Order Hold',
        ],
        correctIndex: 0,
        explanation:
          'State feedback shifts the closed-loop poles, which changes the DC gain C(I − Φ + ΓK)⁻¹Γ away from 1; Nᵣ restores unity DC gain without altering closed-loop poles.',
      },
    ],
  },
  {
    id: 12,
    slug: 'discrete-observer-closed-loop',
    title: 'Discrete-Time Observer & Closed-Loop Observer-Feedback',
    shortTitle: 'Observers & Separation Principle',
    part: 'State-Space & Observers',
    summary:
      'Full-order Luenberger state observer, prediction vs current estimation error dynamics, duality with pole placement, and the Separation Principle for combined observer-controller design.',
    learningObjectives: [
      'Construct a prediction Luenberger observer and compute observer gain L via duality.',
      'Prove the Separation Principle factoring closed-loop eigenvalues into controller and observer poles.',
      'Balance observer convergence speed against sensor measurement noise amplification.',
    ],
    simulatorId: 'observer-state-feedback',
    simulatorTitle: 'Closed-Loop Observer & State-Feedback Simulator',
    simulatorCaption:
      'Set initial estimation error x̂[0] ≠ x[0], sensor noise variance, and observer pole radius r_obs to watch state tracking, error decay e[k], and noise trade-off.',
    diagramType: 'observer-feedback',
    theory: [
      {
        heading: 'Luenberger Prediction Observer',
        body: 'When only output $y[k] = C x[k]$ is measured, a real-time software copy of the plant corrected by output prediction error estimates the full state vector $\\hat{x}[k]$:',
        equations: [
          {
            label: 'Observer Equation & Estimation Error Dynamics',
            tex: '\\hat{x}[k+1] = \\Phi\\hat{x}[k] + \\Gamma u[k] + L\\big(y[k] - C\\hat{x}[k]\\big), \\qquad e[k+1] = (\\Phi - L C)\\,e[k]',
          },
        ],
        keyTakeaway:
          'By duality, placing eigenvalues of $(\\Phi - LC)$ is algebraically identical to placing eigenvalues of $(\\Phi^T - C^T L^T)$ via Ackermann’s formula.',
      },
      {
        heading: 'The Separation Principle',
        body: 'Connecting the estimated state feedback $u[k] = -K\\hat{x}[k] + N_r r[k]$ produces a $2n$-order augmented closed-loop system whose characteristic polynomial factors cleanly:',
        equations: [
          {
            label: 'Block-Triangular Separation Identity',
            tex: '\\det\\!\\begin{bmatrix} zI - (\\Phi - \\Gamma K) & -\\Gamma K \\\\ 0 & zI - (\\Phi - L C) \\end{bmatrix} = \\det(zI - \\Phi + \\Gamma K)\\cdot\\det(zI - \\Phi + L C) = 0',
          },
        ],
        keyTakeaway:
          'Controller gain $K$ and observer gain $L$ can be designed completely independently. As a rule of thumb, choose observer poles $2\\times\\text{--}4\\times$ faster (smaller radius $|z|$) than controller poles without amplifying sensor noise excessively.',
      },
    ],
    practice: [
      {
        id: 'm12-q1',
        difficulty: 'Foundational',
        prompt:
          'In an observer-based controller of plant order n = 3, how many total closed-loop poles exist, and what governs them?',
        options: [
          '6 poles: 3 from (Φ − ΓK) and 3 from (Φ − LC) independently',
          '3 poles: their locations depend nonlinearly on both K and L together',
          '4 poles: 3 plant poles plus 1 integrator pole',
          '6 poles: all equal to zero by default',
        ],
        correctIndex: 0,
        explanation:
          'By the Separation Principle, the augmented 2n = 6th-order state matrix is block upper-triangular, so its 6 eigenvalues are simply eig(Φ − ΓK) ∪ eig(Φ − LC).',
      },
      {
        id: 'm12-q2',
        difficulty: 'Intermediate',
        prompt:
          'What is the practical engineering trade-off if you place the discrete observer poles very close to z = 0 (very large gain L)?',
        options: [
          'Initial estimation error decays rapidly, but high-frequency sensor noise is heavily amplified',
          'The controller poles move outside the unit circle',
          'The steady-state tracking error to a step increases',
          'The plant becomes uncontrollable',
        ],
        correctIndex: 0,
        explanation:
          'A very fast observer (large L) trusts noisy output measurements y[k] aggressively, injecting measurement noise directly into u[k] = −K x̂[k].',
      },
      {
        id: 'm12-q3',
        difficulty: 'Intermediate',
        prompt:
          'Which pair must be checked before applying Ackermann’s formula to compute observer gain L?',
        options: [
          'Observability of (Φ, C), i.e., controllability of (Φᵀ, Cᵀ)',
          'Reachability of (Φ, Γ) only',
          'Whether D ≠ 0',
          'Whether all open-loop eigenvalues satisfy |λ| < 1',
        ],
        correctIndex: 0,
        explanation:
          'Arbitrary placement of eig(Φ − LC) is possible iff (Φ, C) is completely observable, which is dual to (Φᵀ, Cᵀ) being reachable.',
      },
    ],
  },
];
