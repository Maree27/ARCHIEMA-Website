/**
 * First-run setup: creates the first admin user and the starting content
 * (product families, the ARCHIEMA products from the 2026 Italian catalogue with their
 * photos, the catalogue PDF, and placeholder client logos).
 *
 * Sample content is only added on the very first run (no admin yet), so content the
 * client deletes later never comes back when the server restarts.
 * SEED_SAMPLE_CONTENT=false creates only the admin; =force adds content to empty tables later.
 *
 *   npm run db:seed
 */
import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { copyFile, mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import * as s from "../src/lib/db/schema";
import type { CategoryText, ProductText } from "../src/lib/db/schema";
import type { Locale, Localized } from "../src/lib/i18n/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema: s });
const uploadRoot = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const assets = path.resolve("seed-assets");

async function copyAsset(file: string, key: string) {
  const full = path.join(uploadRoot, key);
  await mkdir(path.dirname(full), { recursive: true });
  await copyFile(path.join(assets, file), full);
  return (await stat(full)).size;
}

async function writeUpload(key: string, data: string) {
  const full = path.join(uploadRoot, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}

// ---------- product families ----------
const categorySeeds: { slug: string; line: s.ProductLine; t: Localized<CategoryText> }[] = [
  {
    slug: "tile-adhesives",
    line: "archiema",
    t: {
      en: { name: "Tile adhesives", description: "Cement-based adhesives for ceramic tiles and porcelain stoneware." },
      it: { name: "Adesivi per piastrelle", description: "Adesivi cementizi per ceramica e gres porcellanato." },
      es: { name: "Adhesivos cerámicos" }, ca: { name: "Adhesius ceràmics" }, pt: { name: "Colas cerâmicas" },
      fr: { name: "Colles à carrelage" }, de: { name: "Fliesenkleber" }, pl: { name: "Kleje do płytek" }, sl: { name: "Lepila za ploščice" },
    },
  },
  {
    slug: "grouts",
    line: "archiema",
    t: {
      en: { name: "Tile grouts", description: "Cementitious grouts for floor and wall joints." },
      it: { name: "Stucchi per fughe", description: "Stucchi cementizi per fughe di pavimenti e rivestimenti." },
      es: { name: "Morteros para juntas" }, ca: { name: "Morters per a junts" }, pt: { name: "Argamassas de juntas" },
      fr: { name: "Mortiers joints" }, de: { name: "Fugenmörtel" }, pl: { name: "Fugi" }, sl: { name: "Fugirne mase" },
    },
  },
  {
    slug: "repair-mortars",
    line: "archiema",
    t: {
      en: { name: "Concrete repair mortars", description: "Mortars for restoring concrete and for pouring into formwork." },
      it: { name: "Malte per il calcestruzzo", description: "Malte per il ripristino del calcestruzzo e per colate in cassero." },
      es: { name: "Morteros de reparación" }, ca: { name: "Morters de reparació" }, pt: { name: "Argamassas de reparação" },
      fr: { name: "Mortiers de réparation" }, de: { name: "Reparaturmörtel" }, pl: { name: "Zaprawy naprawcze" }, sl: { name: "Sanacijske malte" },
    },
  },
  {
    slug: "paints",
    line: "lys",
    t: {
      en: { name: "Paints" }, it: { name: "Pitture" }, es: { name: "Pinturas" }, ca: { name: "Pintures" }, pt: { name: "Tintas" },
      fr: { name: "Peintures" }, de: { name: "Farben" }, pl: { name: "Farby" }, sl: { name: "Barve" },
    },
  },
  {
    slug: "protective-coatings",
    line: "lys",
    t: {
      en: { name: "Protective coatings" }, it: { name: "Rivestimenti protettivi" }, es: { name: "Revestimientos protectores" },
      ca: { name: "Revestiments protectors" }, pt: { name: "Revestimentos de proteção" }, fr: { name: "Revêtements de protection" },
      de: { name: "Schutzbeschichtungen" }, pl: { name: "Powłoki ochronne" }, sl: { name: "Zaščitni premazi" },
    },
  },
  {
    slug: "waterproofing",
    line: "lys",
    t: {
      en: { name: "Waterproofing coatings" }, it: { name: "Impermeabilizzanti" }, es: { name: "Impermeabilizantes" },
      ca: { name: "Impermeabilitzants" }, pt: { name: "Impermeabilizantes" }, fr: { name: "Revêtements d'étanchéité" },
      de: { name: "Abdichtungen" }, pl: { name: "Hydroizolacje" }, sl: { name: "Hidroizolacije" },
    },
  },
];

// ---------- products (source: ARCHIEMA_Catalogo_IT.pdf + packaging photos) ----------
type Seed = {
  slug: string;
  cat: string;
  code: string;
  image: string;
  featured?: boolean;
  name: string;
  en: Omit<ProductText, "name">;
  it: Omit<ProductText, "name">;
  /** One-line summary for the other languages; other fields fall back to English */
  short: Partial<Record<Locale, string>>;
};

const productSeeds: Seed[] = [
  {
    slug: "extrakoll", cat: "tile-adhesives", code: "C1TE", image: "extrakoll.jpg", name: "EXTRAKOLL",
    en: {
      summary: "Cement-based adhesive for ceramic tiles.",
      description: "EXTRAKOLL is used for thin-bed laying of ceramic tiles on floors and walls, on suitable substrates.\n\nSpread with a notched trowel on a clean, stable and level substrate. Press the tile into the fresh bed and check the adhesive transfer.",
      features: ["Thin-bed laying of ceramic tiles", "Floors and walls", "Bed thickness up to 10 mm", "Easy to spread with a notched trowel"],
      specs: [["Classification", "C1TE"], ["Packaging", "20 kg bag"], ["Bed thickness", "up to 10 mm"], ["Coverage", "approx. 2–5 kg/m²"], ["Application temperature", "+5 to +35 °C"]],
    },
    it: {
      summary: "Adesivo cementizio per ceramica.",
      description: "EXTRAKOLL si utilizza per la posa a strato sottile di piastrelle ceramiche a pavimento e a parete su supporti idonei.\n\nStendere con spatola dentata sul supporto pulito, stabile e planare. Premere la piastrella sul letto fresco e verificare il trasferimento.",
      features: ["Posa a strato sottile di piastrelle ceramiche", "Pavimenti e pareti", "Spessore fino a 10 mm", "Facile da stendere con spatola dentata"],
      specs: [["Classificazione", "C1TE"], ["Confezione", "Sacco da 20 kg"], ["Spessore", "fino a 10 mm"], ["Consumo indicativo", "2–5 kg/m²"], ["Temperatura di posa", "da +5 a +35 °C"]],
    },
    short: {
      es: "Adhesivo cementoso para baldosas cerámicas.", ca: "Adhesiu de ciment per a rajoles ceràmiques.", pt: "Cola cimentícia para cerâmica.",
      fr: "Colle cimentaire pour carrelage céramique.", de: "Zementärer Fliesenkleber für Keramik.", pl: "Cementowy klej do płytek ceramicznych.", sl: "Cementno lepilo za keramične ploščice.",
    },
  },
  {
    slug: "extrabond", cat: "tile-adhesives", code: "C2TE", image: "extrabond.jpg", name: "EXTRABOND",
    en: {
      summary: "Improved cement-based adhesive for ceramic and porcelain stoneware.",
      description: "EXTRABOND is used for laying ceramic tiles and porcelain stoneware on compatible substrates. It offers improved adhesion, reduced slip and extended open time.\n\nComb the adhesive in one direction. Lay the tile on the fresh bed and check the coverage on the back of the tile.",
      features: ["Improved adhesion (class C2)", "Reduced slip (T)", "Extended open time (E)", "For ceramic and porcelain stoneware"],
      specs: [["Classification", "C2TE"], ["Standard", "EN 12004-1"], ["Packaging", "20 kg bag"]],
    },
    it: {
      summary: "Adesivo cementizio migliorato per ceramica e gres porcellanato.",
      description: "EXTRABOND si utilizza per la posa di ceramica e gres porcellanato su supporti compatibili. Adesione migliorata, scivolamento ridotto e tempo aperto prolungato.\n\nPettinare l'adesivo in un'unica direzione. Posare sul letto fresco e verificare la copertura sul retro della piastrella.",
      features: ["Adesione migliorata (classe C2)", "Scivolamento ridotto (T)", "Tempo aperto prolungato (E)", "Per ceramica e gres porcellanato"],
      specs: [["Classificazione", "C2TE"], ["Norma", "EN 12004-1"], ["Confezione", "Sacco da 20 kg"]],
    },
    short: {
      es: "Adhesivo cementoso mejorado para cerámica y porcelánico.", ca: "Adhesiu de ciment millorat per a ceràmica i porcellànic.", pt: "Cola cimentícia melhorada para cerâmica e porcelânico.",
      fr: "Colle cimentaire améliorée pour céramique et grès cérame.", de: "Verbesserter zementärer Kleber für Keramik und Feinsteinzeug.", pl: "Ulepszony klej cementowy do ceramiki i gresu.", sl: "Izboljšano cementno lepilo za keramiko in granitogres.",
    },
  },
  {
    slug: "extraflex", cat: "tile-adhesives", code: "C2TE S1", image: "extraflex.jpg", featured: true, name: "EXTRAFLEX",
    en: {
      summary: "Deformable cement-based adhesive for floors and walls, indoors and outdoors.",
      description: "EXTRAFLEX is used for laying tiles on floors and walls, indoors and outdoors, on suitable substrates.\n\nApply with a notched trowel. For high coverage, also spread the adhesive on the back of the tile (back-buttering).",
      features: ["Deformable (S1): transverse deformation from 2.5 to less than 5 mm", "Improved adhesion, reduced slip, extended open time", "Indoors and outdoors", "Floors and walls"],
      specs: [["Classification", "C2TE S1"], ["Standard", "EN 12004-1"], ["Packaging", "20 kg bag"], ["Transverse deformation", "2.5 to < 5 mm"]],
    },
    it: {
      summary: "Adesivo cementizio deformabile per pavimenti e pareti, in interno ed esterno.",
      description: "EXTRAFLEX si utilizza per la posa di piastrelle a pavimento e a parete, in interno ed esterno su supporti idonei.\n\nApplicare con spatola dentata. Per ottenere una copertura elevata, stendere l'adesivo anche sul retro della piastrella.",
      features: ["Deformabile (S1): deformazione trasversale da 2,5 a meno di 5 mm", "Adesione migliorata, scivolamento ridotto, tempo aperto prolungato", "Interno ed esterno", "Pavimenti e pareti"],
      specs: [["Classificazione", "C2TE S1"], ["Norma", "EN 12004-1"], ["Confezione", "Sacco da 20 kg"], ["Deformazione trasversale", "da 2,5 a < 5 mm"]],
    },
    short: {
      es: "Adhesivo cementoso deformable para interior y exterior.", ca: "Adhesiu de ciment deformable per a interior i exterior.", pt: "Cola cimentícia deformável para interior e exterior.",
      fr: "Colle cimentaire déformable pour l'intérieur et l'extérieur.", de: "Verformbarer zementärer Kleber für innen und außen.", pl: "Odkształcalny klej cementowy do wnętrz i na zewnątrz.", sl: "Deformabilno cementno lepilo za notranjo in zunanjo uporabo.",
    },
  },
  {
    slug: "extra-fuga", cat: "grouts", code: "CG2 WA", image: "extra-fuga.jpg", featured: true, name: "EXTRA FUGA",
    en: {
      summary: "High-performance cementitious grout for 1–5 mm joints, indoors and outdoors.",
      description: "EXTRA FUGA is used for grouting the joints of ceramic floors and wall coverings, indoors and outdoors.\n\nClean the joints once the adhesive has hardened. Fill them diagonally with a rubber float and finish with a well-wrung sponge.",
      features: ["Joints from 1 to 5 mm", "Low water absorption (W)", "High abrasion resistance (A)", "Indoors and outdoors"],
      specs: [["Classification", "CG2 WA"], ["Standard", "EN 13888"], ["Packaging", "5 kg"], ["Joint width", "1–5 mm"], ["Colour shown", "Bianco 01 (white)"]],
    },
    it: {
      summary: "Stucco cementizio ad alte prestazioni per fughe da 1–5 mm, interni ed esterni.",
      description: "EXTRA FUGA si utilizza per la stuccatura delle fughe di pavimenti e rivestimenti ceramici, in interno ed esterno.\n\nPulire le fughe dopo l'indurimento dell'adesivo. Riempire con spatola in gomma in diagonale e rifinire con una spugna ben strizzata.",
      features: ["Fughe da 1 a 5 mm", "Basso assorbimento d'acqua (W)", "Resistenza all'abrasione (A)", "Interni ed esterni"],
      specs: [["Classificazione", "CG2 WA"], ["Norma", "EN 13888"], ["Confezione", "5 kg"], ["Larghezza fuga", "1–5 mm"], ["Colore illustrato", "Bianco 01"]],
    },
    short: {
      es: "Mortero cementoso para juntas de 1 a 5 mm.", ca: "Morter de ciment per a junts d'1 a 5 mm.", pt: "Argamassa cimentícia para juntas de 1 a 5 mm.",
      fr: "Mortier joint cimentaire pour joints de 1 à 5 mm.", de: "Zementärer Fugenmörtel für Fugen von 1 bis 5 mm.", pl: "Cementowa fuga do spoin od 1 do 5 mm.", sl: "Cementna fugirna masa za fuge od 1 do 5 mm.",
    },
  },
  {
    slug: "arca-ribera-r4", cat: "repair-mortars", code: "R4", image: "arca-ribera-r4.jpg", featured: true, name: "ARCA RIBERA R4",
    en: {
      summary: "Mortar for the structural repair of concrete.",
      description: "ARCA RIBERA R4 is used for the structural repair of deteriorated concrete surfaces, edges and sections.\n\nRemove loose concrete, clean the substrate and prepare any exposed reinforcement. Apply the mortar and protect the repair while it cures. Check water dosage, thickness and application conditions in the product datasheet.",
      features: ["Class R4 structural repair", "For surfaces, edges and concrete sections", "Restores deteriorated concrete"],
      specs: [["Classification", "R4"]],
    },
    it: {
      summary: "Malta per il ripristino del calcestruzzo.",
      description: "ARCA RIBERA R4 si utilizza per il ripristino strutturale di superfici, spigoli e porzioni di calcestruzzo deteriorato.\n\nRimuovere il calcestruzzo incoerente, pulire il supporto e preparare eventuali ferri esposti. Applicare la malta e proteggere il ripristino durante la maturazione. Verificare dosaggio d'acqua, spessore e condizioni di posa nella scheda del prodotto.",
      features: ["Ripristino strutturale classe R4", "Per superfici, spigoli e porzioni di calcestruzzo", "Ripristina il calcestruzzo deteriorato"],
      specs: [["Classificazione", "R4"]],
    },
    short: {
      es: "Mortero para la reparación estructural del hormigón.", ca: "Morter per a la reparació estructural del formigó.", pt: "Argamassa para a reparação estrutural do betão.",
      fr: "Mortier pour la réparation structurelle du béton.", de: "Mörtel für die statische Betoninstandsetzung.", pl: "Zaprawa do konstrukcyjnej naprawy betonu.", sl: "Malta za konstrukcijsko sanacijo betona.",
    },
  },
  {
    slug: "arca-fluido", cat: "repair-mortars", code: "", image: "arca-fluido.jpg", name: "ARCA FLUIDO",
    en: {
      summary: "Pourable fluid mortar for filling formwork.",
      description: "ARCA FLUIDO is used for filling by pouring into formwork wherever a fluid mortar is needed.\n\nPrepare a sealed formwork with air vents. Pour continuously and, where possible, from one side only. See the product datasheet for application parameters.",
      features: ["Fluid consistency", "Poured into formwork", "Fills where a fluid mortar is needed"],
      specs: [["Consistency", "Fluid"], ["Application", "Poured into formwork"]],
    },
    it: {
      summary: "Malta fluida colabile.",
      description: "ARCA FLUIDO si utilizza per riempimenti per colata in cassero nei punti in cui occorre una malta fluida.\n\nPredisporre un cassero a tenuta con sfoghi per l'aria. Eseguire la colata in modo continuo, quando possibile da un solo lato. Consultare la scheda di prodotto per i parametri di impiego.",
      features: ["Consistenza fluida", "Colata in cassero", "Riempimenti dove occorre una malta fluida"],
      specs: [["Consistenza", "Fluida"], ["Modalità di posa", "Colata in cassero"]],
    },
    short: {
      es: "Mortero fluido colable para encofrados.", ca: "Morter fluid per abocar en encofrats.", pt: "Argamassa fluida para verter em cofragem.",
      fr: "Mortier fluide coulable en coffrage.", de: "Fließfähiger Vergussmörtel für Schalungen.", pl: "Płynna zaprawa do wylewania w szalunkach.", sl: "Tekoča zalivna malta za opaže.",
    },
  },
];

// ---------- placeholder client logos (fictional names) ----------
const clientSeeds = [
  ["Costruzioni Alba", "#13734a", "triangle"],
  ["Edilnova", "#c0272d", "square"],
  ["Grupo Montera", "#15191c", "circle"],
  ["Baumeister Nord", "#13734a", "square"],
  ["Constructora Litoral", "#c0272d", "circle"],
  ["Polbud", "#15191c", "triangle"],
  ["Gradnja Sava", "#13734a", "circle"],
  ["Habitat Pro", "#c0272d", "square"],
] as const;

function logoSvg(name: string, color: string, shape: string) {
  const mark =
    shape === "circle" ? `<circle cx="30" cy="40" r="18" fill="${color}"/>` :
    shape === "triangle" ? `<path d="M12 58 30 22 48 58Z" fill="${color}"/>` :
    `<rect x="12" y="22" width="36" height="36" rx="6" fill="${color}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 80">${mark}<text x="60" y="48" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#15191c">${name}</text></svg>`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function isEmpty(table: any) {
  const [{ n }] = await db.select({ n: count() }).from(table);
  return n === 0;
}

async function main() {
  const firstRun = await isEmpty(s.adminUsers);

  if (firstRun) {
    const email = (process.env.ADMIN_EMAIL || "admin@archiema.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 10) throw new Error("Set ADMIN_PASSWORD (min. 10 characters) before seeding.");
    await db.insert(s.adminUsers).values({ email, name: "Administrator", passwordHash: await bcrypt.hash(password, 12) });
    console.log(`Admin user created: ${email}`);
  }

  if (process.env.SEED_SAMPLE_CONTENT === "false") return;
  if (!firstRun && process.env.SEED_SAMPLE_CONTENT !== "force") {
    console.log("Database already initialised; starting content skipped.");
    return;
  }

  const catIds: Record<string, number> = {};
  if (await isEmpty(s.categories)) {
    for (const [i, c] of categorySeeds.entries()) {
      const [row] = await db.insert(s.categories).values({ slug: c.slug, line: c.line, sortOrder: i, translations: c.t }).returning();
      catIds[c.slug] = row.id;
    }
    console.log("Product families created.");
  }

  if ((await isEmpty(s.products)) && Object.keys(catIds).length) {
    for (const [i, p] of productSeeds.entries()) {
      const imageKey = `products/seed-${p.image}`;
      await copyAsset(p.image, imageKey);
      const translations: Localized<ProductText> = { en: { name: p.name, ...p.en }, it: { name: p.name, ...p.it } };
      for (const [l, summary] of Object.entries(p.short)) {
        translations[l as Locale] = { name: p.name, summary, description: "", features: [], specs: [] };
      }
      await db.insert(s.products).values({
        slug: p.slug, line: "archiema", categoryId: catIds[p.cat], code: p.code, image: imageKey,
        featured: !!p.featured, sortOrder: i, translations,
      });
    }
    console.log("ARCHIEMA products created.");
  }

  if (await isEmpty(s.documents)) {
    const key = "documents/seed-ARCHIEMA_Catalogo_IT.pdf";
    const size = await copyAsset("ARCHIEMA_Catalogo_IT.pdf", key);
    await db.insert(s.documents).values({
      line: "archiema", type: "catalog", language: "it", fileKey: key, fileName: "ARCHIEMA_Catalogo_IT.pdf", fileSize: size,
      title: { en: "ARCHIEMA product catalogue (Italian)", it: "Catalogo prodotti ARCHIEMA", es: "Catálogo de productos ARCHIEMA (italiano)" },
    });
    console.log("Catalogue PDF added.");
  }

  if (await isEmpty(s.clients)) {
    for (const [i, [name, color, shape]] of clientSeeds.entries()) {
      const key = `clients/seed-${i + 1}.svg`;
      await writeUpload(key, logoSvg(name, color, shape));
      await db.insert(s.clients).values({ name, logoKey: key, sortOrder: i, featured: i < 6 });
    }
    console.log("Placeholder client logos created (fictional names).");
  }
}

main()
  .then(() => pool.end())
  .catch(async (e) => {
    console.error(e);
    await pool.end();
    process.exit(1);
  });
