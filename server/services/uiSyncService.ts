import { UIThemeService } from './uiThemeService';

/**
 * Serviço para sincronizar UI em tempo real
 */
export class UISyncService {
  private static subscribers: Map<string, Set<(data: any) => void>> = new Map();
  private static changeQueue: any[] = [];
  private static maxQueueSize = 1000;

  /**
   * Inscrever em mudanças de UI
   */
  static subscribe(channel: string, callback: (data: any) => void): () => void {
    if (!this.subscribers.has(channel)) {
      this.subscribers.set(channel, new Set());
    }

    this.subscribers.get(channel)!.add(callback);

    // Retornar função para desinscrever
    return () => {
      this.subscribers.get(channel)?.delete(callback);
    };
  }

  /**
   * Publicar mudança de UI
   */
  static publish(channel: string, data: any) {
    const subscribers = this.subscribers.get(channel);
    if (!subscribers) return;

    subscribers.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Erro ao chamar subscriber de ${channel}:`, error);
      }
    });

    // Adicionar ao histórico
    this.addToQueue({
      channel,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Publicar mudança de tema
   */
  static publishThemeChange(themeId: string, appliedBy: string = 'system') {
    const theme = UIThemeService.getCurrentTheme();
    this.publish('theme:changed', {
      themeId,
      theme,
      appliedBy,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Publicar mudança de cores
   */
  static publishColorsChange(colors: Record<string, string>, appliedBy: string = 'system') {
    this.publish('colors:changed', {
      colors,
      appliedBy,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Publicar mudança de layout
   */
  static publishLayoutChange(layout: any, appliedBy: string = 'system') {
    this.publish('layout:changed', {
      layout,
      appliedBy,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Publicar mudança de múltiplos elementos
   */
  static publishBatchChanges(changes: any[], appliedBy: string = 'system') {
    this.publish('batch:changed', {
      changes,
      appliedBy,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Obter fila de mudanças
   */
  static getChangeQueue(limit: number = 50) {
    return {
      total: this.changeQueue.length,
      limit,
      queue: this.changeQueue.slice(-limit).reverse(),
    };
  }

  /**
   * Limpar fila de mudanças
   */
  static clearChangeQueue() {
    const count = this.changeQueue.length;
    this.changeQueue = [];
    return {
      status: 'cleared',
      removedCount: count,
    };
  }

  /**
   * Adicionar à fila
   */
  private static addToQueue(change: any) {
    this.changeQueue.push(change);

    if (this.changeQueue.length > this.maxQueueSize) {
      this.changeQueue = this.changeQueue.slice(-this.maxQueueSize);
    }
  }

  /**
   * Obter número de subscribers
   */
  static getSubscriberCount(channel?: string): number {
    if (channel) {
      return this.subscribers.get(channel)?.size || 0;
    }

    let total = 0;
    this.subscribers.forEach((subs) => {
      total += subs.size;
    });
    return total;
  }

  /**
   * Obter canais ativos
   */
  static getActiveChannels(): string[] {
    return Array.from(this.subscribers.keys()).filter((channel) => {
      return (this.subscribers.get(channel)?.size || 0) > 0;
    });
  }

  /**
   * Obter status de sincronização
   */
  static getStatus() {
    return {
      timestamp: new Date().toISOString(),
      subscribers: this.getSubscriberCount(),
      activeChannels: this.getActiveChannels(),
      queueSize: this.changeQueue.length,
      maxQueueSize: this.maxQueueSize,
    };
  }

  /**
   * Broadcast para todos os clientes
   */
  static broadcastToAll(event: string, data: any) {
    this.publish('broadcast', {
      event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Sincronizar estado completo
   */
  static syncCompleteState() {
    const state = {
      theme: UIThemeService.getCurrentTheme(),
      layout: UIThemeService.getCurrentLayout(),
      timestamp: new Date().toISOString(),
    };

    this.publish('state:sync', state);
    return state;
  }
}
