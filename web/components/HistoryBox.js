import { memo } from "react";

function HistoryBox({ history }) {
  return (
    <div className="historyCard">
      <h3>历史记录</h3>
      {history.map((item, index) => (
        <div key={`${item.taskType}-${index}`} className="historyItem">
          <strong>{item.taskType === "content" ? "内容生成" : "代码生成"}</strong>
          <pre>{item.result}</pre>
        </div>
      ))}
    </div>
  );
}

export default memo(HistoryBox);