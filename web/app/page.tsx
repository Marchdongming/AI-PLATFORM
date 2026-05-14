"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";

export default function HomePage() {
  const [prompt, setPrompt] = useState("");
  const [taskType, setTaskType] = useState("content");
  const router = useRouter();

  const handleCreate = () => {
    if (!prompt.trim()) {
      window.alert("请输入 Prompt 以继续。");
      return;
    }

    const encodedPrompt = encodeURIComponent(prompt.trim());
    const target = taskType === "content" ? "/content" : "/code";
    router.push(`${target}?prompt=${encodedPrompt}`);
  };

  return (
    <main className="contentWrapper">
      <Header />
      <section className="pageCard">
        <h2 className="sectionHeading">请选择任务类型</h2>

        <div className="formGroup">
          <label className="inputLabel">
            任务类型
            <select
              className="selectField"
              value={taskType}
              onChange={(event) => setTaskType(event.target.value)}
            >
              <option value="content">内容生成 (Qwen)</option>
              <option value="code">代码生成 (DeepSeek)</option>
            </select>
          </label>

          <label className="inputLabel">
            输入 Prompt
            <textarea
              className="textAreaField"
              value={prompt}
              placeholder="描述你希望生成的内容或代码..."
              onChange={(event) => setPrompt(event.target.value)}
            />
          </label>

          <button type="button" className="primaryButton" onClick={handleCreate}>
            开始生成
          </button>
        </div>
      </section>
    </main>
  );
}
