"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import HistoryBox from "@/components/HistoryBox";
import ResultBox from "@/components/ResultBox";

const MAX_HISTORY = 10;
const BATCH_SIZE = 10;
const DELAY = 50;

const CodePage = () => {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") ?? "";
  const [prompt, setPrompt] = useState(initialPrompt);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const abortRef = useRef(null);
  const timeoutIdRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setPrompt(initialPrompt);
  }, [initialPrompt]);

  const clearTimer = useCallback(() => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const streamResult = useCallback((text, requestId) => {
    clearTimer();
    abortRef.current = requestId;

    let currentIndex = 0;
    let fullText = text;

    const render = () => {
      if (abortRef.current !== requestId) return;

      if (currentIndex >= fullText.length) {
        timeoutIdRef.current = null;
        return;
      }

      const nextIndex = Math.min(currentIndex + BATCH_SIZE, fullText.length);
      const chunk = fullText.slice(currentIndex, nextIndex);

      setResult(prev => prev + chunk);

      currentIndex = nextIndex;

      timeoutIdRef.current = setTimeout(render, DELAY);
    };

    setResult('');
    timeoutIdRef.current = setTimeout(render, DELAY);
  }, [clearTimer]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      window.alert("请输入代码 Prompt。");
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), taskType: "code" }),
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

      streamResult(text, currentRequestId);
      setHistory((prev) => [{ taskType: "code", result: text }, ...prev].slice(0, MAX_HISTORY));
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