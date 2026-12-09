import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Localized } from "../i18n/config";

export const productLine = pgEnum("product_line", ["archiema", "lys"]);
export const documentType = pgEnum("document_type", [
  "catalog",
  "datasheet",
  "safety",
  "certificate",
  "manual",
  "other",
]);

export type ProductLine = (typeof productLine.enumValues)[number];
export type DocumentType = (typeof documentType.enumValues)[number];

export type CategoryText = { name: string; description?: string };
export type ProductText = {
  name: string;
  summary: string;
  description: string;
  features: string[];
  /** Technical data rows: [label, value] */
  specs: [string, string][];
};

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  line: productLine("line").notNull(),
  slug: text("slug").notNull().unique(),
  translations: jsonb("translations").$type<Localized<CategoryText>>().notNull().default({}),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  line: productLine("line").notNull(),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  code: text("code").notNull().default(""),
  image: text("image"),
  translations: jsonb("translations").$type<Localized<ProductText>>().notNull().default({}),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id, { onDelete: "cascade" }),
  line: productLine("line"),
  type: documentType("type").notNull().default("datasheet"),
  /** Language of the file itself, e.g. "en", or "multi" */
  language: text("language").notNull().default("en"),
  title: jsonb("title").$type<Localized<string>>().notNull().default({}),
  fileKey: text("file_key").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull().default(0),
  mimeType: text("mime_type").notNull().default("application/pdf"),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logoKey: text("logo_key"),
  website: text("website"),
  featured: boolean("featured").notNull().default(true),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company").notNull().default(""),
  phone: text("phone").notNull().default(""),
  message: text("message").notNull(),
  locale: text("locale").notNull().default("en"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
