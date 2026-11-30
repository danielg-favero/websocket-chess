import { IBaseInMemoryRepository } from "./base-in-memory-repository.types";

export abstract class BaseInMemoryRepository<
  T extends { id: string },
> implements IBaseInMemoryRepository<T> {
  protected items: Map<string, T> = new Map();

  async create(item: T): Promise<T> {
    this.items.set(item.id, item);
    return item;
  }

  async find(id: string): Promise<T | null> {
    return this.items.get(id) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async update(id: string, item: T): Promise<T | null> {
    if (!this.items.has(id)) {
      return null;
    }

    this.items.set(id, item);

    return item;
  }
}
