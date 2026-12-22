// El campo "Promotor" de las fichas es texto libre: aquí se une cada promotor bajo un solo nombre corto.
const NOMBRES = [
  [/bristol|\bbms\b/i, "Bristol Myers Squibb"], [/\bmsd\b|merck sharp/i, "MSD"], [/glaxo|\bgsk\b|tesaro/i, "GSK"],
  [/janssen|johnson/i, "Johnson & Johnson"], [/seagen|pfizer/i, "Pfizer"], [/lilly/i, "Lilly"], [/henlius/i, "Henlius"],
  [/merck kgaa|emd serono/i, "Merck KGaA"], [/arcus/i, "Arcus"], [/summit/i, "Summit"], [/exelixis/i, "Exelixis"],
  [/astellas/i, "Astellas"], [/gilead/i, "Gilead"], [/iovance/i, "Iovance"], [/bicycle/i, "Bicycle"], [/basilea/i, "Basilea"],
  [/boehringer/i, "Boehringer"], [/anthos/i, "Anthos"], [/captor/i, "Captor"], [/eikon/i, "Eikon"], [/bicara/i, "Bicara"],
  [/artios/i, "Artios"], [/sandoz|hexal/i, "Sandoz"], [/medsir/i, "MEDSIR"], [/vanvitelli/i, "Univ. Vanvitelli"],
  [/biontech/i, "BioNTech"], [/\bGEM\b|multidisciplinar de melanoma/i, "GEM"], [/jazz/i, "Jazz"], [/medicenna/i, "Medicenna"],
  [/cl[ií]nic per a la recerca/i, "Clínic Barcelona"], [/geino/i, "GEINO"], [/oncosur/i, "Fundación Oncosur"], [/canadian cancer/i, "CCTG"],
];
const ACADEMICO = /grupo|group|gruppo|fundaci|universi|institut|alianza|f[eé]d[eé]ration|\b(TTD|TTCC|GEM|GEICAM|GEICO|GEINO|GETNE|SOLTI|GUARD|SOGUG|GORTEC|EORTC|UNICANCER|VHIO|FISABIO|GBG|WSG|FFCD|GONO|IFOM|IKF|Gustave Roussy)\b/i;

export function promotor(texto) {
  const t = (texto || "").trim();
  if (!t) return null;
  const fijo = NOMBRES.find(([re]) => re.test(t));
  return { nombre: fijo ? fijo[1] : t.replace(/\s*\(.*$/, "").replace(/\.$/, ""), tipo: ACADEMICO.test(t) ? "academico" : "industria" };
}
