// @vitest-environment jsdom
import React, { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, type RenderResult } from '@/lib/testing/render';
import { AppRefreshContext } from '@/contexts/appRefreshContextValue';
import type { FiscalYearContextValue } from '@/contexts/fiscalYearContextValue';
import { ScopeAnalysis } from '../ScopeAnalysis.client';

// Scope分析: 算定年度が 1 件も無いときの空状態の案内。
// 年度は Context（Supabase から取得）から、URL のクエリは Next.js のルーターから来るので、その 2 つだけを差し替える。
// 年度が無いとき、集計の取得（Supabase）は呼ばれない。

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('@/hooks/useFiscalYear', () => ({
  useFiscalYear: (): FiscalYearContextValue => ({
    fiscalYearId: null,
    fiscalYear: '',
    fiscalYears: [],
    isLoading: false,
    fiscalYearError: false,
    setFiscalYearId: () => {},
    refresh: async () => {},
  }),
}));
// 見出しは年度メニューを含み、この画面の確かめることとは関係しないので、タイトルだけにする。
vi.mock('@/components/layout/PageHeading', () => ({
  PageHeading: ({ title }: { title: string }) => <h1>{title}</h1>,
}));

describe('ScopeAnalysis の年度未登録の案内', () => {
  let rendered: RenderResult | null = null;

  afterEach(() => {
    rendered?.unmount();
    rendered = null;
  });

  it('算定年度が 1 件も無いとき、設定画面へのボタンをナビと同じ「企業・メンバー設定へ」と表示する', async () => {
    rendered = render(
      <AppRefreshContext.Provider value={{ refreshToken: 0, requestRefresh: () => {} }}>
        <ScopeAnalysis />
      </AppRefreshContext.Provider>,
    );
    await act(async () => {});

    const link = rendered.container.querySelector<HTMLAnchorElement>('a[href="/settings/company"]');
    expect(link?.textContent?.trim()).toBe('企業・メンバー設定へ');
  });
});
