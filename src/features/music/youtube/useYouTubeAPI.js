// Lightweight hook to load YT iframe API only once
import { useEffect, useState } from "react";

let loading = false;
let loaded = false;
let callbacks = [];

function injectScript() {
  if (loading || loaded) return;
  loading = true;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
  // global callback
  window.onYouTubeIframeAPIReady = () => {
    loaded = true;
    loading = false;
    callbacks.forEach((cb) => cb());
    callbacks = [];
  };
}

export default function useYouTubeAPI() {
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    if (loaded) {
      setReady(true);
      return;
    }
    injectScript();
    callbacks.push(() => setReady(true));
  }, []);
  return ready;
}
