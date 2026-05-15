import { memo, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import ReactMarkdown from "react-markdown";

const BATCH_SIZE = 10;
const DELAY = 50;

const ContentResultBox = forwardRef(function ContentResultBox({ result, setResult }, ref) {
  const timeoutIdRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
  }, []);

  const streamResult = useCallback((text, requestId) => {
    clearTimer();

    let currentIndex = 0;
    let fullText = text;

    const render = () => {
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
  }, [clearTimer, setResult]);

  useImperativeHandle(ref, () => ({
    streamResult,
    clearTimer
  }));

  return (
    <div className="resultBox">
      {result ? <ReactMarkdown>{result}</ReactMarkdown> : <p className="placeholderText">生成结果会显示在这里...</p>}
    </div>
  );
});

export default memo(ContentResultBox);