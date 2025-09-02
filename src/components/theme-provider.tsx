"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { ThemeProviderProps } from "next-themes/dist/types"
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from "next-themes"

const THEMES = ["theme-blue", "theme-green", "theme-orange", "theme-violet"];

type CustomThemeContextType = {
  theme: string
  setTheme: (theme: string) => void
  color: string
  setColor: (color: string) => void
}

const CustomThemeContext = createContext<CustomThemeContextType | undefined>(undefined)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [color, setColorState] = useState("theme-blue");

  useEffect(() => {
    const storedColor = localStorage.getItem("color-theme");
    if (storedColor && THEMES.includes(storedColor)) {
      setColorState(storedColor);
      document.documentElement.classList.add(storedColor);
    } else {
      document.documentElement.classList.add(color);
    }
  }, []);

  const setColor = (newColor: string) => {
    if (THEMES.includes(newColor)) {
      // Remove any existing theme classes
      THEMES.forEach(t => document.documentElement.classList.remove(t));
      document.documentElement.classList.add(newColor);
      localStorage.setItem("color-theme", newColor);
      setColorState(newColor);
    }
  };

  return (
    <NextThemesProvider {...props}>
        <CustomThemeContext.Provider value={{ theme: 'light', setTheme: () => {}, color, setColor }}>
            {children}
        </CustomThemeContext.Provider>
    </NextThemesProvider>
  )
}

export const useTheme = () => {
  const context = useContext(CustomThemeContext)
  const nextThemeContext = useNextTheme();

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return { ...nextThemeContext, color: context.color, setColor: context.setColor };
}
