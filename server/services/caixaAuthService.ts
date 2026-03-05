import axios from 'axios';

interface CaixaCredentials {
  apiKey: string;
  apiUrl: string;
  isConfigured: boolean;
}

interface AuthToken {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
}

export class CaixaAuthService {
  private static credentials: CaixaCredentials = {
    apiKey: process.env.CAIXA_API_KEY || '',
    apiUrl: process.env.CAIXA_API_URL || 'https://servicebus2.caixa.gov.br/api',
    isConfigured: !!process.env.CAIXA_API_KEY,
  };

  private static authToken: AuthToken | null = null;
  private static tokenExpiresAt: number = 0;

  static setCredentials(apiKey: string, apiUrl: string): void {
    this.credentials = {
      apiKey,
      apiUrl,
      isConfigured: !!apiKey,
    };
  }

  static getCredentials(): CaixaCredentials {
    return {
      ...this.credentials,
      apiKey: this.credentials.apiKey ? '***' : '', // Nunca expor a chave
    };
  }

  static isConfigured(): boolean {
    return this.credentials.isConfigured;
  }

  static async authenticate(): Promise<AuthToken | null> {
    if (!this.credentials.isConfigured) {
      console.warn('[Caixa Auth] Credenciais não configuradas');
      return null;
    }

    // Verificar se token ainda é válido
    if (this.authToken && this.tokenExpiresAt > Date.now()) {
      return this.authToken;
    }

    try {
      const response = await axios.post(
        `${this.credentials.apiUrl}/auth/token`,
        {
          apiKey: this.credentials.apiKey,
        },
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      this.authToken = {
        accessToken: response.data.accessToken || response.data.token,
        expiresIn: response.data.expiresIn || 3600,
        tokenType: response.data.tokenType || 'Bearer',
      };

      this.tokenExpiresAt = Date.now() + (this.authToken.expiresIn * 1000);

      console.log('[Caixa Auth] Autenticação bem-sucedida');
      return this.authToken;
    } catch (error) {
      console.error('[Caixa Auth] Erro na autenticação:', error);
      return null;
    }
  }

  static getAuthHeader(): Record<string, string> {
    if (!this.authToken) {
      return {};
    }

    return {
      Authorization: `${this.authToken.tokenType} ${this.authToken.accessToken}`,
    };
  }

  static async validateCredentials(): Promise<boolean> {
    try {
      const token = await this.authenticate();
      return token !== null;
    } catch (error) {
      console.error('[Caixa Auth] Erro ao validar credenciais:', error);
      return false;
    }
  }

  static clearCredentials(): void {
    this.credentials = {
      apiKey: '',
      apiUrl: 'https://servicebus2.caixa.gov.br/api',
      isConfigured: false,
    };
    this.authToken = null;
    this.tokenExpiresAt = 0;
  }
}
