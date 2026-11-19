/**
 * Geometria do esboço isométrico (estilo croqui a nanquim) da seção do designer.
 * Cena em centímetros → projeção isométrica → caminhos SVG agrupados por objeto,
 * na ordem do pintor (de trás para a frente), para o desenho ser revelado em
 * sequência e cada móvel cobrir o que está atrás dele.
 */

type P3 = [number, number, number];
export type ObjetoIso = { preenchimentos: string[]; tracos: string[] };

const S = 1.55; // px por cm
const C30 = Math.cos(Math.PI / 6);
const proj = ([x, y, z]: P3): [number, number] => [(x - y) * C30 * S, ((x + y) * 0.5 - z) * S];
const f = (n: number) => Math.round(n * 10) / 10;
const pt = (p: P3) => proj(p).map(f).join(" ");
const poli = (ps: P3[]) => `M${ps.map(pt).join(" L")} Z`;
const linha = (a: P3, b: P3) => `M${pt(a)} L${pt(b)}`;

/** linha prolongada além das pontas — o "passar do canto" típico do croqui */
function sobra(a: P3, b: P3, e = 6): string {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
  const u: P3 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d];
  return linha([a[0] - u[0] * e, a[1] - u[1] * e, a[2] - u[2] * e], [b[0] + u[0] * e, b[1] + u[1] * e, b[2] + u[2] * e]);
}

/** caixa (x0..x1, y0..y1, z0..z1): faces visíveis = topo, +x e +y */
function caixa(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, opc: { sobra?: number; extras?: string[] } = {}): ObjetoIso {
  const topo: P3[] = [
    [x0, y0, z1],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
  const faceX: P3[] = [
    [x1, y0, z1],
    [x1, y1, z1],
    [x1, y1, z0],
    [x1, y0, z0],
  ];
  const faceY: P3[] = [
    [x0, y1, z1],
    [x1, y1, z1],
    [x1, y1, z0],
    [x0, y1, z0],
  ];
  const preenchimentos = [poli(topo), poli(faceX), poli(faceY)];
  const tracos: string[] = [];
  const e = opc.sobra;
  if (e) {
    // arestas do topo e verticais da frente, passando das quinas
    tracos.push(sobra(topo[0], topo[1], e), sobra(topo[1], topo[2], e), sobra(topo[2], topo[3], e), sobra(topo[3], topo[0], e));
    tracos.push(sobra([x1, y1, z1], [x1, y1, z0], e), sobra([x1, y0, z1], [x1, y0, z0], e), sobra([x0, y1, z1], [x0, y1, z0], e));
    tracos.push(sobra([x1, y0, z0], [x1, y1, z0], e), sobra([x0, y1, z0], [x1, y1, z0], e));
  } else {
    tracos.push(poli(topo), linha([x1, y0, z1], [x1, y0, z0]), linha([x1, y0, z0], [x1, y1, z0]), linha([x1, y1, z1], [x1, y1, z0]));
    tracos.push(linha([x1, y1, z0], [x0, y1, z0]), linha([x0, y1, z0], [x0, y1, z1]));
  }
  if (opc.extras) tracos.push(...opc.extras);
  return { preenchimentos, tracos };
}

/** elipse de um círculo horizontal (no plano z) */
function circuloH(cx: number, cy: number, z: number, r: number, n = 40): string {
  const ps: P3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    ps.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
  }
  return `M${ps.map(pt).join(" L")}`;
}

/** mantém cada peça como camada própria (o preenchimento da peça da frente cobre a de trás) */
const juntar = (...os: (ObjetoIso | ObjetoIso[])[]): ObjetoIso[] => os.flat();

function cadeira(x: number, y: number): ObjetoIso[] {
  const raios: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    raios.push(linha([x + 23, y + 22, 3], [x + 23 + Math.cos(a) * 26, y + 22 + Math.sin(a) * 26, 1]));
  }
  return juntar(
    { preenchimentos: [], tracos: raios },
    caixa(x + 22, x + 25, y + 21, y + 24, 4, 44),
    caixa(x, x + 46, y, y + 44, 44, 50, { sobra: 4 }),
    caixa(x + 4, x + 42, y + 42, y + 46, 54, 92, { sobra: 4 }),
  );
}

function bancada(): ObjetoIso[] {
  const pes: ObjetoIso[] = [];
  for (const x of [4, 152]) {
    pes.push(caixa(x, x + 4, 26, 154, 0, 3)); // sapata no chão
    pes.push(caixa(x, x + 4, 30, 34, 3, 72));
    pes.push(caixa(x, x + 4, 146, 150, 3, 72));
  }
  const tampo = caixa(0, 160, 18, 162, 72, 75, { sobra: 8, extras: [linha([0, 90, 75], [160, 90, 75])] });
  const divisoria = caixa(14, 146, 88, 92, 75, 112, { sobra: 5 });
  return juntar(...pes, tampo, divisoria);
}

function armario(): ObjetoIso {
  const x0 = 186,
    x1 = 250,
    y0 = -30,
    y1 = 12;
  return caixa(x0, x1, y0, y1, 0, 128, {
    sobra: 8,
    extras: [linha([218, y1, 4], [218, y1, 124]), linha([x0, y1, 64], [x1, y1, 64]), linha([214, y1, 52], [214, y1, 60]), linha([222, y1, 52], [222, y1, 60])],
  });
}

function luminaria(): ObjetoIso {
  const cx = -44,
    cy = 40;
  return {
    preenchimentos: [],
    tracos: [circuloH(cx, cy, 0, 14), linha([cx, cy, 0], [cx, cy, 158]), circuloH(cx, cy, 158, 16, 32), circuloH(cx, cy, 170, 9, 24)],
  };
}

function mesinha(): ObjetoIso {
  const cx = 262,
    cy = 112;
  return {
    preenchimentos: [circuloH(cx, cy, 52, 24) + " Z"],
    tracos: [circuloH(cx, cy, 0, 16), linha([cx, cy, 0], [cx, cy, 52]), circuloH(cx, cy, 52, 24), circuloH(cx, cy, 49, 24, 40)],
  };
}

/** pontilhado do tapete (aparece no fim) — pseudoaleatório fixo */
function pontilhado(cx: number, cy: number, r: number, n: number): [number, number][] {
  let semente = 7;
  const rnd = () => {
    semente = (semente * 16807) % 2147483647;
    return semente / 2147483647;
  };
  const out: [number, number][] = [];
  while (out.length < n) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r;
    if (d > r * 0.55 || rnd() > 0.35) out.push(proj([cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0]).map(f) as [number, number]);
  }
  return out;
}

function ambiente(): ObjetoIso {
  return {
    preenchimentos: [],
    tracos: [
      sobra([-70, -40, 0], [300, -40, 0], 10),
      sobra([-70, -40, 0], [-70, 230, 0], 10),
      linha([-70, -40, 0], [-70, -40, 175]),
      linha([60, -40, 0], [60, -40, 150]),
    ],
  };
}

export function cenaIso() {
  const objetos: ObjetoIso[] = juntar(ambiente(), armario(), luminaria(), bancada(), cadeira(26, 166), cadeira(96, 166), mesinha());
  const pontos = pontilhado(262, 112, 46, 160);
  return { objetos, pontos };
}
