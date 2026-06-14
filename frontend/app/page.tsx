"use client";
import { useState } from "react";
import { AppStage, UploadResponse, ExecuteResponse } from "@/lib/types";
import Header from "@/components/Header";
import UploadZone from "@/components/UploadZone";
import PreviewPanel from "@/components/PreviewPanel";
import ChatPanel from "@/components/ChatPanel";
import ResultPanel from "@/components/ResultPanel";

export default function Home() {
  const [stage, setStage] = useState<AppStage>("upload");
  const [uploadData, setUploadData] = useState<UploadResponse | null>(null);
  const [executeData, setExecuteData] = useState<ExecuteResponse | null>(null);

  const handleUpload = (data: UploadResponse) => {
    setUploadData(data);
    setStage("preview");
  };

  const handleResult = (data: ExecuteResponse) => {
    setExecuteData(data);
    setStage("result");
  };

  const handleStartOver = () => {
    setUploadData(null);
    setExecuteData(null);
    setStage("upload");
  };

  const handleTransformMore = () => {
    setExecuteData(null);
    setStage("chat");
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Header stage={stage} filename={uploadData?.filename} />

      <main style={{ padding: "clamp(20px, 5vw, 40px) clamp(16px, 5vw, 80px) clamp(40px, 10vw, 80px)" }}>
        {stage === "upload" && (
          <UploadZone onUpload={handleUpload} />
        )}
        {stage === "preview" && uploadData && (
          <PreviewPanel data={uploadData} onProceed={() => setStage("chat")} />
        )}
        {stage === "chat" && uploadData && (
          <ChatPanel uploadData={uploadData} onResult={handleResult} />
        )}
        {stage === "result" && executeData && uploadData && (
          <ResultPanel
            result={executeData}
            original={uploadData}
            onTransformMore={handleTransformMore}
            onStartOver={handleStartOver}
          />
        )}
      </main>
    </div>
  );
}
