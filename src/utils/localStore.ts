import { AppData, decodeStored, validateData } from './model';
export const STORAGE_KEY = 'jinsei_people';
interface StorageIO { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
export class LocalStore {
  private data: AppData | null = null; private busy = false;
  constructor(private io: StorageIO) {}
  get snapshot(): AppData { if (!this.data) throw Error('データを読み込めていません'); return JSON.parse(JSON.stringify(this.data)); }
  async load(): Promise<AppData> {
    if (this.busy) throw Error('保存・読み込みが終わるまでお待ちください'); this.busy = true;
    try { this.data = decodeStored(await this.io.getItem(STORAGE_KEY)); return this.snapshot; }
    catch (error) { this.data = null; throw error; } finally { this.busy = false; }
  }
  async change(transform: (data: AppData) => AppData): Promise<AppData> {
    if (this.busy || !this.data) throw Error('現在は保存できません'); this.busy = true;
    try {
      const next = validateData(transform(this.snapshot)); await this.io.setItem(STORAGE_KEY, JSON.stringify(next)); this.data = next; return this.snapshot;
    } finally { this.busy = false; }
  }
}
