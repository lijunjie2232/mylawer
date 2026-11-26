import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import pg from 'pg';
import { config } from '../config/environment.js';
import { Logger } from '../utils/logger.js';

/**
 * PostgreSQLベースのセッションマネージャー
 * LangGraphのPostgresSaverを使用してセッション状態をデータベースに永続化
 */
export class PostgresMemoryManager {
  private static instance: PostgresMemoryManager;
  private checkpointer: PostgresSaver | null = null;
  private pool: pg.Pool | null = null;
  private initPromise: Promise<PostgresSaver> | null = null;

  private constructor() {}

  public static getInstance(): PostgresMemoryManager {
    if (!PostgresMemoryManager.instance) {
      PostgresMemoryManager.instance = new PostgresMemoryManager();
    }
    return PostgresMemoryManager.instance;
  }

  /**
   * チェックポインターを取得（並行呼び出しでも setup() は 1 回だけ実行する）
   */
  public async getCheckpointer(): Promise<PostgresSaver> {
    if (this.checkpointer) {
      return this.checkpointer;
    }
    if (!this.initPromise) {
      this.initPromise = this.initializeCheckpointer().catch(error => {
        this.initPromise = null;
        this.checkpointer = null;
        throw error;
      });
    }
    return await this.initPromise;
  }

  private async initializeCheckpointer(): Promise<PostgresSaver> {
    Logger.info('Initializing PostgresSaver with DATABASE_URL...');
    try {
      this.pool = new pg.Pool({
        connectionString: config.database.url,
        max: Number(process.env.CHECKPOINT_POOL_MAX) || 5,
        min: 0,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
      });
      const checkpointer = new PostgresSaver(this.pool);
      Logger.info('Setting up PostgresSaver schema...');
      await checkpointer.setup();
      this.checkpointer = checkpointer;
      Logger.info('PostgresSaver schema setup completed');
      return checkpointer;
    } catch (error) {
      if (this.pool) {
        await this.pool.end().catch(() => {});
        this.pool = null;
      }
      Logger.error('Failed to initialize PostgresSaver', { error: (error as Error).message });
      throw error;
    }
  }

  /**
   * リソースを解放
   */
  public async close(): Promise<void> {
    this.checkpointer = null;
    this.initPromise = null;
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
