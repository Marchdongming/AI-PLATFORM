import { memo } from "react";

function Header() {
  return (
    <header className="siteHeader">
      <h1>本地 AI 系统</h1>
      <p>Qwen2.5 + DeepSeek + Ollama 本地部署</p>
    </header>
  );
}

export default memo(Header);