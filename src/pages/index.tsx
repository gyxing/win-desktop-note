import { useModel } from '@umijs/max';
import { NoteSurface } from '@/components/NoteSurface';
import type { StoreModel } from '@/models/store';

/**
 * WinNote 桌面入口页，负责承载透明桌面贴纸层。
 */
export default function IndexPage() {
  const store = useModel('store') as StoreModel;

  return (
    <main className="desktop-root">
      <NoteSurface store={store} />
    </main>
  );
}
