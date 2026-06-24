"use client";

import React, { useEffect, useState } from "react";

let toastTimeout: any = null;

export function showToast(message: string, duration = 2200) {
  // Very lightweight global toast using a div we control
  const el = document.getElementById("golf-toast");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
  el.classList.add("opacity-100");

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    el.classList.add("hidden");
    el.classList.remove("opacity-100");
  }, duration);
}

export function Toaster() {
  return (
    <div
      id="golf-toast"
      className="fixed bottom-20 left-1/2 hidden -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg z-[100]"
    />
  );
}
