import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const isZh = params.locale === 'zh';
  return {
    title: isZh ? '交互式教学时钟 | Interactive Teaching Clock' : 'Interactive Teaching Clock | 交互式教学时钟',
    description: isZh
      ? '免费在线教学时钟工具，支持时间、角度、分数教学模式，适合小学课堂和家庭辅导。'
      : 'Free interactive teaching clock for learning time, angles, and fractions. Perfect for classrooms.',
    keywords: ['教学时钟', '时钟教学', '角度', '分数', 'teaching clock', 'interactive clock', 'math education'],
    alternates: {
      canonical: 'https://your-domain.com',
      languages: { 'zh-CN': '/zh', 'en': '/en' },
    },
    openGraph: {
      title: isZh ? '交互式教学时钟' : 'Interactive Teaching Clock',
      description: isZh
        ? '可视化时钟教学工具，支持时间/角度/分数/测验/计时器五种教学模式'
        : 'Visual clock teaching tool with Time, Angle, Fraction, Quiz, and Stopwatch modes',
      url: 'https://your-domain.com',
      siteName: 'Interactive Teaching Clock',
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
      locale: isZh ? 'zh_CN' : 'en_US',
      type: 'website',
    },
    robots: { index: true, follow: true },
  };
}

export function generateStaticParams() {
  return [{ locale: 'zh' }, { locale: 'en' }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
