"use strict";
/* Nombre de lignes changées entre deux programmes (lignes vides, commentaires et espaces de fin ignorés) : une ligne modifiée,
   déplacée, ajoutée ou supprimée compte pour une. Sert aux « chasses au bug ». */
function lignesChangees(a, b) {
  const L = s => String(s).split("\n").map(l => l.replace(/\s+$/, "")).filter(l => l && !/^\s*#/.test(l)), A = L(a), B = L(b);
  const T = Array.from({ length: A.length + 1 }, () => Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]);
  return Math.max(A.length, B.length) - T[0][0];
}
