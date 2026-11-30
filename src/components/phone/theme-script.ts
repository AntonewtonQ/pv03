export const THEME_STORAGE_KEY = "theme";

/**
 * Corre antes da pintura: escolha guardada → prefers-color-scheme → escuro.
 * Evita o "flash" do tema errado. Sem `data-theme` o CSS assume o escuro.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`;
