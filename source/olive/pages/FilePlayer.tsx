import {useEffect,useRef,useState} from "react";
import {Play,Pause,RotateCcw} from "lucide-react";
import {audioPath} from "./audioConfig";

export function FilePlayer(){
  if (!audioPath.trim()) return null;
  return <AudioControl />;
}

const pauseKey="olive:paused:"+audioPath;
function AudioControl(){
  const media=useRef<HTMLAudioElement>(null);
  const [playing,setPlaying]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const label=error?"Retry audio":loading?"Cancel loading audio":playing?"Pause audio":"Play audio";
  function fail(){
    setPlaying(false);
    setLoading(false);
    setError("Audio unavailable. Try again.");
  }
  const attempted=useRef(false);
  useEffect(()=>{
    const el=media.current;
    if(!el || attempted.current)return;
    attempted.current=true;
    try {if(sessionStorage.getItem(pauseKey))return} catch {/* Storage is optional. */}
    void start(el);
  },[]);

  function toggle(){
    const el=media.current;
    if(!el)return;
    if(!el.paused || loading){
      try {sessionStorage.setItem(pauseKey,"1")} catch {/* Private browsing */}
      el.pause();
      setPlaying(false);
      setLoading(false);
      return;
    }
    void start(el);
  }
  async function start(el:HTMLAudioElement){
    if(el.error)el.load();
    setError("");setLoading(true);
    try {await el.play()}
    catch(e){
      if(e instanceof DOMException && e.name==="AbortError")return;
      if(e instanceof DOMException && e.name==="NotAllowedError"){
        setLoading(false);
        setPlaying(false);
        return;
      }
      fail();
    }
  }
  const Icon=error?RotateCcw:playing||loading?Pause:Play;
  return <div className="sound-switch">
    <audio ref={media} preload="none" src={audioPath}
      onError={fail} onPlaying={e=>{
        if(e.currentTarget.paused)return;
        try {sessionStorage.removeItem(pauseKey)} catch {/* Private browsing */}
        setPlaying(true);setLoading(false);setError("");
      }}
      onPause={()=>{setPlaying(false);setLoading(false)}}
      onEnded={()=>{setPlaying(false);setLoading(false)}} />
    <button type="button" aria-label={label} title={label} onClick={toggle}>
      <Icon aria-hidden="true" size={14} fill={error?"none":"currentColor"} />
    </button>
    <span role="status">{error}</span>
  </div>
}
