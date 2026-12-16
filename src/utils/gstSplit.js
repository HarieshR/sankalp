// Implements the GST-Optimized Split Payment Model (Notification No. 12/2017-Central Tax Rate).
// Religious ceremony Dakshina flows directly via UPI to the Vadhyar (GST-exempt),
// while 18% GST applies strictly to Sankalp's tech facilitation / Seva booking fee.

export function calculateSplitSettlement({ dakshina, platformFee, samagriPrice = 0, includeSamagri = false }) {
  const directDakshina = Number(dakshina) || 0;
  const samagriTotal = includeSamagri ? Number(samagriPrice) || 0 : 0;
  const techFeeBase = Number(platformFee) || 0;
  const techFeeGst = Math.round(techFeeBase * 0.18);
  const platformTotal = techFeeBase + techFeeGst;
  const grandTotal = directDakshina + samagriTotal + platformTotal;

  return {
    directDakshina,
    samagriTotal,
    techFeeBase,
    techFeeGst,
    platformTotal,
    grandTotal,
  };
}

export function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
