import ClockContainer from '../../components/clock/ClockContainer';
import ControlPanel from '../../components/controls/ControlPanel';
import BottomDrawer from '../../components/controls/BottomDrawer';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import FullscreenButton from '../../components/ui/FullscreenButton';
import NavModeSelector from '../../components/ui/NavModeSelector';
import StoreInitializer from '../../components/StoreInitializer';
import TeachingModePanel from '../../components/TeachingModePanel';
import ThemeBackground from '../../components/ThemeBackground';

export function generateStaticParams() {
  return [{ locale: 'zh' }, { locale: 'en' }];
}

export default function HomePage({ params }: { params: { locale: string } }) {
  const isZh = params.locale === 'zh';
  return (
    <>
      <StoreInitializer locale={params.locale} />
      <ThemeBackground />
      <main className="min-h-screen flex flex-col">

        {/*
          Header: 三列布局
          左列 = 标题（固定宽）
          中列 = tab 区（flex-1，和下方时钟列等宽）
          右列 = 操作按钮（固定宽）
        */}
        <header className="flex items-center border-b border-white/10 px-4 py-2 gap-2">
          {/* 左：标题，宽度和右侧面板对齐 */}
          <div className="hidden md:flex items-center" style={{ width: 280, flexShrink: 0 }}>
            <h1 className="text-base font-bold whitespace-nowrap">
              {isZh ? '教学时钟' : 'Teaching Clock'}
            </h1>
          </div>
          {/* 移动端标题 */}
          <h1 className="md:hidden text-base font-bold whitespace-nowrap">
            {isZh ? '教学时钟' : 'Teaching Clock'}
          </h1>

          {/* 中：tab 区，flex-1 撑满剩余空间，和时钟列等宽 */}
          <div className="flex-1 flex items-center px-2">
            <NavModeSelector />
          </div>

          {/* 右：操作按钮 */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <LanguageSwitcher />
            <FullscreenButton />
          </div>
        </header>

        <div className="flex-1 flex flex-col md:flex-row gap-4 px-4 py-4 pb-16 md:pb-4 md:items-start">
          {/* Clock area — flex-1，和 header 中列等宽 */}
          <div className="flex-1 flex flex-col items-center gap-3 min-w-0">
            <div className="w-full flex justify-center" style={{ maxHeight: 'calc(100vh - 180px)', aspectRatio: '1' }}>
              <ClockContainer />
            </div>
            <div className="w-full max-w-[800px]">
              <TeachingModePanel />
            </div>
          </div>

          {/* Right panel — 固定宽 280px，和 header 左列等宽 */}
          <aside className="hidden md:flex md:flex-col md:items-stretch" style={{ width: 280, flexShrink: 0 }}>
            <ControlPanel />
          </aside>
        </div>

        <BottomDrawer />
      </main>
    </>
  );
}
