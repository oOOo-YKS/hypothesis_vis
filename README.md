[English](./README.md) | [简体中文](./README.zh-CN.md)

# Statistical Inference Visual Lab

A React + ECharts interactive didactic tool for mathematically rigorous statistical inference. It translates abstract theorems—such as the **Neyman–Pearson Lemma** and the **Karlin–Rubin Theorem**—into dynamic, real-time visual feedback, making the internal logic of optimal testing tangible and explorable.

## Pedagogical Motivation

Classical statistical inference relies on a chain of deep concepts—**sufficiency**, **completeness**, **likelihood ratio**, **monotone likelihood ratio (MLR) families**, **uniformly most powerful (UMP) tests**, and **power function analysis**. Textbook treatments are necessarily analytic, but the geometric and decision-theoretic intuition is often lost. This laboratory bridges that gap by coupling immediate graphical output with direct manipulation of hypothesis components, enabling learners to:

- experience sampling variability and its effect on inference,
- observe the dimensional reduction achieved by a sufficient statistic,
- compare the size and power of tests interactively,
- witness the construction of an optimal test via the likelihood ratio,
- explore Neyman–Pearson optimality in simple-vs-simple settings and the extension to one-sided UMP tests in MLR families through Karlin–Rubin.

## Theoretical Domains Covered

The tool supports two distributional families that admit a complete sufficient statistic and, where applicable, a monotone likelihood ratio:

- **Normal distribution** with unknown mean (known variance): `N(μ, σ²)` with σ² fixed. Complete sufficient statistic: sample mean `X̄`.
- **Binomial distribution** with unknown success probability: `Bin(n, p)` with n fixed. Complete sufficient statistic: total count `ΣXᵢ`.

These families are chosen because they illustrate the transition from raw sample space to reduced sufficient-statistic space, and, under appropriate parameter restrictions (e.g., one-sided alternatives), satisfy the Karlin–Rubin conditions for UMP tests.

## Core Visualization Modules

### 1. Data Generation & Observation
The system secretly draws a random realisation of the **true data-generating process (DGP)**—either a Normal or Binomial distribution with pre-selected parameters. A sample of size `n` is generated and displayed as:

- a dot plot (or histogram) of raw observations,
- a kernel density estimate (KDE) to suggest the shape of the underlying density.

At this stage, the true DGP is *hidden*. The learner sees only the empirical evidence, mimicking the inferential uncertainty of applied research.

### 2. Hypothesis Formulation (Two-Player Logic)
The interface supports a structured "prosecution vs. defence" metaphor:

- **User 1 (H₀ – the null hypothesis)**: Specifies a distributional family and a *closed interval* (or point) for the parameter space, representing the status quo. The system immediately fits the corresponding null distribution to the **sufficient statistic** axis.
- **User 2 (H₁ – the alternative hypothesis)** or User 1 acting in both roles: Specifies the same distributional family but an *open interval* (or one-sided direction) disjoint from H₀, representing the suspected deviation.

The hypotheses are explicitly formulated in the canonical `Θ₀` vs `Θ₁` parameter subspace, and the tool checks for necessary conditions (e.g., nested models, MLR orientation).

**Default significance level α** is set (e.g., 0.05) and adjustable via a slider.

### 3. Sufficient Statistic & Dimensionality Reduction
A dedicated view maps the raw sample (in ℝⁿ) onto the **realisation of the complete sufficient statistic T(X)**:

- Normal: `T(X) = X̄` (scalar)
- Binomial: `T(X) = ΣXᵢ` (integer)

The sampling distribution of `T` under H₀ and H₁ is plotted on the same axes. This visualises the reduction of the sample space without loss of information, a cornerstone of Fisher–Neyman factorisation.

### 4. Rejection Region & Power Function
The critical region is determined by the optimal testing procedure (Neyman–Pearson for simple hypotheses; UMP level-α test for one-sided alternatives in MLR families). The user sees:

- The **rejection boundary** on the statistic T, highlighted with colour.
- The **size** α (integral of the null density over the rejection region).
- The **power** 1−β under H₁ (integral of the alternative density over the rejection region), updated in real time as α is dragged.
- The **Type I and Type II error areas** shaded distinctly.

### 5. Likelihood Ratio Detector
A linked plot displays the **likelihood ratio ℒ(θ₁|x) / ℒ(θ₀|x)** (or its monotone equivalent) as a function of T. The threshold corresponding to the Neyman–Pearson critical value is marked, explicitly demonstrating why the test is equivalent to a likelihood ratio test and, in the MLR case, why the Karlin–Rubin theorem yields a UMP test.

### 6. Gamified “Courtroom” Narrative
The entire workflow is framed as a statistical trial to engage students in an adversarial reasoning process:

- **Phase I – Evidence**: The sample is presented.
- **Phase II – Pleadings**: H₀ and H₁ are formulated.
- **Phase III – Test Construction**: The optimal test is derived and visualised.
- **Phase IV – Verdict**: The decision (reject/fail to reject H₀) is compared to the hidden truth, revealing the interplay between inferential error and objective reality.

## Mathematical Integrity
All calculations (density evaluations, critical values, power, likelihood ratios) are performed in a dedicated pure-JavaScript statistical library (`src/utils/math.js`) implementing:

- PDF/PMF and CDF for Normal and Binomial (with appropriate approximations),
- Quantile functions (via numerical inversion or standard approximations),
- Integration routines for power and size (numerical quadrature),
- Complete sufficient statistic verification.

No external statistics packages are used for the inference core, ensuring full transparency of the logical pipeline.

## Technology Stack

- **React 18**: Component-based UI with state tightly coupled to hypothesis parameters.
- **Vite**: Build tooling for fast development and production bundles.
- **Apache ECharts**: Declarative charting with high customizability for statistical graphics.
- **Custom Math Layer**: Fully self-contained statistics engine (see `math.js`).

## Future Extensions

- Support for additional exponential families with MLR (e.g., Poisson, Exponential).
- Visualisation of two-sided UMPU tests and conditional inference for non-MLR cases.
- Comparative power curve displays for multiple test procedures.
- Integration of randomised tests for discrete distributions.
