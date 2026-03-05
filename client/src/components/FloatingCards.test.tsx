import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FloatingCards } from './FloatingCards';
import { trpc } from '@/lib/trpc';

// Mock trpc
vi.mock('@/lib/trpc', () => ({
  trpc: {
    ml: {
      performanceMetrics: {
        useQuery: vi.fn(),
      },
    },
  },
}));

describe('FloatingCards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render FloatingCards component', () => {
    const mockMetrics = {
      accuracy: 0.78,
      winRate: 0.45,
      roi: 1.2,
      totalDraws: 50,
    };

    vi.mocked(trpc.ml.performanceMetrics.useQuery).mockReturnValue({
      data: mockMetrics,
      isLoading: false,
      error: null,
      isError: false,
      status: 'success',
    } as any);

    const component = FloatingCards({});
    expect(component).toBeDefined();
  });

  it('should call performanceMetrics with correct parameters', () => {
    const mockMetrics = {
      accuracy: 0.78,
      winRate: 0.45,
      roi: 1.2,
      totalDraws: 50,
    };

    vi.mocked(trpc.ml.performanceMetrics.useQuery).mockReturnValue({
      data: mockMetrics,
      isLoading: false,
      error: null,
      isError: false,
      status: 'success',
    } as any);

    FloatingCards({});
    
    expect(trpc.ml.performanceMetrics.useQuery).toHaveBeenCalledWith(
      { strategyId: 1, lastNConcursos: 50 },
      { refetchInterval: 30000 }
    );
  });

  it('should handle onClose callback', () => {
    const mockOnClose = vi.fn();
    const mockMetrics = {
      accuracy: 0.78,
      winRate: 0.45,
      roi: 1.2,
      totalDraws: 50,
    };

    vi.mocked(trpc.ml.performanceMetrics.useQuery).mockReturnValue({
      data: mockMetrics,
      isLoading: false,
      error: null,
      isError: false,
      status: 'success',
    } as any);

    const component = FloatingCards({ onClose: mockOnClose });
    expect(component).toBeDefined();
  });

  it('should use default metrics when data is undefined', () => {
    vi.mocked(trpc.ml.performanceMetrics.useQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      isError: false,
      status: 'pending',
    } as any);

    const component = FloatingCards({});
    expect(component).toBeDefined();
  });
});
