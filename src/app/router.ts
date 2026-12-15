export type AppRoute = 'home' | 'play' | 'parent';

export interface RouteMeta {
  id: AppRoute;
  label: string;
}

export const APP_ROUTES: Record<AppRoute, RouteMeta> = {
  home: { id: 'home', label: 'Trang chủ' },
  play: { id: 'play', label: 'Luyện tập' },
  parent: { id: 'parent', label: 'Phụ huynh' },
};
