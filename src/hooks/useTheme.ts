import { useEffect,useState } from 'react';
import { THEMES } from '@/constants/defaults';
export function useTheme(){const [theme,setTheme]=useState(()=>localStorage.getItem('cam-theme')||'ink');useEffect(()=>{const selected=THEMES.includes(theme)?theme:'ink';document.documentElement.dataset.theme=selected;localStorage.setItem('cam-theme',selected);},[theme]);return{theme,setTheme};}
