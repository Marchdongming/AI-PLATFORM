import "./globals.css";

export const metadata = {
  title: "本地 AI WebUI",
  description: "Qwen2.5 + DeepSeek 本地 AI 生成界面",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="mainLayout">{children}</body>
    </html>
  );
}
