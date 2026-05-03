export const DISTRIBUTIONS = [
  { id: 'poisson', label: 'Poisson', testParam: 'λ', fixedParam: null, min: 0.1, step: 0.1 },
  { id: 'binomial', label: 'Binomial', testParam: 'p', fixedParam: 'n', min: 0.01, max: 0.99, step: 0.05 },
  { id: 'exponential', label: 'Exponential', testParam: 'λ', fixedParam: null, min: 0.1, step: 0.1 },
  { id: 'geometric', label: 'Geometric', testParam: 'p', fixedParam: null, min: 0.01, max: 0.99, step: 0.05 },
  { id: 'gamma', label: 'Gamma', testParam: 'θ', fixedParam: 'k', min: 0.1, step: 0.1 }
];