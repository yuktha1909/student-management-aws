// Abstract parent of the repositories. Holds the shared database code once.
export class BaseRepository {
  #pool;

  constructor(pool) {
    if (new.target === BaseRepository) {
      throw new TypeError('BaseRepository is abstract and cannot be created directly');
    }
    this.#pool = pool;
  }

  // Child classes must return the name of their insert procedure.
  get insertProcedure() {
    throw new Error(`${this.constructor.name} must define insertProcedure`);
  }

  // Child classes may turn a broken database rule into a friendly error.
  translateError(error) {
    return error;
  }

  // Saves a new model and returns the new row's ID.
  create(model) {
    return this.callProcedure(this.insertProcedure, model);
  }

  // Works for any model: each one validates itself and supplies its own values.
  // procedureName is always written in our code, never taken from user input.
  // Returns the ID that the procedure gives back.
  async callProcedure(procedureName, model) {
    model.validate();
    const params = model.toProcedureParams();
    // Builds "$1, $2, $3". Values are sent separately, preventing SQL injection.
    const placeholders = params.map((_, index) => `$${index + 1}`).join(', ');

    try {
      // The final NULL is the placeholder for the procedure's OUT parameter.
      const result = await this.#pool.query(
        `CALL ${procedureName}(${placeholders}, NULL)`,
        params,
      );
      return Object.values(result.rows[0])[0];
    } catch (error) {
      throw this.translateError(error);
    }
  }

  // Runs a read function and returns its rows.
  // functionName is always written in our code, never taken from user input.
  async callFunction(functionName, params = []) {
    const placeholders = params.map((_, index) => `$${index + 1}`).join(', ');
    const result = await this.#pool.query(
      `SELECT * FROM ${functionName}(${placeholders})`,
      params,
    );
    return result.rows;
  }
}
