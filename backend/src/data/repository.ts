import type { Country, CountryCode, GameId, GameSession } from "@shared/types.js";

/** Contrat d'accès aux données, commun à toutes les entités. */
export interface Repository<T, Id extends PropertyKey> {
  /**
   * Liste toutes les entités.
   *
   * @remarks Ne modifie aucune donnée.
   */
  findAll(): Promise<T[]>;

  /**
   * Liste les entités qui satisfont un prédicat.
   *
   * @param predicate - Condition à remplir.
   * @returns Les entités retenues, éventuellement aucune.
   * @remarks Ne modifie aucune donnée.
   */
  findMany(predicate: (item: T) => boolean): Promise<T[]>;

  /**
   * Recherche une entité par identifiant.
   *
   * @param id - Identifiant recherché.
   * @returns L'entité, ou `null` si elle est absente.
   * @remarks Ne modifie aucune donnée.
   */
  findById(id: Id): Promise<T | null>;

  /**
   * Crée une entité, ou la remplace entièrement si son identifiant existe déjà.
   *
   * @param item - Entité à enregistrer.
   * @returns L'entité enregistrée.
   */
  save(item: T): Promise<T>;
}

/** Accès aux pays. */
export type CountryRepository = Repository<Country, CountryCode>;

/** Accès aux parties. */
export type GameRepository = Repository<GameSession, GameId>;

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
