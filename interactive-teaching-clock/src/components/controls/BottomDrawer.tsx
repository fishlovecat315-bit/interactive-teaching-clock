'use client';
import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUIStore } from '../../stores/uiStore';
import ControlPanel from './ControlPanel';

export default function BottomDrawer() {
  const { isDrawerOpen, toggleDrawer } = useUIStore();
  const touchStartY = useRef(0);

  // 上滑手势检测
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const dy = touchStartY.current - e.touches[0].clientY;
    if (dy > 50 && !isDrawerOpen) {
      toggleDrawer();
    }
  };

  return (
    <>
      {/* 常驻底部触发按钮 */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
      >
        <button
          onClick={toggleDrawer}
          className="w-full h-11 bg-black/60 backdrop-blur text-white text-sm font-medium flex items-center justify-center gap-2"
        >
          <span>{isDrawerOpen ? '▼' : '▲'}</span>
          <span>控制面板 / Controls</span>
        </button>
      </div>

      {/* 抽屉 */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* 背景遮罩 */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleDrawer}
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
            />
            {/* 抽屉内容 */}
            <motion.div
              key="drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed bottom-11 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur rounded-t-2xl max-h-[70vh] overflow-y-auto md:hidden"
            >
              <div className="w-12 h-1 bg-white/30 rounded-full mx-auto mt-3 mb-2" />
              {/* 复用 ControlPanel 内容，但改为水平滚动布局 */}
              <div className="px-4 pb-4">
                <ControlPanel />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
