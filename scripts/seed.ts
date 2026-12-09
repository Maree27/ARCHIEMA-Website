/**
 * Fills an empty database with the first admin user and PLACEHOLDER content
 * (product families, 12 sample products, sample PDFs and fictional client logos).
 * Safe to run more than once: sample content is only added on the first run, and
 * each part is skipped if that table already has rows.
 * SEED_SAMPLE_CONTENT=false creates only the admin; =force adds samples to empty tables later.
 *
 *   npm run db:seed
 */
import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import * as s from "../src/lib/db/schema";
import type { ProductText } from "../src/lib/db/schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema: s });
const uploadRoot = path.resolve(process.env.UPLOAD_DIR || "./uploads");

async function store(key: string, data: string | Buffer) {
  const full = path.join(uploadRoot, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  return Buffer.byteLength(data);
}

// ---- tiny PDF writer for placeholder datasheets ----
function makePdf(title: string, lines: string[]) {
  const esc = (t: string) => t.replace(/[\\()]/g, (c) => "\\" + c).replace(/[^\x20-\x7e]/g, "-");
  const content = [
    "BT /F1 22 Tf 60 770 Td (" + esc(title) + ") Tj ET",
    "0.78 0.33 0.17 rg 60 750 475 4 re f 0 0 0 rg",
    ...lines.map((l, i) => `BT /F1 12 Tf 60 ${715 - i * 20} Td (${esc(l)}) Tj ET`),
    "BT /F1 9 Tf 60 60 Td (PLACEHOLDER DOCUMENT - replace with the real file in the admin panel.) Tj ET",
  ].join("\n");
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("");
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

// ---- placeholder data ----
const specLabels: Record<string, { it: string; es: string }> = {
  Classification: { it: "Classificazione", es: "Clasificación" },
  Standard: { it: "Norma", es: "Norma" },
  Coverage: { it: "Consumo", es: "Consumo" },
  "Pot life": { it: "Tempo di vita dell'impasto", es: "Vida útil de la mezcla" },
  "Open time": { it: "Tempo aperto", es: "Tiempo abierto" },
  "Compressive strength": { it: "Resistenza a compressione", es: "Resistencia a compresión" },
  Thickness: { it: "Spessore", es: "Espesor" },
  Packaging: { it: "Confezione", es: "Envase" },
  Colours: { it: "Colori", es: "Colores" },
  "Drying time": { it: "Tempo di essiccazione", es: "Tiempo de secado" },
  Elongation: { it: "Allungamento", es: "Alargamiento" },
};

type Seed = {
  slug: string;
  line: s.ProductLine;
  cat: string;
  code: string;
  featured?: boolean;
  name: string;
  specs: [string, string][];
  en: Omit<ProductText, "name" | "specs">;
  it: Omit<ProductText, "name" | "specs">;
  es: Omit<ProductText, "name" | "specs">;
};

const categorySeeds = [
  { slug: "tile-adhesives", line: "archiema", en: "Tile adhesives", it: "Adesivi per piastrelle", es: "Adhesivos cerámicos", enD: "Cement-based adhesives for ceramic, porcelain and stone." },
  { slug: "repair-mortars", line: "archiema", en: "Repair mortars", it: "Malte da ripristino", es: "Morteros de reparación", enD: "Structural and non-structural mortars for concrete repair." },
  { slug: "screeds-levelling", line: "archiema", en: "Screeds and levelling", it: "Massetti e autolivellanti", es: "Recrecidos y autonivelantes", enD: "Cement-based products for flat, ready-to-finish floors." },
  { slug: "paints", line: "lys", en: "Paints", it: "Pitture", es: "Pinturas", enD: "Interior and exterior paints." },
  { slug: "protective-coatings", line: "lys", en: "Protective coatings", it: "Rivestimenti protettivi", es: "Revestimientos protectores", enD: "Coatings that protect concrete, floors and metal." },
  { slug: "waterproofing", line: "lys", en: "Waterproofing coatings", it: "Impermeabilizzanti", es: "Impermeabilizantes", enD: "Liquid and cementitious membranes." },
] as const;

const productSeeds: Seed[] = [
  {
    slug: "archiema-flex", line: "archiema", cat: "tile-adhesives", code: "C2TE S1", featured: true, name: "ARCHIEMA FLEX",
    specs: [["Classification", "C2TE S1"], ["Standard", "EN 12004"], ["Coverage", "3–5 kg/m²"], ["Open time", "≥ 30 min"], ["Packaging", "25 kg"]],
    en: { summary: "Deformable high-performance adhesive for porcelain stoneware and large formats, indoors and outdoors.", description: "ARCHIEMA FLEX is a grey or white cement-based adhesive with improved adhesion, extended open time and no vertical slip.\n\nIt is ideal for laying porcelain tiles and large-format slabs on floors and walls, on heated screeds, terraces and balconies.", features: ["Deformable (S1) for substrates subject to movement", "Extended open time and no slip", "Suitable for underfloor heating", "Indoor and outdoor use"] },
    it: { summary: "Adesivo deformabile ad alte prestazioni per gres porcellanato e grandi formati, in interno ed esterno.", description: "ARCHIEMA FLEX è un adesivo cementizio grigio o bianco ad adesione migliorata, tempo aperto allungato e scivolamento verticale nullo.\n\nIdeale per la posa di gres porcellanato e lastre di grande formato a pavimento e parete, su massetti riscaldanti, terrazze e balconi.", features: ["Deformabile (S1) per supporti soggetti a movimenti", "Tempo aperto allungato e scivolamento nullo", "Adatto a pavimenti riscaldanti", "Uso interno ed esterno"] },
    es: { summary: "Adhesivo deformable de altas prestaciones para gres porcelánico y grandes formatos, interior y exterior.", description: "ARCHIEMA FLEX es un adhesivo cementoso gris o blanco de adherencia mejorada, tiempo abierto ampliado y deslizamiento vertical nulo.\n\nIdeal para colocar porcelánico y grandes formatos en suelos y paredes, sobre suelo radiante, terrazas y balcones.", features: ["Deformable (S1) para soportes con movimientos", "Tiempo abierto ampliado y sin descuelgue", "Apto para suelo radiante", "Uso interior y exterior"] },
  },
  {
    slug: "archiema-maxi", line: "archiema", cat: "tile-adhesives", code: "C2E", name: "ARCHIEMA MAXI",
    specs: [["Classification", "C2E"], ["Standard", "EN 12004"], ["Coverage", "4–7 kg/m²"], ["Pot life", "> 6 h"], ["Packaging", "25 kg"]],
    en: { summary: "Improved adhesive with extended open time for tiles on floors and walls.", description: "ARCHIEMA MAXI is a cement-based adhesive with improved performance, for ceramic and porcelain tiles on traditional substrates.", features: ["Extended open time", "Thick-bed application up to 10 mm", "Easy to mix and spread"] },
    it: { summary: "Adesivo migliorato a tempo aperto allungato per piastrelle a pavimento e parete.", description: "ARCHIEMA MAXI è un adesivo cementizio a prestazioni migliorate per ceramica e gres su supporti tradizionali.", features: ["Tempo aperto allungato", "Applicazione a strato spesso fino a 10 mm", "Facile da miscelare e stendere"] },
    es: { summary: "Adhesivo mejorado con tiempo abierto ampliado para baldosas en suelos y paredes.", description: "ARCHIEMA MAXI es un adhesivo cementoso de prestaciones mejoradas para cerámica y porcelánico sobre soportes tradicionales.", features: ["Tiempo abierto ampliado", "Aplicación en capa gruesa hasta 10 mm", "Fácil de mezclar y extender"] },
  },
  {
    slug: "archiema-base", line: "archiema", cat: "tile-adhesives", code: "C1TE", name: "ARCHIEMA BASE",
    specs: [["Classification", "C1TE"], ["Standard", "EN 12004"], ["Coverage", "3–4 kg/m²"], ["Packaging", "25 kg"]],
    en: { summary: "Standard cement-based adhesive for ceramic tiles indoors.", description: "ARCHIEMA BASE is a reliable everyday adhesive for single-fired and double-fired ceramic tiles on interior walls and floors.", features: ["No vertical slip", "Good workability", "Economical"] },
    it: { summary: "Adesivo cementizio standard per piastrelle ceramiche in interno.", description: "ARCHIEMA BASE è un adesivo affidabile di uso quotidiano per monocottura e bicottura su pareti e pavimenti interni.", features: ["Scivolamento verticale nullo", "Buona lavorabilità", "Economico"] },
    es: { summary: "Adhesivo cementoso estándar para baldosas cerámicas en interior.", description: "ARCHIEMA BASE es un adhesivo fiable de uso diario para monococción y bicocción en paredes y suelos interiores.", features: ["Deslizamiento vertical nulo", "Buena trabajabilidad", "Económico"] },
  },
  {
    slug: "archiema-r4", line: "archiema", cat: "repair-mortars", code: "R4", featured: true, name: "ARCHIEMA R4",
    specs: [["Classification", "R4"], ["Standard", "EN 1504-3"], ["Compressive strength", "≥ 45 MPa"], ["Thickness", "10–50 mm"], ["Packaging", "25 kg"]],
    en: { summary: "Fibre-reinforced, shrinkage-compensated structural repair mortar for concrete.", description: "ARCHIEMA R4 is a thixotropic structural mortar for restoring beams, pillars, balconies and slabs.\n\nIts high mechanical strength and low shrinkage make it suitable for heavy-duty repairs.", features: ["Class R4 structural repair", "Fibre-reinforced and shrinkage-compensated", "Applied by trowel or spray", "High resistance to carbonation"] },
    it: { summary: "Malta strutturale fibrorinforzata a ritiro compensato per il ripristino del calcestruzzo.", description: "ARCHIEMA R4 è una malta tixotropica strutturale per il ripristino di travi, pilastri, balconi e solette.\n\nL'elevata resistenza meccanica e il ritiro ridotto la rendono adatta a interventi gravosi.", features: ["Ripristino strutturale classe R4", "Fibrorinforzata e a ritiro compensato", "Applicazione a cazzuola o a spruzzo", "Elevata resistenza alla carbonatazione"] },
    es: { summary: "Mortero estructural reforzado con fibras y retracción compensada para reparar hormigón.", description: "ARCHIEMA R4 es un mortero tixotrópico estructural para restaurar vigas, pilares, balcones y forjados.\n\nSu alta resistencia mecánica y baja retracción lo hacen apto para reparaciones exigentes.", features: ["Reparación estructural clase R4", "Reforzado con fibras y retracción compensada", "Aplicación con llana o proyectado", "Alta resistencia a la carbonatación"] },
  },
  {
    slug: "archiema-r3-fine", line: "archiema", cat: "repair-mortars", code: "R3", name: "ARCHIEMA R3 FINE",
    specs: [["Classification", "R3"], ["Standard", "EN 1504-3"], ["Compressive strength", "≥ 25 MPa"], ["Thickness", "3–30 mm"], ["Packaging", "25 kg"]],
    en: { summary: "Fine-grain repair and finishing mortar for concrete surfaces.", description: "ARCHIEMA R3 FINE repairs and smooths concrete surfaces, edges and corners with a fine, paintable finish.", features: ["Fine finish", "Suitable for edges and corners", "Can be painted with LYS coatings"] },
    it: { summary: "Malta fine da ripristino e rasatura per superfici in calcestruzzo.", description: "ARCHIEMA R3 FINE ripara e rasa superfici, spigoli e angoli in calcestruzzo con una finitura fine e verniciabile.", features: ["Finitura fine", "Adatta a spigoli e angoli", "Verniciabile con i rivestimenti LYS"] },
    es: { summary: "Mortero fino de reparación y acabado para superficies de hormigón.", description: "ARCHIEMA R3 FINE repara y alisa superficies, aristas y esquinas de hormigón con un acabado fino y pintable.", features: ["Acabado fino", "Apto para aristas y esquinas", "Se puede pintar con revestimientos LYS"] },
  },
  {
    slug: "archiema-level", line: "archiema", cat: "screeds-levelling", code: "CT-C25-F6", name: "ARCHIEMA LEVEL",
    specs: [["Classification", "CT-C25-F6"], ["Standard", "EN 13813"], ["Thickness", "2–20 mm"], ["Coverage", "1.6 kg/m²/mm"], ["Packaging", "25 kg"]],
    en: { summary: "Fast-setting self-levelling compound for interior floors.", description: "ARCHIEMA LEVEL creates flat, smooth floors ready for tiles, parquet or resin in a few hours.", features: ["Self-levelling", "Walkable after 3 hours", "Pumpable"] },
    it: { summary: "Autolivellante a presa rapida per pavimenti interni.", description: "ARCHIEMA LEVEL crea pavimenti planari e lisci, pronti per piastrelle, parquet o resine in poche ore.", features: ["Autolivellante", "Pedonabile dopo 3 ore", "Pompabile"] },
    es: { summary: "Autonivelante de fraguado rápido para suelos interiores.", description: "ARCHIEMA LEVEL crea suelos planos y lisos, listos para cerámica, parquet o resina en pocas horas.", features: ["Autonivelante", "Transitable a las 3 horas", "Bombeable"] },
  },
  {
    slug: "lys-quartz-facade", line: "lys", cat: "paints", code: "QZ", name: "LYS QUARTZ FACADE",
    specs: [["Coverage", "0.25–0.30 l/m²"], ["Drying time", "4 h"], ["Colours", "RAL / NCS"], ["Packaging", "14 l"]],
    en: { summary: "Quartz-filled acrylic paint for facades, breathable and weather resistant.", description: "LYS QUARTZ FACADE protects and decorates external walls with a matt, uniform finish that hides small defects.", features: ["Breathable", "Water-repellent", "Anti-mould film", "Tintable"] },
    it: { summary: "Pittura acrilica al quarzo per facciate, traspirante e resistente agli agenti atmosferici.", description: "LYS QUARTZ FACADE protegge e decora le pareti esterne con una finitura opaca e uniforme che copre i piccoli difetti.", features: ["Traspirante", "Idrorepellente", "Film antimuffa", "Colorabile"] },
    es: { summary: "Pintura acrílica con cuarzo para fachadas, transpirable y resistente a la intemperie.", description: "LYS QUARTZ FACADE protege y decora muros exteriores con un acabado mate y uniforme que oculta pequeños defectos.", features: ["Transpirable", "Hidrófuga", "Película antimoho", "Colores a la carta"] },
  },
  {
    slug: "lys-interior-matt", line: "lys", cat: "paints", code: "IM", name: "LYS INTERIOR MATT",
    specs: [["Coverage", "0.10–0.12 l/m²"], ["Drying time", "2 h"], ["Colours", "RAL / NCS"], ["Packaging", "4 l / 14 l"]],
    en: { summary: "Washable deep-matt paint for interior walls and ceilings.", description: "LYS INTERIOR MATT gives an elegant, uniform matt finish with high coverage and low odour.", features: ["High coverage", "Washable", "Low VOC"] },
    it: { summary: "Pittura lavabile opaca per pareti e soffitti interni.", description: "LYS INTERIOR MATT offre una finitura opaca elegante e uniforme con elevata copertura e basso odore.", features: ["Elevata copertura", "Lavabile", "Basso contenuto di COV"] },
    es: { summary: "Pintura lavable mate para paredes y techos interiores.", description: "LYS INTERIOR MATT ofrece un acabado mate elegante y uniforme con alta cubrición y bajo olor.", features: ["Alta cubrición", "Lavable", "Bajo contenido en COV"] },
  },
  {
    slug: "lys-protect-ac", line: "lys", cat: "protective-coatings", code: "AC", name: "LYS PROTECT AC",
    specs: [["Standard", "EN 1504-2"], ["Coverage", "0.20 l/m²"], ["Drying time", "6 h"], ["Packaging", "14 l"]],
    en: { summary: "Anti-carbonation protective coating for exposed concrete.", description: "LYS PROTECT AC protects concrete structures repaired with ARCHIEMA mortars from CO₂, chlorides and weathering.", features: ["Anti-carbonation barrier", "Elastic and crack-bridging", "Compatible with ARCHIEMA R3 and R4"] },
    it: { summary: "Rivestimento protettivo anticarbonatazione per calcestruzzo a vista.", description: "LYS PROTECT AC protegge le strutture in calcestruzzo ripristinate con le malte ARCHIEMA da CO₂, cloruri e agenti atmosferici.", features: ["Barriera anticarbonatazione", "Elastico e capace di coprire le fessure", "Compatibile con ARCHIEMA R3 e R4"] },
    es: { summary: "Revestimiento protector anticarbonatación para hormigón visto.", description: "LYS PROTECT AC protege las estructuras de hormigón reparadas con morteros ARCHIEMA frente al CO₂, los cloruros y la intemperie.", features: ["Barrera anticarbonatación", "Elástico y puenteador de fisuras", "Compatible con ARCHIEMA R3 y R4"] },
  },
  {
    slug: "lys-floor-ep", line: "lys", cat: "protective-coatings", code: "EP", name: "LYS FLOOR EP",
    specs: [["Coverage", "0.30 kg/m²"], ["Pot life", "40 min"], ["Colours", "RAL"], ["Packaging", "10 kg (A+B)"]],
    en: { summary: "Two-component epoxy coating for industrial and garage floors.", description: "LYS FLOOR EP forms a hard, chemical-resistant, easy-to-clean surface on concrete floors.", features: ["High abrasion resistance", "Chemical resistant", "Easy to clean"] },
    it: { summary: "Rivestimento epossidico bicomponente per pavimenti industriali e garage.", description: "LYS FLOOR EP forma una superficie dura, resistente agli agenti chimici e facile da pulire sui pavimenti in calcestruzzo.", features: ["Elevata resistenza all'abrasione", "Resistente agli agenti chimici", "Facile da pulire"] },
    es: { summary: "Revestimiento epoxi bicomponente para suelos industriales y garajes.", description: "LYS FLOOR EP forma una superficie dura, resistente a químicos y fácil de limpiar sobre suelos de hormigón.", features: ["Alta resistencia a la abrasión", "Resistente a químicos", "Fácil de limpiar"] },
  },
  {
    slug: "lys-elastic", line: "lys", cat: "waterproofing", code: "ELASTIC", featured: true, name: "LYS ELASTIC",
    specs: [["Coverage", "1.2–1.5 kg/m²"], ["Elongation", "> 300%"], ["Drying time", "24 h"], ["Colours", "White, grey, red"], ["Packaging", "20 kg"]],
    en: { summary: "Liquid elastomeric waterproofing membrane for roofs and terraces, UV resistant.", description: "LYS ELASTIC is a ready-to-use liquid membrane that forms a continuous, seamless waterproof layer.\n\nIt can be left exposed or covered with tiles laid with ARCHIEMA FLEX.", features: ["Seamless, continuous membrane", "Very high elasticity", "UV resistant, can be left exposed", "Can be tiled over"] },
    it: { summary: "Membrana liquida elastomerica impermeabilizzante per coperture e terrazze, resistente ai raggi UV.", description: "LYS ELASTIC è una membrana liquida pronta all'uso che forma uno strato impermeabile continuo, senza giunzioni.\n\nPuò restare a vista o essere rivestita con piastrelle posate con ARCHIEMA FLEX.", features: ["Membrana continua senza giunzioni", "Elasticità molto elevata", "Resistente ai raggi UV, lasciabile a vista", "Piastrellabile"] },
    es: { summary: "Membrana líquida elastomérica impermeabilizante para cubiertas y terrazas, resistente a los UV.", description: "LYS ELASTIC es una membrana líquida lista para usar que forma una capa impermeable continua, sin juntas.\n\nPuede quedar vista o cubrirse con baldosas colocadas con ARCHIEMA FLEX.", features: ["Membrana continua sin juntas", "Elasticidad muy alta", "Resistente a los UV, puede quedar vista", "Se puede alicatar encima"] },
  },
  {
    slug: "lys-aqua-2k", line: "lys", cat: "waterproofing", code: "2K", name: "LYS AQUA 2K",
    specs: [["Standard", "EN 14891"], ["Coverage", "1.7 kg/m²/mm"], ["Thickness", "2 mm"], ["Packaging", "24 kg (A+B)"]],
    en: { summary: "Two-component flexible cementitious waterproofing for bathrooms, pools and balconies.", description: "LYS AQUA 2K waterproofs surfaces before tiling, in wet rooms, swimming pools and tanks.", features: ["Flexible cementitious membrane", "For pools and tanks", "Tile directly on top"] },
    it: { summary: "Impermeabilizzante cementizio bicomponente flessibile per bagni, piscine e balconi.", description: "LYS AQUA 2K impermeabilizza le superfici prima della posa di piastrelle, in ambienti umidi, piscine e vasche.", features: ["Membrana cementizia flessibile", "Per piscine e vasche", "Posa diretta delle piastrelle"] },
    es: { summary: "Impermeabilizante cementoso bicomponente flexible para baños, piscinas y balcones.", description: "LYS AQUA 2K impermeabiliza superficies antes de alicatar, en zonas húmedas, piscinas y depósitos.", features: ["Membrana cementosa flexible", "Para piscinas y depósitos", "Alicatado directo encima"] },
  },
];

const clientSeeds = [
  ["Costruzioni Alba", "#c8552b", "triangle"],
  ["Edilnova", "#1f6fb5", "square"],
  ["Grupo Montera", "#2f855a", "circle"],
  ["Baumeister Nord", "#14161a", "square"],
  ["Constructora Litoral", "#b7791f", "circle"],
  ["Polbud", "#c53030", "triangle"],
  ["Gradnja Sava", "#2b6cb0", "circle"],
  ["Habitat Pro", "#6b46c1", "square"],
] as const;

function logoSvg(name: string, color: string, shape: string) {
  const mark =
    shape === "circle" ? `<circle cx="30" cy="40" r="18" fill="${color}"/>` :
    shape === "triangle" ? `<path d="M12 58 30 22 48 58Z" fill="${color}"/>` :
    `<rect x="12" y="22" width="36" height="36" rx="6" fill="${color}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 80">${mark}<text x="60" y="48" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#14161a">${name}</text></svg>`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function isEmpty(table: any) {
  const [{ n }] = await db.select({ n: count() }).from(table);
  return n === 0;
}

async function main() {
  // Sample content is only added on the very first run (no admin yet), so content
  // the client deletes later never comes back when the server restarts.
  const firstRun = await isEmpty(s.adminUsers);

  // Admin user
  if (firstRun) {
    const email = (process.env.ADMIN_EMAIL || "admin@archiema.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 10) throw new Error("Set ADMIN_PASSWORD (min. 10 characters) before seeding.");
    await db.insert(s.adminUsers).values({ email, name: "Administrator", passwordHash: await bcrypt.hash(password, 12) });
    console.log(`Admin user created: ${email}`);
  }

  if (process.env.SEED_SAMPLE_CONTENT === "false") return;
  if (!firstRun && process.env.SEED_SAMPLE_CONTENT !== "force") {
    console.log("Database already initialised; sample content skipped.");
    return;
  }

  // Categories
  const catIds: Record<string, number> = {};
  if (await isEmpty(s.categories)) {
    for (const [i, c] of categorySeeds.entries()) {
      const [row] = await db
        .insert(s.categories)
        .values({ slug: c.slug, line: c.line, sortOrder: i, translations: { en: { name: c.en, description: c.enD }, it: { name: c.it }, es: { name: c.es } } })
        .returning();
      catIds[c.slug] = row.id;
    }
    console.log("Product families created.");
  }

  // Products + documents
  if (await isEmpty(s.products) && Object.keys(catIds).length) {
    for (const [i, p] of productSeeds.entries()) {
      const tr = (lang: "it" | "es") => p.specs.map(([l, v]) => [specLabels[l]?.[lang] ?? l, v] as [string, string]);
      const [row] = await db
        .insert(s.products)
        .values({
          slug: p.slug,
          line: p.line,
          categoryId: catIds[p.cat],
          code: p.code,
          featured: !!p.featured,
          sortOrder: i,
          translations: {
            en: { name: p.name, specs: p.specs, ...p.en },
            it: { name: p.name, specs: tr("it"), ...p.it },
            es: { name: p.name, specs: tr("es"), ...p.es },
          },
        })
        .returning();
      const key = `documents/seed-${p.slug}-tds.pdf`;
      const size = await store(key, makePdf(`${p.name} - Technical datasheet`, [p.en.summary, "", ...p.specs.map(([a, b]) => `${a}: ${b}`)]));
      await db.insert(s.documents).values({ productId: row.id, type: "datasheet", language: "en", title: {}, fileKey: key, fileName: `${p.slug}-tds.pdf`, fileSize: size });
      if (p.featured) {
        const sk = `documents/seed-${p.slug}-sds.pdf`;
        const ss = await store(sk, makePdf(`${p.name} - Safety datasheet`, ["Placeholder safety datasheet."]));
        await db.insert(s.documents).values({ productId: row.id, type: "safety", language: "en", title: {}, fileKey: sk, fileName: `${p.slug}-sds.pdf`, fileSize: ss });
      }
    }
    for (const [i, [line, title]] of ([["archiema", "ARCHIEMA general catalogue"], ["lys", "LYS general catalogue"]] as const).entries()) {
      const key = `documents/seed-${line}-catalogue.pdf`;
      const size = await store(key, makePdf(title, ["Full product range.", "", ...productSeeds.filter((p) => p.line === line).map((p) => `- ${p.name} (${p.code})`)]));
      await db.insert(s.documents).values({
        line, type: "catalog", language: "multi", sortOrder: i, fileKey: key, fileName: `${line}-catalogue.pdf`, fileSize: size,
        title: { en: title, it: line === "lys" ? "Catalogo generale LYS" : "Catalogo generale ARCHIEMA", es: line === "lys" ? "Catálogo general LYS" : "Catálogo general ARCHIEMA" },
      });
    }
    console.log("Sample products and documents created.");
  }

  // Clients
  if (await isEmpty(s.clients)) {
    for (const [i, [name, color, shape]] of clientSeeds.entries()) {
      const key = `clients/seed-${i + 1}.svg`;
      await store(key, logoSvg(name, color, shape));
      await db.insert(s.clients).values({ name, logoKey: key, sortOrder: i, featured: i < 6 });
    }
    console.log("Sample client logos created (fictional names).");
  }
}

main()
  .then(() => pool.end())
  .catch(async (e) => {
    console.error(e);
    await pool.end();
    process.exit(1);
  });
