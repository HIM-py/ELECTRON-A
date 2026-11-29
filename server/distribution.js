// حساب التوزيع الإلكتروني حسب قاعدة Aufbau
const ORDER = [
  '1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s',
  '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'
];

const CAPACITY = {
  s: 2, p: 6, d: 10, f: 14
};

// استثناءات التوزيع الشاذة (handwritten)
const EXCEPTIONS = {
  24: '1s2 2s2 2p6 3s2 3p6 4s1 3d5',            // Cr
  29: '1s2 2s2 2p6 3s2 3p6 4s1 3d10',           // Cu
  41: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d4', // Nb
  42: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d5', // Mo
  44: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d7', // Ru
  45: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d8', // Rh
  46: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10',    // Pd
  47: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10',// Ag
  78: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d9 5p6 6s1', // Pt
  79: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10 5p6 6s1', // Au
  103: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d1', // Lr
};

function getDistribution(z) {
  if (EXCEPTIONS[z]) return EXCEPTIONS[z];

  let remaining = z;
  const parts = [];
  for (const orbital of ORDER) {
    if (remaining <= 0) break;
    const type = orbital[1];
    const cap = CAPACITY[type];
    const fill = Math.min(cap, remaining);
    parts.push(`${orbital}${fill}`);
    remaining -= fill;
  }
  return parts.join(' ');
}

// تطبيع الإجابة للمقارنة
function normalizeAnswer(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]/g, m => ({
      '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5',
      '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁰': '0'
    }[m]))
    .replace(/\s+/g, '')
    .trim();
}

function isCorrect(userAnswer, correctAnswer) {
  return normalizeAnswer(userAnswer) === normalizeAnswer(correctAnswer);
}

module.exports = { getDistribution, normalizeAnswer, isCorrect };