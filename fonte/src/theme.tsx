import {useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';

export type Theme='light'|'dark';
const KEY='rede-tema';

function initialTheme():Theme{
 const t=document.documentElement.dataset.theme;
 if(t==='dark'||t==='light')return t;
 return window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light';
}

function useTheme(){
 const [theme,setTheme]=useState<Theme>(initialTheme);
 useEffect(()=>{
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',theme);
 },[theme]);
 // Acompanha o tema do sistema enquanto a pessoa não escolher um manualmente.
 useEffect(()=>{
  const mq=window.matchMedia?.('(prefers-color-scheme: dark)');
  if(!mq)return;
  const onChange=(e:MediaQueryListEvent)=>{try{if(localStorage.getItem(KEY))return}catch{}setTheme(e.matches?'dark':'light')};
  mq.addEventListener('change',onChange);
  return()=>mq.removeEventListener('change',onChange);
 },[]);
 function toggle(){setTheme(t=>{const n=t==='dark'?'light':'dark';try{localStorage.setItem(KEY,n)}catch{}return n})}
 return {theme,toggle};
}

export function ThemeToggle({className=''}:{className?:string}){
 const {theme,toggle}=useTheme();
 const dark=theme==='dark';
 const label=dark?'Usar tema claro':'Usar tema escuro';
 return <button type="button" className={'button themetoggle '+className} onClick={toggle} aria-label={label} title={label}>{dark?<Sun size={16}/>:<Moon size={16}/>}</button>;
}
