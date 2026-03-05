/**
 * Serviço de Response Streaming
 * Envia respostas em tempo real enquanto processa
 */

export interface StreamChunk {
  id: string;
  timestamp: number;
  type: 'start' | 'data' | 'progress' | 'complete' | 'error';
  content: string;
  metadata?: {
    progress?: number; // 0-100
    toolsUsed?: string[];
    cacheHit?: boolean;
    executionTime?: number;
  };
}

export interface StreamSession {
  id: string;
  startTime: number;
  chunks: StreamChunk[];
  status: 'active' | 'completed' | 'failed';
  totalExecutionTime: number;
  cacheHitRate: number;
}

/**
 * Serviço de Response Streaming
 */
export class ResponseStreamingService {
  private static sessions: Map<string, StreamSession> = new Map();
  private static streamCallbacks: Map<string, (chunk: StreamChunk) => void> = new Map();

  /**
   * Iniciar nova sessão de streaming
   */
  static startStream(sessionId: string): StreamSession {
    const session: StreamSession = {
      id: sessionId,
      startTime: Date.now(),
      chunks: [],
      status: 'active',
      totalExecutionTime: 0,
      cacheHitRate: 0,
    };

    this.sessions.set(sessionId, session);

    // Enviar chunk de início
    this.sendChunk(sessionId, {
      type: 'start',
      content: 'Iniciando processamento...',
    });

    console.log(`[Response Streaming] Sessão iniciada: ${sessionId}`);

    return session;
  }

  /**
   * Enviar chunk de dados
   */
  static sendChunk(
    sessionId: string,
    chunk: Partial<StreamChunk>
  ): StreamChunk {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão não encontrada: ${sessionId}`);
    }

    const fullChunk: StreamChunk = {
      id: `chunk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      type: (chunk.type || 'data') as StreamChunk['type'],
      content: chunk.content || '',
      metadata: chunk.metadata,
    };

    session.chunks.push(fullChunk);

    // Chamar callback se registrado
    const callback = this.streamCallbacks.get(sessionId);
    if (callback) {
      callback(fullChunk);
    }

    console.log(
      `[Response Streaming] Chunk enviado: ${sessionId} (${fullChunk.type})`
    );

    return fullChunk;
  }

  /**
   * Enviar progresso
   */
  static sendProgress(
    sessionId: string,
    progress: number,
    message: string,
    toolsUsed?: string[]
  ): StreamChunk {
    return this.sendChunk(sessionId, {
      type: 'progress',
      content: message,
      metadata: {
        progress: Math.min(100, Math.max(0, progress)),
        toolsUsed,
      },
    });
  }

  /**
   * Completar stream com sucesso
   */
  static completeStream(
    sessionId: string,
    finalContent: string,
    metadata?: {
      cacheHit?: boolean;
      toolsUsed?: string[];
    }
  ): StreamSession {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão não encontrada: ${sessionId}`);
    }

    session.status = 'completed';
    session.totalExecutionTime = Date.now() - session.startTime;

    this.sendChunk(sessionId, {
      type: 'complete',
      content: finalContent,
      metadata: {
        progress: 100,
        ...metadata,
        executionTime: session.totalExecutionTime,
      },
    });

    console.log(
      `[Response Streaming] Stream completado: ${sessionId} (${session.totalExecutionTime}ms)`
    );

    return session;
  }

  /**
   * Falhar stream com erro
   */
  static failStream(sessionId: string, error: string): StreamSession {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão não encontrada: ${sessionId}`);
    }

    session.status = 'failed';
    session.totalExecutionTime = Date.now() - session.startTime;

    this.sendChunk(sessionId, {
      type: 'error',
      content: error,
      metadata: {
        executionTime: session.totalExecutionTime,
      },
    });

    console.log(`[Response Streaming] Stream falhou: ${sessionId}`);

    return session;
  }

  /**
   * Registrar callback para chunks
   */
  static onChunk(
    sessionId: string,
    callback: (chunk: StreamChunk) => void
  ): void {
    this.streamCallbacks.set(sessionId, callback);
  }

  /**
   * Obter sessão
   */
  static getSession(sessionId: string): StreamSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Obter chunks de sessão
   */
  static getChunks(sessionId: string): StreamChunk[] {
    const session = this.sessions.get(sessionId);
    return session?.chunks || [];
  }

  /**
   * Limpar sessão
   */
  static clearSession(sessionId: string): void {
    this.sessions.delete(sessionId);
    this.streamCallbacks.delete(sessionId);
  }

  /**
   * Obter estatísticas de streaming
   */
  static getStats() {
    const sessions = Array.from(this.sessions.values());
    const completed = sessions.filter((s) => s.status === 'completed').length;
    const failed = sessions.filter((s) => s.status === 'failed').length;
    const active = sessions.filter((s) => s.status === 'active').length;

    const avgExecutionTime =
      completed > 0
        ? sessions
            .filter((s) => s.status === 'completed')
            .reduce((sum, s) => sum + s.totalExecutionTime, 0) / completed
        : 0;

    const avgCacheHitRate =
      completed > 0
        ? sessions
            .filter((s) => s.status === 'completed')
            .reduce((sum, s) => sum + s.cacheHitRate, 0) / completed
        : 0;

    return {
      totalSessions: sessions.length,
      activeSessions: active,
      completedSessions: completed,
      failedSessions: failed,
      successRate: (completed / (completed + failed)) * 100,
      avgExecutionTime: Math.round(avgExecutionTime),
      avgCacheHitRate: Math.round(avgCacheHitRate),
    };
  }
}
