/** Contrat d'accès aux données, commun à toutes les entités. */
export interface Repository<T, Id extends PropertyKey> {
  /** Liste toutes les entités. */
  findAll(): Promise<T[]>;

  /** Liste les entités qui satisfont un prédicat. */
  findMany(predicate: (item: T) => boolean): Promise<T[]>;

  /** Recherche une entité par identifiant. */
  findById(id: Id): Promise<T | null>;

  /** Crée ou remplace une entité. */
  save(item: T): Promise<T>;
}

/** Implémentation en mémoire de {@link Repository}, perdue à l'arrêt du serveur. */
export class InMemoryRepository<T, Id extends PropertyKey> implements Repository<T, Id> {
  readonly #items = new Map<Id, T>();
  readonly #getId: (item: T) => Id;

  constructor(getId: (item: T) => Id, initialItems: Iterable<T> = []) {
    this.#getId = getId;
    for (const item of initialItems) this.#items.set(getId(item), item);
  }

  async findAll(): Promise<T[]> {
    return [...this.#items.values()];
  }

  async findMany(predicate: (item: T) => boolean): Promise<T[]> {
    return [...this.#items.values()].filter(predicate);
  }

  async findById(id: Id): Promise<T | null> {
    return this.#items.get(id) ?? null;
  }

  async save(item: T): Promise<T> {
    this.#items.set(this.#getId(item), item);
    return item;
  }
}
