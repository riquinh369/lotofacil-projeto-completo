import { AIHttpClientService } from './aiHttpClientService';
import * as cheerio from 'cheerio';

export interface ScrapedContent {
  url: string;
  title: string;
  description: string;
  content: string;
  links: string[];
  images: string[];
  metadata: Record<string, string>;
  scrapedAt: number;
}

export interface ScraperOptions {
  timeout?: number;
  retries?: number;
  parseLinks?: boolean;
  parseImages?: boolean;
  parseMetadata?: boolean;
  userAgent?: string;
}

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

export class AIWebScraperService {
  private static scrapeCache: Map<string, ScrapedContent> = new Map();
  private static readonly CACHE_TTL = 3600000; // 1 hora

  /**
   * Scrape conteúdo de uma URL
   */
  static async scrapeUrl(
    url: string,
    options: ScraperOptions = {}
  ): Promise<ScrapedContent> {
    // Verificar cache
    const cached = this.scrapeCache.get(url);
    if (cached && Date.now() - cached.scrapedAt < this.CACHE_TTL) {
      return cached;
    }

    const headers = {
      'User-Agent': options.userAgent || DEFAULT_USER_AGENT,
      Accept:
        'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate',
      Connection: 'keep-alive',
      Upgrade: 'i2h',
    };

    try {
      const response = await AIHttpClientService.get(
        url,
        headers,
        options.timeout
      );

      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const $ = cheerio.load(response.data);
      const title = $('title').text() || $('h1').first().text() || '';
      const description =
        $('meta[name="description"]').attr('content') ||
        $('meta[property="og:description"]').attr('content') ||
        '';

      // Extrair conteúdo principal
      const content = this.extractMainContent($);

      // Extrair links
      const links = options.parseLinks ? this.extractLinks($, url) : [];

      // Extrair imagens
      const images = options.parseImages ? this.extractImages($, url) : [];

      // Extrair metadados
      const metadata = options.parseMetadata ? this.extractMetadata($) : {};

      const scrapedContent: ScrapedContent = {
        url,
        title,
        description,
        content,
        links,
        images,
        metadata,
        scrapedAt: Date.now(),
      };

      // Salvar em cache
      this.scrapeCache.set(url, scrapedContent);

      return scrapedContent;
    } catch (error) {
      throw new Error(`Failed to scrape ${url}: ${(error as Error).message}`);
    }
  }

  /**
   * Scrape múltiplas URLs
   */
  static async scrapeMultiple(
    urls: string[],
    options: ScraperOptions = {}
  ): Promise<ScrapedContent[]> {
    return Promise.all(urls.map((url) => this.scrapeUrl(url, options)));
  }

  /**
   * Extrair conteúdo principal
   */
  private static extractMainContent($: cheerio.CheerioAPI): string {
    // Remover scripts e estilos
    $('script').remove();
    $('style').remove();

    // Procurar por conteúdo principal
    let content =
      $('main').text() ||
      $('article').text() ||
      $('[role="main"]').text() ||
      $('body').text() ||
      '';

    // Limpar espaços em branco
    content = content
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 5000);

    return content;
  }

  /**
   * Extrair links
   */
  private static extractLinks($: cheerio.CheerioAPI, baseUrl: string): string[] {
    const links: Set<string> = new Set();

    $('a[href]').each((_: number, elem: any) => {
      const href = $(elem).attr('href');
      if (href) {
        try {
          const absoluteUrl = new URL(href, baseUrl).toString();
          links.add(absoluteUrl);
        } catch {
          // URL inválida, ignorar
        }
      }
    });

    return Array.from(links).slice(0, 50); // Limitar a 50 links
  }

  /**
   * Extrair imagens
   */
  private static extractImages(
    $: cheerio.CheerioAPI,
    baseUrl: string
  ): string[] {
    const images: Set<string> = new Set();

    $('img[src]').each((_: number, elem: any) => {
      const src = $(elem).attr('src');
      if (src) {
        try {
          const absoluteUrl = new URL(src, baseUrl).toString();
          images.add(absoluteUrl);
        } catch {
          // URL inválida, ignorar
        }
      }
    });

    return Array.from(images).slice(0, 20); // Limitar a 20 imagens
  }

  /**
   * Extrair metadados
   */
  private static extractMetadata($: cheerio.CheerioAPI): Record<string, string> {
    const metadata: Record<string, string> = {};

    $('meta').each((_: number, elem: any) => {
      const name = $(elem).attr('name') || $(elem).attr('property');
      const content = $(elem).attr('content');

      if (name && content) {
        metadata[name] = content;
      }
    });

    return metadata;
  }

  /**
   * Buscar texto em múltiplas páginas
   */
  static async searchText(
    query: string,
    urls: string[],
    options: ScraperOptions = {}
  ): Promise<
    Array<{
      url: string;
      title: string;
      matches: number;
      excerpt: string;
    }>
  > {
    const results = await Promise.all(
      urls.map(async (url) => {
        try {
          const content = await this.scrapeUrl(url, options);
          const regex = new RegExp(query, 'gi');
          const matches = (content.content.match(regex) || []).length;

          if (matches > 0) {
            const index = content.content
              .toLowerCase()
              .indexOf(query.toLowerCase());
            const excerpt = content.content.substring(
              Math.max(0, index - 50),
              index + 100
            );

            return {
              url,
              title: content.title,
              matches,
              excerpt: `...${excerpt}...`,
            };
          }

          return null;
        } catch {
          return null;
        }
      })
    );

    return results.filter((r) => r !== null) as Array<{
      url: string;
      title: string;
      matches: number;
      excerpt: string;
    }>;
  }

  /**
   * Limpar cache
   */
  static clearCache(): void {
    this.scrapeCache.clear();
  }

  /**
   * Obter tamanho do cache
   */
  static getCacheSize(): number {
    return this.scrapeCache.size;
  }

  /**
   * Obter estatísticas do cache
   */
  static getCacheStats() {
    return {
      size: this.scrapeCache.size,
      entries: Array.from(this.scrapeCache.keys()),
    };
  }
}
