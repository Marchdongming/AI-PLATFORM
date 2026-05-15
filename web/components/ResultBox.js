import { memo } from "react";

function ResultBox({ children }) {
  return <div className="resultBox">{children}</div>;
}

export default memo(ResultBox);