"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import HistoryBox from "@/components/HistoryBox";
import ContentResultBox from "@/components/ContentResultBox";

const MAX_HISTORY = 10;

const ContentPage = () => {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") ?? "";
  const [prompt, setPrompt] = useState(initialPrompt);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const abortRef = useRef(null);
  const abortControllerRef = useRef(null);
  const resultBoxRef = useRef(null);

  useEffect(() => {
    setPrompt(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      window.alert("请输入内容 Prompt。");
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const currentRequestId = Date.now();
    abortRef.current = currentRequestId;

    setLoading(true);

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt.trim(), taskType: "content" }),
        cache: "no-store",
        signal: abortController.signal,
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

      if (resultBoxRef.current) {
        resultBoxRef.current.streamResult(text, currentRequestId);
      }
      setHistory((prev) => [{ taskType: "content", result: text }, ...prev].slice(0, MAX_HISTORY));
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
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
        <h2 className="sectionHeading">内容生成 · Qwen2.5</h2>

        <div className="formGroup">
          <label className="inputLabel">
            输入 Prompt
            <textarea
              className="textAreaField"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="请输入要生成的内容描述..."
            />
          </label>

          <button className="primaryButton" onClick={handleGenerate} disabled={loading}>
            {loading ? "生成中..." : "生成内容"}
          </button>
        </div>

        <ContentResultBox ref={resultBoxRef} result={result} setResult={setResult} />

        <HistoryBox history={history} />
      </section>
    </main>
  );
};

export default ContentPage;