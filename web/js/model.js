/* Inferensi ANN di browser: meniru pipeline Keras (encoding -> scaler -> Dense/BatchNorm/ReLU -> Sigmoid). */
(function (root) {
  const relu = (x) => (x > 0 ? x : 0);
  const sigmoid = (x) => 1 / (1 + Math.exp(-x));

  function PhishNet(m) {
    this.m = m;
    this.idx = {};
    m.raw_features.forEach((n, i) => (this.idx[n] = i));
  }

  // raw: array nilai mentah (-1/0/1) sesuai urutan raw_features
  PhishNet.prototype.encode = function (raw) {
    return this.m.encoding.map((e) => {
      const v = raw[this.idx[e.src]];
      return e.type === 'bin' ? (v > 0 ? 1 : 0) : v === e.value ? 1 : 0;
    });
  };

  PhishNet.prototype.forward = function (raw) {
    const { scaler, layers } = this.m;
    let a = this.encode(raw).map((v, i) => (v - scaler.mean[i]) / scaler.scale[i]);
    for (const L of layers) {
      if (L.type === 'dense') {
        const out = new Array(L.b.length);
        for (let j = 0; j < out.length; j++) {
          let s = L.b[j];
          for (let i = 0; i < a.length; i++) s += a[i] * L.W[i][j];
          out[j] = L.activation === 'relu' ? relu(s) : L.activation === 'sigmoid' ? sigmoid(s) : s;
        }
        a = out;
      } else if (L.type === 'batchnorm') {
        a = a.map((v, j) => (L.gamma[j] * (v - L.mean[j])) / Math.sqrt(L.var[j] + L.eps) + L.beta[j]);
      }
    }
    return a[0]; // probabilitas situs SAH
  };

  PhishNet.prototype.pPhishing = function (raw) {
    return 1 - this.forward(raw);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PhishNet;
  else root.PhishNet = PhishNet;
})(typeof window !== 'undefined' ? window : globalThis);
