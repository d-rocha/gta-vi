// Tema claro/escuro/automático. O <html data-theme> é aplicado pelo useHead do layout,
// reativo a esta preferência (salva no aparelho), então se mantém entre páginas e recargas.
import { computed, ref } from 'vue'
import { store } from './useStore'

// padrão escuro: no modo automático só fica claro se o sistema pedir claro
const systemDark = ref(typeof window !== 'undefined' ? !matchMedia('(prefers-color-scheme: light)').matches : true)
let bound = false

export function useTheme() {
  if (!bound && typeof window !== 'undefined') {
    matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => (systemDark.value = !e.matches))
    bound = true
  }
  const isDark = computed(() => store.state.prefs.theme === 'dark' || (store.state.prefs.theme === 'auto' && systemDark.value))
  const set = (v: 'auto' | 'light' | 'dark') => store.setPref('theme', v)
  const toggle = () => set(isDark.value ? 'light' : 'dark')
  return { isDark, set, toggle }
}
