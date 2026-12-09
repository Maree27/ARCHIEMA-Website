"use server";

import bcrypt from "bcryptjs";
import { and, eq, ne } from "drizzle-orm";
import { redirect } from "next/navigation";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  adminUsers,
  categories,
  clients,
  contactMessages,
  documentType,
  documents,
  products,
  type CategoryText,
  type DocumentType,
  type ProductLine,
  type ProductText,
} from "@/lib/db/schema";
import { defaultLocale, locales, type Localized } from "@/lib/i18n/config";
import { deleteFile, DOCUMENT_TYPES, IMAGE_TYPES, saveFile } from "@/lib/storage";
import { slugify } from "@/lib/utils";

export type FormState = { error?: string; ok?: string };

// ---------- helpers ----------

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const bool = (fd: FormData, key: string) => fd.get(key) === "on";
const int = (fd: FormData, key: string) => Number.parseInt(str(fd, key) || "0", 10) || 0;
const line = (fd: FormData): ProductLine => (str(fd, "line") === "lys" ? "lys" : "archiema");
const file = (fd: FormData, key: string) => {
  const f = fd.get(key);
  return f instanceof File && f.size > 0 ? f : null;
};
const lines = (value: string) => value.split("\n").map((l) => l.trim()).filter(Boolean);

function message(e: unknown) {
  if (e instanceof Error) {
    if (/unique|duplicate/i.test(e.message)) return "That slug is already used. Choose another one.";
    return e.message;
  }
  return "Something went wrong.";
}

// ---------- auth ----------

const attempts = new Map<string, { count: number; until: number }>();

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const now = Date.now();
  const a = attempts.get(email);
  if (a && a.count >= 5 && a.until > now) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) {
    attempts.set(email, { count: (a && a.until > now ? a.count : 0) + 1, until: now + 10 * 60_000 });
    return { error: "Wrong email or password." };
  }
  attempts.delete(email);
  await startSession(user);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ---------- categories ----------

export async function saveCategory(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, "id");
  const translations: Localized<CategoryText> = {};
  for (const l of locales) {
    const name = str(fd, `name_${l}`);
    const description = str(fd, `description_${l}`);
    if (name || description) translations[l] = { name, description };
  }
  if (!translations[defaultLocale]?.name) return { error: `The ${defaultLocale.toUpperCase()} name is required.` };
  const slug = slugify(str(fd, "slug") || translations[defaultLocale]!.name);
  const values = { line: line(fd), slug, translations, sortOrder: int(fd, "sortOrder") };
  try {
    if (id) await db.update(categories).set(values).where(eq(categories.id, id));
    else await db.insert(categories).values(values);
  } catch (e) {
    return { error: message(e) };
  }
  redirect("/admin/categories");
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await db.delete(categories).where(eq(categories.id, int(fd, "id")));
  redirect("/admin/categories");
}

// ---------- products ----------

export async function saveProduct(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, "id");
  const translations: Localized<ProductText> = {};
  for (const l of locales) {
    const t: ProductText = {
      name: str(fd, `name_${l}`),
      summary: str(fd, `summary_${l}`),
      description: str(fd, `description_${l}`),
      features: lines(str(fd, `features_${l}`)),
      specs: lines(str(fd, `specs_${l}`)).map((row) => {
        const i = row.indexOf(":");
        return (i > 0 ? [row.slice(0, i).trim(), row.slice(i + 1).trim()] : [row, ""]) as [string, string];
      }),
    };
    if (t.name || t.summary || t.description || t.features.length || t.specs.length) translations[l] = t;
  }
  if (!translations[defaultLocale]?.name) return { error: `The ${defaultLocale.toUpperCase()} product name is required.` };

  const slug = slugify(str(fd, "slug") || translations[defaultLocale]!.name);
  if (!slug) return { error: "Slug is required." };
  const categoryId = int(fd, "categoryId") || null;

  try {
    const [existing] = id ? await db.select().from(products).where(eq(products.id, id)) : [];
    let image = existing?.image ?? null;
    const upload = file(fd, "image");
    if (upload) {
      const saved = await saveFile("products", upload, IMAGE_TYPES);
      await deleteFile(image);
      image = saved.key;
    } else if (bool(fd, "removeImage")) {
      await deleteFile(image);
      image = null;
    }
    const values = {
      slug,
      line: line(fd),
      categoryId,
      code: str(fd, "code"),
      image,
      translations,
      featured: bool(fd, "featured"),
      published: bool(fd, "published"),
      sortOrder: int(fd, "sortOrder"),
      updatedAt: new Date(),
    };
    if (existing) await db.update(products).set(values).where(eq(products.id, id));
    else await db.insert(products).values(values);
  } catch (e) {
    return { error: message(e) };
  }
  redirect("/admin/products");
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (p) {
    const docs = await db.select().from(documents).where(eq(documents.productId, id));
    await Promise.all(docs.map((d) => deleteFile(d.fileKey)));
    await deleteFile(p.image);
    await db.delete(products).where(eq(products.id, id));
  }
  redirect("/admin/products");
}

