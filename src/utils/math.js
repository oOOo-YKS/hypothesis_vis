// src/utils/math.js

export const RandomGenerators = {
  uniform: () => Math.random(),
  exponential: (lambda) => -Math.log(1 - Math.random()) / lambda,
  poisson: (lambda) => {
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  },
  binomial: (n, p) => {
    let successes = 0;
    for (let i = 0; i < n; i++) { if (Math.random() < p) successes++; }
    return successes;
  },
  geometric: (p) => Math.floor(Math.log(Math.random()) / Math.log(1 - p)) + 1,
  gammaIntegerShape: (k, theta) => {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += RandomGenerators.exponential(1 / theta);
    return sum;
  }
};

export const generateSample = (type, params, sampleSize = 50) => {
  const data = [];
  for (let i = 0; i < sampleSize; i++) {
    switch (type) {
      case 'poisson': data.push(RandomGenerators.poisson(params.lambda)); break;
      case 'binomial': data.push(RandomGenerators.binomial(params.n, params.p)); break;
      case 'exponential': data.push(RandomGenerators.exponential(params.lambda)); break;
      case 'geometric': data.push(RandomGenerators.geometric(params.p)); break;
      case 'gamma': data.push(RandomGenerators.gammaIntegerShape(params.k, params.theta)); break;
      default: throw new Error("Unknown distribution");
    }
  }
  return data;
};

const gaussianKernel = (x) => (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);

const calculateStdDev = (data) => {
  const n = data.length;
  const mean = data.reduce((a, b) => a + b, 0) / n;
  const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
  return Math.sqrt(variance);
};

export const calculateKDE = (data, xPoints, bandwidth = null) => {
  const n = data.length;
  const h = bandwidth || (1.06 * calculateStdDev(data) * Math.pow(n, -0.2));
  return xPoints.map(x => {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += gaussianKernel((x - data[i]) / h);
    return sum / (n * h);
  });
};

// --- ADVANCED STATISTICAL FUNCTIONS ---

export const invNorm = (p) => {
  const a = [2.50662823884, -18.61500062529, 41.39119773534, -25.44106049637];
  const b = [-8.47351093090, 23.08336743743, -21.06224101826, 3.13082909833];
  const c = [0.3374754822726147, 0.9761690190917186, 0.1607979714918209, 0.0276438810333863, 0.0038405729373609, 0.0003951896511919, 0.0000321767881768, 0.0000002888167364, 0.0000003960315187];
  let y = p - 0.5;
  if (Math.abs(y) < 0.42) {
    let r = y * y;
    return y * (((a[3]*r + a[2])*r + a[1])*r + a[0]) / ((((b[3]*r + b[2])*r + b[1])*r + b[0])*r + 1);
  }
  let r = p;
  if (y > 0) r = 1 - p;
  r = Math.log(-Math.log(r));
  let z = c[0] + r*(c[1] + r*(c[2] + r*(c[3] + r*(c[4] + r*(c[5] + r*(c[6] + r*(c[7] + r*c[8])))))));
  if (y < 0) z = -z;
  return z;
};

export const getCriticalValues = (distId, h0Value, fixedParamValue, alpha, tailDirection, n = 50) => {
  let z_right = invNorm(1 - alpha);
  let z_left = invNorm(alpha);
  let z_two_right = invNorm(1 - alpha / 2);
  let z_two_left = invNorm(alpha / 2);

  let mu, sigma2, shape, scale;
  let isDiscrete = true;

  switch(distId) {
    case 'poisson': 
      mu = n * h0Value; sigma2 = n * h0Value; break;
    case 'binomial': 
      let trials = n * fixedParamValue; 
      mu = trials * h0Value; sigma2 = trials * h0Value * (1 - h0Value); break;
    case 'geometric': 
      mu = n / h0Value; sigma2 = n * (1 - h0Value) / (Math.pow(h0Value, 2)); break;
    case 'exponential': 
      shape = n; scale = 1 / h0Value; isDiscrete = false; break;
    case 'gamma': 
      shape = n * fixedParamValue; scale = h0Value; isDiscrete = false; break;
    default: break;
  }

  const computeC = (z) => {
    if (!isDiscrete) {
      let w = z / Math.sqrt(9 * shape) + 1 - 1 / (9 * shape);
      return shape * scale * Math.pow(w, 3);
    } else {
      let c = mu + z * Math.sqrt(sigma2);
      return Math.round(c); 
    }
  };

  if (tailDirection === 'right') return { c: computeC(z_right), isDiscrete };
  else if (tailDirection === 'left') return { c: computeC(z_left), isDiscrete };
  else return { c1: computeC(z_two_left), c2: computeC(z_two_right), isDiscrete };
};

export const normalCDF = (x) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
};

export const getPValue = (distId, h0Value, fixedParamValue, tailDirection, tObs, n = 50) => {
  let mu, sigma2, shape, scale;
  let isDiscrete = true;

  switch(distId) {
    case 'poisson': mu = n * h0Value; sigma2 = n * h0Value; break;
    case 'binomial': let trials = n * fixedParamValue; mu = trials * h0Value; sigma2 = trials * h0Value * (1 - h0Value); break;
    case 'geometric': mu = n / h0Value; sigma2 = n * (1 - h0Value) / (Math.pow(h0Value, 2)); break;
    case 'exponential': shape = n; scale = 1 / h0Value; isDiscrete = false; break;
    case 'gamma': shape = n * fixedParamValue; scale = h0Value; isDiscrete = false; break;
    default: return 0;
  }

  let z;
  if (!isDiscrete) {
    let w = Math.pow(tObs / (shape * scale), 1/3);
    z = (w - (1 - 1 / (9 * shape))) / Math.sqrt(1 / (9 * shape));
  } else {
    let cc = tailDirection === 'right' ? -0.5 : (tailDirection === 'left' ? 0.5 : 0);
    z = (tObs + cc - mu) / Math.sqrt(sigma2);
  }

  let pVal;
  if (tailDirection === 'right') pVal = 1 - normalCDF(z);
  else if (tailDirection === 'left') pVal = normalCDF(z);
  else pVal = 2 * Math.min(normalCDF(z), 1 - normalCDF(z)); 
  
  return Math.max(0, Math.min(1, pVal)); 
};