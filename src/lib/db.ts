import Dexie, { type EntityTable } from "dexie";
import type { BrandKit, CustomFontRecord, LicenseState, PhotoCardState } from "@/types/photocard";
import { generateId } from "@/lib/id";

export interface SavedPersonalTemplate {
  id: string;
  name: string;
  baseSlug: string;
  state: PhotoCardState;
  createdAt: number;
}

class PhotoCardDB extends Dexie {
  projects!: EntityTable<PhotoCardState, "id">;
  brandKit!: EntityTable<BrandKit, "id">;
  customFonts!: EntityTable<CustomFontRecord, "id">;
  personalTemplates!: EntityTable<SavedPersonalTemplate, "id">;

  constructor() {
    super("PhotoCardStudioDB");
    this.version(1).stores({
      projects: "id, templateSlug, updatedAt, createdAt, name",
      brandKit: "id",
      customFonts: "id, name, createdAt",
    });
    this.version(2).stores({
      projects: "id, templateSlug, updatedAt, createdAt, name",
      brandKit: "id",
      customFonts: "id, name, createdAt",
      personalTemplates: "id, name, createdAt",
    });
  }
}

export const db = new PhotoCardDB();

export const MAX_SAVED_PROJECTS = 60;

export const DEFAULT_BRAND_KIT: BrandKit = {
  id: "default",
  portalName: "Photo Card নিউজ",
  websiteUrl: "www.photocardnews.com",
  footerCta: "বিস্তারিত কমেন্টে / লিংকে",
  logoImage: "",
  logoShape: "rounded",
  logoBadge: "glass",
  defaultFont: "hind-bold",
  primaryColor: "#264653",
  accentColor: "#2A9D8F",
  highlightColor: "#E9C46A",
  autoApplyOnNew: true,
};

export async function getBrandKit(): Promise<BrandKit> {
  if (typeof window === "undefined") return DEFAULT_BRAND_KIT;
  const saved = await db.brandKit.get("default");
  return saved ?? DEFAULT_BRAND_KIT;
}

export async function saveBrandKit(kit: BrandKit): Promise<void> {
  await db.brandKit.put({ ...kit, id: "default" });
}

export async function saveProject(project: PhotoCardState): Promise<void> {
  const count = await db.projects.count();
  const exists = await db.projects.get(project.id);
  if (!exists && count >= MAX_SAVED_PROJECTS) {
    const oldest = await db.projects.orderBy("updatedAt").first();
    if (oldest) {
      await db.projects.delete(oldest.id);
    }
  }
  await db.projects.put({ ...project, updatedAt: Date.now() });
}

export async function getProject(id: string): Promise<PhotoCardState | undefined> {
  return db.projects.get(id);
}

export async function listProjects(): Promise<PhotoCardState[]> {
  return db.projects.orderBy("updatedAt").reverse().toArray();
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
}

export async function duplicateProject(id: string): Promise<PhotoCardState | null> {
  const original = await db.projects.get(id);
  if (!original) return null;
  const copy: PhotoCardState = {
    ...original,
    id: generateId(),
    name: `${original.name} (কপি)`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await saveProject(copy);
  return copy;
}

export async function addCustomFont(name: string, dataUrl: string): Promise<CustomFontRecord> {
  const rec: CustomFontRecord = {
    id: generateId(),
    name,
    dataUrl,
    createdAt: Date.now(),
  };
  await db.customFonts.put(rec);
  return rec;
}

export async function listCustomFonts(): Promise<CustomFontRecord[]> {
  return db.customFonts.orderBy("createdAt").reverse().toArray();
}

export async function deleteCustomFont(id: string): Promise<void> {
  await db.customFonts.delete(id);
}

export async function savePersonalTemplate(
  name: string,
  state: PhotoCardState
): Promise<SavedPersonalTemplate> {
  const rec: SavedPersonalTemplate = {
    id: generateId(),
    name: name.trim() || "আমার টেমপ্লেট",
    baseSlug: state.templateSlug,
    state: { ...state },
    createdAt: Date.now(),
  };
  await db.personalTemplates.put(rec);
  return rec;
}

export async function listPersonalTemplates(): Promise<SavedPersonalTemplate[]> {
  return db.personalTemplates.orderBy("createdAt").reverse().toArray();
}

export async function deletePersonalTemplate(id: string): Promise<void> {
  await db.personalTemplates.delete(id);
}

const LICENSE_STORAGE_KEY = "photo_card_license_v1";

export const DEFAULT_LICENSE: LicenseState = {
  key: null,
  plan: "free",
  activatedAt: null,
  downloadsUsed: 0,
  freeLimit: 3,
};

export function getLicenseState(): LicenseState {
  if (typeof window === "undefined") return DEFAULT_LICENSE;
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return DEFAULT_LICENSE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_LICENSE, ...parsed, freeLimit: 3 };
  } catch {
    return DEFAULT_LICENSE;
  }
}

export function saveLicenseState(state: LicenseState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(state));
}

export function incrementDownloadCount(): LicenseState {
  const current = getLicenseState();
  const next = { ...current, downloadsUsed: current.downloadsUsed + 1 };
  saveLicenseState(next);
  return next;
}
