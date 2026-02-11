"use client";

import { useState } from "react";
import * as fal from "@fal-ai/serverless-client";

// AI 연결 설정
fal.config({
  proxyUrl: "/api/fal/proxy",
});

export default function Home() {
  const [humanImg, setHumanImg] = useState<File | null>(null);
  const [clothImg, setClothImg] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!humanImg || !clothImg) return alert("모델 사진과 옷 사진을 모두 올려주세요!");
    setLoading(true);

    try {
      // 1. 이미지 업로드
      const humanUrl = await fal.storage.upload(humanImg);
      const clothUrl = await fal.storage.upload(clothImg);

      // 2. AI 실행 (가상 피팅 전용 모델 IDM-VTON)
      // 재영 님의 기획대로 레퍼런스 포즈에 옷을 입힙니다.
      const res: any = await fal.subscribe("fal-ai/idm-vton", {
        input: {
          human_image_url: humanUrl,
          garm_img_url: clothUrl,
          garment_description: "fashion item",
        },
      });

      setResult(res.image.url);
    } catch (error) {
      console.error(error);
      alert("에러가 발생했습니다. API 키나 파일 형식을 확인하세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center py-10 px-4 font-sans">
      <h1 className="text-4xl font-black mb-10 text-yellow-400 italic tracking-tighter">4910 POSE SWAPPER</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* 모델 포즈 입력창 */}
        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 text-center shadow-xl">
          <h2 className="text-lg font-bold mb-4 text-gray-300">1. 모델 사진 (레퍼런스 포즈)</h2>
          <input 
            type="file" 
            onChange={(e) => setHumanImg(e.target.files?.[0] || null)} 
            className="mb-4 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-black hover:file:bg-yellow-400" 
          />
          {humanImg && <img src={URL.createObjectURL(humanImg)} className="h-72 mx-auto rounded-lg object-contain border border-gray-700" alt="human" />}
        </div>
        
        {/* 내 옷 이미지 입력창 */}
        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 text-center shadow-xl">
          <h2 className="text-lg font-bold mb-4 text-gray-300">2. 내 옷 사진 (누끼/바닥샷)</h2>
          <input 
            type="file" 
            onChange={(e) => setClothImg(e.target.files?.[0] || null)} 
            className="mb-4 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-400" 
          />
          {clothImg && <img src={URL.createObjectURL(clothImg)} className="h-72 mx-auto rounded-lg object-contain border border-gray-700" alt="clothing" />}
        </div>
      </div>

      <button 
        onClick={handleUpload} 
        disabled={loading}
        className="mt-12 px-16 py-5 bg-yellow-500 text-black font-black text-2xl rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50"
      >
        {loading ? "🤖 AI가 작업 중... (약 20초)" : "✨ 합성 시작하기"}
      </button>

      {/* 결과물 출력 섹션 */}
      {result && (
        <div className="mt-16 text-center animate-pulse">
          <h2 className="text-2xl font-bold mb-6 text-green-400 tracking-widest uppercase">Result Preview</h2>
          <img src={result} className="rounded-2xl shadow-2xl max-w-full h-auto border-4 border-yellow-500" alt="result" />
          <div className="mt-4">
            <a href={result} download target="_blank" className="text-yellow-400 underline font-bold">고화질로 저장하기</a>
          </div>
        </div>
      )}
    </div>
  );
}