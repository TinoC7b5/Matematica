// Returns { display, answer, steps }

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function nonZero(min, max) {
  let n;
  do { n = randInt(min, max); } while (n === 0);
  return n;
}

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

function frac(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(Math.abs(num), den);
  return { num: num / g, den: den / g };
}

function fracStr(num, den) {
  const f = frac(num, den);
  if (f.den === 1) return String(f.num);
  return `${f.num}/${f.den}`;
}

function term(coeff, variable = 'x') {
  if (coeff === 0) return '0';
  if (variable === '') return String(coeff);
  if (coeff === 1) return variable;
  if (coeff === -1) return `-${variable}`;
  return `${coeff}${variable}`;
}

function buildLinear(lhs, rhs) {
  // lhs/rhs are strings
  return `${lhs} = ${rhs}`;
}

// Level 1: ax + b = c
export function level1() {
  const a = nonZero(-9, 9);
  const x = randInt(-10, 10);
  const b = randInt(-10, 10);
  const c = a * x + b;

  const lhs = b === 0
    ? term(a)
    : (b > 0 ? `${term(a)} + ${b}` : `${term(a)} - ${Math.abs(b)}`);

  const steps = [];
  if (b !== 0) {
    const op = b > 0 ? 'Subtract' : 'Add';
    const val = b > 0 ? b : Math.abs(b);
    steps.push(`${op} ${val} from both sides: ${term(a)} = ${c - b}`);
  }
  if (a !== 1) {
    steps.push(`Divide both sides by ${a}: x = ${fracStr(c - b, a)}`);
  }
  steps.push(`x = ${x}`);

  return { display: buildLinear(lhs, String(c)), answer: x, steps };
}

// Level 2: ax + b = cx + d  (variables both sides)
export function level2() {
  const a = nonZero(-9, 9);
  const c = nonZero(-9, 9);
  if (a === c) return level2(); // would cancel, retry
  const x = randInt(-10, 10);
  const d = randInt(-10, 10);
  const b = (c - a) * x + d; // ensures ax+b = cx+d

  function sideStr(coeff, constant) {
    if (constant === 0) return term(coeff);
    if (constant > 0) return `${term(coeff)} + ${constant}`;
    return `${term(coeff)} - ${Math.abs(constant)}`;
  }

  const lhs = sideStr(a, b);
  const rhs = sideStr(c, d);

  const netA = a - c;
  const netB = d - b;
  const steps = [
    `Move x terms left: ${term(netA)} = ${netB}`,
    `x = ${fracStr(netB, netA)}`,
    `x = ${x}`,
  ];

  return { display: buildLinear(lhs, rhs), answer: x, steps };
}

// Level 3: a(bx + c) = d
export function level3() {
  const a = nonZero(-5, 5);
  const b = nonZero(-5, 5);
  const c = randInt(-8, 8);
  const x = randInt(-8, 8);
  const d = a * (b * x + c);

  const inner = c === 0
    ? term(b)
    : (c > 0 ? `${term(b)} + ${c}` : `${term(b)} - ${Math.abs(c)}`);

  const lhs = `${a}(${inner})`;
  const ab = a * b;
  const ac = a * c;

  const steps = [
    `Distribute: ${term(ab)} + ${ac} = ${d}`,
    ac !== 0
      ? `Subtract ${ac} from both sides: ${term(ab)} = ${d - ac}`
      : `${term(ab)} = ${d}`,
    `Divide both sides by ${ab}: x = ${fracStr(d - ac, ab)}`,
    `x = ${x}`,
  ];

  return { display: buildLinear(lhs, String(d)), answer: x, steps };
}

// Level 4: x/a + b = c  or  ax/b + c = d
export function level4() {
  const a = nonZero(2, 6);
  const b = randInt(-6, 6);
  const x = randInt(-12, 12);
  // x/a + b = c
  // ensure c is integer: x must be divisible by a
  const xAdj = x - (x % a); // round toward 0
  const c = xAdj / a + b;

  const bStr = b === 0 ? '' : (b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`);
  const lhs = `x/${a}${bStr}`;

  const steps = [];
  if (b !== 0) {
    steps.push(`Subtract ${b} from both sides: x/${a} = ${c - b}`);
  }
  steps.push(`Multiply both sides by ${a}: x = ${(c - b) * a}`);
  steps.push(`x = ${xAdj}`);

  return { display: buildLinear(lhs, String(c)), answer: xAdj, steps };
}

export const generators = [level1, level2, level3, level4];
