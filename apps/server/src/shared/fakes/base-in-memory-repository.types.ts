export interface IBaseInMemoryRepository<T> {
  create(item: T): Promise<T>;
  update(id: string, item: T): Promise<T | null>;
  delete(id: string): Promise<void>;
  find(id: string): Promise<T | null>;
}
