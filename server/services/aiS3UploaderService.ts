import { storagePut, storageGet } from '../storage';

export interface S3UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
  uploadedAt: number;
  expiresIn?: number;
}

export interface S3FileInfo {
  key: string;
  url: string;
  size: number;
  contentType: string;
  uploadedAt: number;
}

export class AIS3UploaderService {
  private static uploadLog: S3UploadResult[] = [];
  private static readonly MAX_LOG_SIZE = 500;
  private static readonly MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  /**
   * Upload de arquivo para S3
   */
  static async uploadFile(
    key: string,
    data: Buffer | Uint8Array | string,
    contentType: string = 'application/octet-stream'
  ): Promise<S3UploadResult> {
    // Validar tamanho
    const size = typeof data === 'string' ? Buffer.byteLength(data) : data.length;

    if (size > this.MAX_FILE_SIZE) {
      throw new Error(
        `File size ${size} exceeds maximum allowed size ${this.MAX_FILE_SIZE}`
      );
    }

    try {
      const result = await storagePut(key, data, contentType);

      const uploadResult: S3UploadResult = {
        key: result.key,
        url: result.url,
        size,
        contentType,
        uploadedAt: Date.now(),
      };

      this.logUpload(uploadResult);
      return uploadResult;
    } catch (error) {
      throw new Error(`Failed to upload file to S3: ${(error as Error).message}`);
    }
  }

  /**
   * Upload de múltiplos arquivos
   */
  static async uploadMultiple(
    files: Array<{
      key: string;
      data: Buffer | Uint8Array | string;
      contentType?: string;
    }>
  ): Promise<S3UploadResult[]> {
    return Promise.all(
      files.map((file) =>
        this.uploadFile(file.key, file.data, file.contentType)
      )
    );
  }

  /**
   * Obter URL pública de arquivo
   */
  static async getPublicUrl(key: string): Promise<string> {
    try {
      const result = await storageGet(key);
      return result.url;
    } catch (error) {
      throw new Error(
        `Failed to get public URL for ${key}: ${(error as Error).message}`
      );
    }
  }

  /**
   * Obter URL com expiração
   */
  static async getPresignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const result = await storageGet(key);
      return result.url;
    } catch (error) {
      throw new Error(
        `Failed to get presigned URL for ${key}: ${(error as Error).message}`
      );
    }
  }

  /**
   * Upload de arquivo JSON
   */
  static async uploadJSON(
    key: string,
    data: any
  ): Promise<S3UploadResult> {
    const jsonString = JSON.stringify(data, null, 2);
    return this.uploadFile(key, jsonString, 'application/json');
  }

  /**
   * Upload de arquivo de texto
   */
  static async uploadText(
    key: string,
    text: string
  ): Promise<S3UploadResult> {
    return this.uploadFile(key, text, 'text/plain');
  }

  /**
   * Upload de arquivo CSV
   */
  static async uploadCSV(
    key: string,
    data: string
  ): Promise<S3UploadResult> {
    return this.uploadFile(key, data, 'text/csv');
  }

  /**
   * Upload de arquivo HTML
   */
  static async uploadHTML(
    key: string,
    html: string
  ): Promise<S3UploadResult> {
    return this.uploadFile(key, html, 'text/html');
  }

  /**
   * Gerar chave única para arquivo
   */
  static generateUniqueKey(prefix: string, extension: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}/${timestamp}-${random}.${extension}`;
  }

  /**
   * Obter histórico de uploads
   */
  static getUploadLog(): S3UploadResult[] {
    return this.uploadLog;
  }

  /**
   * Limpar histórico de uploads
   */
  static clearUploadLog(): void {
    this.uploadLog = [];
  }

  /**
   * Obter estatísticas de uploads
   */
  static getStatistics() {
    const totalUploads = this.uploadLog.length;
    const totalSize = this.uploadLog.reduce((sum, u) => sum + u.size, 0);
    const avgSize = totalUploads > 0 ? totalSize / totalUploads : 0;

    const contentTypeStats: Record<string, number> = {};
    this.uploadLog.forEach((u) => {
      contentTypeStats[u.contentType] =
        (contentTypeStats[u.contentType] || 0) + 1;
    });

    return {
      totalUploads,
      totalSize,
      avgSize,
      contentTypeStats,
    };
  }

  /**
   * Log de upload
   */
  private static logUpload(result: S3UploadResult): void {
    this.uploadLog.push(result);

    // Manter apenas últimos 500 uploads
    if (this.uploadLog.length > this.MAX_LOG_SIZE) {
      this.uploadLog = this.uploadLog.slice(-this.MAX_LOG_SIZE);
    }
  }

  /**
   * Validar tipo de arquivo
   */
  static isAllowedContentType(contentType: string): boolean {
    const allowedTypes = [
      'application/json',
      'text/plain',
      'text/csv',
      'text/html',
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/gif',
      'application/zip',
    ];

    return allowedTypes.includes(contentType);
  }
}