// ---------- documents (catalogues, datasheets) ----------

export async function saveDocument(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, "id");
  const title: Localized<string> = {};
  for (const l of locales) {
    const v = str(fd, `title_${l}`);
    if (v) title[l] = v;
  }
  const typeValue = str(fd, "type");
  const type: DocumentType = (documentType.enumValues as readonly string[]).includes(typeValue)
    ? (typeValue as DocumentType)
    : "other";
  const productId = int(fd, "productId") || null;
  const lineValue = str(fd, "line");

  try {
    const [existing] = id ? await db.select().from(documents).where(eq(documents.id, id)) : [];
    const upload = file(fd, "file");
    if (!existing && !upload) return { error: "Please choose a file to upload." };
    let fileFields = {};
    if (upload) {
      const saved = await saveFile("documents", upload, DOCUMENT_TYPES);
      if (existing) await deleteFile(existing.fileKey);
      fileFields = { fileKey: saved.key, fileName: saved.name, fileSize: saved.size, mimeType: saved.type };
    }
    const values = {
      title,
      type,
      productId,
      line: lineValue === "lys" || lineValue === "archiema" ? (lineValue as ProductLine) : null,
      language: str(fd, "language") || "en",
      published: bool(fd, "published"),
      sortOrder: int(fd, "sortOrder"),
      ...fileFields,
    };
    if (existing) await db.update(documents).set(values).where(eq(documents.id, id));
    else
      await db.insert(documents).values({
        ...(values as typeof values & { fileKey: string; fileName: string }),
      });
  } catch (e) {
    return { error: message(e) };
  }
  redirect("/admin/documents");
}

export async function deleteDocument(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const [d] = await db.select().from(documents).where(eq(documents.id, id));
  if (d) {
    await deleteFile(d.fileKey);
    await db.delete(documents).where(eq(documents.id, id));
  }
  redirect("/admin/documents");
}

// ---------- clients (logos) ----------

export async function saveClient(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, "id");
  const name = str(fd, "name");
  if (!name) return { error: "Client name is required." };
  let website = str(fd, "website") || null;
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  try {
    const [existing] = id ? await db.select().from(clients).where(eq(clients.id, id)) : [];
    let logoKey = existing?.logoKey ?? null;
    const upload = file(fd, "logo");
    if (upload) {
      const saved = await saveFile("clients", upload, IMAGE_TYPES);
      await deleteFile(logoKey);
      logoKey = saved.key;
    } else if (bool(fd, "removeLogo")) {
      await deleteFile(logoKey);
      logoKey = null;
    }
    const values = { name, website, logoKey, featured: bool(fd, "featured"), published: bool(fd, "published"), sortOrder: int(fd, "sortOrder") };
    if (existing) await db.update(clients).set(values).where(eq(clients.id, id));
    else await db.insert(clients).values(values);
  } catch (e) {
    return { error: message(e) };
  }
  redirect("/admin/clients");
}

export async function deleteClient(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const [c] = await db.select().from(clients).where(eq(clients.id, id));
  if (c) {
    await deleteFile(c.logoKey);
    await db.delete(clients).where(eq(clients.id, id));
  }
  redirect("/admin/clients");
}

// ---------- contact messages ----------

export async function toggleMessageRead(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  await db.update(contactMessages).set({ read: str(fd, "read") === "1" }).where(eq(contactMessages.id, id));
  redirect("/admin/messages");
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await db.delete(contactMessages).where(eq(contactMessages.id, int(fd, "id")));
  redirect("/admin/messages");
}

// ---------- admin accounts ----------

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 10) return { error: "The new password must have at least 10 characters." };
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, me.id));
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Current password is wrong." };
  await db.update(adminUsers).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(adminUsers.id, me.id));
  return { ok: "Password changed." };
}

export async function addAdmin(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name");
  const password = String(fd.get("password") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };
  if (password.length < 10) return { error: "The password must have at least 10 characters." };
  try {
    await db.insert(adminUsers).values({ email, name, passwordHash: await bcrypt.hash(password, 12) });
  } catch (e) {
    return { error: /unique|duplicate/i.test(String(e)) ? "An admin with that email already exists." : message(e) };
  }
  return { ok: `Admin ${email} added.` };
}

export async function removeAdmin(fd: FormData) {
  const me = await requireAdmin();
  const id = int(fd, "id");
  if (id !== me.id) await db.delete(adminUsers).where(and(eq(adminUsers.id, id), ne(adminUsers.id, me.id)));
  redirect("/admin/account");
}
