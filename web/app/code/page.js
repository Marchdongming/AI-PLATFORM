"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import HistoryBox from "@/components/HistoryBox";
import ResultBox from "@/components/ResultBox";

const CodePage = () => {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") ?? "";
  const [prompt, setPrompt] = useState(initialPrompt);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const abortRef = useRef(null);
  const requestIdRef = useRef(null);

  useEffect(() => {
    setPrompt(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    return () => {
      if (requestIdRef.current) {
        cancelAnimationFrame(requestIdRef.current);
      }
    };
  }, []);

  const streamResult = useCallback((text, requestId) => {
    let index = 0;
    const render = () => {
      if (abortRef.current !== requestId) {
        return;
      }
      if (index < text.length) {
        setResult((prev) => prev + text[index]);
        index++;
        requestIdRef.current = requestAnimationFrame(render);
      }
    };
    requestIdRef.current = requestAnimationFrame(render);
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      window.alert("请输入代码 Prompt。");
      return;
    }

    const currentRequestId = Date.now();
    abortRef.current = currentRequestId;

    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), taskType: "code" }),
        cache: "no-store",
      });

      if (abortRef.current !== currentRequestId) {
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        setResult(`请求失败：${errorText}`);
        return;
      }

      const data = await response.json();
      const text = data.content ?? "";

      if (abortRef.current !== currentRequestId) {
        return;
      }

      streamResult(text, currentRequestId);
      setHistory((prev) => [{ taskType: "code", result: text }, ...prev]);
    } catch (error) {
      if (abortRef.current === currentRequestId) {
        setResult(`请求失败：${error.message}`);
      }
    } finally {
      if (abortRef.current === currentRequestId) {
        setLoading(false);
      }
    }
  };

  return (
    <main className="contentWrapper">
      <Header />

      <section className="pageCard">
        <h2 className="sectionHeading">代码生成 · DeepSeek</h2>

        <div className="formGroup">
          <label className="inputLabel">
            输入 Prompt
            <textarea
              className="textAreaField"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="请输入代码生成指令..."
            />
          </label>

          <button className="primaryButton" onClick={handleGenerate} disabled={loading}>
            {loading ? "生成中..." : "生成代码"}
          </button>
        </div>

        <ResultBox>{result || <span className="placeholderText">生成结果会显示在这里...</span>}</ResultBox>

        <HistoryBox history={history} />
      </section>
    </main>
  );
};

export default CodePage;
