import { EquipmentAttachment } from "../types";

const DB_NAME = "EletroGestaoAttachmentsDB";
const DB_VERSION = 1;
const STORE_NAME = "attachments";
const LOCAL_META_KEY = "eletrogestao_attachments_meta_v1";

export const AttachmentStorageService = {
  async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !window.indexedDB) {
        return reject(new Error("IndexedDB não disponível no ambiente"));
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("equipmentId", "equipmentId", { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async getAllAttachments(): Promise<EquipmentAttachment[]> {
    try {
      const db = await this.openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve(this.getFallbackMeta());
      });
    } catch {
      return this.getFallbackMeta();
    }
  },

  async getAttachmentsByEquipment(equipmentId: string): Promise<EquipmentAttachment[]> {
    try {
      const all = await this.getAllAttachments();
      return all.filter((a) => a.equipmentId === equipmentId);
    } catch {
      const fallback = this.getFallbackMeta();
      return fallback.filter((a) => a.equipmentId === equipmentId);
    }
  },

  async saveAttachment(attachment: EquipmentAttachment): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(attachment);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn("IndexedDB falhou ao salvar, gravando em localStorage fallback:", e);
    }

    // Save metadata in localStorage
    const meta = this.getFallbackMeta();
    const existingIndex = meta.findIndex((m) => m.id === attachment.id);
    const metaItem: EquipmentAttachment = {
      ...attachment,
      dataUrl: attachment.dataUrl && attachment.dataUrl.length > 5000 ? undefined : attachment.dataUrl,
    };

    if (existingIndex >= 0) {
      meta[existingIndex] = metaItem;
    } else {
      meta.push(metaItem);
    }
    localStorage.setItem(LOCAL_META_KEY, JSON.stringify(meta));
  },

  async deleteAttachment(attachmentId: string): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(attachmentId);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn("IndexedDB delete error:", e);
    }

    const meta = this.getFallbackMeta().filter((m) => m.id !== attachmentId);
    localStorage.setItem(LOCAL_META_KEY, JSON.stringify(meta));
  },

  async updateAIConsultFlag(attachmentId: string, isConsulted: boolean): Promise<void> {
    try {
      const all = await this.getAllAttachments();
      const item = all.find((a) => a.id === attachmentId);
      if (item) {
        item.isConsultedByAI = isConsulted;
        await this.saveAttachment(item);
      }
    } catch (e) {
      console.error("Erro ao atualizar flag de IA:", e);
    }
  },

  getFallbackMeta(): EquipmentAttachment[] {
    try {
      const data = localStorage.getItem(LOCAL_META_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
};
